const properties = {
  'input.surface': { property: 'borderColor', state: 'focus' },
  'switch.track': { property: 'backgroundColor', state: 'checked' }
} as const
const buttonVariants = ['primary', 'ghost', 'outline', 'toolbar'] as const

export type ButtonVariant = (typeof buttonVariants)[number]
type SingleColorPart = keyof typeof properties
export type StylePart = SingleColorPart | 'button.surface'
export type ButtonColorPair = Readonly<{ foreground: string; background: string }>
export type ButtonColorRule = Readonly<{
  part: 'button.surface'
  variant: ButtonVariant
  state?: 'hover'
  light: ButtonColorPair
  dark: ButtonColorPair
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
export type SkinDefinition = Readonly<{ rules: readonly SkinRule[]; actions?: SkinActions }>

const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isSingleColorPart = (part: unknown): part is SingleColorPart => typeof part === 'string' && Object.hasOwn(properties, part)
const isButtonVariant = (value: unknown): value is ButtonVariant => buttonVariants.some((variant) => variant === value)
const color = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/iu
const hasOnly = (item: Record<string, unknown>, keys: readonly string[]) => Object.keys(item).every((key) => keys.includes(key))

function readColor(value: unknown, label: string): string {
  if (typeof value !== 'string' || value !== value.trim() || !color.test(value)) throw new TypeError(`${label}只接受十六进制 CSS 颜色`)
  return value.toLowerCase()
}

function readPair(value: unknown, label: string): ButtonColorPair {
  if (!record(value) || !hasOnly(value, ['foreground', 'background']) || !Object.hasOwn(value, 'foreground') || !Object.hasOwn(value, 'background')) {
    throw new TypeError(`${label}必须成对声明前景和背景`)
  }
  return Object.freeze({ foreground: readColor(value.foreground, `${label}前景`), background: readColor(value.background, `${label}背景`) })
}

function readRule(item: unknown, index: number): SkinRule {
  const label = `第 ${index + 1} 条规则`
  if (!record(item)) throw new TypeError(`${label}必须是对象`)
  const { part, state } = item
  if (part === 'button.surface') {
    const { variant, light, dark } = item
    if (!hasOnly(item, ['part', 'variant', 'state', 'light', 'dark']) || !isButtonVariant(variant) || (state !== undefined && state !== 'hover')) {
      throw new TypeError(`${label}的按钮配色必须指定变体及亮暗配对，状态仅支持 hover`)
    }
    return Object.freeze({
      part,
      variant,
      ...(state === undefined ? {} : { state }),
      light: readPair(light, `${label}亮色`),
      dark: readPair(dark, `${label}暗色`)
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
export function defineSkin(input: unknown): SkinDefinition {
  if (!record(input) || !Object.hasOwn(input, 'rules') || !hasOnly(input, ['rules', 'actions']) || !Array.isArray(input.rules)) {
    throw new TypeError('皮肤声明必须包含 rules 数组，仅支持可选的 actions')
  }
  const seen = new Set<string>()
  const rules = Array.from(input.rules, (item: unknown, index): SkinRule => {
    const rule = readRule(item, index)
    const key = rule.part === 'button.surface' ? `${rule.part}/${rule.variant}/${rule.state ?? ''}` : `${rule.part}/${rule.state ?? ''}`
    if (seen.has(key)) throw new TypeError(`重复的样式规则：${key}`)
    seen.add(key)
    return rule
  })
  return Object.freeze({ rules: Object.freeze(rules), ...(input.actions === undefined ? {} : { actions: readActions(input.actions) }) })
}
