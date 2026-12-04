import { previewThemeStyles } from '../../packages/ui/preview/preview.ts'
import type { CatalogRow } from './catalog.ts'
import { chatPanels, chatStyles } from './chat-batch.ts'
import { sharedPanels, sharedStyles } from './shared-batch.ts'
import { comparisonTitles, getComparison, getComparisonSpecimens, getLayouts, getSpecimens } from './specimens.ts'
import type { Specimen } from './specimens.ts'
import { usepointPanels, usepointStyles } from './usepoint-batch.ts'

const legacyPageStyles = `
  * { box-sizing: border-box; }
  html { scroll-padding-top: 1rem; }
  body { margin: 0; color: #1a242b; background: #f5f6f7; font: 1rem/1.6 system-ui, sans-serif; }
  main, .intro { max-width: 74rem; margin: auto; padding: 1.5rem clamp(1rem, 4vw, 3rem); }
  header { background: #fff; border-bottom: 1px solid #cbd1d6; }
  h1, h2, h3, h4, h5, p { margin-block: 0 .65rem; }
  h1 { font-size: clamp(1.65rem, 4vw, 2.7rem); line-height: 1.16; }
  h2 { margin-top: 1.8rem; }
  h3, h4, h5 { font-size: 1rem; }
  a { color: #164678; text-underline-offset: .14em; }
  a:focus-visible, summary:focus-visible { outline: 2px solid #164678; outline-offset: 3px; }
  code, dd, small { overflow-wrap: anywhere; }
  .muted { color: #49565e; }
  nav ul { display: flex; flex-wrap: wrap; gap: .3rem 1.25rem; padding-left: 1.25rem; }
  .section-links { columns: 2 18rem; }
  .section-links li { break-inside: avoid; }
  .record { margin: .5rem 0; padding: .6rem .75rem; border: 1px solid #d1d5d9; border-radius: .5rem; background: #fff; }
  .record:target { outline: 2px solid #164678; }
  .flag { margin-inline-start: .6em; color: #49565e; font-size: .9rem; }
  .row-details, .row-source { margin: .3rem 0; }
  details { margin: .4rem 0; }
  summary { width: fit-content; max-width: 100%; cursor: pointer; }
  dl { padding-inline-start: .85rem; border-inline-start: 2px solid #dce0e3; }
  dt { font-weight: 600; }
  dd { margin: 0 0 .3rem; }
`

export const referenceStyles = `
  .specimens { display: grid; gap: .75rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); margin: .6rem 0; }
  .specimen { min-width: 0; padding: .75rem; border: 1px solid #cbd1d6; border-radius: .5rem; }
  .specimen small { display: block; margin-top: .45rem; color: var(--secondary, #49565e); }
  ${previewThemeStyles}
  .sample-state { display: flex; flex-wrap: wrap; align-items: center; gap: .65rem; margin: .55rem 0; }
  .native-switch { width: 36px; height: 20px; padding: 2px; border-radius: 999px; background: var(--edge-3); }
  .native-switch > span { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--switch-thumb); }
  .native-switch.is-on { background: var(--brand); }
  .native-switch.is-on > span { background: var(--on-brand); transform: translateX(16px); }
  .native-switch.is-disabled { opacity: .5; }
  .native-switch.is-focused { outline: 2px solid var(--business); outline-offset: 2px; }
  .bar-states .sample-state { display: grid; grid-template-columns: minmax(3rem, 6rem) 1fr; }
  /* 随包 --dsw-specific-file-upload-track，亮暗分别声明相同值（311／462 行）。 */
  .native-upload { display: block; height: 2px; overflow: hidden; border-radius: 1px; background: rgb(0 0 0 / .08); }
  .native-upload span { display: block; width: 60%; height: 100%; border-radius: inherit; background: var(--brand); }
  .native-upload.is-unknown span { width: 35%; }
  .native-update { display: block; width: 100%; height: 4px; margin: 12px 0 8px; border: 0; appearance: none; background: var(--edge-2); accent-color: var(--brand); }
  .native-update::-webkit-progress-bar { background: var(--edge-2); }
  .native-update::-webkit-progress-value { background: var(--brand); }
  .native-update::-moz-progress-bar { background: var(--brand); }
  .native-menu { position: relative; isolation: isolate; width: min(100%, 360px); padding: 4px; border-radius: 16px;
    box-shadow: 0 0 0 .5px var(--menu-stroke), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05); }
  .native-menu-material { position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--material); backdrop-filter: blur(40px) saturate(150%); }
  .native-menu ul { max-height: 18rem; overflow: auto; margin: 0; padding: 0; list-style: none; }
  .native-menu-item { display: flex; align-items: center; min-height: 34px; padding: 6px 8px; border-radius: 12px; font-size: 13px; line-height: 20px; }
  .native-menu-item.is-highlighted { background: var(--hover); }
  .native-menu-item.is-disabled { opacity: .4; }
  .native-shortcut { margin-inline-start: auto; color: var(--caption); font: 11px/16px system-ui, sans-serif; }
  .native-menu-footer { margin-top: 3px; padding-top: 3px; border-top: .5px solid var(--edge-2); }
  .native-backing { display: block; padding: .5rem; border-radius: 16px; background: var(--base); }
  .native-overlay { margin: .5rem 0; padding: 16px; background: var(--mask); }
  .native-headless { min-height: 2.5rem; }
  .native-modal { width: min(380px, 100%); margin: auto; padding: 0 0 24px; border-radius: 28px; background: var(--layer-2);
    box-shadow: 0 0 0 .5px var(--edge-4), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05); }
  .native-modal-title { padding: 22px 14px 12px 24px; font-size: 16px; font-weight: 500; line-height: 24px; }
  .native-modal p { margin: 0; padding: 0 24px; font-size: 14px; line-height: 22px; }
  .native-warning { color: var(--warning); }
  .native-input { display: inline-flex; align-items: center; height: 32px; padding-inline: 8px; border: .5px solid var(--edge-4); border-radius: 12px; background: var(--layer-1); }
  .native-input.is-focused { border-color: var(--business); }
  .native-primary { display: inline-flex; align-items: center; height: 36px; padding-inline: 14px; border-radius: 12px; color: var(--on-brand); background: var(--brand); font-size: 14px; }
  .native-primary.is-disabled { opacity: .4; }
  .comparison-band { margin-block: 1rem; }
  .comparison-grid { display: grid; gap: .85rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr)); }
  .comparison-grid > div { min-width: 0; }
  .batch-panel { margin-block: .85rem; padding: .9rem; border: 1px solid #d1d5d9; border-radius: .5rem; background: #fff; }
  .batch-panel h3:target { text-decoration: underline; text-underline-offset: .2em; }
  .batch-examples > figure { margin: 0; }
  .batch-examples > figure > figcaption { margin-bottom: .65rem; color: var(--secondary); font-weight: 600; }
  .batch-examples { grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr)); }
  .batch-links { columns: 2 20rem; }
  .batch-links li { break-inside: avoid; }
  .comparison-grid label, .native-setting-head { display: block; font-size: 13px; font-weight: 500; line-height: 1.5; }
  .comparison-grid .native-input { max-width: 100%; }
  .comparison-grid .native-input input { min-width: 0; width: 100%; color: inherit; background: transparent; border: 0; font: 14px/22px system-ui, sans-serif; }
  .native-setting-row { display: grid; gap: 6px; padding: 12px 0; }
  .native-setting-row + .native-setting-row { border-top: .5px solid var(--edge-2); }
  .native-setting { width: 100%; min-width: 0; height: 34px; padding: 0 12px; border: .5px solid var(--edge-4); border-radius: 12px;
    background: var(--layer-3); color: var(--primary); font: 13px/1.5 system-ui, sans-serif; }
  .native-setting.is-focused { border-color: var(--business); }
  .native-setting:disabled { color: var(--tertiary); }
  .native-setting[aria-invalid="true"] { border-color: var(--error); }
  .native-setting-error, .native-setting-help { margin: 0; font-size: 12px; }
  .native-setting-error { color: var(--error); line-height: 1.5; }
  .native-setting-help { padding-top: 10px; color: var(--secondary); line-height: 1.6; }
  .native-setting-head span { float: inline-end; color: var(--secondary); font-size: 12px; font-weight: 400; }
  .native-risk { width: min(440px, 100%); }
  .native-risk-content { margin-inline: 24px; color: var(--secondary); font-size: 14px; line-height: 22px; }
  .native-risk-check { margin-top: 16px; line-height: 20px; }
  .native-risk-check span { color: var(--primary); }
  .native-decision-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 20px; padding: 0 24px; }
  .native-outline { color: var(--primary); background: transparent; box-shadow: inset 0 0 0 .5px var(--edge-3); }
  .native-danger { background: var(--error); }
  .native-approval { overflow: hidden; border: 1px solid var(--warn-edge); border-radius: 20px; background: var(--input-major);
    box-shadow: 0 4px 12px rgb(0 0 0 / .02), 0 2px 8px rgb(0 0 0 / .04); }
  .native-approval-strip { display: flex; gap: 8px; align-items: center; padding: 10px 16px; background: var(--warn-bg); color: var(--warning); font-size: 13px; line-height: 18px; }
  .native-approval-body { padding: 12px 16px 0; font-size: 15px; line-height: 24px; font-weight: 500; }
  .native-approval .native-decision-actions { margin: 0; padding: 14px 16px; }
  .layout-diagram { display: flex; min-height: 4rem; margin-top: .45rem; padding: .3rem; gap: .25rem; border: 1px solid #bdc7cf; }
  .layout-diagram span { display: grid; min-width: 0; place-content: center; padding: .3rem; background: #e6eef3; text-align: center; font-size: .8rem; }
  .layout-diagram .layout-left { flex: 0 1 27%; background: #dae1e7; }
  .layout-diagram .layout-main { flex: 1; }
  .layout-diagram .layout-right { flex: 0 1 40%; background: #dae7e4; }
  .layout-rail .layout-left { flex-basis: 2.8rem; }
  .layout-drawer { position: relative; }
  .layout-drawer .layout-left { position: absolute; inset: .3rem auto .3rem .3rem; z-index: 1; width: 54%; outline: 1px dashed #546572; }
  .layout-drawer .layout-main { padding-inline-start: 56%; background: #d8dde0; }
  .layout-right-full .layout-right { flex: 1; }
`

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text: string): string => text.replace(/[&<>"']/gu, (ch) => escapes[ch])
const appearanceNames = { light: '亮色', dark: '暗色', layout: '关系／内容示意' }

function evidenceHtml(text: string): string {
  let html = ''
  let start = 0
  for (const m of text.matchAll(/\[([^\]]+)\]\((https:\/\/(?:github\.com\/deepseek-ai\/deepseek-harness\/|api-docs\.deepseek\.com\/)[^\s)<>]+)\)/gu)) {
    html += escape(text.slice(start, m.index))
    html += `<a href="${escape(m[2])}" rel="noopener noreferrer">${escape(m[1])}</a>`
    start = m.index + m[0].length
  }
  return html + escape(text.slice(start))
}

function renderSpecimen(specimen: Specimen, heading: 'h3' | 'h5' = 'h3'): string {
  return `<article class="specimen specimen-${specimen.appearance}"><${heading}>${escape(appearanceNames[specimen.appearance])} · ${escape(specimen.label)}</${heading}>
    ${specimen.markup}<small>${escape(specimen.evidence)}</small></article>`
}

interface BatchPanel {
  readonly id: string
  readonly label: string
  readonly evidence: string
  readonly markup: string
  readonly refs: readonly { readonly file: string; readonly parts: readonly string[] }[]
}

const batches = [
  { id: 'batch-conversation', label: '会话与右栏', panels: chatPanels },
  { id: 'batch-primitives', label: '共用组件与外壳', panels: sharedPanels },
  { id: 'batch-usepoints', label: '设置、扩展及其他用点', panels: usepointPanels }
] satisfies readonly { id: string; label: string; panels: readonly BatchPanel[] }[]

const panels: readonly BatchPanel[] = [...chatPanels, ...sharedPanels, ...usepointPanels]
type PreviewRecord = { row: CatalogRow; specimens: readonly Specimen[]; related: readonly BatchPanel[] }

function batchLinks(row: CatalogRow): BatchPanel[] {
  const file = row.sourcePath.split('/').at(-1)
  return panels.filter((panel) => panel.refs.some((ref) => ref.file === file && row.parts.some((part) => ref.parts.includes(part))))
}

function renderBatchPanel(panel: BatchPanel): string {
  return `<article class="batch-panel" aria-labelledby="${escape(panel.id)}"><h3 id="${escape(panel.id)}">${escape(panel.label)}</h3>
  <p class="muted">${evidenceHtml(panel.evidence)}</p><div class="specimens batch-examples">
  <figure class="specimen specimen-light"><figcaption>亮色</figcaption>${panel.markup}</figure>
  <figure class="specimen specimen-dark"><figcaption>暗色</figcaption>${panel.markup}</figure>
  </div></article>`
}

function renderRecord(row: CatalogRow, sourceIndex: number, specimens: readonly Specimen[], related: readonly BatchPanel[]): string {
  const drawing = specimens.some((item) => item.appearance !== 'layout')
  const comparison = getComparison(row)
  const flag = drawing ? '部分外观标本' : comparison || related.length ? '见局部外观' : specimens.length ? '内容示意，非外观标本' : '仅清单 · 未配标本'
  const links = related.map((panel) => `<a href="#${escape(panel.id)}">${escape(panel.label)}</a>`)
  if (comparison) links.unshift(`<a href="#${comparison}">${comparisonTitles[comparison]}对照</a>`)
  return `<article class="record" id="row-${sourceIndex + 1}-${row.sourceLine}">
    <h4>${row.parts.map((part) => `<code>${escape(part)}</code>`).join('、')}<span class="flag">${flag}</span></h4>
    <p class="row-details">${escape(row.details)}</p>
    <p class="muted row-source">清单：${escape(row.sourcePath)}:${row.sourceLine}${links.length ? ` · ${links.join(' · ')}` : ''}</p>
    <details><summary>适用范围、映射与证据</summary><dl>
      <dt>适用或使用点</dt><dd>${escape(row.scope)}</dd><dt>路径</dt><dd>${evidenceHtml(row.mapping)}</dd><dt>证据</dt><dd>${evidenceHtml(row.evidence)}</dd>
    </dl></details>${specimens.length ? `<div class="specimens">${specimens.map((item) => renderSpecimen(item, 'h5')).join('')}</div>` : ''}
  </article>`
}

/** 输出脱离 Host 的单文件；仅第一方标本含受控 HTML，清单一律按文本转义。 */
export function renderPreview(rows: readonly CatalogRow[]): string {
  const groups = new Map<string, Map<string, PreviewRecord[]>>()
  let visualRows = 0
  let otherRows = 0
  let comparisonRows = 0
  for (const row of rows) {
    const sections = groups.get(row.sourcePath) ?? new Map<string, PreviewRecord[]>()
    groups.set(row.sourcePath, sections)
    const records = sections.get(row.section) ?? []
    sections.set(row.section, records)
    const specimens = getSpecimens(row)
    const related = batchLinks(row)
    if (specimens.some((item) => item.appearance !== 'layout')) visualRows += 1
    else if (specimens.length) otherRows += 1
    else if (getComparison(row) || related.length) comparisonRows += 1
    records.push({ row, specimens, related })
  }
  const files = [...groups.entries()]
  return `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DSH 0.2.2-rc.5 原生样式预览</title><style>${legacyPageStyles}${referenceStyles}${chatStyles}${sharedStyles}${usepointStyles}</style></head>
<body><header><div class="intro"><h1>DSH 0.2.2-rc.5 原生样式预览</h1>
<p>离线查漏 · 不是 DSS 皮肤，也不是实机验收。</p>
<p class="muted">Windows 安装构建 <code>3f85d888b1297107937d9bd5b853f7e733e179a4</code> 与官方固定源码 <code>9c2670d3bce5275e0d1610272958121af87787bb</code> 分列。</p>
<p>登记行 ${rows.length} · 行内外观标本 ${visualRows} · 链到局部外观 ${comparisonRows} · 仅内容示意 ${otherRows} · 仅清单 ${rows.length - visualRows - otherRows - comparisonRows}。按登记行计数，不是组件数或覆盖率。</p>
<nav aria-label="预览章节"><ul>
${(Object.keys(comparisonTitles) as (keyof typeof comparisonTitles)[]).map((id) => `<li><a href="#${id}">${comparisonTitles[id]}</a></li>`).join('')}
${batches.map((batch) => `<li><a href="#${batch.id}">${batch.label}标本</a></li>`).join('')}
<li><a href="#layouts">跨端布局</a></li>${files.map(([path], i) => `<li><a href="#file-${i + 1}">${escape(path.split('/').at(-1) ?? path)}</a></li>`).join('')}</ul></nav>
</div></header>
<main>
${(Object.keys(comparisonTitles) as (keyof typeof comparisonTitles)[])
  .map(
    (id) => `<section aria-labelledby="${id}"><h2 id="${id}">${comparisonTitles[id]}</h2>
<p>局部外观对照。只展示固定状态，不可提交、确认或触发任何宿主动作。</p>
${getComparisonSpecimens(id)
  .map((item) => `<div class="comparison-band">${renderSpecimen(item)}</div>`)
  .join('')}</section>`
  )
  .join('\n')}
${batches
  .map(
    (batch) => `<section aria-labelledby="${batch.id}"><h2 id="${batch.id}">${batch.label}标本</h2>
<p>亮／暗只展示各标本注明的属性与状态，不表示样式覆盖、宿主交互或分支可达性。</p>
<ul class="batch-links">${batch.panels.map((panel) => `<li><a href="#${escape(panel.id)}">${escape(panel.label)}</a></li>`).join('')}</ul>
${batch.panels.map(renderBatchPanel).join('\n')}</section>`
  )
  .join('\n')}
<section aria-labelledby="layouts"><h2 id="layouts">跨端布局 · 源码分支关系</h2>
<p>本区只是关系图，不按实机比例绘制；系统标题带、安全区、键盘、原生窗口材质不模拟。</p>
<div class="specimens">${getLayouts()
    .map((item) => renderSpecimen(item))
    .join('')}</div></section>
${files
  .map(
    ([path, sections], i) => `<section aria-labelledby="file-${i + 1}"><h2 id="file-${i + 1}">${escape(path.split('/').at(-1) ?? path)}</h2>
<ul class="section-links">${[...sections.keys()].map((name, j) => `<li><a href="#section-${i + 1}-${j + 1}">${escape(name)}</a></li>`).join('')}</ul>
${[...sections]
  .map(
    ([section, records], j) => `<section aria-labelledby="section-${i + 1}-${j + 1}"><h3 id="section-${i + 1}-${j + 1}">${escape(section)}</h3>
${records.map((rec) => renderRecord(rec.row, i, rec.specimens, rec.related)).join('\n')}</section>`
  )
  .join('\n')}</section>`
  )
  .join('\n')}
<p class="muted">路径简记：候＝集中候选；缺＝映射缺口；宿＝宿主职责。公开共享色不是独立部位接口。「仅清单」既可能是范围缺口，也可能是尚未绘制的已知状态，以行内证据为准。</p>
<p class="muted">证据按原始路径／行号列出。页面不主动访问网络，也不加载宿主插件或用户数据。</p></main></body></html>\n`
}
