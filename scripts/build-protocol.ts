import { cp, readFile, rm } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build, transform } from 'esbuild'
import ts from 'typescript'

import { adapterSource, prepareSkinBundle } from './baseline/bundle.ts'
import { changes, outputDirectory, publish } from './baseline/publish.ts'
import { authorReport } from './baseline/report.ts'
import { protocolRoot, readSkinSource, resolveSkin, skinAssets, skinMetadata } from './skin-target.ts'

const skin = await resolveSkin()
const { id, directory } = skin
const { hostEntry, define, adapter, settings, report } = await prepareSkinBundle(skin)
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
const code = ts.sys.fileExists(entry)
if (code) entries.push(entry)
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
const outputs: Array<[string, string]> = []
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
// 自定义插件保留既有组件导出。普通作品的主入口总是交付校验后的定义，同时保留作者的额外导出。
if (!code || !ts.sys.fileExists(fileURLToPath(new URL('plugin.ts', directory)))) {
  const { theme, exportName } = await readSkinSource(skin)
  const output = (name: string) => fileURLToPath(new URL(name, target))
  let base = 'index.source'
  while (outputs.some(([path]) => path === output(`${base}.js`))) base += '.source'
  const forward = exportName ? `export * from './${base}.js'\n` : ''
  if (exportName) {
    for (const item of outputs) {
      if (item[0] === output('index.js')) item[0] = output(`${base}.js`)
      if (item[0] === output('index.d.ts')) item[0] = output(`${base}.d.ts`)
    }
  }
  const input = exportName ? `import { ${exportName} as input } from './${base}.js'` : `const input = ${JSON.stringify(theme)}`
  outputs.push(
    [
      output('index.js'),
      `import { defineSkin } from '../../ui/index.js'
${input}
${forward}export const skin = defineSkin(input)
export default skin`
    ],
    [output('index.d.ts'), `${forward}export declare const skin: import('../../ui/index.js').SkinDefinition\nexport default skin\n`]
  )
}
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
// 按需导入的宿主入口不加载作品的设置界面，也不接管使用方的偏好存储。
if (adapter) {
  const path = `skins/${id}/host`
  if (files.has(`${path}.js`)) throw new Error(`皮肤 ${id} 的 host.ts 与组件库宿主入口重名，请更名后重新构建`)
  const runtime = await build({
    stdin: {
      resolveDir: dirname(hostEntry),
      contents: `import { currentHostBuild, mountStyles } from './client.ts'
        ${adapterSource(adapter)}
        ${settings ? "import { createSkinSettings } from '../settings.ts'" : ''}
        export const hostKey = adapter.hostKey
        export { currentHostBuild }
        export function mountSkin(ctx, name, settings) {
          const key = currentHostBuild()
          if (!key) return
          return mountStyles(ctx, name, adapter, key !== hostKey, settings${settings ? ` ?? createSkinSettings({settings:${JSON.stringify(settings)},motion:adapter.motion})` : ''})
        }`
    },
    platform: 'browser',
    target: 'es2022',
    format: 'esm',
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'inline'
  })
  files.set(`${path}.js`, Buffer.from(runtime.outputFiles[0].contents))
  files.set(
    `${path}.d.ts`,
    Buffer.from(`import type { SkinHost, SkinSettings } from '../../ui/index.js'
export declare const hostKey: string
export declare function currentHostBuild(): string | undefined
export declare function mountSkin(ctx: SkinHost, name: string, settings?: SkinSettings): (()=>void) | undefined
`)
  )
}

const used = (['dom', 'react'] as const).filter((entry) => program.getSourceFile(`${motionRoot}${entry}.ts`))
if (used.length) {
  const { buildMotion } = await import('./build-motion.ts')
  // 保留已生成的另一动效入口，不遍历其他作品。
  const other = used[0] === 'dom' ? 'react' : 'dom'
  if (used.length === 1 && ts.sys.fileExists(fileURLToPath(new URL(`motion/${other}.js`, out)))) used.push(other)
  await buildMotion(used)
}
const { name, author } = skin.manifest
files.set(`skins/${id}/skin.json`, Buffer.from(`${JSON.stringify({ ...skinMetadata(skin, report?.dsh), name, author }, null, 2)}\n`))
files.set('LICENSE', await readFile(new URL('LICENSE', protocolRoot)))
files.set('package.json', Buffer.from('{\n  "type": "module"\n}\n'))
// 仅清空选中的作品。公共文件按差异写入，其他皮肤使用的可选模块继续保留。
outputDirectory(skin.root, `dist/protocol/skins/${id}`, false)
await rm(target, { recursive: true, force: true })
publish(changes(skin.root, files, 'dist/protocol/'))
if (assets) await cp(assets, new URL('assets/', target), { recursive: true })
if (report) authorReport(skin, report)
console.log(`已构建 ${id}：dist/protocol/skins/${id}/index.js`)
