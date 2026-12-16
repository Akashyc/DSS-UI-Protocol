import { cp, readFile, rm } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { transform } from 'esbuild'
import ts from 'typescript'

import { prepareSkinBundle } from './baseline/bundle.ts'
import { changes, outputDirectory, publish } from './baseline/publish.ts'
import { protocolRoot, readSkinSource, resolveSkin, skinAssets, skinMetadata } from './skin-target.ts'

const skin = await resolveSkin()
const { id, directory } = skin
const { hostEntry, define } = await prepareSkinBundle(skin)
const assets = skinAssets(skin)
const out = new URL('dist/protocol/', skin.root)
const target = new URL(`skins/${id}/`, out)
const deliveryEntry = fileURLToPath(new URL('dsh/delivery.js', target))
const configPath = fileURLToPath(new URL('tsconfig.build.json', protocolRoot))
const config = ts.readConfigFile(configPath, ts.sys.readFile)
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'))
const options = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, fileURLToPath(protocolRoot), configPath)
const packages = fileURLToPath(new URL('packages/', protocolRoot))
const entries = [join(packages, 'ui/index.ts')]
const entry = fileURLToPath(new URL('index.ts', directory))
const outputs: Array<[string, string]> = []
if (ts.sys.fileExists(entry)) {
  entries.push(entry)
  if (!ts.sys.fileExists(fileURLToPath(new URL('plugin.ts', directory)))) await readSkinSource(skin)
} else {
  const { theme } = await readSkinSource(skin)
  outputs.push(
    [
      fileURLToPath(new URL('index.js', target)),
      `import { defineSkin } from '../../ui/index.js'
export const skin = defineSkin(${JSON.stringify(theme)})
export default skin`
    ],
    [fileURLToPath(new URL('index.d.ts', target)), "export declare const skin: import('../../ui/index.js').SkinDefinition\nexport default skin\n"]
  )
}
if (hostEntry) entries.push(hostEntry)
for (const name of ['dsh/index.ts', 'react.tsx']) {
  const entry = fileURLToPath(new URL(name, directory))
  if (ts.sys.fileExists(entry)) entries.push(entry)
}
// 安装后的工具位于 node_modules。TypeScript 默认跳过其中间接引用的模块，须显式加入所用公共源码。
let program = ts.createProgram(entries, options.options)
const uiRoot = join(packages, 'ui/').replaceAll('\\', '/')
const externalUi = program.getSourceFiles().filter((file) => file.fileName.startsWith(uiRoot) && program.isSourceFileFromExternalLibrary(file))
if (externalUi.length) program = ts.createProgram([...entries, ...externalUi.map((file) => file.fileName)], options.options, undefined, program)
const errors = [...options.errors, ...ts.getPreEmitDiagnostics(program)]
if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, ts.createCompilerHost(options.options)))
const ownRoot = fileURLToPath(directory).replaceAll('\\', '/')
const packageRoot = packages.replaceAll('\\', '/')
const motionRoot = `${packageRoot}motion/`
// 按源文件归属映射输出，避免独立项目和工具的共同父目录进入交付路径。
const emitted = program.emit(undefined, (file, text, _bom, _error, sources) => {
  const source = sources?.[0].fileName.replaceAll('\\', '/')
  if (!source) throw new Error(`找不到 ${file} 的源文件`)
  if (source.startsWith(motionRoot)) return
  const own = source.startsWith(ownRoot) && !source.slice(ownRoot.length).startsWith('node_modules/')
  if (!own && !source.startsWith(`${packageRoot}ui/`)) throw new Error(`皮肤 ${id} 不应导入另一款皮肤或项目外文件：${source}`)
  const folder = dirname(source.slice(own ? ownRoot.length : packageRoot.length))
  const path = join(fileURLToPath(own ? target : out), folder, basename(file))
  if (own && !path.endsWith('.json')) {
    const sdk = relative(dirname(path), fileURLToPath(new URL('ui/index.js', out))).replaceAll('\\', '/')
    for (const ref of ts.preProcessFile(text).importedFiles.reverse()) {
      if (ref.fileName === 'dss-ui-protocol') text = text.slice(0, ref.pos + 1) + sdk + text.slice(ref.end + 1)
    }
  }
  outputs.push([path, text])
})
if (emitted.emitSkipped || emitted.diagnostics.length)
  throw new Error(ts.formatDiagnosticsWithColorAndContext(emitted.diagnostics, ts.createCompilerHost(options.options)))
const files = new Map<string, Buffer>()
await Promise.all(
  outputs.map(async ([fileName, text]) => {
    const content = fileName.endsWith('.js')
      ? (
          await transform(text, {
            loader: 'js',
            format: 'esm',
            target: 'es2022',
            supported: { 'import-attributes': true },
            minify: true,
            legalComments: 'inline',
            define: resolve(fileName) === deliveryEntry ? define : undefined
          })
        ).code
      : text
    files.set(relative(fileURLToPath(out), fileName).replaceAll('\\', '/'), Buffer.from(content))
  })
)
const used = (['dom', 'react'] as const).filter((entry) => program.getSourceFile(`${motionRoot}${entry}.ts`))
if (used.length) {
  const { buildMotion } = await import('./build-motion.ts')
  // 保留已生成的另一动效入口，不遍历其他作品。
  const other = used[0] === 'dom' ? 'react' : 'dom'
  if (used.length === 1 && ts.sys.fileExists(fileURLToPath(new URL(`motion/${other}.js`, out)))) used.push(other)
  await buildMotion(used)
}
const { name, author } = skin.manifest
files.set(`skins/${id}/skin.json`, Buffer.from(`${JSON.stringify({ ...skinMetadata(skin), name, author }, null, 2)}\n`))
files.set('LICENSE', await readFile(new URL('LICENSE', protocolRoot)))
files.set('package.json', Buffer.from('{\n  "type": "module"\n}\n'))
// 仅清空选中的作品。公共文件按差异写入，其他皮肤使用的可选模块继续保留。
outputDirectory(skin.root, `dist/protocol/skins/${id}`, false)
await rm(target, { recursive: true, force: true })
publish(changes(skin.root, files, 'dist/protocol/'))
if (assets) await cp(assets, new URL('assets/', target), { recursive: true })
console.log(`已构建 ${id}：dist/protocol/skins/${id}/index.js`)
