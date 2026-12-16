import { copyFile, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises'
import { findPackageJSON } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { build } from 'esbuild'
import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'packages/motion')
const output = join(root, 'dist/protocol/motion')

export async function motionNotices() {
  const packages = new Map<string, string>()
  async function collect(name: string, parent: string) {
    if (packages.has(name)) return
    const manifest = findPackageJSON(name, pathToFileURL(await realpath(parent)))
    if (!manifest) throw new Error(`找不到 ${name} 的包清单`)
    const pkg = JSON.parse(await readFile(manifest, 'utf8'))
    const dir = dirname(manifest)
    const license = (await readdir(dir)).find((file) => /^licen[cs]e(?:\.(?:md|txt))?$/iu.test(file))
    if (!license) throw new Error(`找不到 ${name} 的许可证`)
    packages.set(name, `${name}@${pkg.version}\n${(await readFile(join(dir, license), 'utf8')).replaceAll('\r\n', '\n')}`)
    for (const dep of Object.keys(pkg.dependencies ?? {})) await collect(dep, manifest)
  }
  await collect('motion', join(source, 'package.json'))
  return [...packages.values()].join('\n\n')
}

export async function buildMotion(requested: ('react' | 'dom')[] = ['react', 'dom']) {
  const entries = requested.map((name) => join(source, `${name}.ts`))
  const options: ts.CompilerOptions = {
    module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    rootDir: join(root, 'packages'),
    outDir: dirname(output),
    declaration: true,
    rewriteRelativeImportExtensions: true,
    strict: true,
    types: ['react']
  }
  const program = ts.createProgram(entries, options)
  const diagnostics = ts.getPreEmitDiagnostics(program)
  if (diagnostics.length) throw new Error(ts.formatDiagnosticsWithColorAndContext(diagnostics, ts.createCompilerHost(options)))
  const declarations = new Map<string, string>()
  program.emit(undefined, (path, text) => declarations.set(resolve(path), text))
  const protocol = dirname(output)
  const ui = join(protocol, 'ui')
  for (const [path, text] of declarations) {
    if (!path.startsWith(ui + sep)) continue
    await mkdir(dirname(path), { recursive: true })
    await writeFile(path, text)
  }
  await copyFile(join(root, 'LICENSE'), join(protocol, 'LICENSE'))
  await writeFile(join(protocol, 'package.json'), '{\n  "type": "module"\n}\n')
  const printer = ts.createPrinter({ removeComments: true })
  const copied = new Set<string>()
  async function localize(text: string, original: string, destination: string) {
    const names = ts.preProcessFile(text).importedFiles.map((file) => file.fileName)
    for (const name of new Set(names)) {
      if (name.startsWith('.') || /^react(?:\/|$)/u.test(name)) continue
      if (!/^(?:motion(?:-dom|-utils)?|framer-motion)(?:\/[a-z-]+)?$/u.test(name)) throw new Error(`未知的公开声明依赖：${name}`)
      const upstream = ts.resolveModuleName(name, original, options, ts.sys).resolvedModule?.resolvedFileName
      if (!upstream) throw new Error(`无法解析声明：${name}`)
      const file = join(output, 'types', `${name.replaceAll('/', '-')}.d.ts`)
      const local = `./${relative(dirname(destination), file)
        .replaceAll('\\', '/')
        .replace(/\.d\.ts$/u, '.js')}`
      text = text.replaceAll(`'${name}'`, `'${local}'`).replaceAll(`"${name}"`, `"${local}"`)
      if (!copied.has(file)) {
        copied.add(file)
        const stripped = printer.printFile(ts.createSourceFile(upstream, await readFile(upstream, 'utf8'), ts.ScriptTarget.Latest, true))
        await localize(stripped, upstream, file)
      }
    }
    await writeFile(destination, text)
  }
  await rm(output, { recursive: true, force: true })
  await mkdir(join(output, 'types'), { recursive: true })
  const result = await build({
    absWorkingDir: root,
    entryPoints: entries,
    outdir: output,
    chunkNames: 'chunks/[hash]',
    bundle: true,
    splitting: true,
    format: 'esm',
    target: 'es2022',
    platform: 'browser',
    minify: true,
    legalComments: 'none',
    metafile: true,
    external: ['react', 'react-dom']
  })
  for (const entry of entries) {
    const file = join(output, relative(source, entry).replace(/\.ts$/u, '.d.ts'))
    await localize(declarations.get(file)!, entry, file)
  }
  await writeFile(join(output, 'THIRD-PARTY-NOTICES.txt'), await motionNotices())
  await writeFile(join(root, 'dist/motion-metafile.json'), JSON.stringify(result.metafile))
  console.log(`已构建 dist/protocol/motion/${requested.join('、')} 及声明和第三方许可`)
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) await buildMotion()
