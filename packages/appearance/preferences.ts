import { APPEARANCE_KINDS, DEFAULT_APPEARANCE_ID, findAppearance, type AppearanceKind, type AppearanceOptions } from './catalog.js'
import { readExploreWhaleCustomAccent } from './explore-whale.js'

export const APPEARANCE_PREFERENCES_VERSION = 1

export const BRAND_COPY_FIELDS = ['sidebarName', 'heroTitle', 'heroBadge'] as const
export const BRAND_COPY_LIMIT = 40

/** 缺项使用探索鲸影默认文案；显式空串（或纯空白）跟随宿主。 */
export type BrandCopy = Readonly<Partial<Record<(typeof BRAND_COPY_FIELDS)[number], string>>>

const WHALE_BRAND_DEFAULTS = {
  sidebarName: 'DSS - DeepSeek Soul',
  heroTitle: '继续深入探索',
  heroBadge: '深潜ing'
} satisfies Record<keyof BrandCopy, string>

/** 编辑器和宿主共用的读取回退，不填充偏好快照。 */
export function readWhaleBrandText(brand: BrandCopy | undefined, field: keyof BrandCopy): string {
  return brand?.[field] ?? WHALE_BRAND_DEFAULTS[field]
}

export interface AppearancePreferences {
  readonly version: typeof APPEARANCE_PREFERENCES_VERSION
  readonly display?: Readonly<{ lite: boolean; dim: boolean; processTree?: boolean }>
  readonly brand?: BrandCopy
  readonly selected: Readonly<Record<AppearanceKind, string>>
  readonly options: Readonly<Record<AppearanceKind, Readonly<Partial<Record<string, AppearanceOptions>>>>>
}

const REQUIRED_DISPLAY_DEFAULTS = { lite: false, dim: true }

/** 读取缺项时使用；过程树仅在明确写入时存入快照。 */
export const DISPLAY_DEFAULTS = Object.freeze({ ...REQUIRED_DISPLAY_DEFAULTS, processTree: false })
export type DisplayOption = keyof typeof DISPLAY_DEFAULTS

/** Host 入站与偏好更新共用的显示选项白名单。 */
export function isDisplayOption(option: unknown): option is DisplayOption {
  return typeof option === 'string' && Object.hasOwn(DISPLAY_DEFAULTS, option)
}

/** 无 options 只切换选中项；带 options 只写该单品，探索鲸影换预设时保留自定义色。 */
export type AppearancePreferenceUpdate =
  | { readonly kind: AppearanceKind; readonly id: string; readonly options?: AppearanceOptions }
  | { readonly kind: 'display'; readonly option: DisplayOption; readonly value: boolean }
  | { readonly kind: 'brand'; readonly text: BrandCopy }

export type AppearancePreferencesResult =
  | { readonly ok: true; readonly preferences: AppearancePreferences }
  | { readonly ok: false; readonly reason: 'invalid' | 'unsupported-version' | 'unavailable' }

/** 仅供调用方在确认设置缺失后使用。 */
export function createDefaultAppearancePreferences(): AppearancePreferences {
  return {
    version: APPEARANCE_PREFERENCES_VERSION,
    selected: { skin: 'explore-whale', boot: DEFAULT_APPEARANCE_ID, background: DEFAULT_APPEARANCE_ID },
    options: { skin: {}, boot: {}, background: {} }
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  return Reflect.ownKeys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key))
}

/** 同一形状供已保存偏好、客户端请求及 Host 入站校验；拒绝未授权字段。空对象不合法：更新须至少包含一个字段，清空某字段用显式空串。 */
export function isBrandCopy(value: unknown): value is BrandCopy {
  if (!isRecord(value)) return false
  const keys = Reflect.ownKeys(value)
  return (
    keys.length > 0 &&
    keys.every((key) => {
      if (typeof key !== 'string' || !BRAND_COPY_FIELDS.some((field) => field === key)) return false
      const text = value[key]
      return typeof text === 'string' && text.length <= BRAND_COPY_LIMIT && !/[\r\n]/u.test(text)
    })
  )
}

function validOptions(kind: AppearanceKind, id: string, options: unknown): boolean {
  return isRecord(options) && findAppearance(kind, id)?.validateOptions(options) === true
}

function validateAppearancePreferences(value: unknown): AppearancePreferencesResult {
  if (!isRecord(value) || !Object.hasOwn(value, 'version') || !Number.isInteger(value.version)) return { ok: false, reason: 'invalid' }
  if (value.version !== APPEARANCE_PREFERENCES_VERSION) return { ok: false, reason: 'unsupported-version' }
  const hasDisplay = Object.hasOwn(value, 'display')
  const hasBrand = Object.hasOwn(value, 'brand')
  if (!hasExactKeys(value, ['version', 'selected', 'options', ...(hasDisplay ? ['display'] : []), ...(hasBrand ? ['brand'] : [])])) {
    return { ok: false, reason: 'invalid' }
  }
  if (hasBrand && !isBrandCopy(value.brand)) return { ok: false, reason: 'invalid' }
  if (hasDisplay) {
    const display = value.display
    if (!isRecord(display)) return { ok: false, reason: 'invalid' }
    const hasProcessTree = Object.hasOwn(display, 'processTree')
    if (
      !hasExactKeys(display, hasProcessTree ? ['lite', 'dim', 'processTree'] : ['lite', 'dim']) ||
      typeof display.lite !== 'boolean' ||
      typeof display.dim !== 'boolean' ||
      (hasProcessTree && typeof display.processTree !== 'boolean')
    ) {
      return { ok: false, reason: 'invalid' }
    }
  }
  const { selected, options } = value
  if (!isRecord(selected) || !isRecord(options) || !hasExactKeys(selected, APPEARANCE_KINDS) || !hasExactKeys(options, APPEARANCE_KINDS)) {
    return { ok: false, reason: 'invalid' }
  }
  for (const kind of APPEARANCE_KINDS) {
    const id = selected[kind]
    const entries = options[kind]
    if (typeof id !== 'string' || !findAppearance(kind, id) || !isRecord(entries)) return { ok: false, reason: 'invalid' }
    for (const key of Reflect.ownKeys(entries)) {
      if (typeof key !== 'string' || !validOptions(kind, key, entries[key])) return { ok: false, reason: 'invalid' }
    }
  }
  return { ok: true, preferences: value as unknown as AppearancePreferences }
}

/** 校验并快照新设置；不修补数据，不把未知版本或损坏当作缺失。 */
export function parseAppearancePreferences(value: unknown): AppearancePreferencesResult {
  try {
    const result = validateAppearancePreferences(value)
    if (!result.ok) return result
    return validateAppearancePreferences(structuredClone(result.preferences))
  } catch {
    return { ok: false, reason: 'invalid' }
  }
}

/** 只更新指定类别或单品；加载失败时不应调用此函数改写已保存选择。 */
export function updateAppearancePreferences(preferences: AppearancePreferences, update: AppearancePreferenceUpdate): AppearancePreferencesResult {
  if (update.kind === 'brand') {
    if (!isBrandCopy(update.text)) return { ok: false, reason: 'invalid' }
    return parseAppearancePreferences({ ...preferences, brand: { ...preferences.brand, ...update.text } })
  }
  if (update.kind === 'display') {
    if (!isDisplayOption(update.option) || typeof update.value !== 'boolean') return { ok: false, reason: 'invalid' }
    return parseAppearancePreferences({ ...preferences, display: { ...(preferences.display ?? REQUIRED_DISPLAY_DEFAULTS), [update.option]: update.value } })
  }
  const { kind, id, options } = update
  const appearance = findAppearance(kind, id)
  if (!appearance) return { ok: false, reason: 'invalid' }
  if (Object.hasOwn(update, 'options')) {
    if (!isRecord(options) || !appearance.validateOptions(options)) return { ok: false, reason: 'invalid' }
    // 预设写入只换生效色，在 Host 的串行更新中保留最近自定义色。
    const customAccent =
      kind === 'skin' && id === 'explore-whale' && !Object.hasOwn(options, 'customAccent')
        ? readExploreWhaleCustomAccent(preferences.options.skin[id])
        : undefined
    const next = customAccent === undefined ? options : { ...options, customAccent }
    return parseAppearancePreferences({ ...preferences, options: { ...preferences.options, [kind]: { ...preferences.options[kind], [id]: next } } })
  }
  if (!appearance.availability.selectable) return { ok: false, reason: 'unavailable' }
  return parseAppearancePreferences({ ...preferences, selected: { ...preferences.selected, [kind]: id } })
}
