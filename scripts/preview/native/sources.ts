import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'esbuild'
import ts from 'typescript'

const primitives = '@deepseek-ai/dsh-client-ui-primitives'
const client = dirname(fileURLToPath(import.meta.resolve(`${primitives}/src/client/index.ts`)))

/** 按公开导出定位源文件。直接打包总入口会连带解析 Markdown、公式与代码高亮等无关依赖。 */
function controlSources() {
  const entry = resolve(client, 'index.ts')
  const file = ts.createSourceFile(entry, readFileSync(entry, 'utf8'), ts.ScriptTarget.Latest)
  const sources = new Map<string, string>()
  for (const item of file.statements) {
    if (!ts.isExportDeclaration(item) || item.isTypeOnly || !item.moduleSpecifier || !ts.isStringLiteral(item.moduleSpecifier)) continue
    if (!item.exportClause || !ts.isNamedExports(item.exportClause)) continue
    for (const symbol of item.exportClause.elements) {
      if (!symbol.isTypeOnly) sources.set(symbol.name.text, resolve(client, item.moduleSpecifier.text))
    }
  }
  return sources
}

export const nativeSources: Plugin = {
  name: 'dsh-native-preview',
  setup(build) {
    const controls = controlSources()
    build.onResolve({ filter: /^#preview\/controls\// }, ({ path }) => {
      const name = path.slice('#preview/controls/'.length)
      const source = controls.get(name)
      if (!source) throw new Error(`在 ${primitives} 的公开导出中找不到控件 ${name}`)
      return { path: source }
    })
    build.onResolve({ filter: /^#preview\/EditorFooter$/ }, () => ({
      path: fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-client-ui-settings-models/src/client/EditorFooter.tsx'))
    }))
    // 官方主题只从基础控件包读取 ICON_SYMBOLS。不能让 /client 回到宿主加载器。
    build.onResolve({ filter: /^@deepseek-ai\/dsh-client-ui-primitives\/client$/ }, ({ importer }) => {
      if (!importer.endsWith('icon-sprite.ts')) throw new Error(`请先核实 ${importer} 使用的基础控件导出`)
      return { path: resolve(client, 'icons/index.tsx') }
    })
  }
}

/** 网页样式带有构建哈希，从同版本网页入口取实际文件名。 */
export function webStylesheet() {
  const entry = fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-web-frontend/dist/index.html'))
  const html = readFileSync(entry, 'utf8')
  const css = html.match(/<link\b[^>]*rel="stylesheet"[^>]*href="\.\/(assets\/[\w.-]+\.css)"/u)?.[1]
  if (!css) throw new Error('未找到 DSH 网页入口的样式文件')
  return `@deepseek-ai/dsh-web-frontend/dist/${css}`
}
