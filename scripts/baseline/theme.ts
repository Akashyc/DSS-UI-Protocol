import type { StyleRule } from './css.ts'

type Declaration = { value: string; file: string; line: number; selector: string }
type ThemeValue = Declaration & { resolved: string | null; references: string[]; reason?: string }
type Definitions = Map<string, Declaration>

const important = /!\s*important\s*$/iu

/** 只在同一元素上比较声明。明暗属性选择器优先于 body，同权时按样式表的实际加载顺序。 */
function priority({ value, selector }: Declaration) {
  return (important.test(value) ? 2 : 0) + (selector === 'body' ? 0 : 1)
}

/** 按括号配对读取 var()，跳过字符串和转义字符。保留 calc、颜色函数等 CSS 表达式，不模拟浏览器求值。 */
function substitute(value: string, lookup: (name: string) => string | null, depth = 0): string | null {
  if (depth > 64) return null
  const parts = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\\.|(?<![\w-])var\(|[()]/giu
  let result = ''
  let cursor = 0
  let start = 0
  let level = 0
  for (const { 0: part, index } of value.matchAll(parts)) {
    if (part.toLowerCase() === 'var(') {
      if (level === 0) start = index
      level++
      continue
    }
    if (!level) continue
    if (part === '(') level++
    if (part !== ')') continue
    level--
    if (level) continue

    const args = value.slice(start + 4, index)
    const comma = args.indexOf(',')
    const name = (comma < 0 ? args : args.slice(0, comma)).trim()
    if (!/^--[\w-]+$/u.test(name)) return null
    const referenced = lookup(name)
    // 回退分支也可能形成循环引用，两边都要追溯。
    const fallback = comma < 0 ? null : substitute(args.slice(comma + 1).trim(), lookup, depth + 1)
    const text = referenced ?? fallback
    if (text === null) return null
    result += `${value.slice(cursor, start)}${text}`
    if (result.length > 256 * 1024) return null
    cursor = index + 1
  }
  return level ? null : `${result}${value.slice(cursor)}`
}

/** 在变量的声明元素上展开别名，再把计算结果传给子元素。根元素不能反向引用 body 才定义的值。 */
function resolveScope(definitions: Definitions, inherited = new Map<string, ThemeValue>()) {
  const resolved = new Map<string, ThemeValue>()
  const stack: string[] = []
  const cyclic = new Set<string>()

  /** 记录依赖和缺口，循环中的声明即使有内部回退也不能自行恢复。 */
  function resolve(name: string): ThemeValue | undefined {
    const entry = definitions.get(name)
    if (!entry) return inherited.get(name)
    if (resolved.has(name)) return resolved.get(name)
    const index = stack.indexOf(name)
    if (index >= 0) {
      for (const member of stack.slice(index)) cyclic.add(member)
      return
    }
    if (stack.length >= 128) return

    stack.push(name)
    const references = new Set<string>()
    const raw = entry.value.replace(important, '').trim()
    let value = substitute(raw, (key) => {
      references.add(key)
      const dependency = resolve(key)
      for (const ref of dependency?.references ?? []) references.add(ref)
      return dependency?.resolved ?? null
    })
    stack.pop()
    if (/^(inherit|unset)$/iu.test(raw)) value = inherited.get(name)?.resolved ?? null
    if (/^(initial|revert|revert-layer)$/iu.test(raw) || cyclic.has(name)) value = null
    const result: ThemeValue = { ...entry, resolved: value, references: [...references] }
    if (value === null) result.reason = cyclic.has(name) ? '循环引用' : '当前作用域缺少可静态展开的值'
    resolved.set(name, result)
    return result
  }

  for (const name of definitions.keys()) resolve(name)
  return new Map([...inherited, ...resolved])
}

/** 从按客户端加载顺序排列的主题表提取 Windows 默认明暗值，平台特例、媒体查询和局部覆盖仅保留为条件证据。 */
export function extractTheme(sheets: ReadonlyMap<string, readonly StyleRule[]>, issues: string[]) {
  const root: Definitions = new Map()
  const light: Definitions = new Map()
  const dark: Definitions = new Map()
  const conditional: (Declaration & { name: string; atRules: string[] })[] = []
  const scopes = new Map<string, Definitions[]>([
    [':root', [root]],
    ['body', [light, dark]],
    ['body[data-ds-dark-theme]', [dark]],
    ['body:not([data-ds-dark-theme])', [light]]
  ])

  for (const [file, rules] of sheets) {
    for (const { selector, atRules, declarations } of rules) {
      // 兼容 body, body * 这样的共用声明，避免在函数或属性值内部切分选择器。
      const targets = /[()'"]/u.test(selector) ? [selector.trim()] : selector.trim().split(/\s*,\s*/u)
      for (const target of targets) {
        const scope = atRules.length ? undefined : scopes.get(target)
        for (const { property: name, value, line } of declarations) {
          if (!name.startsWith('--')) continue
          const entry = { file, line, selector: target, value }
          if (!scope) {
            conditional.push({ name, ...entry, atRules })
            continue
          }
          for (const definitions of scope) {
            const existing = definitions.get(name)
            if (!existing || priority(existing) <= priority(entry)) definitions.set(name, entry)
          }
        }
      }
    }
  }

  const parent = resolveScope(root)
  const lightValues = resolveScope(light, parent)
  const darkValues = resolveScope(dark, parent)
  const names = new Set([...lightValues.keys(), ...darkValues.keys()])
  if (!names.size) issues.push('未找到可静态识别的主题变量')
  const tokens = [...names].sort().map((name) => ({ name, light: lightValues.get(name) ?? null, dark: darkValues.get(name) ?? null }))
  return { tokens, conditional }
}
