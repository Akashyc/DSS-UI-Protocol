import { resolveButtonColors, type SkinDefinition, type SurfaceColors } from './style-contract.ts'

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
