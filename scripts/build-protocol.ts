import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { transform } from 'esbuild'
import ts from 'typescript'

import { prepareSkinBundle } from './baseline/bundle.ts'
import { resolveSkin } from './skin-target.ts'

const root = new URL('../', import.meta.url)
const skin = await resolveSkin()
const { id, directory } = skin
const { hostEntry, define } = await prepareSkinBundle(root, skin)
const out = new URL('dist/protocol/', root)
const target = new URL(`skins/${id}/`, out)
const deliveryEntry = fileURLToPath(new URL('dsh/delivery.js', target))
const config = ts.readConfigFile(fileURLToPath(new URL('tsconfig.build.json', root)), ts.sys.readFile)
if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'))
const options = ts.convertCompilerOptionsFromJson(config.config.compilerOptions, fileURLToPath(root))
const entries = [new URL('index.ts', directory), new URL('packages/ui/index.ts', root)].map((url) => fileURLToPath(url))
if (hostEntry) entries.push(hostEntry)
for (const name of ['dsh/index.ts', 'react.tsx']) {
  const entry = fileURLToPath(new URL(name, directory))
  if (ts.sys.fileExists(entry)) entries.push(entry)
}
const program = ts.createProgram(entries, options.options)
const errors = [...options.errors, ...ts.getPreEmitDiagnostics(program)]
if (errors.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(errors, ts.createCompilerHost(options.options)))
const skinRoot = fileURLToPath(new URL('packages/skins/', root)).replaceAll('\\', '/')
const ownRoot = fileURLToPath(directory).replaceAll('\\', '/')
for (const file of program.getSourceFiles()) {
  const path = file.fileName.replaceAll('\\', '/')
  if (path.startsWith(skinRoot) && !path.startsWith(ownRoot)) throw new Error(`皮肤 ${id} 不应导入另一款皮肤：${path}`)
}
const outputs: Array<[string, string]> = []
const emitted = program.emit(undefined, (fileName, text) => outputs.push([fileName, text]))
if (emitted.emitSkipped || emitted.diagnostics.length)
  throw new Error(ts.formatDiagnosticsWithColorAndContext(emitted.diagnostics, ts.createCompilerHost(options.options)))
// 公共入口与选中皮肤按同一份依赖图重建，已移出的模块不能残留在交付目录中。
await rm(new URL('ui/', out), { recursive: true, force: true })
await rm(target, { recursive: true, force: true })
await Promise.all(
  outputs.map(async ([fileName, text]) => {
    await mkdir(dirname(fileName), { recursive: true })
    const content = fileName.endsWith('.js')
      ? (
          await transform(text, {
            loader: 'js',
            format: 'esm',
            target: 'es2022',
            minify: true,
            legalComments: 'inline',
            define: resolve(fileName) === deliveryEntry ? define : undefined
          })
        ).code
      : text
    await writeFile(fileName, content)
  })
)
const motionRoot = fileURLToPath(new URL('packages/motion/', root)).replaceAll('\\', '/')
const used = (['dom', 'react'] as const).filter((entry) => program.getSourceFile(`${motionRoot}${entry}.ts`))
// motion/ 会整体重建，保留其他已构建皮肤仍在引用的入口和共享分块。
if (used.length === 1) {
  const other = used[0] === 'dom' ? 'react' : 'dom'
  const entry = fileURLToPath(new URL(`motion/${other}.js`, out))
  for (const file of ts.sys.readDirectory(fileURLToPath(new URL('skins/', out)), ['.js', '.d.ts'])) {
    const imports = ts.preProcessFile(await readFile(file, 'utf8')).importedFiles
    if (imports.some(({ fileName }) => resolve(dirname(file), fileName) === entry)) {
      used.push(other)
      break
    }
  }
}
if (used.length) {
  const { buildMotion } = await import('./build-motion.ts')
  await buildMotion(used)
}
const assets = new URL('assets/', directory)
if (
  (
    await stat(assets).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error
    })
  )?.isDirectory()
)
  await cp(assets, new URL('assets/', target), { recursive: true })
await mkdir(out, { recursive: true })
await cp(new URL('LICENSE', root), new URL('LICENSE', out))
await writeFile(new URL('package.json', out), '{\n  "type": "module"\n}\n')
console.log(`已构建 ${id}：dist/protocol/skins/${id}/index.js`)
