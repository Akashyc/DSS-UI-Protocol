export type StyleRule = {
  selector: string
  atRules: string[]
  line: number
  declarations: { property: string; value: string; line: number }[]
}

/** 只在字符串、注释、函数和属性选择器之外切分规则，保留原文件行号。 */
function* segments(css: string) {
  const closing: string[] = []
  let quote = ''
  let line = 1
  let start = 0
  let text = ''
  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    if (ch === '\n') line++
    if (!quote && css.startsWith('/*', i)) {
      const end = css.indexOf('*/', i + 2)
      if (end < 0) throw new Error(`第 ${line} 行的注释没有结束`)
      line += css.slice(i, end).split('\n').length - 1
      i = end + 1
      text += ' '
      continue
    }
    if (!start && !/\s/u.test(ch)) start = line
    if (ch === '\\') {
      if (css[i + 1] === '\n') line++
      text += css.slice(i, i + 2)
      i++
      continue
    }
    if (quote) {
      if (ch === quote) quote = ''
    } else if (ch === '"' || ch === "'") quote = ch
    else if (ch === '(' || ch === '[') closing.push(ch === '(' ? ')' : ']')
    else if (ch === ')' || ch === ']') {
      if (closing.pop() !== ch) throw new Error(`第 ${line} 行的括号不匹配`)
    } else if (!closing.length && '{};'.includes(ch)) {
      yield { text: text.trim(), line: start || line, ending: ch }
      text = ''
      start = 0
      continue
    }
    text += ch
  }
  if (quote || closing.length || text.trim()) throw new Error(`第 ${start || line} 行的样式不完整`)
}

/** 解析 DSH 随包 CSS 的平铺规则及条件块。遇到未知结构整张表留待核对，避免把嵌套规则当默认值。 */
export function parseCss(css: string) {
  const rules: StyleRule[] = []
  const atRules: string[] = []
  let current: StyleRule | undefined
  for (const { text, line, ending } of segments(css)) {
    if (ending === '{') {
      if (!text || current) throw new Error(`第 ${line} 行的选择器为空或存在嵌套规则`)
      if (/^@position-try\s+--/iu.test(text)) {
        // 备用定位块中直接放声明，没有自己的选择器。保留条件，避免把整个文件判为无效。
        current = { selector: '', atRules: [...atRules, text], line, declarations: [] }
      } else if (text.startsWith('@') && !/^@(?:font-face|property|page)\b/u.test(text)) {
        atRules.push(text)
      } else {
        current = { selector: text, atRules: [...atRules], line, declarations: [] }
      }
      continue
    }
    if (text && !(text.startsWith('@') && ending === ';')) {
      const separator = text.indexOf(':')
      if (!current || separator < 1) throw new Error(`第 ${line} 行的声明缺少选择器或属性名`)
      current.declarations.push({ property: text.slice(0, separator).trim(), value: text.slice(separator + 1).trim(), line })
    }
    if (ending === '}') {
      if (current) {
        if (!current.selector.startsWith('@') && !atRules.some((at) => /^@(?:-\w+-)?keyframes\b/u.test(at))) rules.push(current)
        current = undefined
      } else if (!atRules.pop()) throw new Error(`第 ${line} 行多余的结束括号`)
    }
  }
  if (current || atRules.length) throw new Error('样式块没有结束')
  return rules
}

/** 只取选择器中的局部类，忽略属性值和 :global(...)，不从声明或动画名称推断类名。 */
export function selectorClasses(rules: readonly StyleRule[]) {
  const names = new Set<string>()
  for (const { selector } of rules) {
    const local = selector.replace(/\[(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\]"'])*\]/gu, '').replace(/:global\((?:[^()]|\([^()]*\))*\)/gu, '')
    // 客户端的原始类名可能以“连字符 + 数字”开头。只解码类名内部的转义，保留选择器原文。
    for (const match of local.matchAll(/\.((?!\d)(?:[\w-]|\\[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?)+)/giu)) {
      const name = match[1].replace(/\\([\da-f]{1,6})(?:\r\n|[ \t\n\r\f])?/giu, (_, hex: string) => {
        const code = Number.parseInt(hex, 16)
        return code > 0 && code <= 0x10ffff && (code < 0xd800 || code > 0xdfff) ? String.fromCodePoint(code) : '\ufffd'
      })
      names.add(name)
    }
  }
  return names
}

/** 保留引用名，具体数值由主题表说明，运行时回退值仍在规则原文中。 */
export function tokenNames(rules: readonly StyleRule[]) {
  const names = new Set<string>()
  for (const rule of rules) {
    for (const { value } of rule.declarations) {
      for (const match of value.matchAll(/\bvar\(\s*(--[\w-]+)/gu)) names.add(match[1])
    }
  }
  return [...names].sort()
}
