import { renderMarkdown } from './preview-content.ts'
import { renderMenu } from './preview-overlay.ts'
import { renderToolRow } from './preview-tool-results.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const separator = '<span class="dsh-tool-separator" aria-hidden="true"></span>'
const offlineLink = (className: string, label: string) => `<a class="${className}" role="link" tabindex="0" aria-disabled="true">${escape(label)}</a>`
const dialogAction = (className: string, label: string, dialog: string, icon = '') =>
  `<button class="${className}" type="button" data-tool-detail-action data-open="${escape(dialog)}">${icon}${escape(label)}</button>`

/** 工具标题区的文件路径或网页地址；路径只可触发调用方的离线弹层，地址永不导航。 */
export function renderToolRowLinks(
  name: string,
  summary:
    | { url: string }
    | {
        files: readonly { label: string; from?: string; dialog?: string }[]
      }
): string {
  const links =
    'url' in summary
      ? offlineLink('dsh-tool-header-link', summary.url)
      : summary.files
          .map(
            (file) =>
              (file.from === undefined ? '' : `${escape(file.from)} → `) +
              (file.dialog === undefined
                ? `<span class="dsh-tool-header-link">${escape(file.label)}</span>`
                : dialogAction('dsh-tool-header-link', file.label, file.dialog))
          )
          .join(' · ')
  return `<div class="dsh-tool-row"><div class="dsh-tool-heading"><span class="dsh-tool-leading" aria-hidden="true">◇</span>
    <span class="dsh-tool-name">${escape(name)}</span>${links ? `${separator}<span class="dsh-tool-header-links">${links}</span>` : ''}</div></div>`
}

/** 提问工具行及其记录入口；recordHtml 是可信的工具正文或原始 IO，不渲染会话问卷。 */
export function renderToolQuestionReceipt({
  summary,
  panel,
  recordHtml,
  open
}: {
  summary: string
  panel?: { label: string; dialog: string }
  recordHtml?: string
  open?: boolean
}): string {
  const row = renderToolRow({ name: '提问', summary, bodyHtml: recordHtml, open })
  return panel === undefined
    ? row
    : `<div class="dsh-tool-question">${row}${dialogAction(
        'dsh-tool-question-action',
        panel.label,
        panel.dialog,
        '<span class="dsh-tool-question-icon" aria-hidden="true">?</span>'
      )}</div>`
}

/** 提问工具展开后的只读记录；只接收已构造的合成问题和答案，不解析工具负载。 */
export function renderToolQuestionTranscript(
  transcript:
    | { kind: 'answered'; skippedLabel: string; questions: readonly { question: string; answers: readonly string[] }[] }
    | { kind: 'unanswered'; verdict: string; questions: readonly string[] }
): string {
  if (transcript.kind === 'unanswered') {
    const questions = transcript.questions.map((question) => `<li>${escape(question)}</li>`).join('')
    return `<div class="dsh-tool-question-transcript"><p>${escape(transcript.verdict)}</p><ul>${questions}</ul></div>`
  }
  const items = transcript.questions
    .map(({ question, answers }) => {
      const lines =
        answers.length === 0
          ? `<span class="dsh-tool-question-skipped">${escape(transcript.skippedLabel)}</span>`
          : answers.map((answer) => `<span class="dsh-tool-question-answer-line">${escape(answer)}</span>`).join('')
      return `<div><dt>${escape(question)}</dt><dd>${lines}</dd></div>`
    })
    .join('')
  return `<dl class="dsh-tool-question-transcript">${items}</dl>`
}

type ToolWebSource = { label: string; snippet?: string; published?: string }

/** Web 搜索显示可信的 Markdown HTML、来源或空态；抓取仅显示不跳转的 URL、HTTP 与截断提示。 */
export function renderToolWebResult(
  props:
    | (({ kind: 'search' } & ({ empty: string } | { answerHtml?: string; sources: readonly ToolWebSource[] })) & { truncated?: string })
    | { kind: 'fetch'; url: string; status: string; truncated?: string }
): string {
  const truncated = props.truncated === undefined ? '' : `<span class="dsh-tool-web-truncated">${escape(props.truncated)}</span>`
  if (props.kind === 'fetch') {
    return `<div class="dsh-tool-web dsh-tool-web-fetch" data-web="fetch">${offlineLink('dsh-tool-web-url', props.url)}
      <div class="dsh-tool-web-meta"><span>${escape(props.status)}</span>${truncated}</div></div>`
  }
  if ('empty' in props) {
    return `<div class="dsh-tool-web" data-web="search"><div class="dsh-tool-web-empty">${escape(props.empty)}</div>${truncated}</div>`
  }
  const answer = props.answerHtml === undefined ? '' : renderMarkdown(props.answerHtml, { className: 'dsh-tool-web-answer' })
  const sources = props.sources
    .map(
      (source) =>
        `<li>${offlineLink('dsh-tool-web-source', source.label)}${
          source.snippet === undefined ? '' : `<div class="dsh-tool-web-snippet">${escape(source.snippet)}</div>`
        }${source.published === undefined ? '' : `<div class="dsh-tool-web-date">${escape(source.published)}</div>`}</li>`
    )
    .join('')
  return `<div class="dsh-tool-web" data-web="search">${answer}<ol class="dsh-tool-web-sources" role="list">${sources}</ol>${truncated}</div>`
}

/** 图片工具的展示槽及独立元数据；slotHtml 为可信离线内容，槽为空时仍显示路径和尺寸。 */
export function renderToolImageResult({
  path,
  sizes,
  slotHtml = '',
  extra
}: {
  path: string
  sizes: readonly string[]
  slotHtml?: string
  extra?: string
}): string {
  const dimensions = sizes.map((size) => `<div>${escape(size)}</div>`).join('')
  return `<div class="dsh-tool-image">${slotHtml}<div class="dsh-tool-image-meta"><div>${escape(path)}</div>${dimensions}</div>${
    extra === undefined ? '' : `<div class="dsh-tool-image-extra">${escape(extra)}</div>`
  }</div>`
}

/** 已解析记录的只读字段与可选检查按钮；不解析工具负载，也不进入宿主轨迹。 */
export function renderToolDetails({
  fields,
  inspect
}: {
  fields: readonly { label: string; value: string }[]
  inspect?: { label: string; dialog: string }
}): string {
  const values = fields.map(({ label, value }) => `<div class="dsh-tool-detail-field"><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')
  const action = inspect === undefined ? '' : dialogAction('dsh-tool-inspect-action', inspect.label, inspect.dialog, '<span aria-hidden="true">◎</span>')
  return `<div class="dsh-tool-details"><div class="dsh-tool-detail-values"><ul role="list"><li><dl>${values}</dl></li></ul></div>${action}</div>`
}

/** 可信原子工具行与子调用容器；子调用是结果正文的同级，不派发宿主槽。 */
export function renderToolCallTree(rowHtml: string, children: readonly string[] = []): string {
  return `<div class="dsh-tool-call">${rowHtml}${children.length === 0 ? '' : `<div class="dsh-tool-subcalls">${children.join('')}</div>`}</div>`
}

/** 仅呈现技能工具行和可展开的纯文本指引；不用会话引用和技能目录状态。 */
export function renderToolSkillRow({
  summary,
  phase,
  instructions
}: {
  summary: string
  phase: 'preparing' | 'running' | 'result' | 'error' | 'stopped'
  instructions?: { label: string; text: string }
}): string {
  const bodyHtml =
    instructions === undefined
      ? undefined
      : `<section class="dsh-tool-skill-instructions" aria-label="${escape(instructions.label)}">
    <div>${escape(instructions.label)}</div><pre tabindex="0"${phase === 'error' ? ' data-error' : ''}>${escape(instructions.text)}</pre></section>`
  const tone = phase === 'error' ? 'error' : phase === 'stopped' ? 'stopped' : undefined
  return `<div class="dsh-tool-skill" data-phase="${phase}">${renderToolRow({ name: '技能', summary, tone, bodyHtml })}</div>`
}

type LineageRow = { label: string } & (
  | { current?: boolean; selection: string; aside?: { label: string; dialog: string } }
  | { external: true }
  | { children: readonly string[] }
)

/** 子会话来源菜单的行、分支和当前标记；仅发送合成选择或打开离线示例。feedbackHtml 为可信标记。 */
export function renderSubagentLineageRows(rows: readonly LineageRow[], feedbackHtml = ''): string {
  const items = rows
    .map((row) => {
      const label = escape(row.label)
      if ('external' in row) return `<li><span class="dsh-lineage-row" aria-disabled="true">${label}</span></li>`
      if ('children' in row) {
        return `<li><details class="dsh-lineage-branch"><summary class="dsh-lineage-row">${label}</summary>
        <ul role="list">${row.children.map((child) => `<li><span class="dsh-lineage-row">${escape(child)}</span></li>`).join('')}</ul></details></li>`
      }
      const mark = row.current ? '<span class="dsh-lineage-current" aria-hidden="true">✓</span>' : ''
      const aside = !row.current && row.aside ? dialogAction('dsh-lineage-aside', row.aside.label, row.aside.dialog) : ''
      return `<li class="dsh-lineage-entry"><button class="dsh-lineage-row" type="button" data-tool-detail-action data-select="${escape(row.selection)}"
      aria-pressed="${Boolean(row.current)}"${row.current ? ' aria-current="true"' : ''}>${label}${mark}</button>${aside}</li>`
    })
    .join('')
  return `<div class="dsh-lineage-menu">${renderMenu(items + (feedbackHtml ? `<li>${feedbackHtml}</li>` : ''))}</div>`
}

/** 来源读取失败提示与离线重试动作；只报告模拟文本，不读取或重试宿主。 */
export function renderSubagentLineageFeedback({ error, retry, result }: { error: string; retry: string; result: string }): string {
  return `<div class="dsh-lineage-error"><span role="alert">${escape(error)}</span><button class="dsh-lineage-retry" type="button"
    data-tool-detail-action data-result-text="${escape(result)}"><span aria-hidden="true">↻</span>${escape(retry)}</button></div>`
}
