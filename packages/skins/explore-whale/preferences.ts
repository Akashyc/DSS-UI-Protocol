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
