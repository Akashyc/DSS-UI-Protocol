import { dshFoundationTokens } from '../../packages/ui/foundation-tokens.ts'
import type { GalleryCard } from './gallery-types.ts'

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const byCategory = (categories: readonly string[]) => dshFoundationTokens.filter((item) => categories.includes(item.category))

export const foundationTokensStyles = `
.dsh-foundation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 12px;
}
.dsh-foundation-swatch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--dsw-alias-surface-l1, var(--layer-1));
  border: 1px solid var(--dsw-alias-border-l2, var(--edge-2));
  border-radius: var(--dsw-radius-md, 8px);
}
.dsh-foundation-chip {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--dsw-radius-sm, 6px);
  border: 1px solid var(--dsw-alias-border-l2, var(--edge-2));
}
.dsh-foundation-meta {
  min-width: 0;
  display: grid;
  gap: 2px;
}
.dsh-foundation-meta strong {
  font-size: 12px;
  color: var(--dsw-alias-label-primary, var(--primary));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-foundation-meta code {
  font-size: 11px;
  color: var(--dsw-alias-label-secondary, var(--secondary));
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dsh-foundation-type-list {
  display: grid;
  gap: 10px;
}
.dsh-foundation-type-row {
  display: grid;
  grid-template-columns: 18rem minmax(0, 1fr);
  align-items: baseline;
  gap: 12px;
  padding: 10px 12px;
  background: var(--dsw-alias-surface-l1, var(--layer-1));
  border: 1px solid var(--dsw-alias-border-l2, var(--edge-2));
  border-radius: var(--dsw-radius-md, 8px);
}
.dsh-foundation-type-row > code {
  white-space: nowrap;
}
.dsh-foundation-radii {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.dsh-foundation-radius-box {
  display: grid;
  place-items: center;
  gap: 4px;
  min-width: 128px;
  min-height: 70px;
  padding: 10px 14px;
  font-size: 12px;
  color: var(--dsw-alias-label-primary, var(--primary));
  background: var(--dsw-alias-surface-l1, var(--layer-1));
  border: 1px solid var(--dsw-alias-border-l2, var(--edge-2));
  text-align: center;
  white-space: nowrap;
}
`

const paletteTokens = [...byCategory(['brand', 'surface', 'label', 'border', 'state']).slice(0, 20)]

const radiusTokens = byCategory(['radius'])
const elevationTokens = byCategory(['elevation']).slice(0, 4)
const typographyTokens = byCategory(['typography']).slice(0, 8)

export const foundationTokenCards: readonly GalleryCard[] = [
  {
    id: 'foundation-palette',
    section: '通用样式',
    title: '语义配色与表面层级',
    keywords: 'color palette surface border brand error dsw-alias 颜色 色板 表面 边框',
    examples: [
      {
        title: 'DSH 真实语义词元（brand / surface / label / border / state）',
        kind: 'static',
        refs: [],
        evidence: '来自 native/data/tokens.json（共 418 项真实 --dsw-* 词元）。',
        markup: `<div class="dsh-foundation-grid">${paletteTokens
          .map(
            (item) =>
              `<div class="dsh-foundation-swatch"><span class="dsh-foundation-chip" style="background:var(${escape(item.token)}, ${escape(item.light)})"></span><div class="dsh-foundation-meta"><strong>${escape(item.token.replace('--dsw-alias-', ''))}</strong><code>${escape(item.light)}</code></div></div>`
          )
          .join('')}</div>`
      }
    ]
  },
  {
    id: 'foundation-typography',
    section: '通用样式',
    title: '字体与排印词元',
    keywords: 'typography font sans mono size dsw-font 字体 字阶 等宽',
    examples: [
      {
        title: 'DSH 字体词元阶梯',
        kind: 'static',
        refs: [],
        evidence: '来自 native/data/tokens.json typography 分组。',
        markup: `<div class="dsh-foundation-type-list">${typographyTokens
          .map(
            (item) =>
              `<div class="dsh-foundation-type-row"><code>${escape(item.token)}</code><span style="font:var(${escape(item.token)})">DSH 组件与皮肤规范 · Specimen</span></div>`
          )
          .join('')}</div>`
      }
    ]
  },
  {
    id: 'foundation-geometry',
    section: '通用样式',
    title: '圆角与阴影层级',
    keywords: 'radius elevation shadow border dsw-radius 圆角 阴影 浮层',
    examples: [
      {
        title: 'DSH 标准圆角（--dsw-radius-*）与浮层阴影（--dsw-elevation-*）',
        kind: 'static',
        refs: [],
        evidence: '来自 native/data/tokens.json radius 与 elevation 分组。',
        markup: `<div class="dsh-foundation-radii">${[...radiusTokens, ...elevationTokens]
          .map((item) => {
            const isShadow = item.category === 'elevation'
            const style = isShadow
              ? `border-radius:var(--dsw-radius-lg,12px);box-shadow:var(${item.token}, ${item.light})`
              : `border-radius:var(${item.token}, ${item.light})`
            return `<div class="dsh-foundation-radius-box" style="${escape(style)}"><span>${escape(item.token.replace('--dsw-', ''))}</span><code style="font-size:10px;color:var(--secondary)">${escape(isShadow ? 'elevation' : item.light)}</code></div>`
          })
          .join('')}</div>`
      }
    ]
  }
]
