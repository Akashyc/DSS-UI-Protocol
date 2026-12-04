import { dshFoundationTokens, type FoundationCategory } from '../../packages/ui/foundation-tokens.ts'
import type { GalleryCard } from './gallery-types.ts'

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

const byCategory = (category: FoundationCategory) => dshFoundationTokens.filter((item) => item.category === category)

export const foundationTokensStyles = `
.dsh-foundation-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(13.5rem, 1fr));
  gap: 12px;
}
.dsh-foundation-swatch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--layer-1);
  border: 1px solid var(--edge-2);
  border-radius: var(--dsw-radius-md, 8px);
}
.dsh-foundation-chip {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: var(--dsw-radius-sm, 6px);
  border: 1px solid var(--edge-2);
}
.dsh-foundation-meta {
  min-width: 0;
  display: grid;
  gap: 2px;
}
.dsh-foundation-meta strong {
  font-size: 13px;
  color: var(--primary);
}
.dsh-foundation-meta code {
  font-size: 11px;
  color: var(--secondary);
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
  grid-template-columns: 16rem minmax(0, 1fr);
  align-items: baseline;
  gap: 12px;
  padding: 10px 12px;
  background: var(--layer-1);
  border: 1px solid var(--edge-2);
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
  min-width: 112px;
  min-height: 68px;
  padding: 10px 14px;
  font-size: 12px;
  color: var(--primary);
  background: var(--layer-1);
  border: 1px solid var(--edge-2);
  text-align: center;
  white-space: nowrap;
}
.dsh-foundation-spacing-list {
  display: grid;
  gap: 10px;
}
.dsh-foundation-spacing-row {
  display: grid;
  grid-template-columns: 10.5rem 17.5rem minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--layer-1);
  border: 1px solid var(--edge-2);
  border-radius: var(--dsw-radius-md, 8px);
}
.dsh-foundation-spacing-row > code {
  white-space: nowrap;
}
.dsh-foundation-bar {
  height: 10px;
  background: var(--brand, #4c6afc);
  border-radius: 999px;
}
`

export const foundationTokenCards: readonly GalleryCard[] = [
  {
    id: 'foundation-palette',
    section: '通用样式',
    title: '语义配色与表面层级',
    keywords: 'color palette surface border brand error 颜色 色板 表面 边框',
    examples: [
      {
        title: '核心表面、文字、边框与品牌状态色',
        kind: 'static',
        refs: [],
        evidence: 'DSH 通用语义词元，皮肤可通过修改词元统一驱动全局配色。',
        markup: `<div class="dsh-foundation-grid">${byCategory('palette')
          .map(
            (item) =>
              `<div class="dsh-foundation-swatch"><span class="dsh-foundation-chip" style="background:var(${escape(item.token)}, ${escape(item.fallback.split('/')[0].trim())})"></span><div class="dsh-foundation-meta"><strong>${escape(item.label)}</strong><code>${escape(item.token)}</code></div></div>`
          )
          .join('')}</div>`
      }
    ]
  },
  {
    id: 'foundation-typography',
    section: '通用样式',
    title: '字体与排印规范',
    keywords: 'typography font sans mono size 字体 字阶 等宽',
    examples: [
      {
        title: '正文、等宽与辅助字号阶梯',
        kind: 'static',
        refs: [],
        evidence: 'DSH 字体与字号词元。',
        markup: `<div class="dsh-foundation-type-list">
          <div class="dsh-foundation-type-row"><code>页面标题 · 22px / 650</code><span style="font-size:22px;font-weight:650;line-height:1.3">DSH 组件与皮肤规范</span></div>
          <div class="dsh-foundation-type-row"><code>卡片标题 · 15px / 600</code><span style="font-size:15px;font-weight:600;line-height:1.4">输入框与表单控件规范</span></div>
          <div class="dsh-foundation-type-row"><code>标准正文 · 14px / 400</code><span style="font-size:14px;line-height:1.5">保持同页控件宽度、高度与间距一致</span></div>
          <div class="dsh-foundation-type-row"><code>辅助说明 · 13px</code><span style="font-size:var(--dsh-content-font-size-secondary,13px);color:var(--secondary)">用于说明、提示与次级元信息</span></div>
          <div class="dsh-foundation-type-row"><code>等宽代码 · --ds-font-mono</code><code style="font-family:var(--ds-font-mono,ui-monospace,monospace);font-size:12px">defineSkin({ rules: [...] })</code></div>
        </div>`
      }
    ]
  },
  {
    id: 'foundation-geometry',
    section: '通用样式',
    title: '圆角与阴影层级',
    keywords: 'radius elevation shadow border 圆角 阴影 浮层',
    examples: [
      {
        title: '标准圆角阶梯（xs–xl）与浮层阴影',
        kind: 'static',
        refs: [],
        evidence: 'DSH 圆角与浮层阴影词元。',
        markup: `<div class="dsh-foundation-radii">${byCategory('geometry')
          .map((item) => {
            const isShadow = item.token.includes('elevation')
            const style = isShadow
              ? `border-radius:var(--dsw-radius-lg,12px);box-shadow:var(${item.token}, ${item.fallback})`
              : `border-radius:var(${item.token}, ${item.fallback})`
            const displayVal = isShadow ? '0 8px 24px' : item.fallback
            return `<div class="dsh-foundation-radius-box" style="${escape(style)}"><span>${escape(item.label)}</span><code style="font-size:10px;color:var(--secondary)">${escape(displayVal)}</code></div>`
          })
          .join('')}</div>`
      }
    ]
  },
  {
    id: 'foundation-spacing',
    section: '通用样式',
    title: '间距与控件尺度',
    keywords: 'spacing height width gap grid 间距 尺寸 对齐 高度 宽度',
    examples: [
      {
        title: '统一控件高度、表单标签列宽与标准宽度',
        kind: 'static',
        refs: [],
        evidence: '统一同页控件尺寸与对齐基准。',
        markup: `<div class="dsh-foundation-spacing-list">
          <div class="dsh-foundation-spacing-row"><strong>标准控件高度</strong><code>--dsh-control-height (32px)</code><div class="dsh-foundation-bar" style="width:32px;height:32px;border-radius:6px"></div></div>
          <div class="dsh-foundation-spacing-row"><strong>紧凑控件高度</strong><code>--dsh-control-height-sm (28px)</code><div class="dsh-foundation-bar" style="width:28px;height:28px;border-radius:6px"></div></div>
          <div class="dsh-foundation-spacing-row"><strong>标签对齐列宽</strong><code>--dsh-form-label-width (6.5rem)</code><div class="dsh-foundation-bar" style="width:6.5rem"></div></div>
          <div class="dsh-foundation-spacing-row"><strong>表单控件标准宽</strong><code>--dsh-form-field-width (16rem)</code><div class="dsh-foundation-bar" style="width:16rem"></div></div>
        </div>`
      }
    ]
  }
]
