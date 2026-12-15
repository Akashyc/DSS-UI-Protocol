import ts from 'typescript'

import type { InspectFile } from './components.ts'

export type HostIcon = {
  name: string
  exportName: string
  file: string
  line: number
  glyph: string
  compactGlyph?: string
  weight: 'regular' | 'medium'
}

/** 只看工厂内部的直接声明和返回值，不能从内嵌回调或示例文字推断图标。 */
function factoryTemplate(factory: ts.Declaration | undefined) {
  if (!factory || !ts.isFunctionDeclaration(factory) || !factory.body) return
  const statements = factory.body.statements
  const render = statements.find(ts.isReturnStatement)?.expression
  if (!render || !ts.isArrowFunction(render)) return
  const body = ts.isParenthesizedExpression(render.body) ? render.body.expression : render.body
  const calls = new Map<string, ts.CallExpression>()
  for (const node of statements) {
    if (!ts.isVariableStatement(node)) continue
    for (const item of node.declarationList.declarations) {
      if (ts.isIdentifier(item.name) && item.initializer && ts.isCallExpression(item.initializer)) calls.set(item.name.text, item.initializer)
    }
  }
  return { body, calls, params: factory.parameters, props: render.parameters[0]?.name }
}

/** 核对本地工厂是否把两个实参交给同目录的图标标识函数，并在返回的 SVG 上使用该标识。 */
function rendersIcon(source: ts.SourceFile, factory: ts.Declaration | undefined) {
  const view = factoryTemplate(factory)
  if (!view || view.params.length !== 2 || !ts.isJsxElement(view.body) || view.body.openingElement.tagName.getText() !== 'svg') return false
  const attr = view.body.openingElement.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.getText() === 'data-icon')
  if (!attr || !ts.isJsxAttribute(attr) || !attr.initializer || !ts.isJsxExpression(attr.initializer) || !attr.initializer.expression) return false
  const call = view.calls.get(attr.initializer.expression.getText())
  if (!call || call.arguments.length !== 2 || !view.params.every((param, i) => param.name.getText() === call.arguments[i].getText())) return false
  const bindings = source.statements.filter(ts.isImportDeclaration).flatMap((node) => {
    if (!ts.isStringLiteral(node.moduleSpecifier) || node.moduleSpecifier.text !== './artwork.ts' || node.importClause?.isTypeOnly) return []
    const imports = node.importClause?.namedBindings
    return imports && ts.isNamedImports(imports) ? imports.elements : []
  })
  return bindings.some((item) => !item.isTypeOnly && (item.propertyName ?? item.name).text === 'iconSymbolId' && item.name.text === call.expression.getText())
}

/** 图形键必须是工厂调用中的字面量，在同目录的图形表中有定义。 */
function productGlyph(call: ts.CallExpression, keys: Set<string>) {
  if (call.expression.getText() !== 'productIcon' || call.arguments.length !== 2) return
  const key = call.arguments[0]
  if (ts.isStringLiteralLike(key) && keys.has(key.text)) return key.text
}

/** 属性 compact 在同一导出中选择两种图形，两支必须沿用外层传入的线宽。 */
function compactPair(factory: ts.Declaration | undefined, keys: Set<string>) {
  const view = factoryTemplate(factory)
  if (!view || view.params.length !== 1 || !ts.isConditionalExpression(view.body) || view.body.condition.getText() !== 'compact') return
  if (!view.props || !ts.isObjectBindingPattern(view.props)) return
  const compact = view.props.elements.find((prop) => !prop.propertyName && prop.name.getText() === 'compact')
  if (!compact || (compact.initializer && compact.initializer.kind !== ts.SyntaxKind.FalseKeyword)) return
  const branch = (node: ts.Expression) => {
    if (!ts.isJsxSelfClosingElement(node)) return
    const call = view.calls.get(node.tagName.getText())
    if (call && call.arguments[1]?.getText() === view.params[0].name.getText()) return productGlyph(call, keys)
  }
  const glyph = branch(view.body.whenFalse)
  const compactGlyph = branch(view.body.whenTrue)
  if (glyph && compactGlyph) return { glyph, compactGlyph }
}

/** 每个基础控件包使用独立回调。提取器按文件名先遍历 artwork.ts，只留图形键，不保存图稿或执行工厂。 */
export function collectIcons(icons: HostIcon[]): InspectFile {
  const glyphs = new Map<string, Set<string>>()
  return (source, index) => {
    const file = source.fileName
    if (file.endsWith('/icons/artwork.ts')) {
      if (!index.exports.has('ICON_ARTWORK') || !index.exports.has('iconSymbolId')) return
      const table = index.declarations.get('ICON_ARTWORK')
      if (!table || !ts.isVariableDeclaration(table) || !table.initializer) return
      const artwork = ts.isSatisfiesExpression(table.initializer) ? table.initializer.expression : table.initializer
      if (!ts.isObjectLiteralExpression(artwork)) return
      const keys = new Set<string>()
      for (const prop of artwork.properties) {
        if (!ts.isPropertyAssignment(prop) || !ts.isObjectLiteralExpression(prop.initializer)) continue
        if (!ts.isStringLiteral(prop.name) && !ts.isIdentifier(prop.name)) continue
        if (/^[a-z0-9-]+$/u.test(prop.name.text) && prop.initializer.properties.some((entry) => entry.name?.getText() === 'svg')) keys.add(prop.name.text)
      }
      glyphs.set(file.replace(/artwork\.ts$/u, 'index.tsx'), keys)
      return
    }

    const keys = glyphs.get(file)
    if (!keys || !rendersIcon(source, index.declarations.get('productIcon'))) return
    const pair = compactPair(index.declarations.get('appsAddIcon'), keys)
    for (const [exportName, name] of index.exports) {
      const decl = index.declarations.get(name)
      if (!decl || !ts.isVariableDeclaration(decl)) continue
      const call = decl.initializer
      if (!call || !ts.isCallExpression(call)) continue
      const weight = call.arguments.at(-1)
      if (!weight || !ts.isStringLiteralLike(weight) || (weight.text !== 'regular' && weight.text !== 'medium')) continue
      const glyph = productGlyph(call, keys)
      const conditional = call.expression.getText() === 'appsAddIcon' && call.arguments.length === 1
      const shape = conditional ? pair : glyph && { glyph }
      if (!shape) continue
      const line = source.getLineAndCharacterOfPosition(decl.getStart()).line + 1
      icons.push({ name, exportName, file, line, ...shape, weight: weight.text })
    }
  }
}
