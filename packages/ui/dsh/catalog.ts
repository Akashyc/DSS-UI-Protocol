import { renderControl, renderSurfaceRules, surfaceStyles } from '../component-surfaces.ts'
import { classSelector, isHostClass, type HostMapping } from '../host-bindings.ts'
import type { SkinDefinition, SurfaceStyle, StylePart } from '../style-contract.ts'
import { drawingTargets, exclusions, type DrawingNeeds } from './drawing.ts'
import { modules, type Module, type ModuleRef } from './modules.ts'
import { targets, type Target } from './targets.ts'

export const themeColors = { foreground: '--dsw-alias-label-primary', background: '--dsw-alias-bg-base' }
const scopes = { base: 'body', light: ':root body:not([data-ds-dark-theme])', dark: ':root body[data-ds-dark-theme]', lite: 'body' }

function rulesFor([, part, , states, variant]: Target, rules: SurfaceStyle[], global: SkinDefinition['global']) {
  const active = rules.filter((rule) => rule.part === part && (!rule.variant || rule.variant === variant) && (!rule.state || states?.[rule.state]))
  // 共用状态先于专属差异，避免同一部位落到两个选择器，或由作者的书写顺序决定结果。
  if (part === 'composer.action') {
    active.unshift(
      ...rules.filter((rule) => rule.part === 'button.surface' && !rule.variant && !rule.scene && (rule.state === 'focus' || rule.state === 'disabled'))
    )
  }
  if (part === 'model.provider') active.unshift(...rules.filter((rule) => rule.part === 'menu.group'))
  if (global && variant === 'primary') active.unshift({ part: 'button.surface', ...global })
  return active
}

const motionParts = {
  'button.surface': 'button',
  'icon.button': 'button',
  'composer.action': 'button',
  'select.trigger': 'button',
  'input.surface': 'input',
  'composer.surface': 'input',
  'switch.track': 'track',
  'switch.thumb': 'thumb',
  'tabs.indicator': 'tabs',
  'segment.indicator': 'tabs',
  'menu.surface': 'menu',
  'dialog.surface': 'panel',
  'dialog.mask': 'mask',
  'toast.surface': 'toast',
  'sidebar.surface': 'rail'
} as const satisfies Partial<Record<StylePart, string>>

export type MotionBinding = { slot: (typeof motionParts)[keyof typeof motionParts] | 'layout' | 'column' | 'rows'; selector: string; requires: string[] }
function motionPart(part: StylePart) {
  return Object.hasOwn(motionParts, part) ? motionParts[part as keyof typeof motionParts] : undefined
}

/** 渲染时解析登记过的局部名。升级审阅只重放名字，不导入或执行作者代码。 */
export function drawingNeeds(skin: SkinDefinition, saved?: DrawingNeeds) {
  if (!skin.drawing && saved === undefined) return
  const parts = new Set<string>()
  const tokens = new Set<string>()
  function request(id: string) {
    const [module, key] = id.split('.')
    if (!/^[\w-]+\.[\w-]+$/u.test(id) || !Object.hasOwn(modules, module) || !Object.hasOwn(modules[module as Module].parts, key))
      throw new TypeError(`drawing 未登记部位 ${id}`)
    parts.add(id)
    return `.${module}_${key}`
  }
  function token(name: string) {
    if (!/^--dsw-[\w-]+$/u.test(name)) throw new TypeError(`drawing 主题变量无效 ${name}`)
    tokens.add(name)
    return true
  }
  if (saved !== undefined) {
    if (!Array.isArray(saved.parts) || !Array.isArray(saved.tokens)) throw new TypeError('drawing 索引无效')
    saved.parts.forEach(request)
    saved.tokens.forEach(token)
  } else {
    const result = skin.drawing!.render(drawingTargets(request, token))
    if (!result || typeof result.css !== 'string') throw new TypeError('drawing.render 必须返回包含 CSS 字符串的 { css }')
    if (result.mount !== undefined && typeof result.mount !== 'function') throw new TypeError('drawing.render 返回的 mount 必须是函数')
  }
  if (!parts.size) throw new TypeError('drawing 需声明至少一个官方部位')
  return { parts: [...parts], tokens: [...tokens] }
}

/** 用相同的渲染路径收集依赖。预览编译模块，升级检查只核对实际使用的局部类和变量。 */
export function skinRequirements(skin: SkinDefinition, saved?: DrawingNeeds) {
  const requested: Record<string, ModuleRef> = {}
  const uses: Record<string, string[]> = {}
  function use(id: string, part: string) {
    const list = (uses[id] ??= [])
    if (!list.includes(part)) list.push(part)
  }
  const parts: Record<string, string> = {}
  for (const [name, sheet] of Object.entries(modules)) {
    for (const key of Object.keys(sheet.parts)) parts[`${name}.${key}`] = key
  }
  const { sheets, drawing } = prepareStyles(skin, { parts, tokens: Object.values(themeColors) }, false, use, saved)
  for (const { name, owner, file, classes } of sheets) {
    const signatures = modules[name as Module].parts
    requested[name] = { package: owner, file, parts: Object.fromEntries(classes.map(({ key }) => [key, signatures[key]])) }
  }
  return { modules: requested, tokens: Object.keys(uses).filter((key) => key.startsWith('--')), uses, ...(drawing && { drawing }) }
}

type Sheet = { name: string; owner: string; file: string; classes: { key: string; value: string; exclusion: boolean }[] }
type Block = { requires: string[]; css: string }
type Style = Block & { fallbacks?: Block[] }

/** 选择器只来自公共适配表。一个目标缺少条件时停用该目标，其他模块仍可工作。 */
export function prepareStyles(
  skin: SkinDefinition,
  mapping: Pick<HostMapping, 'parts' | 'tokens'>,
  preview = false,
  use?: (id: string, part: string) => void,
  saved?: DrawingNeeds
) {
  const overrides: Record<string, { light: string; dark: string }> = {}
  const styles: Style[] = []
  for (const key of ['foreground', 'background'] as const) {
    const light = skin.global?.light?.[key]
    const dark = skin.global?.dark?.[key]
    const token = themeColors[key]
    if (!mapping.tokens.includes(token)) continue
    if (light || dark) use?.(token, `global.${key}`)
    if (!preview && light && dark) overrides[token] = { light, dark }
    else
      for (const when of ['light', 'dark'] as const) {
        const value = skin.global?.[when]?.[key]
        if (value) styles.push({ requires: [], css: renderSurfaceRules([{ part: token, when, css: `${token}:${value};` }], { [token]: ':scope' }, scopes) })
      }
  }

  const rules = surfaceStyles(skin)
  const sheets = new Map<string, Sheet>()
  const bindings: MotionBinding[] = []
  function requireSheet(ids: Set<string>, part: string) {
    if (preview) return
    for (const id of ids) {
      use?.(id, part)
      const [alias, key] = id.split('.')
      const ref = modules[alias as Module]
      let sheet = sheets.get(alias)
      if (!sheet) {
        sheet = { name: alias, owner: ref.package, file: ref.file, classes: [] }
        sheets.set(alias, sheet)
      }
      if (!sheet.classes.some((entry) => entry.key === key)) sheet.classes.push({ key, value: mapping.parts[id]!, exclusion: exclusions.includes(id) })
    }
  }
  function local(requires: Set<string>, id: string) {
    requires.add(id)
    const value = mapping.parts[id]
    return isHostClass(value) ? classSelector(value) : ''
  }
  function resolveSelector(name: string, requires: Set<string>, text: string) {
    return name === 'Preview' ? text : text.replace(/\.([a-zA-Z_][\w-]*)/gu, (_, key) => local(requires, `${name}.${key}`))
  }
  if (skin.motion) {
    for (const [slot, name, template] of [
      ['layout', 'AppFrame', '.frame'],
      ['column', 'AppFrame', '.frame > .sidebarCol'],
      ['rows', 'AnimatedRows', '.exits[aria-hidden="true"]']
    ] as const) {
      const requires = new Set<string>()
      const selector = resolveSelector(name, requires, template)
      if ([...requires].some((id) => !isHostClass(mapping.parts[id]))) continue
      bindings.push({ slot, selector, requires: [...requires] })
      requireSheet(requires, `motion.${slot}`)
    }
  }
  for (const target of targets) {
    const [name, part, template, states, variant] = target
    if (name === 'Preview' && !preview) continue
    const active = rulesFor(target, rules, skin.global)
    const slot = skin.motion && motionPart(part)
    if (!active.length && !slot) continue
    const requires = new Set<string>()
    const resolve = (text: string) => resolveSelector(name, requires, text)
    let selector = resolve(template)
    if (name === 'Button') {
      // 组合按钮整体由外框排除，某一段失配不能撤下其他页面的普通按钮。
      const exclude = [
        ...exclusions.map((id) => (id === 'PluginManagerPage.addGroup' ? `${local(requires, id)}[role="group"] *` : local(requires, id))),
        '[class~="danger"]',
        '[aria-pressed]',
        '[role]:not([role="button"])'
      ]
      if (part !== 'select.trigger') exclude.push('[aria-haspopup="menu"]')
      selector = selector.replace('button.', `button:not(${exclude.join(',')}).`)
    }
    if (slot && [...requires].every((id) => isHostClass(mapping.parts[id]))) {
      bindings.push({ slot, selector, requires: [...requires] })
      requireSheet(requires, part)
    }
    if (!active.length) continue
    const conditions: Record<string, string> = {
      composer: ':is([data-composer-card] *)',
      toolbar:
        name === 'Browser' && active.some((rule) => rule.scene === 'toolbar')
          ? resolve(':is(form.toolbar *)')
          : ':is([role="toolbar"] *,[data-plugin-toolbar] *)'
    }
    const optional = new Map<string, Set<string>>()
    for (const [key, state] of Object.entries(states ?? {})) {
      // 禁用和错误条件还用于排除其他状态，缺失时不能放宽选择器。
      const guard = key === 'disabled' || key === 'invalid'
      if (!guard && key !== 'focus' && !active.some((rule) => rule.state === key)) continue
      const ids = guard ? requires : new Set<string>()
      conditions[key] = resolveSelector(name, ids, state)
      if (!guard && ids.size) optional.set(key, ids)
    }
    if ([...requires].some((id) => !isHostClass(mapping.parts[id]))) continue
    if (part === 'scroll.track') selector += '::-webkit-scrollbar-track'
    // 同一部位有时由控件自身绘制。例如官方描边按钮用内阴影，原生进度条由浏览器着色。
    const properties: Record<string, string | false> = {}
    if (name === 'Preview' && part === 'progress.fill') properties.background = 'accent-color'
    if (name === 'Preview' && part === 'radio.control') properties.foreground = 'accent-color'
    if (name === 'Button' && variant === 'outline') properties.border = '--dsh-button-outline-color'
    if (name === 'PluginManagerPage' && part === 'button.surface') {
      // 两段共用主按钮配色，分隔线和内侧直角由组合按钮保留。
      properties.radius = false
      properties.border = false
    }
    if (name === 'Checkbox' && template.endsWith('.dash')) properties.foreground = 'background-color'
    if (name === 'SidebarRoot' && part === 'navigation.item') properties.foreground = '--dsw-alias-label-primary'
    if (part === 'menu.surface') properties.background = '--dsw-menu-surface-fill'
    if (part === 'menu.surface' || part === 'composer.surface' || part === 'dialog.surface' || part === 'hover.surface' || part === 'segment.indicator') {
      properties.border = '--dsw-elevation-stroke-color'
      properties.decoration = '--dsw-elevation-stroke-color'
    }

    if (active.some((rule) => rule.scene === 'dialog.actions')) {
      const ids = new Set<string>()
      conditions['dialog.actions'] = `:is(${local(ids, 'Modal.footer')} *)`
      optional.set('dialog.actions', ids)
    }
    // 重新渲染剩余规则，使显式关闭的属性和状态排除条件一起退回上一层。
    let choices = [{ layers: active, ids: [...requires] }]
    for (const [key, deps] of optional) {
      const without = choices.map(({ layers, ids }) => ({ layers: layers.filter((rule) => rule.state !== key && rule.scene !== key), ids }))
      if ([...deps].some((id) => !isHostClass(mapping.parts[id]))) {
        choices = without
        continue
      }
      choices = choices.map(({ layers, ids }) => ({ layers, ids: [...ids, ...deps] }))
      if (!preview) choices.push(...without)
    }
    const [first, ...fallbacks] = choices.map(({ layers, ids }) => ({
      requires: ids,
      css: renderControl(part, selector, conditions, layers, scopes, properties)
    }))
    if (!first.css && !fallbacks.some(({ css }) => css)) continue
    styles.push(fallbacks.length ? { ...first, fallbacks } : first)
    if (use) for (const token of first.css.match(/--dsw-[\w-]+(?=:)/gu) ?? []) use(token, part)
    requireSheet(requires, part)
    for (const [key, deps] of optional) if ([...deps].every((id) => first.requires.includes(id))) requireSheet(deps, `${part}:${key}`)
  }
  const drawing = drawingNeeds(skin, saved)
  if (drawing) {
    requireSheet(new Set(drawing.parts.filter((id) => isHostClass(mapping.parts[id]))), 'drawing')
    for (const name of drawing.tokens) use?.(name, 'drawing')
  }
  return { styles, sheets: [...sheets.values()], overrides, ...(drawing && { drawing }), ...(skin.motion && { motion: skin.motion, bindings }) }
}
