import {
  renderButton,
  renderInput,
  renderPreviewDisclosure,
  renderPreviewLink,
  renderPreviewLinkCard,
  renderPreviewStatus,
  renderSwitch
} from '../../packages/ui/preview/preview.ts'
import type { CatalogRow } from './catalog.ts'
import { galleryClient } from './gallery-client.ts'
import { buildGalleryMigration } from './gallery-migration.ts'
import type { GalleryCard, GalleryExample, GalleryGap, GalleryMigration, GalleryPack } from './gallery-types.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string): string => value.replace(/[&<>"']/gu, (symbol) => entities[symbol])
const basename = (path: string): string => path.split('/').at(-1) ?? path
const rowId = (row: CatalogRow, index: number): string => `source-${index + 1}-${row.sourceLine}`
const labels = { interactive: '可操作', static: '静态样例', unverified: '证据不足', host: '宿主／外部职责', na: '不适用', pending: '待处理' } as const
const idPattern = /^[a-z][a-z0-9-]*$/u

/** 纯组件预览收录的核心组件与独立模块，避免业务页面组合过度膨胀目录。 */
const curatedCardIds = new Set([
  'fnd-button',
  'fnd-input',
  'fnd-switch',
  'fnd-checkbox',
  'fnd-pill',
  'fnd-segmented-tabs',
  'fnd-segmented-control',
  'fnd-menu',
  'fnd-modal',
  'fnd-tooltip',
  'fnd-toast',
  'fnd-hover-card',
  'fnd-image-lightbox',
  'fnd-progress',
  'fnd-markdown',
  'fnd-code-block',
  'fnd-diff-block',
  'fnd-terminal-block',
  'fnd-shell-frame',
  'fnd-sidebar-navigation',
  'fnd-right-sidebar',
  'fnd-home',
  'fnd-dock-tabs',
  'fnd-desktop-welcome',
  'fnd-desktop-update',
  'conv-message-flow',
  'conv-reasoning',
  'conv-composer',
  'conv-context-meter',
  'tool-row',
  'tool-file-tree',
  'set-general',
  'set-models'
])

function evidenceHtml(value: string): string {
  let offset = 0
  let output = ''
  for (const m of value.matchAll(/\[([^\]]+)\]\((https:\/\/(?:github\.com\/deepseek-ai\/deepseek-harness\/|api-docs\.deepseek\.com\/)[^\s)<>]+)\)/gu)) {
    output += `${escape(value.slice(offset, m.index))}<a href="${escape(m[2])}" rel="noreferrer">${escape(m[1])}</a>`
    offset = m.index + m[0].length
  }
  return output + escape(value.slice(offset))
}

type Entry = { row: CatalogRow; id: string; keys: readonly string[]; ordinal: number }
type ExampleLink = { card: GalleryCard; example: GalleryExample; index: number; migration?: GalleryMigration }
type Part = { key: string; links: ExampleLink[]; gaps: GalleryGap[] }

/** 同一候选部位在不同分册或同表不同用点有不同身份。 */
function linkCatalog(rows: readonly CatalogRow[], packs: readonly GalleryPack[]) {
  const files = [...new Set(rows.map((row) => row.sourcePath))]
  const entries: Entry[] = rows.map((row, ordinal) => ({ row, id: rowId(row, files.indexOf(row.sourcePath)), keys: row.parts, ordinal }))
  const parts = entries.map((entry) => entry.keys.map((key) => ({ key, links: [], gaps: [] }) satisfies Part as Part))
  const diagnostics: string[] = []
  const byRef = new Map<string, Part[]>()
  const put = (ref: string, part: Part) => {
    const matches = byRef.get(ref) ?? []
    matches.push(part)
    byRef.set(ref, matches)
  }
  for (const entry of entries) {
    const file = basename(entry.row.sourcePath)
    const locator = `${file}#L${entry.row.sourceLine}`
    for (const part of parts[entry.ordinal]) {
      put(`${file}/${part.key}`, part)
      put(locator, part)
      put(`${locator}/${part.key}`, part)
    }
  }
  const resolve = (files: readonly string[], refs: readonly string[], owner: string): Part[] => {
    const found = new Set<Part>()
    for (const ref of refs) {
      const hits = ref.includes('#L') || ref.includes('.md/') ? (byRef.get(ref) ?? []) : files.flatMap((file) => byRef.get(`${file}/${ref}`) ?? [])
      if (!hits.length) diagnostics.push(`${owner}：${ref} 未匹配登记行`)
      else if (!ref.includes('#L') && entries.filter((entry) => parts[entry.ordinal].some((part) => hits.includes(part))).length > 1) {
        diagnostics.push(`${owner}：${ref} 对应多个用点；请用分册#L行号/部位标识`)
      } else for (const hit of hits) found.add(hit)
    }
    return [...found]
  }
  const cards = new Set<string>()
  for (const pack of packs) {
    for (const card of pack.cards) {
      if (!idPattern.test(card.id) || cards.has(card.id)) throw new Error(`组件锚点无效或重复：${card.id}`)
      cards.add(card.id)
      if (!card.examples.length) throw new Error(`组件没有可见示例：${card.id}`)
      card.examples.forEach((example, index) => {
        const owner = `${card.title}／${example.title}`
        if (!example.markup.trim() || !example.evidence.trim()) throw new Error(`示例缺少内容或证据：${owner}`)
        const linked = new Set(resolve(pack.files, example.refs, owner))
        const migrations = new Map<Part, GalleryMigration>()
        if (rows.length) {
          for (const mark of example.migration ?? []) {
            const matches = resolve(pack.files, [mark.ref], owner)
            if (!matches.length || matches.some((part) => !linked.has(part) || migrations.has(part))) {
              throw new Error(`${owner}：迁移标记 ${mark.ref} 未命中本示例的已有登记，或重复标注了同一部位`)
            }
            for (const part of matches) migrations.set(part, mark)
          }
        }
        for (const part of linked) part.links.push({ card, example, index, migration: migrations.get(part) })
      })
    }
    for (const gap of pack.gaps ?? []) for (const part of resolve(pack.files, gap.refs, gap.reason)) part.gaps.push(gap)
  }
  return { files, entries, parts, diagnostics }
}

function primary(part: Part): keyof typeof labels {
  if (part.links.some((link) => link.example.kind === 'interactive')) return 'interactive'
  if (part.links.length) return 'static'
  return part.gaps[0]?.status ?? 'pending'
}

function sourceStatus(part: Part): string {
  const links = part.links.map(({ card, example, index }) => `<a href="#${card.id}-demo-${index + 1}">${escape(card.title)}／${escape(example.title)}</a>`)
  return `${escape(labels[primary(part)])}${links.length ? `: ${links.join(' · ')}` : ''}${part.gaps.map((gap) => `<br>${escape(labels[gap.status])}：${escape(gap.reason)}`).join('')}`
}

const reportCell = (value: string): string => value.replaceAll('|', '\\|').replaceAll('\n', ' ')

/** 同一份联结结果生成可离线浏览的单文件和逐行 Markdown 对账。 */
export function renderGallery(
  rows: readonly CatalogRow[],
  packs: readonly GalleryPack[],
  styles: string,
  exampleSkinCss = '',
  skinName?: string,
  scrollbarClient = '',
  extraCards: readonly GalleryCard[] = [],
  mappedCardIds?: ReadonlySet<string>
) {
  const pageTitle = skinName ?? (exampleSkinCss ? 'DSS 组件库开发样例' : 'DSH 0.2.2-rc.5 组件预览')
  const pageContext = skinName ? `${skinName} · 仅离线 · 非默认皮肤` : exampleSkinCss ? '开发样例 · 非默认皮肤' : '0.2.2-rc.5'
  const { files, entries, parts, diagnostics } = linkCatalog(rows, packs)
  const extraIds = new Set(extraCards.map((card) => card.id))
  const isFoundation = (card: GalleryCard) => card.id.startsWith('foundation-')
  const sections = new Map<string, GalleryCard[]>()
  for (const card of [
    ...extraCards.filter(isFoundation),
    ...packs.flatMap((pack) => pack.cards).filter((card) => curatedCardIds.has(card.id)),
    ...extraCards.filter((card) => !isFoundation(card))
  ]) {
    const group = sections.get(card.section) ?? []
    group.push(card)
    sections.set(card.section, group)
  }
  const groups = [...sections]
  const cards = groups.flatMap(([, group]) => group)
  const counts = { interactive: 0, static: 0, unverified: 0, host: 0, na: 0, pending: 0 }
  for (const item of parts.flat()) counts[primary(item)] += 1
  const interactiveCards = cards.filter((card) => card.examples.some((example) => example.kind === 'interactive')).length
  const staticCards = cards.length - interactiveCards
  const exampleCount = cards.reduce((sum, card) => sum + card.examples.length, 0)
  const stats = `${cards.length} 个组件条目 · ${exampleCount} 个用点样例 · ${interactiveCards} 个可试用 · ${staticCards} 个仅静态。${rows.length} 条原始登记完整保留。`
  const rowCounts = { interactive: 0, static: 0, partial: 0, limited: 0, pending: 0 }
  for (const items of parts) {
    const types = items.map(primary)
    if (types.includes('pending')) rowCounts.pending += 1
    else if (types.every((type) => type === 'interactive' || type === 'static')) rowCounts[types.includes('interactive') ? 'interactive' : 'static'] += 1
    else if (types.some((type) => type === 'interactive' || type === 'static')) rowCounts.partial += 1
    else rowCounts.limited += 1
  }
  const rowStats = `按登记行：${rowCounts.interactive} 行各部位有样例且至少一处关联可操作用点，${rowCounts.static} 行仅静态，${rowCounts.partial} 行部分部位有样例，${rowCounts.limited} 行记录证据或职责边界，${rowCounts.pending} 行待处理。`
  const scope =
    '可操作表示关联样例有本地交互，不表示该样例中的每个部位本身可操作、所有状态可触发，或宿主已覆盖。缺证不等于该状态不存在。登记项可在有关联样例时同时保留证据或职责限制。'
  const cardSources = new Map<string, Entry[]>()
  const exampleSearch = new Map<GalleryExample, Set<string>>()
  const rowSearch = (row: CatalogRow): string => [row.section, row.scope, row.details].join(' ')
  for (const entry of entries) {
    const ids = new Set<string>()
    for (const part of parts[entry.ordinal])
      for (const { card, example } of part.links) {
        ids.add(card.id)
        const words = exampleSearch.get(example) ?? new Set<string>()
        words.add(part.key)
        words.add(rowSearch(entry.row))
        exampleSearch.set(example, words)
      }
    for (const id of ids) cardSources.set(id, [...(cardSources.get(id) ?? []), entry])
  }
  const detail = (
    card: GalleryCard
  ) => `<section class="gallery-detail" id="${card.id}" data-component-detail data-search-card="${escape([card.id, card.title, card.keywords ?? '', card.section].join(' '))}" aria-labelledby="${card.id}-title">
<p class="gallery-back">${renderPreviewLink({ href: '#overview', label: '← 返回组件总览' })}</p><h2 id="${card.id}-title" data-route-heading tabindex="-1">${escape(card.title)}</h2>
<p class="gallery-meta">${escape(card.section)} · ${card.examples.length} 个样例</p>
${card.examples
  .map(
    (
      example,
      index
    ) => `<article class="gallery-example" id="${card.id}-demo-${index + 1}" data-search-example="${escape([example.title, labels[example.kind], ...example.refs, ...(exampleSearch.get(example) ?? [])].join(' '))}">
<h3 data-route-heading data-search-title>${escape(example.title)} ${renderPreviewStatus(labels[example.kind])}</h3>
<div class="gallery-demo specimen-light" data-demo="${card.id}-${index + 1}"${index === 0 ? ' data-thumbnail-source' : ''}>${example.markup}</div>
</article>`
  )
  .join('\n')}
</section>`
  const audit = files
    .map((path, fileIndex) =>
      renderPreviewDisclosure({
        id: `file-${fileIndex + 1}`,
        label: basename(path),
        content: `<dl class="gallery-evidence-list">
${entries
  .filter((entry) => entry.row.sourcePath === path)
  .map((entry) => {
    const registered = parts[entry.ordinal].filter((part) => !part.links.length)
    const registration = registered.length
      ? ` data-search-registration="${escape([basename(path), rowSearch(entry.row), ...registered.flatMap((part) => [part.key, labels[primary(part)], ...part.gaps.map((gap) => gap.reason)])].join(' '))}" data-search-registration-title="${escape(registered.map((part) => part.key).join('、'))}" data-search-registration-label="${escape(
          `${entry.row.section} · ${registered
            .map((part) => labels[primary(part)])
            .filter((label, i, all) => all.indexOf(label) === i)
            .join('／')}`
        )}"`
      : ''
    return `<dt id="${entry.id}"${registration}><code>${escape(entry.keys.join('、'))}</code> · ${escape(entry.row.section)}:${entry.row.sourceLine}</dt><dd>${escape(entry.row.details)}<ul>${parts[entry.ordinal].map((part) => `<li><code>${escape(part.key)}</code>：${sourceStatus(part)}</li>`).join('')}</ul>${renderPreviewDisclosure({ label: '映射与原始依据', content: `<p>${escape(entry.row.scope)} · ${escape(entry.row.mapping)}</p><p>${evidenceHtml(entry.row.evidence)}</p>` })}</dd>`
  })
  .join('\n')}
</dl><p><a href="#evidence-${fileIndex + 1}" id="evidence-${fileIndex + 1}">登记清单锚点</a></p>`
      })
    )
    .join('\n')
  const html = `<!doctype html>
<html lang="zh-CN" data-theme="light"${exampleSkinCss ? ' data-dss-example-skin' : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'">
<title>${escape(pageTitle)}</title><style>${styles}${packs.map((pack) => pack.styles ?? '').join('\n')}${exampleSkinCss}</style>
<noscript><style>.gallery-demo dialog[data-dialog] { display: block; position: static; width: auto; margin: .55rem 0; } .gallery-demo [data-panel][hidden] { display: block !important; }</style></noscript></head>
<body class="specimen-light" data-gallery-theme><a class="gallery-skip" href="#main">跳转到内容</a>
<header class="gallery-top"><div class="gallery-top-inner"><a class="gallery-brand" href="#overview">${escape(skinName ?? 'DSH 组件预览')}</a><span class="gallery-meta">${escape(pageContext)}</span>
<form class="gallery-search gallery-enhanced-only" role="search" data-search-form>${renderInput({ id: 'component-search', label: '搜索组件或样例', type: 'search', placeholder: '搜索组件或样例', showIcon: true, catalogSearch: true })}${renderButton({ label: '清空', clearSearch: true, small: true })}</form>
<a class="dsh-button dsh-button-small dsh-button-outline" href="./native/index.html">DSH 原生图鉴</a>
<div class="gallery-enhanced-only">${renderSwitch({ label: '暗色预览', previewTheme: true })}</div></div></header>
<div class="gallery-layout"><nav class="gallery-nav" aria-label="组件分类" data-gallery-nav><div class="gallery-nav-home">${renderPreviewLink({ href: '#overview', label: '组件总览' })}</div>${groups
    .map(
      ([name, group]) =>
        `<details class="gallery-nav-group" open><summary class="gallery-nav-summary"><span>${escape(name)}</span><span class="gallery-nav-count">${group.length}</span></summary><ul role="list">${group
          .map((card) => `<li>${renderPreviewLink({ href: `#${card.id}`, label: card.title })}</li>`)
          .join('')}</ul></details>`
    )
    .join('')}</nav>
<main class="gallery-main" id="main"><section id="overview" class="gallery-overview" data-overview><h1 data-route-heading tabindex="-1">组件总览</h1>
<div class="gallery-filters gallery-enhanced-only dsh-segment-control" role="group" aria-label="组件筛选">${(mappedCardIds
    ? [
        ['all', `全部（${cards.length}）`],
        ['mapped', `已接入皮肤（${cards.filter((card) => mappedCardIds.has(card.id) || isFoundation(card)).length}）`],
        ['unmapped', `未接入（${cards.filter((card) => !mappedCardIds.has(card.id) && !extraIds.has(card.id)).length}）`],
        ['dss', `DSS 终端（${extraCards.filter((card) => !isFoundation(card)).length}）`]
      ]
    : [
        ['all', `全部（${cards.length}）`],
        ['interactive', `可试用（${interactiveCards}）`],
        ['static', `仅静态（${staticCards}）`]
      ]
  )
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
    const isInteractive = card.examples.some((example) => example.kind === 'interactive')
    const filterKey = mappedCardIds
      ? isFoundation(card) || mappedCardIds.has(card.id)
        ? 'mapped'
        : extraIds.has(card.id)
          ? 'dss'
          : 'unmapped'
      : isInteractive
        ? 'interactive'
        : 'static'
    const badge = mappedCardIds
      ? isFoundation(card)
        ? '通用样式'
        : extraIds.has(card.id)
          ? 'DSS 终端'
          : mappedCardIds.has(card.id)
            ? '已接入'
            : '未接入'
      : isFoundation(card)
        ? '通用样式'
        : isInteractive
          ? '可试用'
          : '静态'
    return renderPreviewLinkCard({
      href: `#${card.id}`,
      label: card.title,
      filterKey,
      content: `${renderPreviewStatus(badge)}
<div class="gallery-thumb specimen-light" aria-hidden="true" inert data-thumbnail="${card.id}"></div>
<p class="gallery-card-foot">${escape(card.examples[0].title)} · ${card.examples.length} 个样例</p>`
    })
  })
  .join('')}</ul></section>`
    )
    .join('\n')}</div>
</section>${cards.map(detail).join('\n')}</main></div><script>${galleryClient}${scrollbarClient}</script></body></html>\n`
  const report = `# DSH 0.2.2-rc.5 组件预览对账\n\n[打开交互组件预览](DSH-Native-0.2.2-rc.5.html)\n\n${stats}\n\n${scope}\n\n${rowStats}\n\n${Object.entries(
    counts
  )
    .map(([key, count]) => `- ${labels[key as keyof typeof labels]}：${count}`)
    .join('\n')}\n\n${files
    .map(
      (path) =>
        `## ${basename(path)}\n\n| 行 | 已登记部位 | 预览结果 |\n| --- | --- | --- |\n${entries
          .filter((entry) => entry.row.sourcePath === path)
          .map(
            (entry) =>
              `| [${entry.row.sourceLine}](DSH-Native-0.2.2-rc.5.html#${entry.id}) | ${reportCell(entry.keys.join('、'))} | ${parts[entry.ordinal].map((part) => reportCell(`${part.key}：${labels[primary(part)]}${part.links.length ? `（${part.links.map(({ card, example, index }) => `[${example.title}](DSH-Native-0.2.2-rc.5.html#${card.id}-demo-${index + 1})`).join('、')}）` : ''}${part.gaps.length ? `；${part.gaps.map((gap) => `${labels[gap.status]}：${gap.reason}`).join('；')}` : ''}`)).join('；')} |`
          )
          .join('\n')}\n`
    )
    .join('\n')}${diagnostics.length ? `\n## 联结诊断\n\n${diagnostics.map((item) => `- ${item}`).join('\n')}\n` : ''}`
  const baselineCards = packs.flatMap((pack) => pack.cards)
  const migration = buildGalleryMigration(entries, parts, baselineCards)
  return {
    html,
    report: report + migration.report,
    migrationBaseline: migration.baseline,
    migrationCounts: migration.counts,
    shellMigrationCounts: migration.shellCounts,
    counts,
    diagnostics,
    exampleCount,
    cardCount: cards.length,
    interactiveCards
  }
}
