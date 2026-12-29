import { readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import type { Plugin } from 'esbuild'
import ts from 'typescript'

import { protocolRoot } from '../../skin-target.ts'

const primitives = '@deepseek-ai/dsh-client-ui-primitives'
const client = dirname(fileURLToPath(import.meta.resolve(`${primitives}/src/client/index.ts`)))

function sourceFile(file: string) {
  return ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest)
}

/** 总入口只作索引，预览与官方组件内部的引用共用这个索引。 */
function controlSources() {
  const sources = new Map<string, string>()
  for (const item of sourceFile(resolve(client, 'index.ts')).statements) {
    if (!ts.isExportDeclaration(item) || item.isTypeOnly || !item.moduleSpecifier || !ts.isStringLiteral(item.moduleSpecifier)) continue
    const path = item.moduleSpecifier.text
    if (item.exportClause && ts.isNamedExports(item.exportClause)) {
      for (const symbol of item.exportClause.elements) {
        if (!symbol.isTypeOnly) sources.set(symbol.name.text, path)
      }
    } else if (path === './icons/index.tsx') {
      sources.set('*', path)
    }
  }
  return sources
}

export const nativeSources: Plugin = {
  name: 'dsh-native-preview',
  setup(build) {
    const controls = controlSources()
    build.onResolve({ filter: /^@deepseek-ai\/dsh-client-ui-primitives\/client$/ }, ({ importer }) => ({
      path: importer,
      namespace: 'controls'
    }))
    build.onLoad({ filter: /.*/, namespace: 'controls' }, ({ path }) => {
      const lines = new Set<string>()
      for (const item of sourceFile(path).statements) {
        if (!ts.isImportDeclaration(item) || !ts.isStringLiteral(item.moduleSpecifier) || item.moduleSpecifier.text !== `${primitives}/client`) continue
        const clause = item.importClause
        if (!clause || clause.isTypeOnly) continue
        if (!clause.namedBindings || !ts.isNamedImports(clause.namedBindings) || clause.name) throw new Error(`请按名称导入控件 ${path}`)
        for (const symbol of clause.namedBindings.elements) {
          if (symbol.isTypeOnly) continue
          const name = (symbol.propertyName ?? symbol.name).text
          const source = controls.get(name) ?? controls.get('*')
          if (!source) throw new Error(`找不到官方控件 ${name}，引用方 ${path}`)
          lines.add(`export { ${name} } from ${JSON.stringify(source)}`)
        }
      }
      return { contents: [...lines].join('\n'), resolveDir: client }
    })
    build.onResolve({ filter: /^#preview\/EditorFooter$/ }, () => ({
      path: fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-client-ui-settings-models/src/client/EditorFooter.tsx'))
    }))
    // 业务组件由 DSH 插槽系统注入参数，预览只加载具名视图和本地示例。
    build.onResolve({ filter: /^#preview\/host\// }, ({ path }) => ({ path, namespace: 'host-view' }))
    build.onLoad({ filter: /.*/, namespace: 'host-view' }, ({ path }) => {
      const [view, name = basename(view)] = path.slice('#preview/host/'.length).split('#')
      const [group, ...parts] = view.split('/')
      const pkg = group === 'voice-input' ? 'dsh-experimental-client-ui-voice-input' : `dsh-client-ui-${group}`
      const entry = `@deepseek-ai/${pkg}/src/client/${parts.join('/')}.tsx`
      return { contents: `export { ${name} as default } from ${JSON.stringify(entry)}`, resolveDir: client }
    })
    build.onResolve({ filter: /^@deepseek-ai\/dsh-client-ui-slots\/client$/ }, () => ({
      path: fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-client-ui-slots/src/client/index.ts'))
    }))
  }
}

/** 只在编译对照页时接入官方组件未提供受控参数的状态，保留各栏的焦点和定位逻辑。 */
const viewFields: Record<string, string[]> = {
  ModelSelect: ['open', 'pane', 'query'],
  PermissionSelect: ['pick', 'open'],
  PermissionConfirmationHost: ['checks'],
  QueueDock: ['collapsed', 'editing', 'busy'],
  JsonBlock: ['open'],
  JsonTree: ['copyStore', 'expanded'],
  useMenuSubmenu: ['expanded']
}

function comparisonSource(path: string) {
  const component = basename(path).split('.')[0]
  const fields = new Set(viewFields[component])
  const file = sourceFile(path)
  const views = [component]
  if (component === 'JsonTree') views.push('JsonTreeNode')
  if (component === 'PermissionConfirmationHost') views.push('OpenConfirmationDialog')
  const statements = file.statements.flatMap((node) =>
    ts.isFunctionDeclaration(node) && node.name && views.includes(node.name.text) ? (node.body?.statements ?? []) : []
  )
  let source = file.text
  // 从后向前替换选定的 useState 调用，保留其余源码和原始偏移。
  for (const statement of statements.reverse()) {
    if (!ts.isVariableStatement(statement)) continue
    const [{ name, initializer: call }] = statement.declarationList.declarations
    if (!ts.isArrayBindingPattern(name) || !call || !ts.isCallExpression(call) || call.expression.getText(file) !== 'useState' || call.arguments.length !== 1)
      continue
    const field = name.elements[0].getText(file)
    if (!fields.delete(field)) continue
    const initial = call.arguments[0].getText(file)
    let binding = `useSampleState('${component}.${field}', ${initial})`
    if (component === 'useMenuSubmenu') binding = 'useSubmenuState(options)'
    if (component === 'JsonTree') binding = field === 'copyStore' ? `useCopyMenu(${initial})` : `useSampleState('json.node.' + pathId(path), ${initial})`
    source = source.slice(0, call.getStart(file)) + binding + source.slice(call.end)
  }
  if (fields.size) throw new Error(`请核对 ${component} 的对照状态 ${[...fields].join('、')}`)
  return `import { useSampleState, useSubmenuState, useCopyMenu } from '#preview/state'\n${source}`
}

export const comparisonSources: Plugin = {
  name: 'dsh-comparison-state',
  setup(build) {
    build.onResolve({ filter: /^#preview\/state$/ }, () => ({ path: fileURLToPath(new URL('scripts/preview/native/sample-state.ts', protocolRoot)) }))
    build.onLoad(
      {
        filter:
          /[\\/]dsh-client-ui-[\w-]+[\\/]src[\\/]client[\\/]((queue|markdown)[\\/])?(ModelSelect|PermissionSelect|PermissionConfirmationHost|QueueDock|JsonTree|JsonBlock|useMenuSubmenu)\.tsx?$/
      },
      ({ path }) => ({ contents: comparisonSource(path), loader: 'tsx' })
    )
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
