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
export type SkinDefinition = Readonly<{ rules: readonly SkinRule[] }>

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

/** 皮肤只声明稳定部位和颜色，不接收宿主选择器或任意 CSS。 */
export function defineSkin(input: unknown): SkinDefinition {
  if (!record(input) || !Object.hasOwn(input, 'rules') || Object.keys(input).length !== 1 || !Array.isArray(input.rules)) {
    throw new TypeError('皮肤声明必须且只能包含 rules 数组')
  }
  const seen = new Set<string>()
  const rules = Array.from(input.rules, (item: unknown, index): SkinRule => {
    const rule = readRule(item, index)
    const key = rule.part === 'button.surface' ? `${rule.part}/${rule.variant}/${rule.state ?? ''}` : `${rule.part}/${rule.state ?? ''}`
    if (seen.has(key)) throw new TypeError(`重复的样式规则：${key}`)
    seen.add(key)
    return rule
  })
  return Object.freeze({ rules: Object.freeze(rules) })
}
