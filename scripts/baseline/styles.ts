import type { extractClient } from './client.ts'
import { parseCss, selectorClasses, tokenNames, type StyleRule } from './css.ts'
import { extractTheme } from './theme.ts'

type Client = ReturnType<typeof extractClient>
type Sheets = Map<string, StyleRule[]>

/** 确认到具体文件再解析，单张损坏的样式表不能污染其余文件。 */
function readRules(path: string, css: string, issues: string[]) {
  try {
    return parseCss(css)
  } catch (error) {
    issues.push(`${path} 无法静态解析（${error instanceof Error ? error.message : '未知结构'}）`)
    return null
  }
}

/** 必须同时有源码局部类、客户端字符串映射、同路径编译选择器，且双方唯一。 */
function pairClasses(source: StyleRule[], compiled: StyleRule[], maps: Client['maps']) {
  const actual = selectorClasses(compiled)
  const locals = selectorClasses(source)
  const names = new Map<string, Set<string>>()
  const links = [...locals].sort().map((local) => {
    const candidates = maps.flatMap(({ entries, ...location }) => {
      const className = entries.get(local)
      if (!className || !actual.has(className)) return []
      const owners = names.get(className) ?? new Set<string>()
      owners.add(local)
      names.set(className, owners)
      return [{ className, ...location }]
    })
    return { local, candidates }
  })
  return links.map(({ local, candidates }) => {
    const only = candidates.length === 1 && names.get(candidates[0].className)?.size === 1
    return { local, className: only ? candidates[0].className : null, candidates }
  })
}

/** 按宿主资源表的完整路径核对模块。保留原始选择器、媒体条件及声明，避免把 :not(:disabled) 误记成禁用态。 */
export function extractStyles(files: ReadonlyMap<string, string>, client: Client, issues: string[]) {
  const modules = []
  const originals: Sheets = new Map()
  const compiled: Sheets = new Map()
  for (const [file, items] of client.sheets) {
    if (!files.has(file)) issues.push(`${file} 有客户端资源，但未提供已核对的源码`)
    if (items.length !== 1) {
      issues.push(`${file} 对应 ${items.length} 份客户端样式，无法唯一确认`)
      continue
    }
    const { text, assetUrls } = items[0]
    if (assetUrls && !file.endsWith('.module.css')) {
      issues.push(`${file} 含运行时素材地址，不能作为静态主题值`)
      continue
    }
    if (text !== null) {
      const rules = readRules(`${items[0].file} → ${file}`, text, issues)
      if (rules) compiled.set(file, rules)
    }
  }

  // 单边缺少源码时仍记录当前客户端的样式表，不能拿历史同名模块补齐局部类。
  for (const file of new Set([...files.keys(), ...client.sheets.keys()])) {
    if (!file.startsWith('src/') || !file.endsWith('.css')) continue
    const text = files.get(file)
    const source = text === undefined ? null : readRules(file, text, issues)
    if (source) originals.set(file, source)
    if (!client.sheets.has(file) && (file.endsWith('.module.css') || source?.length)) issues.push(`${file} 缺少同路径客户端样式`)
    if (!file.endsWith('.module.css')) continue
    const rules = source ?? []
    const clientRules = compiled.get(file) ?? []
    const classes = pairClasses(rules, clientRules, client.maps)
    const missing = classes.filter((item) => !item.candidates.length)
    const ambiguous = classes.filter((item) => item.candidates.length && !item.className)
    if (missing.length) issues.push(`${file} 有 ${missing.length} 个局部类缺少编译映射或选择器`)
    if (ambiguous.length) issues.push(`${file} 有 ${ambiguous.length} 个局部类存在多重对应`)
    const resources = client.sheets.get(file) ?? []
    modules.push({
      file,
      compiled: resources.map(({ file, line, column, assetUrls }) => ({ file, line, column, assetUrls })),
      classes,
      tokens: tokenNames(rules),
      rules,
      hasSource: source !== null,
      compiledRules: compiled.get(file) ?? null,
      selectors: clientRules.filter((rule) => rule.selector).map(({ selector, atRules }) => ({ selector, atRules }))
    })
  }
  return { modules, originals, compiled }
}

/** 用客户端资源顺序应用默认主题。源码值与客户端值分别保留，不把平台条件、局部覆盖当默认值。 */
export function themeValues({ originals, compiled }: ReturnType<typeof extractStyles>, issues: string[]) {
  const source: Sheets = new Map()
  const actual: Sheets = new Map()
  for (const [file, rules] of compiled) {
    if (!file.startsWith('src/styles/') || file.endsWith('.module.css')) continue
    const original = originals.get(file)
    if (original) source.set(file, original)
    actual.set(file, rules)
  }
  // 只有源码的主题表没有可信的加载次序，留作证据，不覆盖已核实的默认值。
  const sourceOnly = [...originals]
    .filter(([file]) => file.startsWith('src/styles/') && !file.endsWith('.module.css') && !compiled.has(file))
    .map(([file, rules]) => ({
      file,
      variables: rules.flatMap(({ selector, atRules, declarations }) =>
        declarations.filter(({ property }) => property.startsWith('--')).map((decl) => ({ selector, atRules, ...decl }))
      )
    }))
    .filter(({ variables }) => variables.length)
  const theme = extractTheme(source, issues)
  const client = extractTheme(actual, issues)
  const compiledTokens = new Map(client.tokens.map((token) => [token.name, token]))
  const tokens = theme.tokens.map((item) => {
    const match = compiledTokens.get(item.name)
    compiledTokens.delete(item.name)
    return { ...item, compiled: { light: match?.light?.resolved ?? null, dark: match?.dark?.resolved ?? null } }
  })
  if (compiledTokens.size) issues.push('客户端含无法对应到源码的默认主题变量')
  return { tokens, conditional: theme.conditional, compiledConditional: client.conditional, sourceOnly, compiledOnly: [...compiledTokens.values()] }
}
