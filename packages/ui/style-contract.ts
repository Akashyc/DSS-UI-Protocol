import { isHex } from './color.ts'
import type { SkinDrawing } from './dsh/drawing.ts'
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
export type SkinDecoration = SurfaceStyle &
  Readonly<{
    light?: never
    dark?: never
    css: string
    pseudo?: 'before' | 'after'
    when?: 'light' | 'dark'
    media?: string
  }>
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
type Choice = Readonly<{ label: string; value: string; dark?: string }>
export type SkinParameter = Readonly<
  { label: string } & (
    | { type: 'palette'; default: string; options: readonly Choice[] }
    | { type: 'color'; default: string; dark?: string }
    | { type: 'range'; default: number; min: number; max: number; step: number }
    | { type: 'switch'; default: boolean; bind?: 'motion.enabled' }
    | { type: 'select'; default: string; options: readonly Choice[]; bind?: 'motion.preset' }
    | { type: 'text'; default: string; maxLength: number; bind?: 'title' }
  )
>
export type SkinParameters = Readonly<Record<string, SkinParameter>>
export type SkinValue = SkinParameter['default']
export type SkinValues = Readonly<Record<string, SkinValue>>
export type SkinDefinition = Readonly<{
  global?: SurfaceColors
  rules: readonly SkinRule[]
  decorations?: readonly SkinDecoration[]
  drawing?: SkinDrawing
  actions?: SkinActions
  motion?: SkinMotion
  settings?: SkinParameters
}>

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isSingleColorPart = (part: unknown): part is SingleColorPart => typeof part === 'string' && Object.hasOwn(properties, part)
const isButtonVariant = (value: unknown): value is ButtonVariant => buttonVariants.some((variant) => variant === value)
const color = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu
function hasOnly(item: Record<string, unknown>, keys: readonly string[], path?: string) {
  const unknown = Object.keys(item).find((key) => !keys.includes(key))
  if (unknown !== undefined && path !== undefined) throw new TypeError(`${path}${unknown} 不受当前协议支持`)
  return unknown === undefined
}

const named = (value: unknown): value is string => typeof value === 'string' && !!value.trim()

/** 默认值、已存选择和自定义控件的输入走相同边界，不把文本或选项值拼进 CSS。 */
export function isSkinValue(field: SkinParameter, value: unknown): value is SkinValue {
  switch (field.type) {
    case 'palette':
    case 'select':
      return field.options.some((option) => option.value === value)
    case 'color':
      return isHex(value)
    case 'range': {
      if (typeof value !== 'number' || !Number.isFinite(value) || value < field.min || value > field.max) return false
      const steps = (value - field.min) / field.step
      return Math.abs(steps - Math.round(steps)) < 1e-8
    }
    case 'switch':
      return typeof value === 'boolean'
    case 'text':
      return typeof value === 'string' && value.length <= field.maxLength
  }
}

function readSettings(input: unknown): SkinParameters | undefined {
  if (input === undefined) return
  if (!record(input)) throw new TypeError('settings 应为参数表')
  const fields: Record<string, SkinParameter> = {}
  const bindings = new Set<string>()
  for (const [key, item] of Object.entries(input)) {
    const error = new TypeError(`settings.${key} 的名称、类型或取值范围无效`)
    if (!/^[a-zA-Z][\w-]*$/u.test(key) || Object.hasOwn(Object.prototype, key) || !record(item) || !named(item.label)) throw error
    if (!['type', 'label', 'default'].every((name) => Object.hasOwn(item, name))) throw error
    const { type, bind, min, max, step, maxLength, options, dark } = item
    const allows = (...keys: string[]) => hasOnly(item, ['type', 'label', 'default', ...keys], `settings.${key}.`)
    const data = { ...item }
    switch (type) {
      case 'color':
        if (!allows('dark') || (dark !== undefined && !isHex(dark))) throw error
        break
      case 'palette':
      case 'select': {
        const palette = type === 'palette'
        if (!(palette ? allows('options') : allows('options', 'bind')) || (bind !== undefined && bind !== 'motion.preset') || !Array.isArray(options))
          throw error
        const seen = new Set<string>()
        data.options = Object.freeze(
          Array.from(options, (option: unknown) => {
            if (!record(option) || !named(option.label) || !named(option.value) || seen.has(option.value)) throw error
            if (!hasOnly(option, palette ? ['label', 'value', 'dark'] : ['label', 'value'])) throw error
            if (palette && (!isHex(option.value) || (option.dark !== undefined && !isHex(option.dark)))) throw error
            if (bind && !motionPresets.some((preset) => preset === option.value)) throw error
            seen.add(option.value)
            return Object.freeze({ ...option })
          })
        )
        break
      }
      case 'range':
        if (
          !allows('min', 'max', 'step') ||
          typeof min !== 'number' ||
          typeof max !== 'number' ||
          typeof step !== 'number' ||
          ![min, max, step].every(Number.isFinite) ||
          min >= max ||
          step <= 0 ||
          step > max - min
        )
          throw error
        break
      case 'text':
        if (
          !allows('maxLength', 'bind') ||
          (bind !== undefined && bind !== 'title') ||
          typeof maxLength !== 'number' ||
          !Number.isSafeInteger(maxLength) ||
          maxLength < 1
        )
          throw error
        break
      case 'switch':
        if (!allows('bind') || (bind !== undefined && bind !== 'motion.enabled')) throw error
        break
      default:
        throw error
    }
    if (typeof bind === 'string') {
      if (bindings.has(bind)) throw new TypeError(`settings.${key}.bind 重复绑定 ${bind}`)
      bindings.add(bind)
    }
    const field = Object.freeze(data) as SkinParameter
    if (!isSkinValue(field, field.default)) throw new TypeError(`settings.${key}.default 不是有效的默认值`)
    fields[key] = field
  }
  return Object.keys(fields).length ? Object.freeze(fields) : undefined
}

export const skinVariable = (key: string, role: 'skin' | 'dark' | 'on' = 'skin') => `--dss-${role}-${key}`

function readColor(value: unknown, label: string, settings?: SkinParameters, dark = false): string {
  if (typeof value === 'string' && settings) {
    const match = /^(?:(#[\da-f]+)\/)?\$([a-z][\w-]*)$/iu.exec(value)
    if (match && Object.hasOwn(settings, match[2])) {
      const [, base, key] = match
      const field = settings[key]
      if (base && field.type === 'color') return `var(${skinVariable(key, 'on')}, ${readColor(base, label)})`
      if (base && field.type === 'range' && field.min >= 0 && field.max <= 100) {
        return `color-mix(in srgb, ${readColor(base, label)}, transparent var(${skinVariable(key)}, ${field.default}%))`
      }
      if (!base && (field.type === 'color' || field.type === 'palette')) {
        const alt = field.type === 'color' ? field.dark : field.options.find((option) => option.value === field.default)?.dark
        return `var(${skinVariable(key, dark ? 'dark' : 'skin')}, ${dark && alt ? alt : field.default})`
      }
    }
  }
  if (typeof value !== 'string' || value !== value.trim() || !color.test(value)) throw new TypeError(`${label}应为十六进制 CSS 颜色或已声明的配色参数`)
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

function readLayer(value: unknown, label: string, part: StylePart | 'global', settings?: SkinParameters, dark = false): ColorLayer {
  const keys = propertyLimits[part] ?? ['foreground', 'background', 'border', 'decoration', 'radius']
  if (!record(value) || !hasOnly(value, keys, `${label}.`) || !Object.keys(value).length) throw new TypeError(`${label}包含未知样式或为空`)
  const layer: Record<string, string | number | false> = {}
  for (const [key, item] of Object.entries(value)) {
    if (item === false) layer[key] = false
    else if (key === 'radius') {
      if (typeof item !== 'number' || !Number.isFinite(item) || item < 0 || item > 999) throw new TypeError(`${label}.radius 应为 0 至 999 像素`)
      layer[key] = item
    } else layer[key] = readColor(item, `${label}.${key}`, settings, dark)
  }
  return Object.freeze(layer)
}

function readColors({ light, dark }: Record<string, unknown>, label: string, part: StylePart | 'global', settings?: SkinParameters): SurfaceColors {
  if (light === undefined && dark === undefined) throw new TypeError(`${label}缺少亮色或暗色配色`)
  return Object.freeze({
    ...(light === undefined ? {} : { light: readLayer(light, `${label}.light`, part, settings) }),
    ...(dark === undefined ? {} : { dark: readLayer(dark, `${label}.dark`, part, settings, true) })
  })
}

function checkTarget({ part, state, variant, scene }: Record<string, unknown>, label: string) {
  if (typeof part !== 'string' || !Object.hasOwn(styleParts, part)) throw new TypeError(`${label}.part 不支持部位 ${String(part)}`)
  if (variant !== undefined && (part !== 'button.surface' || !isButtonVariant(variant))) throw new TypeError(`${label}.variant 不适用于 ${part}`)
  if (state !== undefined && !(styleParts[part as StylePart] as readonly StyleState[]).some((name) => name === state))
    throw new TypeError(`${label}.state 不适用于 ${part}`)
  if (
    scene !== undefined &&
    (!['button.surface', 'icon.button', 'select.trigger'].includes(part) || (scene !== 'dialog.actions' && scene !== 'composer' && scene !== 'toolbar'))
  )
    throw new TypeError(`${label}.scene 不适用于 ${part}`)
}

/** 代码入口只提交声明。控件、状态和伪元素仍由公共部位表定位。 */
function readDecoration(item: SkinDecoration, index: number): SkinDecoration {
  const label = `decorations[${index}]`
  if (!record(item)) throw new TypeError(`${label}必须是对象`)
  hasOnly(item, ['part', 'variant', 'state', 'scene', 'when', 'media', 'pseudo', 'css'], `${label}.`)
  checkTarget(item, label)
  if (item.when !== undefined && item.when !== 'light' && item.when !== 'dark') throw new TypeError(`${label}.when 只支持 light 和 dark`)
  if (item.pseudo !== undefined && item.pseudo !== 'before' && item.pseudo !== 'after') throw new TypeError(`${label}.pseudo 只支持 before 和 after`)
  // 这些部位本身已是伪元素，或由宿主滚动条绘制，无法再挂一层。
  if (item.pseudo && ['input.placeholder', 'checkbox.control', 'dialog.mask', 'turn.marker', 'scroll.track', 'scroll.thumb'].includes(item.part))
    throw new TypeError(`${label}.pseudo 不适用于 ${item.part}，请直接为该部位声明样式`)
  if (item.media !== undefined && (!named(item.media) || !/^[a-z\d():. -]+$/iu.test(item.media))) throw new TypeError(`${label}.media 应为媒体查询条件`)
  if (!named(item.css) || /[{}@<>]|\/\*|--dsw-/iu.test(item.css) || !item.css.includes(':')) throw new TypeError(`${label}.css 应为部位内的样式声明`)
  return Object.freeze({ ...item })
}

function readRule(item: unknown, index: number, settings?: SkinParameters): SkinRule {
  const label = `rules[${index}]`
  if (!record(item)) throw new TypeError(`${label}必须是对象`)
  const { part, state, variant, scene, property, value } = item
  if (
    isSingleColorPart(part) &&
    hasOnly(item, ['part', 'property', 'value', 'state']) &&
    property === properties[part].property &&
    (state === undefined || state === properties[part].state)
  ) {
    return Object.freeze({ part, property, value: readColor(value, `${label}.value`, settings), ...(state === undefined ? {} : { state }) }) as SkinRule
  }
  hasOnly(item, ['part', 'variant', 'state', 'scene', 'light', 'dark'], `${label}.`)
  checkTarget(item, label)
  return Object.freeze({
    part,
    ...(variant === undefined ? {} : { variant }),
    ...(state === undefined ? {} : { state }),
    ...(scene === undefined ? {} : { scene }),
    ...readColors(item, label, part as StylePart, settings)
  }) as SurfaceStyle
}

function readFrame(value: unknown, path: string): ActionFrame {
  if (
    !record(value) ||
    !hasOnly(value, ['opacity', 'transform', 'width', 'height', 'backgroundColor', 'borderColor', 'color'], `${path}.`) ||
    !Object.values(value).every((v) => typeof v === 'string' || Number.isFinite(v))
  )
    throw new TypeError(`${path} 动作帧包含不支持的属性或值`)
  return Object.freeze({ ...value })
}

/** 进入与退出共用曲线校验，复制控制点，避免声明随调用方数组变化。 */
function readEase(value: unknown, path: string): ActionEase {
  if (value === 'linear' || value === 'easeIn' || value === 'easeOut' || value === 'easeInOut') return value
  if (Array.isArray(value) && value.length === 4) {
    const [x1, y1, x2, y2] = value
    if ([x1, y1, x2, y2].every(Number.isFinite) && x1 >= 0 && x1 <= 1 && x2 >= 0 && x2 <= 1) return Object.freeze([x1, y1, x2, y2] as const)
  }
  throw new TypeError(`${path} 指定了未知的动作曲线`)
}

/** 只保留已声明的动作字段，缺省的退出时长和曲线由执行端继承进入参数。 */
function readActions(value: unknown): SkinActions {
  if (!record(value) || !hasOnly(value, ['feedback', 'panel', 'layout'], 'actions.')) throw new TypeError('actions 应按动作类别填写')
  const result: Partial<Record<keyof SkinActions, SkinAction>> = {}
  for (const [key, item] of Object.entries(value)) {
    if (!record(item) || !hasOnly(item, ['from', 'to', 'exit', 'durationMs', 'exitDurationMs', 'ease', 'exitEase'], `actions.${key}.`))
      throw new TypeError(`actions.${key} 动作描述无效`)
    const { durationMs, exitDurationMs, ease, exitEase } = item
    const duration = (ms: unknown): ms is number => typeof ms === 'number' && Number.isFinite(ms) && ms >= 0
    if (!duration(durationMs) || (exitDurationMs !== undefined && !duration(exitDurationMs)))
      throw new TypeError(`actions.${key}.${!duration(durationMs) ? 'durationMs' : 'exitDurationMs'} 必须是非负毫秒数`)
    result[key as keyof SkinActions] = Object.freeze({
      from: readFrame(item.from, `actions.${key}.from`),
      to: readFrame(item.to, `actions.${key}.to`),
      durationMs,
      ...(item.exit === undefined ? {} : { exit: readFrame(item.exit, `actions.${key}.exit`) }),
      ...(exitDurationMs === undefined ? {} : { exitDurationMs }),
      ...(ease === undefined ? {} : { ease: readEase(ease, `actions.${key}.ease`) }),
      ...(exitEase === undefined ? {} : { exitEase: readEase(exitEase, `actions.${key}.exitEase`) })
    })
  }
  return Object.freeze(result)
}

// 代码入口可直接导出 defineSkin 的冻结结果。普通对象和 JSON 仍须完整校验。
function readMotion(value: unknown): SkinMotion {
  if (!record(value) || !Object.hasOwn(value, 'preset') || !hasOnly(value, ['preset', 'overrides'], 'motion.'))
    throw new TypeError('motion 需要 preset，可选 overrides')
  const preset = motionPresets.find((name) => name === value.preset)
  if (!preset) throw new TypeError('motion.preset 指定了未知的动效预设')
  if (value.overrides === undefined) return Object.freeze({ preset })
  if (!record(value.overrides)) throw new TypeError('motion.overrides 应按控件填写')
  const overrides: Record<string, unknown> = {}
  for (const [key, patch] of Object.entries(value.overrides)) {
    if (!Object.hasOwn(motionEffects, key)) throw new TypeError(`motion.overrides.${key} 指定了未知的控件`)
    if (patch === false) {
      overrides[key] = false
      continue
    }
    if (!record(patch) || !hasOnly(patch, ['effect', 'duration', 'ease', 'exitEffect', 'exitDuration', 'exitEase'], `motion.overrides.${key}.`))
      throw new TypeError(`motion.overrides.${key} 的调整无效`)
    const options: Record<string, unknown> = {}
    for (const [name, item] of Object.entries(patch)) {
      if (name === 'ease' || name === 'exitEase') {
        if (!Array.isArray(item)) throw new TypeError(`motion.overrides.${key}.${name} 应为四个曲线参数`)
        options[name] = readEase(item, `motion.overrides.${key}.${name}`)
      } else if (name === 'duration' || name === 'exitDuration') {
        if (typeof item !== 'number' || !Number.isFinite(item) || item < 0) throw new TypeError(`motion.overrides.${key}.${name} 应为非负毫秒数`)
        options[name] = item
      } else {
        if (!motionEffects[key as MotionControl].some((effect) => effect === item)) throw new TypeError(`motion.overrides.${key}.${name} 不支持此效果`)
        options[name] = item
      }
    }
    overrides[key] = Object.freeze(options)
  }
  return Object.freeze({ preset, overrides: Object.freeze(overrides) })
}

const definitions = new WeakSet<object>()
export function defineSkin(input: unknown, decorations?: readonly SkinDecoration[], drawing?: SkinDrawing): SkinDefinition {
  if (drawing !== undefined && (!drawing || typeof drawing.render !== 'function' || (drawing.colors !== undefined && typeof drawing.colors !== 'function')))
    throw new TypeError('drawing 需要提供 render 函数，colors 可选')
  if (decorations !== undefined && !Array.isArray(decorations)) throw new TypeError('decorations 应为数组')
  if (record(input) && definitions.has(input)) {
    if (decorations !== undefined || drawing !== undefined) throw new TypeError('请在首次调用 defineSkin 时传入装饰或专属绘制')
    return input as SkinDefinition
  }
  if (
    !record(input) ||
    !hasOnly(input, ['global', 'rules', 'actions', 'motion', 'settings'], '') ||
    !((Object.hasOwn(input, 'rules') && Array.isArray(input.rules)) || (input.rules === undefined && input.motion !== undefined)) ||
    (input.motion !== undefined && !Object.hasOwn(input, 'motion'))
  ) {
    throw new TypeError('皮肤声明应包含 rules 数组或 motion，可选 global、actions 和 settings')
  }
  const { global } = input
  const settings = readSettings(input.settings)
  if (settings && input.motion === undefined && Object.values(settings).some((field) => 'bind' in field && field.bind?.startsWith('motion.')))
    throw new TypeError('绑定动效参数需先声明 motion')
  if (global !== undefined && (!record(global) || !hasOnly(global, ['light', 'dark'], 'global.'))) throw new TypeError('全局配色只支持 light 和 dark')
  const seen = new Set<string>()
  const rules = Array.from(input.rules ?? [], (item: unknown, index): SkinRule => {
    const rule = readRule(item, index, settings)
    const key = rule.property ? [rule.part, undefined, rule.state, undefined].join('/') : [rule.part, rule.variant, rule.state, rule.scene].join('/')
    if (seen.has(key)) throw new TypeError(`rules[${index}] 重复声明样式 ${key}`)
    seen.add(key)
    return rule
  })
  const definition = Object.freeze({
    ...(global === undefined ? {} : { global: readColors(global, 'global', 'global', settings) }),
    rules: Object.freeze(rules),
    ...(drawing && { drawing }),
    ...(decorations?.length && { decorations: Object.freeze(Array.from(decorations, readDecoration)) }),
    ...(settings && { settings }),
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
