import ts from 'typescript'

import type { InspectFile } from './components.ts'

type Reference = { file: string; local: string; conditional: boolean }
type Site = {
  file: string
  line: number
  tag: string
  importedFrom: string | null
  attributes: string[]
  variant: string | null
  classes: Reference[]
  ancestors: Reference[]
  containers: string[]
}

export type SourceEvidence = {
  files: Set<string>
  declarations: { file: string; line: number; name: string; exportName: string }[]
  indirect: Set<string>
  localNames: Set<string>
  forwarded: Set<string>
  sites: Site[]
}

type Opening = ts.JsxOpeningElement | ts.JsxSelfClosingElement

/** 仅记录 JSX 属性中的直接样式引用，方法调用、条件分支和祖先引用不证明运行时命中。 */
function classRefs(element: Opening, css: Map<string, string>) {
  const refs: Reference[] = []
  function visit(node: ts.Node, conditional = false) {
    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) && ts.isIdentifier(node.expression)) {
      const file = css.get(node.expression.text)
      const local = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : null
      if (file && local) refs.push({ file, local, conditional })
    }
    const possible = conditional || ts.isConditionalExpression(node) || ts.isBinaryExpression(node) || ts.isCallExpression(node)
    ts.forEachChild(node, (child) => visit(child, possible))
  }
  for (const prop of element.attributes.properties) {
    if (ts.isJsxAttribute(prop) && prop.name.getText() === 'className' && prop.initializer) visit(prop.initializer)
  }
  return refs
}

/** DSS-07 还需看到未单独导出的子视图。按所在文件、导入名和 JSX 位置列出，不读取文案或业务参数。 */
function controlSites(source: ts.SourceFile, css: Map<string, string>, sites: Site[]) {
  const imports = new Map<string, { name: string; from: string }>()
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier) || node.importClause?.isTypeOnly) continue
    const bindings = node.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings)) continue
    for (const symbol of bindings.elements) {
      if (!symbol.isTypeOnly) imports.set(symbol.name.text, { name: symbol.propertyName?.text ?? symbol.name.text, from: node.moduleSpecifier.text })
    }
  }
  /** 只保留 JSX 中看得见的祖先，遇到函数或属性边界停止。 */
  function record(node: Opening) {
    const name = node.tagName.getText()
    const imported = imports.get(name)
    const tag = imported?.name ?? name
    if (!['Button', 'Switch', 'button', 'span'].includes(tag)) return
    const classes = classRefs(node, css)
    if (tag === 'span' && !classes.some((ref) => ref.local === 'thumb')) return
    const ancestors: Reference[] = []
    const containers = new Set<string>()
    for (let parent: ts.Node | undefined = ts.isJsxOpeningElement(node) ? node.parent.parent : node.parent; parent; parent = parent.parent) {
      if (ts.isFunctionLike(parent) || ts.isJsxAttribute(parent)) break
      if (ts.isJsxElement(parent)) {
        ancestors.push(...classRefs(parent.openingElement, css))
        for (const prop of parent.openingElement.attributes.properties)
          if (ts.isJsxAttribute(prop) && prop.name.getText().startsWith('data-plugin-')) containers.add(prop.name.getText())
      }
    }
    const props = node.attributes.properties.filter(ts.isJsxAttribute)
    const attr = props.find((item) => item.name.getText() === 'variant')?.initializer
    const variant = attr && ts.isJsxExpression(attr) ? attr.expression : attr
    sites.push({
      file: source.fileName,
      line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1,
      tag,
      importedFrom: imported?.from ?? null,
      attributes: props.map((item) => item.name.getText()),
      variant: variant && ts.isStringLiteral(variant) ? variant.text : null,
      classes,
      ancestors,
      containers: [...containers]
    })
  }
  function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) record(node)
    ts.forEachChild(node, visit)
  }
  visit(source)
}

/** 提取时收集已成功解析的文件与声明。导出名仍在但无法识别渲染函数时，不能计作控件删除。 */
export function collectEvidence(records: Map<string, SourceEvidence>, pkg: string): InspectFile {
  const result: SourceEvidence = { files: new Set(), declarations: [], indirect: new Set(), localNames: new Set(), forwarded: new Set(), sites: [] }
  records.set(pkg, result)
  return (source, index) => {
    const file = source.fileName
    result.files.add(file)
    for (const name of index.declarations.keys()) result.localNames.add(name)
    for (const [exportName, name] of index.exports) {
      const decl = index.declarations.get(name)
      if (!decl) result.indirect.add(exportName)
      else result.declarations.push({ file, line: source.getLineAndCharacterOfPosition(decl.getStart()).line + 1, name, exportName })
    }
    for (const node of source.statements) {
      if (ts.isExportDeclaration(node) && !node.isTypeOnly && !node.exportClause) result.forwarded.add(file)
      if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const specifier of node.exportClause.elements) if (!specifier.isTypeOnly) result.indirect.add(specifier.name.text)
      }
      if (ts.isClassDeclaration(node) && node.name) result.indirect.add(node.name.text)
    }
    if (/^@deepseek-ai\/dsh-client-ui-(?:plugin-manager|schedule|primitives)$/u.test(pkg) && file.endsWith('.tsx'))
      controlSites(source, index.css, result.sites)
  }
}
