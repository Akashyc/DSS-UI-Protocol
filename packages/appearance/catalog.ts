import { exploreWhalePalette, parseExploreWhaleAccent } from './explore-whale.js'
import { LEGACY_PORTRAIT_DEFAULT_OPTIONS, LEGACY_PORTRAIT_ID, parseLegacyPortraitOptions } from './legacy-portrait-options.js'

export const APPEARANCE_KINDS = ['skin', 'boot', 'background'] as const
export type AppearanceKind = (typeof APPEARANCE_KINDS)[number]
export const DEFAULT_APPEARANCE_ID = 'default'

export const APPEARANCE_KIND_LABELS = {
  skin: '皮肤',
  boot: '片头',
  background: '背景'
} as const satisfies Readonly<Record<AppearanceKind, string>>

export type AppearanceOptions = Readonly<Record<string, unknown>>

export type AppearanceAvailability = { readonly selectable: true } | { readonly selectable: false; readonly reason: string }

/** 单品静态声明；可选不代表已经应用到宿主。 */
export interface AppearanceDefinition {
  readonly id: string
  readonly label: string
  readonly availability: AppearanceAvailability
  readonly defaultOptions: AppearanceOptions
  readonly validateOptions: (options: AppearanceOptions) => boolean
}

function defaultAppearance(label: string): AppearanceDefinition {
  return {
    id: DEFAULT_APPEARANCE_ID,
    label,
    availability: { selectable: true },
    defaultOptions: Object.freeze({}),
    validateOptions: (options) => Reflect.ownKeys(options).length === 0
  }
}

/** 各类默认项仅表示不施加该类 DSS 效果。待单品就绪后显式登记。 */
export const APPEARANCE_CATALOG: Readonly<Record<AppearanceKind, readonly AppearanceDefinition[]>> = {
  skin: [
    defaultAppearance('DSH 官方皮肤'),
    {
      id: 'explore-whale',
      label: '探索鲸影',
      availability: { selectable: true },
      defaultOptions: Object.freeze({ accent: exploreWhalePalette[0].accent }),
      validateOptions: (options) => {
        const hasCustom = Object.hasOwn(options, 'customAccent')
        if (Reflect.ownKeys(options).length !== (hasCustom ? 2 : 1) || !Object.hasOwn(options, 'accent')) return false
        const { accent, customAccent } = options
        const parsed = parseExploreWhaleAccent(accent)
        const custom = parseExploreWhaleAccent(customAccent)
        return parsed.ok && parsed.options.accent === accent && (!hasCustom || (custom.ok && custom.options.accent === customAccent))
      }
    }
  ],
  boot: [
    defaultAppearance('无动画'),
    {
      id: LEGACY_PORTRAIT_ID,
      label: '鲸鲸凝视',
      availability: { selectable: true },
      defaultOptions: LEGACY_PORTRAIT_DEFAULT_OPTIONS,
      validateOptions: (options) => parseLegacyPortraitOptions(options).ok
    }
  ],
  background: [
    defaultAppearance('静态底色'),
    {
      id: 'sonar-chart',
      label: '声呐海图',
      availability: { selectable: true },
      defaultOptions: Object.freeze({ grid: true, contour: true, sonar: true, whale: true, fps: 60 }),
      validateOptions: (options) => {
        if (Reflect.ownKeys(options).length !== 5) return false
        if (!['grid', 'contour', 'sonar', 'whale'].every((key) => Object.hasOwn(options, key) && typeof options[key] === 'boolean')) return false
        // 沿用旧值：120 跟随刷新率、不封顶，30 为省电档。
        return Object.hasOwn(options, 'fps') && (options.fps === 30 || options.fps === 60 || options.fps === 120)
      }
    }
  ]
}

/** 仅返回该类别显式登记的外观，不从对象原型查找。 */
export function findAppearance(kind: AppearanceKind, id: string): AppearanceDefinition | undefined {
  if (!Object.hasOwn(APPEARANCE_CATALOG, kind) || id === '__proto__' || id === 'constructor' || id === 'prototype') return undefined
  return APPEARANCE_CATALOG[kind].find((appearance) => appearance.id === id)
}
