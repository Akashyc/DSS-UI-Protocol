export const LEGACY_PORTRAIT_ID = 'legacy-portrait'

export type LegacyPortraitTier = '2k' | '4k' | '8k'
export type LegacyPortraitFrequency = 'session' | 'daily' | 'always'

export type LegacyPortraitText = {
  readonly title: string
  readonly name: string
  readonly subtitle: string
  readonly badge: string
}
export type LegacyPortraitOptions = LegacyPortraitText & {
  readonly tier: LegacyPortraitTier
  readonly frequency: LegacyPortraitFrequency
  readonly sound: boolean
  readonly fps: 30 | 60 | 120
}

/** 文案按 UTF-16 代码单元计数，与原生文本框的 maxLength 一致。 */
export const LEGACY_PORTRAIT_TEXT_LIMIT = 40

/** 只用于播放器回退和编辑器占位；空覆盖值仍保存为空串。 */
export const LEGACY_PORTRAIT_ORIGINAL_TEXT: LegacyPortraitText = Object.freeze({
  title: 'DSS',
  name: 'DEEPSEEK SOUL',
  subtitle: '深海灵魂 · 已同步',
  badge: 'SOUL LINK · ESTABLISHED'
})

/** 沿用旧单品三项默认值；120 跟随刷新率，空文案由播放器回退到原文。 */
export const LEGACY_PORTRAIT_DEFAULT_OPTIONS: LegacyPortraitOptions = Object.freeze({
  tier: '4k',
  frequency: 'session',
  sound: true,
  fps: 60,
  title: '',
  name: '',
  subtitle: '',
  badge: ''
})

const originalKeys = ['tier', 'frequency', 'sound']
const fullKeys = Object.keys(LEGACY_PORTRAIT_DEFAULT_OPTIONS)

type LegacyPortraitOptionsResult = { readonly ok: true; readonly options: LegacyPortraitOptions } | { readonly ok: false; readonly reason: 'invalid' }

function ownDataValue(input: object, key: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(input, key)
  return descriptor?.enumerable && Object.hasOwn(descriptor, 'value') ? descriptor.value : undefined
}

function validText(value: unknown): value is string {
  return typeof value === 'string' && value.length <= LEGACY_PORTRAIT_TEXT_LIMIT
}

/** 仅原三字段可补全新增字段；完整新格式逐项校验，不调用 getter 或强制转换。 */
export function parseLegacyPortraitOptions(input: unknown): LegacyPortraitOptionsResult {
  const invalid = { ok: false, reason: 'invalid' } as const
  try {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) return invalid
    const prototype = Object.getPrototypeOf(input)
    if (prototype !== Object.prototype && prototype !== null) return invalid
    const keys = Reflect.ownKeys(input)
    const legacy = keys.length === originalKeys.length
    const expected = legacy ? originalKeys : fullKeys
    if (keys.length !== expected.length || !expected.every((key) => keys.includes(key))) return invalid

    const tier = ownDataValue(input, 'tier')
    const frequency = ownDataValue(input, 'frequency')
    const sound = ownDataValue(input, 'sound')
    if (
      (tier !== '2k' && tier !== '4k' && tier !== '8k') ||
      (frequency !== 'session' && frequency !== 'daily' && frequency !== 'always') ||
      typeof sound !== 'boolean'
    )
      return invalid
    if (legacy) return { ok: true, options: { ...LEGACY_PORTRAIT_DEFAULT_OPTIONS, tier, frequency, sound } }

    const fps = ownDataValue(input, 'fps')
    const title = ownDataValue(input, 'title')
    const name = ownDataValue(input, 'name')
    const subtitle = ownDataValue(input, 'subtitle')
    const badge = ownDataValue(input, 'badge')
    if ((fps !== 30 && fps !== 60 && fps !== 120) || !validText(title) || !validText(name) || !validText(subtitle) || !validText(badge)) return invalid
    return { ok: true, options: { tier, frequency, sound, fps, title, name, subtitle, badge } }
  } catch {
    return invalid
  }
}
