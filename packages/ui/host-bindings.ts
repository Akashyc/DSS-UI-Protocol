import type { SurfaceBindings } from './component-surfaces.ts'

/** 交付数据只含身份、单个类名和可用词元。控件关系、选择器和行为由皮肤源码定义。 */
export type HostMapping = Readonly<{
  schemaVersion: 1
  fingerprint: string
  skinId: string
  skinVersion: string
  parts: Readonly<Record<string, string | null>>
  tokens: readonly string[]
}>

const missing = '\0'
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

/** 原生按钮和模型编辑器各自确认身份。排除危险操作所需的类缺失时，仅停用对应实现。 */
export function primaryButtonBindings(classes: {
  button: string
  primary: string
  editorActions: string
  primaryButton: string
  connectorDanger: string
  pluginDanger: string
  modalFooter: string
}): SurfaceBindings {
  const { button, primary, editorActions, primaryButton, connectorDanger, pluginDanger, modalFooter } = classes
  const targets: string[] = []
  if ([button, primary, connectorDanger, pluginDanger].every(isHostClass)) {
    targets.push(`${classSelector(button)}${classSelector(primary)}:not(${classSelector(connectorDanger)},${classSelector(pluginDanger)})`)
  }
  if (isHostClass(editorActions) && isHostClass(primaryButton)) {
    targets.push(`${classSelector(editorActions)} > ${classSelector(primaryButton)}`)
  }
  if (!targets.length) return {}
  const enabled = `button:is(${targets.join(',')}):not(:disabled,[aria-disabled="true"],[aria-pressed],[role]:not([role="button"]),.danger)`
  const bindings: Record<string, string> = { 'button.surface': enabled }
  if (isHostClass(modalFooter)) {
    const footer = classSelector(modalFooter)
    bindings['button.surface:outside'] = `${enabled}:not(${footer} *)`
    bindings['button.surface:dialog.actions'] = `${footer} ${enabled}`
  }
  return bindings
}

/** 只处理皮肤自己组装的选择器。正向条件保留独立备选，排除条件缺失时整支退出，不能放宽 :not。 */
function prune(selector: string) {
  if (!selector.includes(missing)) return selector
  let index = 0
  function list(positive: boolean): string {
    const branches: string[] = []
    let branch = ''
    let failed = false
    while (index <= selector.length) {
      const char = selector[index++]
      if (!char || char === ',' || char === ')') {
        if (!branch.includes(missing)) branches.push(branch)
        else failed = true
        if (char !== ',') break
        branch = ''
      } else if (char === '(') {
        const clean = list(positive && /:(?:is|where|has)$/u.test(branch))
        branch += clean ? `(${clean})` : missing
      } else {
        branch += char
        if (char === '\\') branch += selector[index++]
        if (char === '"' || char === "'") {
          while (index < selector.length) {
            const quoted = selector[index++]
            branch += quoted
            if (quoted === '\\') branch += selector[index++]
            else if (quoted === char) break
          }
        }
      }
    }
    return failed && !positive ? '' : branches.join(',')
  }
  return list(true)
}

/** 按一款皮肤的一次映射生成查询和样式，缺项不会退回已失效的编译名。 */
export function createHostBindings(mapping: HostMapping, skinId: string, mappingVersion?: string) {
  if (
    mapping?.schemaVersion !== 1 ||
    (mappingVersion !== undefined && !/^[a-f0-9]{64}$/u.test(mappingVersion)) ||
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
  const classes = new Map<string, string>()
  for (const [id, name] of Object.entries(mapping.parts)) {
    if (!identifier.test(id) || !(name === null || isHostClass(name))) throw new Error('无效的宿主部位或编译名')
    if (name) classes.set(id, classSelector(name))
  }
  const tokens = new Set(mapping.tokens)

  /** 多个模块可在同一处独立使用，组合作用的部位在皮肤声明中明确配对。 */
  function part(...ids: string[]) {
    // 先保留缺口。是否能去掉单支要等外层的 :not 等条件组装完成才能判断。
    const selectors = ids.map((id) => classes.get(id) ?? missing)
    return selectors.length > 1 ? `:is(${selectors.join(',')})` : (selectors[0] ?? missing)
  }

  /** 只把仍有目标的规则交给渲染器。 */
  function bindings(table: SurfaceBindings): SurfaceBindings {
    const result: Record<string, string> = {}
    for (const [key, template] of Object.entries(table)) {
      const selector = prune(template)
      if (selector) result[key] = selector
    }
    return result
  }

  return {
    version: JSON.stringify([mapping.schemaVersion, mapping.fingerprint, mappingVersion, mapping.skinVersion, mapping.parts, mapping.tokens]),
    part,
    bindings,
    selector: prune,
    token: (name: string) => tokens.has(name)
  }
}

export type HostBindings = ReturnType<typeof createHostBindings>
