import { relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

import ts from 'typescript'

import { changes, generatedFiles, outputDirectory, publish } from './baseline/publish.ts'

const root = new URL('../', import.meta.url)
const outDir = outputDirectory(root, 'dist/cli')
const program = ts.createProgram(['scripts/cli.ts'], {
  rootDir: fileURLToPath(root),
  outDir,
  module: ts.ModuleKind.NodeNext,
  target: ts.ScriptTarget.ES2022,
  jsx: ts.JsxEmit.ReactJSX,
  declaration: true,
  rewriteRelativeImportExtensions: true,
  noCheck: true
})

const files = new Map<string, Buffer>()
const result = program.emit(undefined, (file, text) => {
  const path = relative(outDir, file).split(sep).join('/')
  if (path.endsWith('.js') || (path.startsWith('packages/ui/') && path.endsWith('.d.ts'))) files.set(path, Buffer.from(text))
})
if (result.emitSkipped || !files.has('scripts/cli.js') || !files.has('packages/ui/index.d.ts')) throw new Error('制作工具编译不完整')

// 只交付本次入口的依赖。遇到未知文件时留给维护者核对，防止误删或随包发布。
for (const name of generatedFiles(new URL('dist/cli/', root)).keys()) {
  if (!files.has(name)) throw new Error(`请移出本次构建未生成的 dist/cli/${name} 后重新打包`)
}
publish(changes(root, files, 'dist/cli/'))
