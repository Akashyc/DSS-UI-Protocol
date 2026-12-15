import type { Entry } from '../baseline/materials.ts'
import { description, escapeHtml, materialText, specimenException } from './markup.ts'

type Specimen = Entry['specimens'][number]
type Sheet = { css: string; classes: Map<string, string[]> }
const reset = 'button, input, select, textarea { font-family: inherit; }'
const demo = '/* 状态演示附加样式 */'
const buttonModule = 'packages/client/ui-primitives/src/Button.module.css'
// 读取模块类名和处理演示样式时都跳过注释、字符串和无引号的资源地址。
const localClass = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\((?:\\.|[^"'()\\])*\)|\.([a-zA-Z_][\w-]*)/gu
const svg = 'http://www.w3.org/2000/svg'
const literals = new Map([
  ['packages/client/ui-conversation/src/client/skeleton/InputBar.module.css', [svg]],
  ['packages/client/ui-settings-models/src/client/ModelsSection.module.css', [svg]],
  ['packages/client/ui-chat/src/client/chat/ChatView.module.css', ['conversation.chat.flow', 'conversation.chat.node']],
  ['packages/client/ui-conversation/src/client/skeleton/ConversationRoot.module.css', ['conversation.session']],
  ['packages/client/ui-settings-general/src/client/GeneralSection.module.css', ['settings.general.item']]
])

/** 冻结模板曾给字符串里的点也加上局部类前缀。仅还原已核实模块中与表序号一致的完整属性值。 */
function restoreLiterals(css: string, path: string, index: number) {
  for (const value of literals.get(path) ?? []) {
    const attr = value === svg ? 'data:image/svg+xml,%3Csvg xmlns=' : '[data-slot='
    const prefixed = value.replaceAll('.', `.c${index}-`)
    for (const quote of ['"', "'"]) css = css.replaceAll(`${attr}${quote}${prefixed}${quote}`, `${attr}${quote}${value}${quote}`)
  }
  return css
}

/** 从标本模板取回按表隔离的本地样式。只复用来源及顺序完全相同的模块组合，状态按资料重新生成。 */
export function specimenSheets(templates: ReadonlyMap<string, string>) {
  const sheets = new Map<string, Sheet>()
  sheets.set('[]', { css: reset, classes: new Map() })
  for (const html of templates.values()) {
    for (const [, style] of html.matchAll(/<template shadowrootmode="open"><style>([\s\S]*?)<\/style>/gu)) {
      const parts = style
        .split(demo, 1)[0]
        .trim()
        .split(/^\/\* (packages\/[^\r\n]*?\.module\.css) \*\/$/mu)
      if (!parts[0].startsWith(reset)) continue
      const paths = parts.filter((_, i) => i % 2 === 1)
      const key = JSON.stringify(paths)
      if (!paths.length || sheets.has(key)) continue
      const modules = paths.map((path, index) => `/* ${path} */${restoreLiterals(parts[2 * index + 2], path, index)}`)
      const css = [parts[0], ...modules].join('')
      const classes = new Map<string, string[]>()
      if (paths.length > 1) {
        for (const [, name] of css.matchAll(localClass)) {
          const local = name?.match(/^c\d+-([\w-]+)$/u)?.[1]
          if (!local) continue
          const names = classes.get(local) ?? []
          if (!names.includes(name)) names.push(name)
          classes.set(local, names)
        }
      }
      sheets.set(key, { css, classes })
    }
  }
  return sheets
}

/** 逐个读取起始标签的完整属性，兼容前一属性引号后缺空格的标本。注释、正文和其他属性值不参与类名替换。 */
function scopeMarkup(html: string, classes: Sheet['classes']) {
  // 只有等号后才能开始带引号的属性值。ReadBlock 行号的孤立引号不能把下一行也吞进来。
  const tags = /<!--[\s\S]*?-->|(<[a-z][\w:.-]*)((?:[^<>=]|=(?:\s*"[^"<]*"|\s*'[^'<]*')?)*)>/giu
  const attributes = /(\s*)([^\s"'<>/=]+)(?:(\s*=\s*)("[^"]*"|'[^']*'|[^\s"'=<>\x60]+))?/gu
  return html.replace(tags, (tag, start: string, attrs: string) => {
    if (!attrs) return tag
    const scoped = attrs.replace(attributes, (attr, space: string, name: string, equal?: string, value?: string) => {
      if (name.toLowerCase() === 'autofocus') return ''
      if (name.toLowerCase() !== 'class' || !value) return space ? attr : ` ${attr}`
      const quote = value[0] === '"' || value[0] === "'" ? value[0] : ''
      const names = quote ? value.slice(1, -1) : value
      const mapped = names.replace(/\S+/gu, (local) => classes.get(local)?.join(' ') ?? local)
      const delimiter = quote || '"'
      return `${space || ' '}${name}${equal}${delimiter}${mapped}${delimiter}`
    })
    return `${start}${scoped}>`
  })
}

/** 思考行已显式标出折叠控件与文字扫光的类，未加前缀的同名部位只属于外层思考行。 */
function specimenSheet(entry: Entry, sheets: ReadonlyMap<string, Sheet>) {
  const sheet = sheets.get(JSON.stringify(entry.css))
  if (!sheet || entry.id !== 'reasoning-row' || !entry.css[0]?.endsWith('/ReasoningRow.module.css')) return sheet
  const classes = new Map(sheet.classes)
  for (const local of ['root', 'row', 'leading', 'title']) {
    const name = `c0-${local}`
    if (classes.get(local)?.includes(name)) classes.set(local, [name])
  }
  return { ...sheet, classes }
}

/** 在模块类名映射前补齐收起轨的图标互换，移除只在展开态提供的视图选项。 */
function railMarkup(id: string, html: string) {
  if (id === 'sidebar-root') {
    return html.replace(/(class="railMark"[^>]*><svg[^]*?<\/svg><\/span>)<svg (?![^>]*\bclass=)/u, '$1<svg class="panelIcon" ')
  }
  if (id === 'workspace-browser' && html.includes('class="root rail"')) {
    return html.replace(/<button [^>]*aria-label="视图选项"[^>]*>[\s\S]*?<\/button>/u, '')
  }
  return html
}

/** 手写的 cN- 引用保持原样，不改 SVG 和样式中的路径。 */
function scopeSample(id: string, sample: Specimen, sheet: Sheet) {
  const classes = sheet.classes
  const body = scopeMarkup(railMarkup(id, sample.html), classes)
  const extra = sample.css?.replace(localClass, (match, local?: string) => {
    const names = local && classes.get(local)
    if (!names) return match
    return names.length === 1 ? `.${names[0]}` : `:is(.${names.join(', .')})`
  })
  return { body, css: extra ? `${sheet.css}\n\n${demo}\n${extra}` : sheet.css }
}

/** 两处重试原本没有类名。只在相应展示区借用原生小按钮规则，保留原来的结构、焦点和无障碍名称。 */
function retryPreview(id: string, html: string, sheets: ReadonlyMap<string, Sheet>) {
  const terminal = id === 'terminal-recovery'
  if (!terminal && id !== 'schedule-catalog-action') return
  if (!/<button type=(["'])button\1(?: title="[^"]*")?>/u.test(html)) return
  const variant = terminal ? 'ghost' : 'outline'
  const target = terminal ? 'div > button[title]' : '.menu > .row:not(.rowTask) > [role="alert"] + button'
  const source = sheets.get(JSON.stringify([buttonModule]))
  if (!source) return null
  const rules: string[] = []
  const required = new Set(['button', 'sm', variant])
  for (const [, name, rule] of source.css.matchAll(/^\.(button|sm|ghost|outline)([:\s][^{}]*\{[^{}]*\})/gmu)) {
    if (name !== 'button' && name !== 'sm' && name !== variant) continue
    rules.push(`:where(${target}[type="button"]:not([class]))${rule}`)
    required.delete(name)
  }
  if (required.size) return null
  return {
    css: `\n/* 图鉴补充 · ${buttonModule} */\n${rules.join('\n')}`,
    note: `图鉴借用原生 Button 的 ${variant} / sm 样式演示重试操作。`
  }
}

/** 标本 HTML 与状态样式仅来自仓内手工资料。无法取得配套样式时不把无样式示例算作正常展示。 */
export function renderSamples(entry: Entry, reference: string, sheets: ReadonlyMap<string, Sheet>) {
  const sheet = specimenSheet(entry, sheets)
  const figures: string[] = []
  const specimens = entry.specimens.map((sample, index) => {
    const record = { sample: index + 1, reference: `${reference}/specimens/${index}`, label: sample.label }
    if (!sample.html?.trim()) return { ...record, status: 'missing' as const, reason: '缺少标本内容' }
    const retry = retryPreview(entry.id, sample.html, sheets)
    if (!sheet || retry === null) return { ...record, status: 'missing' as const, reason: '缺少对应的样式模板' }
    const { body, css } = scopeSample(entry.id, sample, sheet)
    if (/<\/?(?:script|template|style)\b|\son[a-z]+\s*=/iu.test(body) || /<\/style\b/iu.test(sample.css ?? '')) {
      throw new Error(`${record.reference} 不能嵌入脚本、事件或额外的模板和样式标签`)
    }
    const detail = [sample.note, retry?.note].filter(Boolean).join('。')
    const note = detail ? ` <span class="spec-note">${description(detail)}</span>` : ''
    figures.push(`<figure class="spec">
  <figcaption>${description(sample.label)}${note}</figcaption>
  <div class="stage" data-bg="${escapeHtml(sample.bg ?? 'layer1')}" data-pad="${escapeHtml(sample.pad ?? 'md')}">
    <template shadowrootmode="open"><style>${css}${retry?.css ?? ''}\n</style>${body}</template>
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
      `<tr><td><code>${materialText(name)}</code></td><td><code class="ty">${materialText(type)}</code></td><td>${materialText(fallback)}</td><td>${description(desc)}</td></tr>`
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
