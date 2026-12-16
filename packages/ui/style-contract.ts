import { motionEffects, motionPresets, type MotionControl, type SkinMotion } from './motion.ts'
import { styleParts, type StylePart, type StyleState } from './style-parts.ts'
export type { StylePart } from './style-parts.ts'

const properties = {
  'input.surface': { property: 'borderColor', state: 'focus' },
  'switch.track': { property: 'backgroundColor', state: 'checked' }
} as const
const buttonVariants = ['primary', 'ghost', 'outline', 'toolbar'] as const

export type ButtonVariant = (typeof buttonVariants)[number]
type SingleColorPart = keyof typeof properties
export type ButtonColorPair = Readonly<{ foreground: string; background: string }>
export type ColorLayer = Readonly<Partial<Record<'foreground' | 'background' | 'border' | 'decoration', string | false>> & { radius?: number | false }>
export type SurfaceColors = Readonly<{ light?: ColorLayer; dark?: ColorLayer }>
export type StyleScene = 'dialog.actions' | 'composer' | 'toolbar'
type RuleFor<P extends StylePart> = SurfaceColors &
  Readonly<{
    part: P
    variant?: P extends 'button.surface' ? ButtonVariant : never
    state?: (typeof styleParts)[P][number]
    scene?: P extends 'button.surface' | 'icon.button' | 'select.trigger' ? StyleScene : never
    property?: never
    value?: never
  }>
export type ButtonColorRule = RuleFor<'button.surface'>
export type SurfaceStyle = { [P in StylePart]: RuleFor<P> }[StylePart]
export type SkinRule =
  | SurfaceStyle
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
export type SkinDefinition = Readonly<{ global?: SurfaceColors; rules: readonly SkinRule[]; actions?: SkinActions; motion?: SkinMotion }>

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isSingleColorPart = (part: unknown): part is SingleColorPart => typeof part === 'string' && Object.hasOwn(properties, part)
const isButtonVariant = (value: unknown): value is ButtonVariant => buttonVariants.some((variant) => variant === value)
const color = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu
const hasOnly = (item: Record<string, unknown>, keys: readonly string[]) => Object.keys(item).every((key) => keys.includes(key))

function readColor(value: unknown, label: string): string {
  if (typeof value !== 'string' || value !== value.trim() || !color.test(value)) throw new TypeError(`${label}只接受十六进制 CSS 颜色`)
  return value.toLowerCase()
}

const propertyLimits: Partial<Record<StylePart | 'global', readonly string[]>> = {
  global: ['foreground', 'background'],
  'secret.mask': ['foreground'],
  'context.ring': ['foreground'],
  'context.track': ['foreground'],
  'radio.control': ['foreground'],
  'scroll.thumb': ['background'],
  'scroll.track': ['background']
}

function readLayer(value: unknown, label: string, part: StylePart | 'global'): ColorLayer {
  const keys = propertyLimits[part] ?? ['foreground', 'background', 'border', 'decoration', 'radius']
  if (!record(value) || !hasOnly(value, keys) || !Object.keys(value).length) throw new TypeError(`${label}包含未知样式或为空`)
  const layer: Record<string, string | number | false> = {}
  for (const [key, item] of Object.entries(value)) {
    if (item === false) layer[key] = false
    else if (key === 'radius') {
      if (typeof item !== 'number' || !Number.isFinite(item) || item < 0 || item > 999) throw new TypeError(`${label}的圆角应为 0 至 999 像素`)
      layer[key] = item
    } else layer[key] = readColor(item, `${label} ${key}`)
  }
  return Object.freeze(layer)
}

function readColors({ light, dark }: Record<string, unknown>, label: string, part: StylePart | 'global'): SurfaceColors {
  if (light === undefined && dark === undefined) throw new TypeError(`${label}缺少亮色或暗色配色`)
  return Object.freeze({
    ...(light === undefined ? {} : { light: readLayer(light, `${label}亮色`, part) }),
    ...(dark === undefined ? {} : { dark: readLayer(dark, `${label}暗色`, part) })
  })
}

function readRule(item: unknown, index: number): SkinRule {
  const label = `第 ${index + 1} 条规则`
  if (!record(item)) throw new TypeError(`${label}必须是对象`)
  const { part, state, variant, scene, property, value } = item
  if (
    isSingleColorPart(part) &&
    hasOnly(item, ['part', 'property', 'value', 'state']) &&
    property === properties[part].property &&
    (state === undefined || state === properties[part].state)
  ) {
    return Object.freeze({ part, property, value: readColor(value, label), ...(state === undefined ? {} : { state }) }) as SkinRule
  }
  if (typeof part !== 'string' || !Object.hasOwn(styleParts, part)) throw new TypeError(`${label}的部位不受支持`)
  if (
    !hasOnly(item, ['part', 'variant', 'state', 'scene', 'light', 'dark']) ||
    (variant !== undefined && (part !== 'button.surface' || !isButtonVariant(variant))) ||
    (state !== undefined && !(styleParts[part as StylePart] as readonly StyleState[]).some((name) => name === state)) ||
    (scene !== undefined &&
      (!['button.surface', 'icon.button', 'select.trigger'].includes(part) || (scene !== 'dialog.actions' && scene !== 'composer' && scene !== 'toolbar')))
  )
    throw new TypeError(`${label}的属性、变体、状态或场景不受支持`)
  return Object.freeze({
    part,
    ...(variant === undefined ? {} : { variant }),
    ...(state === undefined ? {} : { state }),
    ...(scene === undefined ? {} : { scene }),
    ...readColors(item, label, part as StylePart)
  }) as SurfaceStyle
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
function readMotion(value: unknown): SkinMotion {
  if (!record(value) || !Object.hasOwn(value, 'preset') || !hasOnly(value, ['preset', 'overrides'])) throw new TypeError('动效只支持 preset 和 overrides')
  const preset = motionPresets.find((name) => name === value.preset)
  if (!preset) throw new TypeError('未知的动效预设')
  if (value.overrides === undefined) return Object.freeze({ preset })
  if (!record(value.overrides)) throw new TypeError('动效调整应按控件填写')
  const overrides: Record<string, unknown> = {}
  for (const [key, patch] of Object.entries(value.overrides)) {
    if (!Object.hasOwn(motionEffects, key)) throw new TypeError(`未知的动效控件 ${key}`)
    if (patch === false) {
      overrides[key] = false
      continue
    }
    if (!record(patch) || !hasOnly(patch, ['effect', 'duration', 'ease', 'exitEffect', 'exitDuration', 'exitEase']))
      throw new TypeError(`动效 ${key} 的调整无效`)
    const options: Record<string, unknown> = {}
    for (const [name, item] of Object.entries(patch)) {
      if (name === 'ease' || name === 'exitEase') {
        if (!Array.isArray(item)) throw new TypeError(`动效 ${key}.${name} 应为四个曲线参数`)
        options[name] = readEase(item)
      } else if (name === 'duration' || name === 'exitDuration') {
        if (typeof item !== 'number' || !Number.isFinite(item) || item < 0) throw new TypeError(`动效 ${key}.${name} 应为非负毫秒数`)
        options[name] = item
      } else {
        if (!motionEffects[key as MotionControl].some((effect) => effect === item)) throw new TypeError(`动效 ${key}.${name} 不支持此效果`)
        options[name] = item
      }
    }
    overrides[key] = Object.freeze(options)
  }
  return Object.freeze({ preset, overrides: Object.freeze(overrides) })
}

const definitions = new WeakSet<object>()
export function defineSkin(input: unknown): SkinDefinition {
  if (record(input) && definitions.has(input)) return input as SkinDefinition
  if (
    !record(input) ||
    !hasOnly(input, ['global', 'rules', 'actions', 'motion']) ||
    !((Object.hasOwn(input, 'rules') && Array.isArray(input.rules)) || (input.rules === undefined && input.motion !== undefined)) ||
    (input.motion !== undefined && !Object.hasOwn(input, 'motion'))
  ) {
    throw new TypeError('皮肤声明应包含 rules 数组或 motion，可选 global 和 actions')
  }
  const { global } = input
  if (global !== undefined && (!record(global) || !hasOnly(global, ['light', 'dark']))) throw new TypeError('全局配色只支持 light 和 dark')
  const seen = new Set<string>()
  const rules = Array.from(input.rules ?? [], (item: unknown, index): SkinRule => {
    const rule = readRule(item, index)
    const key = rule.property ? [rule.part, undefined, rule.state, undefined].join('/') : [rule.part, rule.variant, rule.state, rule.scene].join('/')
    if (seen.has(key)) throw new TypeError(`重复的样式规则：${key}`)
    seen.add(key)
    return rule
  })
  const definition = Object.freeze({
    ...(global === undefined ? {} : { global: readColors(global, '全局', 'global') }),
    rules: Object.freeze(rules),
    ...(input.motion === undefined ? {} : { motion: readMotion(input.motion) }),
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
