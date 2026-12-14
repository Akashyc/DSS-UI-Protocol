import ts from 'typescript'

type Location = { file: string; line: number; column: number }
type Sheet = Location & { text: string | null; assetUrls: number }
type ClassMap = Location & { symbol: string; entries: Map<string, string> }
type ClientExport = Location & { name: string; local: string | null }

/** 元数据只允许静态对象和直接返回字面量的函数，绝不求值客户端表达式。 */
function literal(node: ts.Expression | undefined) {
  if (node && (ts.isArrowFunction(node) || ts.isFunctionExpression(node))) {
    const body = node.body
    if (ts.isBlock(body)) {
      const first = body.statements[0]
      if (body.statements.length !== 1 || !ts.isReturnStatement(first)) return
      node = first.expression
    } else node = body
  }
  while (node && ts.isParenthesizedExpression(node)) node = node.expression
  return node
}

/** 只在 url() 内跳过宿主素材地址。动态选择器、任意函数和运行时条件均保留为未知。 */
function sheetText(node: ts.Expression | undefined) {
  let body = literal(node)
  if (!body) return
  if (ts.isStringLiteralLike(body)) return { text: body.text, assetUrls: 0 }
  if (!node || (!ts.isArrowFunction(node) && !ts.isFunctionExpression(node))) return
  const context = node.parameters[0]?.name
  if (!context || !ts.isIdentifier(context)) return
  const parts: ts.Expression[] = []
  while (ts.isBinaryExpression(body) && body.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    parts.push(body.right)
    body = body.left
  }
  parts.push(body)
  parts.reverse()
  let text = ''
  let assetUrls = 0
  for (const [i, part] of parts.entries()) {
    if (ts.isStringLiteralLike(part)) {
      text += part.text
      continue
    }
    const next = parts[i + 1]
    if (!ts.isCallExpression(part) || !ts.isPropertyAccessExpression(part.expression)) return
    const callee = part.expression
    if (!ts.isIdentifier(callee.expression) || callee.expression.text !== context.text || callee.name.text !== 'asset') return
    if (part.arguments.length !== 1 || !ts.isStringLiteralLike(part.arguments[0])) return
    if (!/(?:^|[^\w-])url\(\s*$/iu.test(text) || !next || !ts.isStringLiteralLike(next) || !/^\s*\)/u.test(next.text)) return
    // 保留 url() 的边界即可分析选择器，不记录路径，也不调用 asset。
    assetUrls++
  }
  return { text, assetUrls }
}

/** 静态字段的键必须明确。属性展开、计算键及重复键不能用最后一个值覆盖。 */
function fields(node: ts.Expression | undefined) {
  if (!node || !ts.isObjectLiteralExpression(node)) return
  const result = new Map<string, ts.Expression>()
  for (const prop of node.properties) {
    if (!ts.isPropertyAssignment(prop) || (!ts.isIdentifier(prop.name) && !ts.isStringLiteral(prop.name))) return
    const key = prop.name.text
    if (result.has(key)) return
    result.set(key, prop.initializer)
  }
  return result
}

/** 只接受编译器标为 CSS 模块的静态对照表，排除翻译表等普通对象。后续还须在同包同路径的样式中找到值。 */
function classMap(node: ts.VariableDeclaration) {
  if (!ts.isIdentifier(node.name) || !/_module_css(?:_|$)/u.test(node.name.text)) return
  const pairs = fields(node.initializer)
  if (!pairs?.size) return
  const entries = new Map<string, string>()
  for (const [key, value] of pairs) {
    if (!ts.isStringLiteralLike(value) || !/^[\w-]+$/u.test(value.text)) return
    entries.set(key, value.text)
  }
  return { symbol: node.name.text, entries }
}

/** 只承认当前包入口工厂顶层的 exports 赋值。分片私有导出不据此升级为可接入的插件控件。 */
function exported(node: ts.Statement) {
  if (!ts.isExpressionStatement(node) || !ts.isBinaryExpression(node.expression)) return
  const { left, operatorToken, right } = node.expression
  if (
    operatorToken.kind !== ts.SyntaxKind.EqualsToken ||
    !ts.isPropertyAccessExpression(left) ||
    !ts.isIdentifier(left.expression) ||
    left.expression.text !== 'exports'
  )
    return
  return { name: left.name.text, local: ts.isIdentifier(right) ? right.text : null }
}

/** 对照 DSH 注册包名读取工厂和样式资源，跨分片保留所有候选，不用文件名拼接编译类。 */
export function extractClient(name: string, entry: string | null, files: ReadonlyMap<string, string>, issues: string[]) {
  const sheets = new Map<string, Sheet[]>()
  const maps: ClassMap[] = []
  const exports: ClientExport[] = []
  let main = false

  for (const [file, text] of files) {
    if (!file.startsWith('lib/') || !/\.[cm]?js$/u.test(file)) continue
    if (file !== entry && !text.includes('stylesheets') && !text.includes('module_css')) continue
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS)
    const diagnostics = (source as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] }).parseDiagnostics
    if (diagnostics?.length) {
      issues.push(`${file} 存在语法错误，未采用客户端映射（TS${diagnostics[0].code}）`)
      continue
    }
    /** 客户端常被压缩为一行，列号和行号均从 1 开始。 */
    function where(node: ts.Node): Location {
      const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source))
      return { file, line: line + 1, column: character + 1 }
    }
    for (const statement of source.statements) {
      if (!ts.isExpressionStatement(statement) || !ts.isCallExpression(statement.expression)) continue
      const call = statement.expression
      if (!/^(?:(?:window|globalThis)\.)?__ModuleLoader__\.load$/u.test(call.expression.getText(source))) continue
      const registration = fields(call.arguments[0])
      const id = registration?.get('id')
      if (!registration || !id || !ts.isStringLiteralLike(id) || id.text !== name) {
        issues.push(`${file} 的客户端注册信息无法归属当前包`)
        continue
      }
      const factory = registration.get('factory')
      const isMain = file === entry && !registration.has('chunk')
      if (factory && (ts.isArrowFunction(factory) || ts.isFunctionExpression(factory)) && ts.isBlock(factory.body)) {
        if (isMain) main = true
        for (const item of factory.body.statements) {
          if (ts.isVariableStatement(item)) {
            for (const decl of item.declarationList.declarations) {
              const map = classMap(decl)
              if (map) maps.push({ ...map, ...where(decl) })
            }
          }
          if (isMain) {
            const exp = exported(item)
            if (exp) exports.push({ ...exp, ...where(item) })
          }
        }
      } else issues.push(`${file} 的客户端工厂无法静态解析`)

      if (!registration.has('meta')) continue
      const meta = fields(literal(registration.get('meta')))
      if (meta && !meta.has('stylesheets')) continue
      const styles = fields(meta?.get('stylesheets'))
      if (!styles) {
        issues.push(`${file} 未能静态读取样式资源表`)
        continue
      }
      for (const [path, node] of styles) {
        if (!path.startsWith('src/') || !path.endsWith('.css')) continue
        const css = sheetText(fields(node)?.get('text'))
        if (!css) issues.push(`${file} 的 ${path} 含动态样式或未知资源结构`)
        const candidates = sheets.get(path) ?? []
        candidates.push({ ...where(node), text: css?.text ?? null, assetUrls: css?.assetUrls ?? 0 })
        sheets.set(path, candidates)
      }
    }
  }
  if (entry && !main) issues.push(`${entry} 未找到可确认的客户端入口工厂`)
  return { sheets, maps, exports }
}
