import { resolveButtonColors, type ColorLayer, type SkinDefinition, type StyleScene, type SurfaceColors, type SurfaceStyle } from './style-contract.ts'
import type { StylePart, StyleState } from './style-parts.ts'

/** 仓内受信任的组件材质，不是文件格式或第三方 CSS 插件入口。用户设置不能提供声明或选择器。 */
export type SurfaceRule = Readonly<{
  part: string
  css: string
  when?: 'default' | 'light' | 'dark' | 'lite' | 'motion' | 'compact'
}>
export type SurfaceBindings = Readonly<Record<string, string>>
export type SurfaceScopes = Readonly<{ base: string; light: string; dark: string; lite: string; motion?: string }>

function colors(layer: SurfaceColors['light']) {
  return (layer?.foreground ? `color:${layer.foreground};` : '') + (layer?.background ? `background-color:${layer.background};` : '')
}

/** 仅在有覆盖时分开场景。互斥状态让被显式关闭的属性回到 DSH 原生值。 */
export function primaryButtonRules(skin: SkinDefinition): SurfaceRule[] {
  const rules: SurfaceRule[] = []
  const split = skin.rules.some((rule) => rule.part === 'button.surface' && rule.scene === 'dialog.actions' && (!rule.variant || rule.variant === 'primary'))
  for (const scene of split ? ([undefined, 'dialog.actions'] as const) : [undefined]) {
    const part = split ? `button.surface:${scene ?? 'outside'}` : 'button.surface'
    const base = resolveButtonColors(skin, { variant: 'primary', scene })
    const hover = resolveButtonColors(skin, { variant: 'primary', scene, state: 'hover' })
    for (const when of ['light', 'dark'] as const) {
      const normal = colors(base[when])
      const active = colors(hover[when])
      if (normal === active) {
        if (normal) rules.push({ part, when, css: normal })
        continue
      }
      const idle = normal ? `&:not(:hover) {${normal}} @media (hover: none) {${normal}}` : ''
      const feedback = active ? `@media (hover: hover) {&:hover {${active}}}` : ''
      rules.push({ part, when, css: idle + feedback })
    }
  }
  return rules
}

/** 旧式单色声明和分明暗的规则只在此处合流。 */
export function surfaceStyles(skin: SkinDefinition): SurfaceStyle[] {
  return skin.rules.map((rule) => {
    if (!rule.property) return rule
    const layer = rule.property === 'borderColor' ? { border: rule.value } : { background: rule.value }
    return { part: rule.part, state: rule.state, light: layer, dark: layer } as SurfaceStyle
  })
}

type Property = keyof ColorLayer
function declaration(part: StylePart, key: Property, value: string | number, state?: StyleState) {
  if (part === 'context.ring' || part === 'context.track') return `stroke:${value};`
  if (part === 'scroll.thumb') return `--dsh-scrollbar-thumb${state === 'hover' ? '-hover' : ''}:${value};`
  if (part === 'frame.divider' && key === 'background') return `background:linear-gradient(${value},${value}) center/2px 100% no-repeat;`
  if (key === 'radius') return `border-radius:${value}px;`
  if (part === 'composer.surface' && (key === 'decoration' || key === 'border')) return `--dsw-elevation-stroke-color:${value};`
  if (key === 'decoration') {
    if (part === 'file.guide') return `box-shadow:inset 1px 0 ${value};`
    return `box-shadow:inset 0 0 0 1px ${value};`
  }
  if (key === 'border') return `border-color:${value};`
  return `${key === 'foreground' ? 'color' : 'background-color'}:${value};`
}

type Conditions = Partial<Record<StyleState | StyleScene, string>>
const statePriority = ['hover', 'pressed', 'focus', 'disabled', 'invalid', 'busy']
function order(rule: SurfaceStyle) {
  const rank = rule.state ? statePriority.indexOf(rule.state) + 2 : 0
  return (rule.scene ? 32 : 0) + rank * 2 + (rule.variant ? 1 : 0)
}

/** 规则按属性叠加。false 将对应状态排除在前面同属性的规则外，不用 unset 抹掉原生值。 */
export function renderControl(
  part: StylePart,
  selector: string,
  conditions: Conditions,
  rules: readonly SurfaceStyle[],
  scopes: SurfaceScopes,
  properties: Partial<Record<Property, string>> = {}
) {
  const suffix = selector.match(/::[\w-]+$/u)?.[0] ?? ''
  const element = selector.slice(0, selector.length - suffix.length)
  const layers = rules
    .slice()
    .sort((a, b) => order(a) - order(b))
    .map((rule) => {
      const { state, scene } = rule
      const guards: string[] = []
      if (scene) guards.push(conditions[scene]!)
      if (state && part !== 'scroll.thumb') guards.push(conditions[state]!)
      if (conditions.disabled && state !== 'disabled' && state !== 'busy' && state !== 'checked' && state !== 'mixed')
        guards.push(`:not(${conditions.disabled})`)
      if (conditions.invalid && state !== 'invalid') guards.push(`:not(${conditions.invalid})`)
      if (part === 'tag.surface' && !state) guards.push(':not([data-tone="danger"],[data-tone="warning"],[data-tone="success"])')
      if (part === 'status.dot' && !state) guards.push(':not([data-state="error"],[data-state="warning"],[data-state="done"])')
      return { rule, guard: guards.join('') }
    })
  const output: SurfaceRule[] = []
  const bindings: Record<string, string> = {}
  for (const when of ['light', 'dark'] as const) {
    for (const [i, { rule, guard }] of layers.entries()) {
      const grouped = new Map<string, string>()
      for (const key of Object.keys(rule[when] ?? {}) as Property[]) {
        const value = rule[when]?.[key]
        if (value === false || value === undefined) continue
        const exclusions = layers.slice(i + 1).filter((next) => next.rule[when]?.[key] === false && (part !== 'scroll.thumb' || next.rule.state === rule.state))
        if (exclusions.some((next) => !next.guard)) continue
        const keepFocus = key === 'decoration' && rule.state !== 'focus' && conditions.focus === ':focus-visible' ? ':not(:focus-visible)' : ''
        const condition = guard + keepFocus + exclusions.map((next) => `:not(${next.guard})`).join('')
        const css = properties[key] ? `${properties[key]}:${value};` : declaration(part, key, value, rule.state)
        grouped.set(condition, (grouped.get(condition) ?? '') + css)
      }
      for (const [condition, css] of grouped) {
        const key = String(output.length)
        bindings[key] = element + (condition ? `:where(${condition})` : '') + suffix
        output.push({ part: key, when, css: rule.state === 'hover' ? `@media (hover: hover) {${css}}` : css })
      }
    }
  }
  return output.length ? renderSurfaceRules(output, bindings, scopes) : ''
}

// 拆最外层的选择器列表；属性引号、:is()、:not()、:has() 内的逗号不是新目标。
function scopedTargets(scope: string, list: string) {
  let depth = 0,
    quote = '',
    start = 0
  const parts: string[] = []
  const emit = (end: number) => {
    const part = list.slice(start, end).trim()
    if (!part) throw new Error('空组件映射')
    parts.push(part.startsWith(':scope') ? scope + part.slice(6) : `${scope} ${part}`)
  }
  for (let i = 0; i < list.length; i++) {
    const c = list[i]
    if (c === '\\') {
      i++
      continue
    }
    if (quote) {
      if (c === quote) quote = ''
      continue
    }
    if (c === '"' || c === "'") quote = c
    else if (c === '(' || c === '[') depth++
    else if (c === ')' || c === ']') depth--
    else if (!depth && c === ',') {
      emit(i)
      start = i + 1
    }
  }
  emit(list.length)
  return parts.join(',\n')
}

/** 依源顺序将库的部位/状态绑定至一个作用域；未映射不产生猜测性的 CSS。保留用户强制配色。 */
export function renderSurfaceRules(rules: readonly SurfaceRule[], bindings: SurfaceBindings, scopes: SurfaceScopes): string {
  const output: string[] = []
  for (const { part, css, when = 'default' } of rules) {
    if (!Object.hasOwn(bindings, part)) continue
    const scope = when === 'light' || when === 'dark' || when === 'lite' ? scopes[when] : when === 'motion' ? (scopes.motion ?? scopes.base) : scopes.base
    const rule = `${scopedTargets(scope, bindings[part]!)} {${css}}`
    output.push(
      when === 'motion' ? `@media (prefers-reduced-motion: no-preference) {${rule}}` : when === 'compact' ? `@media (max-width: 760px) {${rule}}` : rule
    )
  }
  return `@media (forced-colors: none) {\n${output.join('\n')}\n}`
}
