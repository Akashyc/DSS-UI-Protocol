/** 外观引擎只需提供宿主已有的主题和模块服务。 */
export type SkinHost = {
  theme: { overrideTokens(source: string, values: Record<string, { light: string; dark: string }>): () => void }
  modules: { activeRecords(): Iterable<{ ownerId: string }> }
}

/** 交付数据只含身份、单个类名和可用词元。控件关系、选择器和排除条件由协议维护。 */
export type HostMapping = Readonly<{
  schemaVersion: 1
  fingerprint: string
  skinId: string
  skinVersion: string
  parts: Readonly<Record<string, string | null>>
  tokens: readonly string[]
}>

const identifier = /^[A-Za-z][\w-]*\.[\w-]+$/u

/** 仅允许单个 CSS 类名。数字开头以及连字符后的首位数字需要 CSS 转义。 */
export function isHostClass(value: unknown): value is string {
  return typeof value === 'string' && /^[\w-]+$/u.test(value) && value !== '-'
}

export function classSelector(name: string) {
  return `.${name.replace(/^(-?)(\d)/u, '$1\\3$2 ')}`
}

// 属性、字符串和 :global 中的点号不代表这个模块的局部类。
export const selectorTokens =
  /\[(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\]"'])*\]|:global\((?:[^()]|\([^()]*\))*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\.(?!\d)(?:[\w-]|\\[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?)+|\\.|[^[(,)."'\\:]+|./gisu

/** 按最外层逗号拆分。媒体条件、祖先、同级关系和状态都参与比较，忽略编译器生成的前缀和声明值。 */
type Selectors = Iterable<{ selector: string; scope?: string }>
function classProfiles(rules: Selectors) {
  const profiles = new Map<string, { selector: string; branches: Set<string> } | null>()
  for (const { selector, scope = '' } of rules) {
    const members = new Set<Set<string>>()
    let branch = ''
    let depth = 0
    for (const [text] of `${selector},`.matchAll(selectorTokens)) {
      if (text === '(') depth++
      if (text === ')') depth--
      if (text === ',' && !depth) {
        for (const member of members) member.add(scope + branch.trim())
        members.clear()
        branch = ''
      } else if (text.startsWith('.') && text.length > 1) {
        const split = text.lastIndexOf('_')
        if (split <= 1) {
          branch += text
          continue
        }
        const key = text.slice(split + 1)
        const entry = profiles.get(key)
        if (entry === undefined) profiles.set(key, { selector: text, branches: new Set() })
        else if (entry?.selector !== text) profiles.set(key, null)
        const current = profiles.get(key)
        if (current) members.add(current.branches)
        branch += `.@${key}`
      } else branch += text
    }
  }
  return profiles
}

/** 只认同一文件中唯一且结构一致的局部类。两边使用同一浏览器解析，避免 CSS 序列化差异。 */
export function rematchClasses(expected: Selectors, actual: Selectors) {
  const before = classProfiles(expected)
  const after = classProfiles(actual)
  return (key: string, value: string) => {
    const original = before.get(key)
    const current = after.get(key)
    if (!original || !current || original.selector !== classSelector(value) || original.branches.size !== current.branches.size) return
    for (const branch of original.branches) if (!current.branches.has(branch)) return
    return current.selector
  }
}

/** 整批更新和复用已保存的映射时均检查结构与归属。 */
export function assertHostMapping(mapping: HostMapping, skinId: string) {
  if (
    mapping?.schemaVersion !== 1 ||
    mapping.skinId !== skinId ||
    typeof mapping.fingerprint !== 'string' ||
    !/^[a-f0-9]{64}$/u.test(mapping.fingerprint) ||
    typeof mapping.skinVersion !== 'string' ||
    !/^[a-f0-9]{64}$/u.test(mapping.skinVersion) ||
    !mapping.parts ||
    typeof mapping.parts !== 'object' ||
    Array.isArray(mapping.parts) ||
    !Array.isArray(mapping.tokens) ||
    !mapping.tokens.every((token) => typeof token === 'string' && /^--dsw-[\w-]+$/u.test(token))
  )
    throw new Error('宿主皮肤映射无效')
  for (const [id, name] of Object.entries(mapping.parts)) {
    if (!identifier.test(id) || !(name === null || isHostClass(name))) throw new Error('无效的宿主部位或编译名')
  }
}
