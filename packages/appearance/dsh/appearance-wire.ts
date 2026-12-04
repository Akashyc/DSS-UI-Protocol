import type { LegacyPortraitOptions } from '../legacy-portrait-options.js'
import type { AppearancePreferencesResult, BrandCopy, DisplayOption } from '../preferences.js'

/** Host 和调用端共用的唯一 POST 路径。 */
export const DSS_DATA_ROOT_PATH = '/dss-soul-system/data-root'

export type DssAppearanceRequest =
  | { action: 'appearance-read' }
  | { action: 'appearance-display'; option: DisplayOption; value: boolean }
  | ({ action: 'appearance-brand' } & BrandCopy)
  | { action: 'appearance-select'; kind: 'skin' | 'background' | 'boot'; id: string }
  | ({ action: 'appearance-portrait' } & LegacyPortraitOptions)
  | { action: 'appearance-accent' | 'appearance-custom-accent'; accent: string }
  | { action: 'appearance-sonar'; grid: boolean; contour: boolean; sonar: boolean; whale: boolean; fps: 30 | 60 | 120 }

export type DssAppearanceResponse = AppearancePreferencesResult | { readonly ok: false; readonly reason: 'save-unconfirmed' }
