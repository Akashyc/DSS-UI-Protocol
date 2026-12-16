const properties = {
  'input.surface': { property: 'borderColor', state: 'focus' },
  'switch.track': { property: 'backgroundColor', state: 'checked' }
} as const
const buttonVariants = ['primary', 'ghost', 'outline', 'toolbar'] as const

export type ButtonVariant = (typeof buttonVariants)[number]
type SingleColorPart = keyof typeof properties
export type StylePart = SingleColorPart | 'button.surface'
export type ButtonColorPair = Readonly<{ foreground: string; background: string }>
type ColorLayer = Readonly<Partial<Record<keyof ButtonColorPair, string | false>>>
export type SurfaceColors = Readonly<{ light?: ColorLayer; dark?: ColorLayer }>
export type ButtonColorRule = SurfaceColors &
  Readonly<{
    part: 'button.surface'
    variant?: ButtonVariant
    state?: 'hover'
    scene?: 'dialog.actions'
  }>
export type SkinRule =
  | ButtonColorRule
  | {
      [Part in SingleColorPart]: Readonly<{
        part: Part
        property: (typeof properties)[Part]['property']
        value: string
        state?: (typeof properties)[Part]['state']
      }>
    }[SingleColorPart]
export type ActionFrame = Readonly<Partial<Record<'opacity' | 'transform' | 'width' | 'height' | 'backgroundColor' | 'borderColor' | 'color', string | number>>>
type ActionEase = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | readonly [number, number, number, number]
export type SkinAction = Readonly<{
  from: ActionFrame
  to: ActionFrame
  exit?: ActionFrame
  durationMs: number
  exitDurationMs?: number
  ease?: ActionEase
  exitEase?: ActionEase
}>
export type SkinActions = Readonly<Partial<Record<'feedback' | 'panel' | 'layout', SkinAction>>>
export type SkinDefinition = Readonly<{ global?: SurfaceColors; rules: readonly SkinRule[]; actions?: SkinActions }>

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isSingleColorPart = (part: unknown): part is SingleColorPart => typeof part === 'string' && Object.hasOwn(properties, part)
const isButtonVariant = (value: unknown): value is ButtonVariant => buttonVariants.some((variant) => variant === value)
const color = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu
const hasOnly = (item: Record<string, unknown>, keys: readonly string[]) => Object.keys(item).every((key) => keys.includes(key))

function readColor(value: unknown, label: string): string {
  if (typeof value !== 'string' || value !== value.trim() || !color.test(value)) throw new TypeError(`${label}只接受十六进制 CSS 颜色`)
  return value.toLowerCase()
}

function readLayer(value: unknown, label: string): ColorLayer {
  if (!record(value) || !hasOnly(value, ['foreground', 'background']) || !Object.keys(value).length) throw new TypeError(`${label}只支持前景和背景`)
  const layer: Partial<Record<keyof ButtonColorPair, string | false>> = {}
  for (const key of ['foreground', 'background'] as const) {
    if (Object.hasOwn(value, key)) layer[key] = value[key] === false ? false : readColor(value[key], `${label} ${key}`)
  }
  return Object.freeze(layer)
}

function readColors({ light, dark }: Record<string, unknown>, label: string): SurfaceColors {
  if (light === undefined && dark === undefined) throw new TypeError(`${label}缺少亮色或暗色配色`)
  return Object.freeze({
    ...(light === undefined ? {} : { light: readLayer(light, `${label}亮色`) }),
    ...(dark === undefined ? {} : { dark: readLayer(dark, `${label}暗色`) })
  })
}

function readRule(item: unknown, index: number): SkinRule {
  const label = `第 ${index + 1} 条规则`
  if (!record(item)) throw new TypeError(`${label}必须是对象`)
  const { part, state } = item
  if (part === 'button.surface') {
    const { variant, scene } = item
    if (
      !hasOnly(item, ['part', 'variant', 'state', 'scene', 'light', 'dark']) ||
      (variant !== undefined && !isButtonVariant(variant)) ||
      (state !== undefined && state !== 'hover') ||
      (scene !== undefined && scene !== 'dialog.actions')
    ) {
      throw new TypeError(`${label}的按钮属性、变体、状态或场景不受支持`)
    }
    return Object.freeze({
      part,
      ...(variant === undefined ? {} : { variant }),
      ...(state === undefined ? {} : { state }),
      ...(scene === undefined ? {} : { scene }),
      ...readColors(item, label)
    })
  }
  const { property, value } = item
  if (
    !hasOnly(item, ['part', 'property', 'value', 'state']) ||
    !isSingleColorPart(part) ||
    property !== properties[part].property ||
    (state !== undefined && state !== properties[part].state)
  ) {
    throw new TypeError(`${label}的部位、属性或状态不受支持`)
  }
  return Object.freeze({ part, property, value: readColor(value, label), ...(state === undefined ? {} : { state }) }) as SkinRule
}

function readFrame(value: unknown): ActionFrame {
  if (
    !record(value) ||
    !hasOnly(value, ['opacity', 'transform', 'width', 'height', 'backgroundColor', 'borderColor', 'color']) ||
    !Object.values(value).every((v) => typeof v === 'string' || Number.isFinite(v))
  )
    throw new TypeError('动作帧包含不支持的属性或值')
  return Object.freeze({ ...value })
}

/** 进入与退出共用曲线校验，复制控制点，避免声明随调用方数组变化。 */
function readEase(value: unknown): ActionEase {
  if (value === 'linear' || value === 'easeIn' || value === 'easeOut' || value === 'easeInOut') return value
  if (Array.isArray(value) && value.length === 4) {
    const [x1, y1, x2, y2] = value
    if ([x1, y1, x2, y2].every(Number.isFinite) && x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1) return Object.freeze([x1, y1, x2, y2] as const)
  }
  throw new TypeError('未知的动作曲线')
}

/** 只保留已声明的动作字段，缺省的退出时长和曲线由执行端继承进入参数。 */
function readActions(value: unknown): SkinActions {
  if (!record(value) || !hasOnly(value, ['feedback', 'panel', 'layout'])) throw new TypeError('未知的动作类别')
  const result: Partial<Record<keyof SkinActions, SkinAction>> = {}
  for (const [key, item] of Object.entries(value)) {
    if (!record(item) || !hasOnly(item, ['from', 'to', 'exit', 'durationMs', 'exitDurationMs', 'ease', 'exitEase'])) throw new TypeError('动作描述无效')
    const { durationMs, exitDurationMs, ease, exitEase } = item
    const duration = (ms: unknown): ms is number => typeof ms === 'number' && Number.isFinite(ms) && ms >= 0
    if (!duration(durationMs) || (exitDurationMs !== undefined && !duration(exitDurationMs))) throw new TypeError('动作时长必须是非负毫秒数')
    result[key as keyof SkinActions] = Object.freeze({
      from: readFrame(item.from),
      to: readFrame(item.to),
      durationMs,
      ...(item.exit === undefined ? {} : { exit: readFrame(item.exit) }),
      ...(exitDurationMs === undefined ? {} : { exitDurationMs }),
      ...(ease === undefined ? {} : { ease: readEase(ease) }),
      ...(exitEase === undefined ? {} : { exitEase: readEase(exitEase) })
    })
  }
  return Object.freeze(result)
}

// 代码入口可直接导出 defineSkin 的冻结结果。普通对象和 JSON 仍须完整校验。
const definitions = new WeakSet<object>()
export function defineSkin(input: unknown): SkinDefinition {
  if (record(input) && definitions.has(input)) return input as SkinDefinition
  if (!record(input) || !Object.hasOwn(input, 'rules') || !hasOnly(input, ['global', 'rules', 'actions']) || !Array.isArray(input.rules)) {
    throw new TypeError('皮肤声明必须包含 rules 数组，可选 global 和 actions')
  }
  const { global } = input
  if (global !== undefined && (!record(global) || !hasOnly(global, ['light', 'dark']))) throw new TypeError('全局配色只支持 light 和 dark')
  const seen = new Set<string>()
  const rules = Array.from(input.rules, (item: unknown, index): SkinRule => {
    const rule = readRule(item, index)
    const key = rule.part === 'button.surface' ? [rule.part, rule.variant, rule.state, rule.scene].join('/') : `${rule.part}/${rule.state ?? ''}`
    if (seen.has(key)) throw new TypeError(`重复的样式规则：${key}`)
    seen.add(key)
    return rule
  })
  const definition = Object.freeze({
    ...(global === undefined ? {} : { global: readColors(global, '全局') }),
    rules: Object.freeze(rules),
    ...(input.actions === undefined ? {} : { actions: readActions(input.actions) })
  })
  definitions.add(definition)
  return definition
}

/** 场景优先于状态，状态优先于变体。同一层只替换写明的属性，false 留给原生样式。 */
export function resolveButtonColors(skin: SkinDefinition, target: Pick<ButtonColorRule, 'variant' | 'state' | 'scene'>): SurfaceColors {
  const layers = skin.rules.filter(
    (rule): rule is ButtonColorRule =>
      rule.part === 'button.surface' &&
      (!rule.variant || rule.variant === target.variant) &&
      (!rule.state || rule.state === target.state) &&
      (!rule.scene || rule.scene === target.scene)
  )
  const order = (rule: ButtonColorRule) => (rule.scene ? 4 : 0) + (rule.state ? 2 : 0) + (rule.variant ? 1 : 0)
  layers.sort((a, b) => order(a) - order(b))
  const light = { ...skin.global?.light }
  const dark = { ...skin.global?.dark }
  for (const rule of layers) {
    Object.assign(light, rule.light)
    Object.assign(dark, rule.dark)
  }
  return { light, dark }
}
