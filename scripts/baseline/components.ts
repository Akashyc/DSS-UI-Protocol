import { createHash } from 'node:crypto'
import { posix } from 'node:path'

import ts from 'typescript'

type Declaration = ts.FunctionDeclaration | ts.VariableDeclaration | ts.ExportAssignment | ts.ClassDeclaration
type Renderer = ts.FunctionDeclaration | ts.FunctionExpression | ts.ArrowFunction | ts.MethodDeclaration
type Types = Map<string, ts.InterfaceDeclaration | ts.TypeAliasDeclaration>
type Prop = { name: string; type: string | null; optional: boolean | null; default: string | null; values?: string[] }

/** 只认 React 的值导入，避免把同名普通基类或编辑器节点当成组件。 */
function reactClassBases(source: ts.SourceFile) {
  const bases = new Set<string>()
  for (const node of source.statements) {
    if (!ts.isImportDeclaration(node) || !ts.isStringLiteral(node.moduleSpecifier) || node.moduleSpecifier.text !== 'react') continue
    const clause = node.importClause
    if (!clause || clause.isTypeOnly) continue
    const bindings = clause.namedBindings
    for (const namespace of [clause.name, bindings && ts.isNamespaceImport(bindings) ? bindings.name : undefined]) {
      if (!namespace) continue
      bases.add(`${namespace.text}.Component`)
      bases.add(`${namespace.text}.PureComponent`)
    }
    if (bindings && ts.isNamedImports(bindings)) {
      for (const item of bindings.elements) {
        const name = item.propertyName?.text ?? item.name.text
        if (!item.isTypeOnly && (name === 'Component' || name === 'PureComponent')) bases.add(item.name.text)
      }
    }
  }
  return bases
}

/** React 组件的属性类型来自 extends 的首个类型实参，忽略 implements 声明。 */
function classBase(node: ts.ClassDeclaration) {
  return node.heritageClauses?.find((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword)?.types[0]
}

/** 只收集当前文件的实现与导出名。跨文件转发和客户端公开入口由调用方另行核对。 */
function indexFile(source: ts.SourceFile) {
  const declarations = new Map<string, Declaration>()
  const types: Types = new Map()
  const exports = new Map<string, string>()
  const css = new Map<string, string>()
  const classBases = reactClassBases(source)
  const wrappers = new Map([
    ['forwardRef', 'forwardRef'],
    ['memo', 'memo']
  ])
  for (const node of source.statements) {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) types.set(node.name.text, node)
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && !node.importClause?.isTypeOnly) {
      const path = node.moduleSpecifier.text
      const bindings = node.importClause?.namedBindings
      if (path.startsWith('.') && path.endsWith('.module.css')) {
        const local = node.importClause?.name ?? (bindings && ts.isNamespaceImport(bindings) ? bindings.name : undefined)
        const file = posix.join(posix.dirname(source.fileName), path)
        if (local && file.startsWith('src/')) css.set(local.text, file)
      }
      if (bindings && ts.isNamedImports(bindings)) {
        for (const item of bindings.elements) {
          const target = item.propertyName?.text
          if (target === 'forwardRef' || target === 'memo') wrappers.set(item.name.text, target)
        }
      }
    }
    if (ts.isExportDeclaration(node) && !node.moduleSpecifier && !node.isTypeOnly && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const item of node.exportClause.elements) {
        if (!item.isTypeOnly) exports.set(item.name.text, item.propertyName?.text ?? item.name.text)
      }
    }
    if (ts.isExportAssignment(node) && !node.isExportEquals) {
      if (ts.isIdentifier(node.expression)) exports.set('default', node.expression.text)
      else {
        declarations.set('default', node)
        exports.set('default', 'default')
      }
    }
    if (ts.isClassDeclaration(node)) {
      const base = classBase(node)
      if (!base || !classBases.has(base.expression.getText())) continue
    } else if (!ts.isFunctionDeclaration(node) && !ts.isVariableStatement(node)) continue
    const exported = node.modifiers?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword)
    const primary = node.modifiers?.some((item) => item.kind === ts.SyntaxKind.DefaultKeyword)
    for (const item of ts.isVariableStatement(node) ? node.declarationList.declarations : [node]) {
      if (item.name && !ts.isIdentifier(item.name)) continue
      const name = item.name?.text ?? 'default'
      declarations.set(name, item)
      if (exported) exports.set(primary ? 'default' : name, name)
    }
  }
  return { declarations, types, exports, css, wrappers }
}

/** 仅沿文件内别名、React 实例渲染方法和已知包装函数查找实现，不调用工厂函数。 */
function resolveRenderer(declaration: Declaration, index: ReturnType<typeof indexFile>) {
  const wrappers: string[] = []
  const seen = new Set<ts.Node>()
  let propsType: ts.TypeNode | undefined
  let node: ts.Node | undefined = declaration
  while (node && !seen.has(node)) {
    seen.add(node)
    if (ts.isFunctionDeclaration(node) || ts.isArrowFunction(node) || ts.isFunctionExpression(node)) {
      return { fn: node, wrappers, propsType: node.parameters[0]?.type ?? propsType }
    }
    if (ts.isClassDeclaration(node)) {
      const fn = node.members.find(
        (member): member is ts.MethodDeclaration =>
          ts.isMethodDeclaration(member) &&
          !!member.body &&
          ts.isIdentifier(member.name) &&
          member.name.text === 'render' &&
          !member.parameters.length &&
          !member.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.StaticKeyword)
      )
      return { fn, wrappers, propsType: classBase(node)?.typeArguments?.[0] ?? propsType }
    }
    if (ts.isVariableDeclaration(node)) {
      if (node.type && ts.isTypeReferenceNode(node.type) && /^(?:React\.)?(?:FC|FunctionComponent|ComponentType)$/u.test(node.type.typeName.getText())) {
        propsType ??= node.type.typeArguments?.[0]
      }
      node = node.initializer
    } else if (ts.isIdentifier(node)) node = index.declarations.get(node.text)
    else if (ts.isCallExpression(node)) {
      const callee = ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : node.expression.getText()
      const wrapper = index.wrappers.get(callee)
      if (!wrapper) break
      wrappers.push(wrapper)
      propsType ??= node.typeArguments?.[wrapper === 'forwardRef' ? 1 : 0]
      node = node.arguments[0]
    } else if (ts.isExportAssignment(node) || ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) {
      node = node.expression
    } else break
  }
  return { fn: undefined, wrappers, propsType }
}

/** 解析简单字符串联合，保留原类型名称，不能证明的取值不作推断。 */
function literalValues(type: ts.TypeNode, types: Types): string[] | undefined {
  const alias = ts.isTypeReferenceNode(type) ? types.get(type.typeName.getText()) : undefined
  const target = alias && ts.isTypeAliasDeclaration(alias) ? alias.type : type
  if (!ts.isUnionTypeNode(target)) return
  const values: string[] = []
  for (const item of target.types) {
    if (!ts.isLiteralTypeNode(item) || !ts.isStringLiteral(item.literal)) return
    values.push(item.literal.text)
  }
  return values
}

/** 展开本文件内的属性、交叉类型和接口继承。外部类型及复杂分支原样列入未解析项。 */
function properties(fn: Renderer, type: ts.TypeNode | undefined, types: Types) {
  const props = new Map<string, Prop>()
  const unresolved = new Set<string>()
  const seen = new Set<ts.Node>()

  /** 同名接口可能循环引用，遇到无法展开的类型时停止在对应分支。 */
  function collect(node: ts.TypeNode | ts.ExpressionWithTypeArguments | ts.InterfaceDeclaration) {
    if (seen.has(node)) {
      unresolved.add(node.getText())
      return
    }
    seen.add(node)
    if (ts.isParenthesizedTypeNode(node)) collect(node.type)
    else if (ts.isIntersectionTypeNode(node)) node.types.forEach(collect)
    else if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) {
      const name = ts.isTypeReferenceNode(node) ? node.typeName : node.expression
      const ref = types.get(name.getText())
      if (!ref || ref.typeParameters?.length || node.typeArguments?.length) unresolved.add(node.getText())
      else collect(ts.isTypeAliasDeclaration(ref) ? ref.type : ref)
    } else if (ts.isTypeLiteralNode(node) || ts.isInterfaceDeclaration(node)) {
      if (ts.isInterfaceDeclaration(node)) {
        for (const base of node.heritageClauses ?? []) base.types.forEach(collect)
      }
      for (const member of node.members) {
        if ((!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) || ts.isComputedPropertyName(member.name)) {
          unresolved.add(member.getText())
          continue
        }
        const name = member.name.text
        const method = ts.isMethodSignature(member)
        const text = method
          ? `(${member.parameters.map((param) => param.getText()).join(', ')}) => ${member.type?.getText() ?? 'unknown'}`
          : member.type?.getText()
        const values = !method && member.type ? literalValues(member.type, types) : undefined
        props.set(name, { name, type: text ?? null, optional: Boolean(member.questionToken), default: null, ...(values && { values }) })
      }
    } else unresolved.add(node.getText())
    seen.delete(node)
  }

  const binding = fn.parameters[0]?.name
  if (type) collect(type)
  else if (binding) unresolved.add('参数未标注属性类型')
  if (binding && ts.isObjectBindingPattern(binding)) {
    for (const item of binding.elements) {
      if (item.dotDotDotToken) continue
      const key = item.propertyName ?? item.name
      if (!ts.isIdentifier(key) && !ts.isStringLiteral(key)) {
        unresolved.add(item.getText())
        continue
      }
      const prop = props.get(key.text) ?? { name: key.text, type: null, optional: null, default: null }
      prop.default = item.initializer?.getText() ?? null
      props.set(key.text, prop)
    }
  }
  return { props: [...props.values()], unresolvedProps: [...unresolved] }
}

/** 样式引用按当前组件归属。动态下标保留原表达式，不能当作确定的 CSS 局部名。 */
function references(body: ts.Node, css: Map<string, string>, classRender: boolean) {
  const styles = new Set<string>()
  const styleReferences: { file: string; local: string | null; dynamic: string | null }[] = []
  let renders = false
  /** 类组件仅认实例 render 直接返回的渲染证据。回调可提供样式引用，不能证明外层渲染。 */
  function visit(node: ts.Node, direct: boolean, returned: boolean) {
    const current = direct && !ts.isFunctionLike(node) && !(classRender && ts.isClassLike(node))
    if (current && returned) {
      if (ts.isJsxElement(node) || ts.isJsxFragment(node) || ts.isJsxSelfClosingElement(node)) renders = true
      if (ts.isCallExpression(node) && /^(?:React\.)?(?:createElement|createPortal)$/u.test(node.expression.getText())) renders = true
    }
    if ((ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) && ts.isIdentifier(node.expression)) {
      const file = css.get(node.expression.text)
      if (file) {
        styles.add(file)
        const key = ts.isPropertyAccessExpression(node) ? node.name : node.argumentExpression
        const local = ts.isPropertyAccessExpression(node) ? node.name.text : ts.isStringLiteralLike(key) ? key.text : null
        styleReferences.push({ file, local, dynamic: local === null ? key.getText() : null })
      }
    }
    ts.forEachChild(node, (child) => visit(child, current, returned || ts.isReturnStatement(node)))
  }
  visit(body, true, !classRender)
  return { renders, styles: [...styles].sort(), styleReferences }
}

export type InspectFile = (source: ts.SourceFile, index: ReturnType<typeof indexFile>) => void
export type UnconfirmedComponent = { name: string; exportName: string; file: string; line: number }

/** 保留标签、嵌套、条件及事件声明的指纹。单个按钮拆为多个操作目标时，即使仍引用原类名也要复核。 */
function renderSignature(body: ts.ConciseBody) {
  const hash = createHash('sha256')
  const printer = ts.createPrinter({ removeComments: true })
  const source = body.getSourceFile()
  function visit(node: ts.Node) {
    if (
      ts.isJsxOpeningElement(node) ||
      ts.isJsxClosingElement(node) ||
      ts.isJsxSelfClosingElement(node) ||
      (ts.isCallExpression(node) && /^(?:React\.)?(?:createElement|createPortal)$/u.test(node.expression.getText()))
    ) {
      hash.update(printer.printNode(ts.EmitHint.Unspecified, node, source)).update('\n')
    }
    ts.forEachChild(node, visit)
  }
  visit(body)
  return hash.digest('hex')
}

/** 共用已核对的语法树。带有组件特征但未能确认渲染的声明单列，不混进已识别组件。 */
export function extractComponents(files: ReadonlyMap<string, string>, issues: string[], inspect?: InspectFile, unconfirmed?: UnconfirmedComponent[]) {
  const components = []
  for (const file of [...files.keys()].sort()) {
    if (!file.startsWith('src/') || !/\.[cm]?[jt]sx?$/u.test(file) || /\.d\.[cm]?ts$/u.test(file)) continue
    const source = ts.createSourceFile(file, files.get(file) ?? '', ts.ScriptTarget.Latest, true)
    const diagnostics = (source as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] }).parseDiagnostics
    if (diagnostics?.length) {
      issues.push(`${file} 存在语法错误，未提取控件（TS${diagnostics[0].code}）`)
      continue
    }
    const index = indexFile(source)
    inspect?.(source, index)
    for (const [exportName, local] of index.exports) {
      if (exportName !== 'default' && !/^[A-Z]/u.test(exportName) && !/^[A-Z]/u.test(local)) continue
      const declaration = index.declarations.get(local)
      if (!declaration) continue
      const line = source.getLineAndCharacterOfPosition(declaration.getStart()).line + 1
      const { fn, wrappers, propsType } = resolveRenderer(declaration, index)
      const refs = fn?.body && references(fn.body, index.css, ts.isMethodDeclaration(fn))
      if (!fn?.body || !refs?.renders) {
        if (wrappers.length || propsType) {
          unconfirmed?.push({ name: local, exportName, file, line })
          issues.push(`${file}:${line} 无法确认 ${exportName} 的渲染实现`)
        }
        continue
      }
      const name = local === 'default' && !ts.isMethodDeclaration(fn) ? (fn.name?.text ?? 'default') : local
      components.push({
        name,
        exportName,
        file,
        line,
        wrappers,
        structure: renderSignature(fn.body),
        ...properties(fn, propsType, index.types),
        styles: refs.styles,
        styleReferences: refs.styleReferences
      })
    }
  }
  return components
}
