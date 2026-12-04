const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const scrollRegion = (label: string) => ` role="region" aria-label="${escape(label)}" tabindex="0"`
const chevron = '<span class="dsh-tool-chevron" aria-hidden="true"></span>'

function rowFrame(header: string, bodyHtml?: string, open = false): string {
  if (bodyHtml === undefined) return `<div class="dsh-tool-row"><div class="dsh-tool-heading">${header}</div></div>`
  return `<details class="dsh-tool-row"${open ? ' open' : ''}><summary class="dsh-tool-heading">${header}${chevron}</summary>
    <div class="dsh-tool-body">${bodyHtml}</div></details>`
}

const toolName = (name: string, icon = '◇') =>
  `<span class="dsh-tool-leading" aria-hidden="true">${icon}</span><span class="dsh-tool-name">${escape(name)}</span>`

/** 工具行的标题／摘要与离线展开；只接收调用方构造的可信正文，不判定宿主调用状态。 */
export function renderToolRow({
  name,
  summary,
  tone,
  exitLabel,
  bodyHtml,
  open
}: {
  name: string
  summary?: string
  tone?: 'error' | 'stopped'
  exitLabel?: string
  bodyHtml?: string
  open?: boolean
}): string {
  const toneClass = exitLabel === undefined && tone ? ` is-${tone}` : ''
  const text = summary ? `<span class="dsh-tool-separator" aria-hidden="true"></span><span class="dsh-tool-summary${toneClass}">${escape(summary)}</span>` : ''
  return rowFrame(toolName(name) + text + (exitLabel === undefined ? '' : renderToolExitBadge(exitLabel)), bodyHtml, open)
}

/** 只为已知异常退出画中性 Tag；运行和成功退出由调用方省略标签，不给正文着错误色。 */
export function renderToolExitBadge(label: string): string {
  return `<span class="dsh-tool-exit"><span aria-hidden="true"></span>${escape(label)}</span>`
}

/** 通用纯文本回退，不检查 payload 种类；输入和输出分别滚动，错误只着色输出。 */
export function renderToolIo({ input, output, error }: { input?: string; output?: string; error?: boolean }): string {
  const section = (label: string, text: string, failed = false) =>
    `<div class="dsh-tool-io-section"${scrollRegion(label)}><span class="dsh-tool-io-label" aria-hidden="true">${label}</span>
      <pre class="dsh-tool-io-text${failed ? ' is-error' : ''}">${escape(text)}</pre></div>`
  if (input === undefined && output === undefined) return ''
  const sections = (input === undefined ? '' : section('输入', input)) + (output === undefined ? '' : section('输出', output, error))
  return `<div class="dsh-tool-io">${sections}</div>`
}

const readTokenKinds = ['constant', 'string', 'comment', 'keyword', 'parameter', 'function', 'string-expression', 'punctuation', 'link'] as const
type ReadTokenKind = (typeof readTokenKinds)[number]
type ReadLine = { number: number; text: string; tokens?: readonly { text: string; kind?: ReadTokenKind }[] }

function readLineText({ text, tokens }: ReadLine): string {
  if (!tokens?.length || tokens.map((token) => token.text).join('') !== text) return escape(text)
  return tokens
    .map(({ text, kind }) =>
      kind && readTokenKinds.includes(kind)
        ? `<span class="dsh-tool-read-token" style="--dsh-read-ink:var(--dsh-read-${kind},currentColor)">${escape(text)}</span>`
        : escape(text)
    )
    .join('')
}

function readLines(lines: readonly ReadLine[], label: string): string {
  const rows = lines.map(
    (line) =>
      `<span class="dsh-tool-read-line"><span class="dsh-tool-read-number" aria-hidden="true">${line.number}</span><span class="dsh-tool-read-content">${readLineText(line)}</span></span>`
  )
  return `<pre class="dsh-tool-read-lines"${scrollRegion(label)}><code>${rows.join('')}</code></pre>`
}

/** 文本 Read 的路径、行窗和行号；词元由调用方提供，不部署词法引擎，缺词元回原文。 */
export function renderToolReadResult({
  path,
  windowLabel,
  lines,
  more,
  actionsHtml = ''
}: {
  path: string
  windowLabel: string
  lines: readonly ReadLine[]
  more?: { label: string; lines: readonly ReadLine[] }
  actionsHtml?: string
}): string {
  const expanded = more
    ? `<details class="dsh-tool-read-expand"><summary>${escape(more.label)}${chevron}</summary>${readLines(more.lines, more.label)}</details>`
    : ''
  return `<figure class="dsh-tool-read"><figcaption class="dsh-tool-read-heading"><code>${escape(path)}</code><span>${escape(windowLabel)}</span>${actionsHtml}</figcaption>
    ${readLines(lines, path)}${expanded}</figure>`
}

type SearchHit = { number: number; text: string }
type SearchFile = {
  path: string
  count: number
  open?: boolean
  hits: readonly SearchHit[]
  more?: { label: string; hits: readonly SearchHit[] }
}

const searchHits = (hits: readonly SearchHit[]) =>
  hits
    .map((hit) => `<div class="dsh-tool-search-line"><span class="dsh-tool-search-number">${hit.number}: </span><code>${escape(hit.text)}</code></div>`)
    .join('')

function searchFile(file: SearchFile): string {
  const more = file.more
    ? `<details class="dsh-tool-search-expand"><summary>${escape(file.more.label)}${chevron}</summary>${searchHits(file.more.hits)}</details>`
    : ''
  return `<details class="dsh-tool-search-file"${file.open ? ' open' : ''}><summary>${chevron}<code class="dsh-tool-search-path">${escape(file.path)}</code><span class="dsh-tool-search-count">${file.count}</span></summary>
    ${searchHits(file.hits)}${more}</details>`
}

/** Search 只呈现已经分组的原文、路径或空态；回执说明在卡外，复制操作是调用方的可信标记。 */
export function renderToolSearchResult(
  props: { summary: string; copyHtml?: string; recovery?: string } & ({ paths: readonly string[] } | { files: readonly SearchFile[] } | { empty: string })
): string {
  const body =
    'empty' in props
      ? `<div class="dsh-tool-search-empty">${escape(props.empty)}</div>`
      : 'paths' in props
        ? props.paths.map((path) => `<div class="dsh-tool-search-line"><code class="dsh-tool-search-path">${escape(path)}</code></div>`).join('')
        : props.files.map(searchFile).join('')
  const recovery = props.recovery === undefined ? '' : `<div class="dsh-tool-search-recovery">${escape(props.recovery)}</div>`
  return `<div class="dsh-tool-search"><div class="dsh-tool-search-heading"><span>${escape(props.summary)}</span>${props.copyHtml ?? ''}</div>
    ${'empty' in props ? body : `<div class="dsh-tool-search-body"${scrollRegion('搜索结果')}>${body}</div>`}</div>${recovery}`
}

type ChangeCounts = { added?: string; removed?: string }
type ChangedFile = ChangeCounts & { path: string }

const changeCounts = ({ added, removed }: ChangeCounts) =>
  `<span class="dsh-changes-counts">${added === undefined ? '' : `<span class="is-added">${escape(added)}</span>`}${removed === undefined ? '' : `<span class="is-removed">${escape(removed)}</span>`}</span>`
const fileIcon = '<span class="dsh-delivery-icon" aria-hidden="true">▤</span>'
const changedList = (files: readonly ChangedFile[]) =>
  `<ul class="dsh-changes-list" role="list">${files
    .map((file) => `<li class="dsh-changes-file"><span>${escape(file.path)}</span>${changeCounts(file)}</li>`)
    .join('')}</ul>`

/** 回合尾变更卡及离线折叠。只展示调用方给出的分组、计数及可信触发属性，不读文件或生成差异。 */
export function renderChangedFilesCard(
  props: { title: string; counts?: ChangeCounts } & (
    | { files: readonly ChangedFile[]; more?: { label: string; files: readonly ChangedFile[] } }
    | { previewAttributes: string; previewLabel: string }
  )
): string {
  const single = 'previewAttributes' in props
  const headerContent = `${fileIcon}<span class="dsh-changes-titles"><span class="dsh-changes-title">${escape(props.title)}</span>${props.counts ? changeCounts(props.counts) : ''}${single ? `<span class="dsh-changes-preview-label">${escape(props.previewLabel)}</span>` : ''}</span>`
  const header = single
    ? `<button class="dsh-changes-heading" type="button" ${props.previewAttributes}>${headerContent}</button>`
    : `<div class="dsh-changes-heading">${headerContent}</div>`
  const files = 'files' in props ? changedList(props.files) : ''
  const more =
    'more' in props && props.more
      ? `<details class="dsh-changes-more"><summary>${escape(props.more.label)}${chevron}</summary>${changedList(props.more.files)}</details>`
      : ''
  return `<div class="dsh-changes${single ? ' is-single' : ''}">${header}${files}${more}</div>`
}

/** 单文件声明卡和可选的模拟反馈；可信 actionsHtml 是并列动作，不包进预览按钮。 */
export function renderPresentedFileCard({
  file,
  phase = 'ready',
  status,
  actionsHtml = ''
}: {
  file: string
  phase?: 'ready' | 'busy' | 'unavailable' | 'error'
  status?: string
  actionsHtml?: string
}): string {
  const hostStatus = phase === 'unavailable' && status !== undefined ? `<div class="dsh-delivery-host-status">${escape(status)}</div>` : ''
  const message =
    status !== undefined && phase !== 'unavailable'
      ? `<span class="dsh-delivery-description${phase === 'error' ? ' is-error' : ''}"${phase === 'busy' || phase === 'error' ? ' role="status"' : ''}>${escape(status)}</span>`
      : ''
  return `${hostStatus}<div class="dsh-delivery-file">${fileIcon}<div class="dsh-delivery-name"><span>${escape(file)}</span>${message}</div>${actionsHtml}</div>`
}

/** Present 的状态／路径和纯文本回执；不是回合尾交付卡，不解析工具输出或打开文件。 */
export function renderPresentToolRow({ name, status, paths, output }: { name: string; status?: string; paths?: string; output?: string }): string {
  const summary =
    status === undefined && paths === undefined
      ? ''
      : `<span class="dsh-present-summary">${status === undefined ? '' : `<span>${escape(status)}</span>`}${paths === undefined ? '' : `<span class="dsh-present-paths">${escape(paths)}</span>`}</span>`
  return rowFrame(toolName(name, '▤') + summary, output ? `<pre class="dsh-present-output">${escape(output)}</pre>` : undefined)
}

/** FileDiff 专用正文反馈；可信 retryHtml 只出现在失败分支，不发起文件读取。 */
export function renderFileDiffStatus(state: 'loading' | 'missing' | 'error' | 'binary' | 'oversized', text: string, retryHtml = ''): string {
  const content = escape(text)
  if (state === 'error') return `<div class="dsh-file-diff-status"><span>${content}</span>${retryHtml}</div>`
  return `<p class="dsh-file-diff-status"${state === 'loading' ? ' role="status"' : ''}>${content}</p>`
}

/** 只绘制已经确定为只读的编辑区替代提示，不挂载会话或推断只读条件。 */
export function renderSubagentReadOnlyComposer(title: string, description: string): string {
  return `<div class="dsh-subagent-readonly"><strong>${escape(title)}</strong><span>${escape(description)}</span></div>`
}
