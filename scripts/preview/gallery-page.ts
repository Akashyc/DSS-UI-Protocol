import { galleryClient } from './gallery-client.ts'
import type { GalleryCard } from './gallery-types.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string): string => value.replace(/[&<>"']/gu, (symbol) => entities[symbol])

const renderPreviewLink = ({ href, label }: { href: string; label: string }) => `<a class="dsh-preview-link" href="${escape(href)}">${escape(label)}</a>`

const renderPreviewStatus = (label: string) => `<span class="dsh-pill">${escape(label)}</span>`

const renderPreviewLinkCard = ({ href, label, content, filterKey }: { href: string; label: string; content: string; filterKey?: string }) =>
  `<li class="dsh-preview-card"${filterKey ? ` data-filter-item="${escape(filterKey)}"` : ''}><a class="dsh-preview-card-link" href="${escape(href)}">${escape(label)}</a>${content}</li>`

const searchIcon =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="4.8"/><path d="m10.8 10.8 3 3" stroke-linecap="round"/></svg>'

/** 生成自包含离线皮肤与终端预览 HTML（原生结构直接来自 DSH-UIUX）。 */
export function renderGallery(
  cards: readonly GalleryCard[],
  styles: string,
  skinCss = '',
  skinName = '探索鲸影 · 深海蓝',
  scrollbarClient = '',
  mappedCardIds?: ReadonlySet<string>,
  sourceDate = ''
) {
  const sections = new Map<string, GalleryCard[]>()
  for (const card of cards) {
    const group = sections.get(card.section) ?? []
    group.push(card)
    sections.set(card.section, group)
  }
  const groups = [...sections]
  const isFoundation = (card: GalleryCard) => card.id.startsWith('foundation-')
  const isDss = (card: GalleryCard) => card.id.startsWith('dss-')

  const detail = (
    card: GalleryCard
  ) => `<section class="gallery-detail" id="${escape(card.id)}" data-component-detail data-search-card="${escape([card.id, card.title, card.keywords ?? '', card.section].join(' '))}" aria-labelledby="${escape(card.id)}-title">
<p class="gallery-back">${renderPreviewLink({ href: '#overview', label: '← 返回组件总览' })}</p>
<h2 id="${escape(card.id)}-title" data-route-heading tabindex="-1">${escape(card.title)}</h2>
<p class="gallery-meta">${escape(card.section)} · ${card.examples.length} 个样例</p>
${card.examples
  .map(
    (example, index) => `<article class="gallery-example" id="${escape(card.id)}-demo-${index + 1}" data-search-example="${escape(example.title)}">
<h3 data-route-heading data-search-title>${escape(example.title)}</h3>
<div class="gallery-demo specimen-light" data-demo="${escape(card.id)}-${index + 1}"${index === 0 ? ' data-thumbnail-source' : ''}>${example.markup}</div>
</article>`
  )
  .join('\n')}
</section>`

  const mappedCount = mappedCardIds ? cards.filter((c) => isFoundation(c) || mappedCardIds.has(c.id.replace(/^dsh-/u, ''))).length : 0
  const dssCount = cards.filter(isDss).length
  const unmappedCount = cards.length - mappedCount - dssCount

  const html = `<!doctype html>
<html lang="zh-CN" data-theme="light" data-dss-example-skin><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
<title>${escape(skinName)}</title><style>${styles}\n${skinCss}</style></head>
<body class="specimen-light" data-gallery-theme><a class="gallery-skip" href="#main">跳转到内容</a>
<header class="gallery-top"><div class="gallery-top-inner"><a class="gallery-brand" href="#overview">${escape(skinName)}</a><span class="gallery-meta">DSH 样式基线 · ${escape(sourceDate)}</span>
<form class="gallery-search gallery-enhanced-only" role="search" data-search-form><span class="dsh-input">${searchIcon}<input id="component-search" type="search" aria-label="搜索组件或样例" placeholder="搜索组件或样例" data-search></span><button class="dsh-button dsh-button-outline dsh-button-small" type="button" data-clear-search>清空</button></form>
<a class="dsh-button dsh-button-small dsh-button-outline" href="./native/index.html">DSH 原生图鉴</a>
<div class="gallery-enhanced-only"><label class="dsh-switch"><input type="checkbox" role="switch" data-theme-switch><span class="dsh-switch-track" aria-hidden="true"></span>暗色预览</label></div></div></header>
<div class="gallery-layout"><nav class="gallery-nav" aria-label="组件分类" data-gallery-nav><div class="gallery-nav-home">${renderPreviewLink({ href: '#overview', label: '组件总览' })}</div>${groups
    .map(
      ([name, group]) =>
        `<details class="gallery-nav-group" open><summary class="gallery-nav-summary"><span>${escape(name)}</span><span class="gallery-nav-count">${group.length}</span></summary><ul role="list">${group
          .map((card) => `<li>${renderPreviewLink({ href: `#${card.id}`, label: card.title })}</li>`)
          .join('')}</ul></details>`
    )
    .join('')}</nav>
<main class="gallery-main" id="main"><section id="overview" class="gallery-overview" data-overview><h1 data-route-heading tabindex="-1">组件总览</h1>
<div class="gallery-filters gallery-enhanced-only dsh-segment-control" role="group" aria-label="组件筛选">${[
    ['all', `全部（${cards.length}）`],
    ['mapped', `已接入皮肤（${mappedCount}）`],
    ['unmapped', `未接入（${unmappedCount}）`],
    ['dss', `DSS 终端（${dssCount}）`]
  ]
    .map(([key, text], index) => `<button type="button" data-gallery-filter="${key}" aria-pressed="${index === 0 ? 'true' : 'false'}">${escape(text)}</button>`)
    .join('')}</div>
<p class="gallery-muted" data-search-status role="status"></p>
<div class="gallery-search-results" data-search-results hidden></div>
<div data-category-list>${groups
    .map(
      (
        [name, group],
        index
      ) => `<section class="gallery-category" id="category-${index + 1}" data-category-group><h2>${escape(name)}</h2><ul class="gallery-grid" role="list">
${group
  .map((card) => {
    const nativeId = card.id.replace(/^dsh-/u, '')
    const isMapped = isFoundation(card) || Boolean(mappedCardIds?.has(nativeId))
    const filterKey = isDss(card) ? 'dss' : isMapped ? 'mapped' : 'unmapped'
    const badge = isFoundation(card) ? '通用样式' : isDss(card) ? 'DSS 终端' : isMapped ? '已接入' : '未接入'
    return renderPreviewLinkCard({
      href: `#${card.id}`,
      label: card.title,
      filterKey,
      content: `${renderPreviewStatus(badge)}
<div class="gallery-thumb specimen-light" aria-hidden="true" inert data-thumbnail="${escape(card.id)}"></div>
<p class="gallery-card-foot">${escape(card.examples[0].title)} · ${card.examples.length} 个样例</p>`
    })
  })
  .join('')}</ul></section>`
    )
    .join('\n')}</div>
</section>${cards.map(detail).join('\n')}</main></div><script>${galleryClient}${scrollbarClient}</script></body></html>\n`

  return {
    html,
    cardCount: cards.length,
    exampleCount: cards.reduce((sum, card) => sum + card.examples.length, 0)
  }
}
