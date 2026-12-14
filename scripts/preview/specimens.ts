import type { Entry } from '../baseline/materials.ts'
import { description, escapeHtml, specimenException } from './markup.ts'

type Specimen = Entry['specimens'][number]
type Sheet = { css: string; classes: Map<string, string[]> }
const reset = 'button, input, select, textarea { font-family: inherit; }'
const demo = '/* 状态演示附加样式 */'

/** 从标本模板取回按表隔离的本地样式。只复用来源及顺序完全相同的模块组合，状态按资料重新生成。 */
export function specimenSheets(templates: ReadonlyMap<string, string>) {
  const sheets = new Map<string, Sheet>()
  sheets.set('[]', { css: reset, classes: new Map() })
  for (const html of templates.values()) {
    for (const [, style] of html.matchAll(/<template shadowrootmode="open"><style>([\s\S]*?)<\/style>/gu)) {
      const css = style.split(demo, 1)[0].trim()
      if (!css.startsWith(reset)) continue
      const paths = [...css.matchAll(/^\/\* (packages\/[^\r\n]*?\.module\.css) \*\/$/gmu)].map((match) => match[1])
      const key = JSON.stringify(paths)
      if (!paths.length || sheets.has(key)) continue
      const classes = new Map<string, string[]>()
      if (paths.length > 1) {
        for (const [, index, local] of css.matchAll(/\.c(\d+)-([\w-]+)/gu)) {
          const names = classes.get(local) ?? []
          const name = `c${index}-${local}`
          if (!names.includes(name)) names.push(name)
          classes.set(local, names)
        }
      }
      sheets.set(key, { css, classes })
    }
  }
  return sheets
}

/** 同名部位保留每一张表的前缀。手写的 cN- 引用保持原样，不改 SVG 和样式中的路径。 */
function scopeSample(sample: Specimen, sheet: Sheet) {
  const classes = sheet.classes
  const body = sample.html
    .replace(/\sautofocus(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=[\s/>])/giu, '')
    .replace(/(\sclass=)(["'])([^"']*)\2/gu, (_, attr: string, quote: string, names: string) => {
      const scoped = names.replace(/\S+/gu, (local) => classes.get(local)?.join(' ') ?? local)
      return `${attr}${quote}${scoped}${quote}`
    })
  const extra = sample.css?.replace(/\/\*[\s\S]*?\*\/|"[^"]*"|'[^']*'|\.([a-zA-Z_][\w-]*)/gu, (match, local?: string) => {
    const names = local && classes.get(local)
    if (!names) return match
    return names.length === 1 ? `.${names[0]}` : `:is(.${names.join(', .')})`
  })
  return { body, css: extra ? `${sheet.css}\n\n${demo}\n${extra}` : sheet.css }
}

/** 标本 HTML 与状态样式仅来自仓内手工资料。无法取得配套样式时不把无样式示例算作正常展示。 */
export function renderSamples(entry: Entry, reference: string, sheets: ReadonlyMap<string, Sheet>) {
  const sheet = sheets.get(JSON.stringify(entry.css))
  const figures: string[] = []
  const specimens = entry.specimens.map((sample, index) => {
    const record = { sample: index + 1, reference: `${reference}/specimens/${index}`, label: sample.label }
    if (!sheet || !sample.html?.trim()) return { ...record, status: 'missing' as const, reason: sheet ? '缺少标本内容' : '缺少对应的样式模板' }
    if (/<\/?(?:script|template|style)\b|\son[a-z]+\s*=/iu.test(sample.html) || /<\/style\b/iu.test(sample.css ?? '')) {
      throw new Error(`${record.reference} 不能嵌入脚本、事件或额外的模板和样式标签`)
    }
    const { body, css } = scopeSample(sample, sheet)
    const note = sample.note ? ` <span class="spec-note">${description(sample.note)}</span>` : ''
    figures.push(`<figure class="spec">
  <figcaption>${description(sample.label)}${note}</figcaption>
  <div class="stage" data-bg="${escapeHtml(sample.bg ?? 'layer1')}" data-pad="${escapeHtml(sample.pad ?? 'md')}">
    <template shadowrootmode="open"><style>${css}\n</style>${body}</template>
  </div>
</figure>`)
    return { ...record, status: specimenException(entry.id, body) ?? ('rendered' as const) }
  })
  return { specimens, figures }
}

/** 用人工说明和状态组合重建整张卡片，保留皮肤定位使用的锚点与标本结构。 */
export function renderCard(entry: Entry, figures: string[], source: string) {
  const { id, name, zh, exportName, summary, notes, props = [], tokens, keywords = [] } = entry
  const search = [name, zh, exportName, id, ...tokens, ...keywords].join(' ').toLowerCase()
  const rows = props.map(
    ({ name, type, default: fallback = '—', desc = '' }) =>
      `<tr><td><code>${escapeHtml(name)}</code></td><td><code class="ty">${escapeHtml(type)}</code></td><td>${escapeHtml(fallback)}</td><td>${description(desc)}</td></tr>`
  )
  const table = rows.length
    ? `<details class="props"><summary>Props（${rows.length}）</summary>
<table><thead><tr><th>属性</th><th>类型</th><th>默认</th><th>说明</th></tr></thead><tbody>
${rows.join('\n')}
</tbody></table></details>`
    : ''
  const variables = tokens.map((token) => `<code class="tok">${escapeHtml(token)}</code>`).join('')
  const missing =
    figures.length === entry.specimens.length && figures.length > 0 ? '' : '<p class="notes">部分标本缺少内容或对应样式，详见 specimens.json。</p>'
  const location = source.replace(/#L(\d+)/u, ':$1')
  return `<article class="card" id="${escapeHtml(id)}" data-search="${escapeHtml(search)}"${missing ? ' data-incomplete' : ''}>
  <header class="card-head">
    <div class="card-title"><h3>${escapeHtml(zh)}</h3><code class="var">${escapeHtml(exportName)}</code></div>
    <a class="src" href="https://github.com/deepseek-ai/deepseek-harness/blob/master/${escapeHtml(source)}" target="_blank" rel="noreferrer">${escapeHtml(location)}</a>
  </header>
  <p class="summary">${description(summary)}</p>
  <div class="specs">
${figures.join('\n')}
  </div>
  ${missing}
  ${notes ? `<p class="notes">${description(notes)}</p>` : ''}
  ${table}
  ${variables ? `<div class="tokrow"><span class="toklabel">设计变量</span>${variables}</div>` : ''}
</article>`
}
