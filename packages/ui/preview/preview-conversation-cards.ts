import { renderMenuSurface } from './preview-overlay.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

const warningIcon =
  '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M7 2.7a1.15 1.15 0 0 1 2 0l5.4 9.4a1.15 1.15 0 0 1-1 1.7H2.6a1.15 1.15 0 0 1-1-1.7z" stroke-linejoin="round"/><path d="M8 6v3m0 2v.2" stroke-linecap="round"/></svg>'
const approvalSpinner =
  '<svg class="dsh-approval-status dsh-approval-status-busy" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5a4.5 4.5 0 1 1-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'

/** 仅绘制一张普通工具审批卡。busy 只切换状态点；actions 为调用方提供的可信 HTML。 */
export function renderApprovalCard({
  banner,
  title,
  command,
  detailLabel,
  actions,
  busy
}: {
  banner: string
  title: string
  command?: string
  detailLabel: string
  actions: string
  busy?: boolean
}): string {
  return `<div class="dsh-approval-card"${busy ? ' aria-busy="true"' : ''}>
    <div class="dsh-approval-banner"><span class="dsh-approval-status dsh-approval-status-waiting" aria-hidden="true"></span>${approvalSpinner}${escape(banner)}</div>
    <div class="dsh-approval-detail" role="group" aria-label="${escape(detailLabel)}" tabindex="0"><div class="dsh-approval-title">${escape(title)}</div>${command === undefined ? '' : `<code class="dsh-approval-command">${escape(command)}</code>`}</div>
    <div class="dsh-approval-actions">${actions}</div></div>`
}

/** 普通单条审批的拒绝／允许一次；忙碌时锁定两项，不接审批或失败恢复。 */
export function renderApprovalActions({
  reject,
  allowOnce,
  rejectResult,
  allowResult,
  busy
}: {
  reject: string
  allowOnce: string
  rejectResult?: string
  allowResult?: string
  busy?: boolean
}): string {
  const action = (result?: string) => (busy ? ' disabled' : result === undefined ? '' : ` data-result-text="${escape(result)}"`)
  return `<button class="dsh-button dsh-button-outline dsh-approval-reject" type="button"${action(rejectResult)}>${escape(reject)}</button>
    <button class="dsh-button dsh-button-primary" type="button"${action(allowResult)}>${escape(allowOnce)}</button>`
}

/** 可选警示的 Tag 和非模态 MenuSurface；离线折叠不复现宿主锚定。 */
export function renderApprovalWarning({
  requestTitle,
  label,
  title,
  description,
  note
}: {
  requestTitle: string
  label: string
  title: string
  description: string
  note: string
}): string {
  return `<div class="dsh-approval-warning"><div class="dsh-approval-title">${escape(requestTitle)}</div>
    <details class="dsh-approval-warning-disclosure"><summary><span>${warningIcon}${escape(label)}</span></summary>
      <div class="dsh-approval-warning-pop">${renderMenuSurface(`<h4>${escape(title)}</h4><p>${escape(description)}</p><p>${escape(note)}</p>`)}</div>
    </details></div>`
}

/** 提问编辑／冻结审阅的外观和标题；content、headerActions 为可信 HTML，折叠由离线调用方选用。 */
export function renderQuestionPanel({
  title,
  content,
  headerActions,
  expanded
}: {
  title?: string
  content: string
  headerActions?: string
  expanded?: boolean
}): string {
  const header = title === undefined ? '' : escape(title)
  if (expanded !== undefined) {
    return `<details class="dsh-question-panel"${expanded ? ' open' : ''}><summary class="dsh-question-heading">${header}</summary>${content}</details>`
  }
  return `<section class="dsh-question-panel">${title === undefined ? '' : `<header class="dsh-question-heading">${header}${headerActions ?? ''}</header>`}${content}</section>`
}

const questionChevron = (path: string) =>
  `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const downChevron = questionChevron('m4 6 4 4 4-4')

/** 离线最小化只收起可信题区；详情元素保留触发焦点，不实现宿主关闭或恢复。 */
export function renderQuestionDisclosure({
  title,
  collapsedTitle,
  content,
  expanded
}: {
  title: string
  collapsedTitle: string
  content: string
  expanded?: boolean
}): string {
  return `<details class="dsh-question-panel dsh-question-disclosure"${expanded ? ' open' : ''}>
    <summary class="dsh-question-disclosure-header"><span class="dsh-question-disclosure-heading">${escape(title)}
      <span class="dsh-question-disclosure-title">${escape(collapsedTitle)}</span></span>
      <span class="dsh-question-icon" aria-hidden="true">${downChevron}</span></summary>${content}</details>`
}

/** 仅承载可信题目内容；题区和选项组分别保留原生 region 和 fieldset 语义。 */
export function renderQuestionPrompt(content: string, props: { legend: string } | { label?: string } = {}): string {
  if ('legend' in props) return `<fieldset class="dsh-question-prompt"><legend>${escape(props.legend)}</legend>${content}</fieldset>`
  if (props.label === undefined) return `<div class="dsh-question-prompt">${content}</div>`
  return `<div class="dsh-question-prompt dsh-question-prompt-scroll" role="region" aria-label="${escape(props.label)}" tabindex="0">${content}</div>`
}

/** 已知溢出的题干或选项只截取可见行数；不复刻宿主动态溢出侦测。 */
export function renderQuestionLongOption(label: string, content: string, window?: 'title' | 'option'): string {
  if (window === undefined) {
    return `<details class="dsh-question-long-option"><summary>${escape(label)}</summary><div class="dsh-question-long-copy">${content}</div></details>`
  }
  return `<details class="dsh-question-long-option" data-copy-window="${window}"><summary title="${escape(label)}">
    <span class="dsh-question-long-copy">${escape(content)}</span><span class="dsh-question-icon" aria-hidden="true">${downChevron}</span></summary></details>`
}

type QuestionChoice = { label: string; name?: string; value?: string; recommended?: string; checked?: boolean; disabled?: boolean } & (
  | { number: number; multiple?: never }
  | { multiple: true; number?: never }
)
const checkmark =
  '<svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 6 2 2 5-5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** 选项仅绘制编号或勾；原生选择与初始／锁定状态留给调用方。 */
export function renderQuestionChoice(props: QuestionChoice): string {
  const indicator = props.multiple
    ? `<span class="dsh-question-check" aria-hidden="true">${checkmark}</span>`
    : `<span class="dsh-question-number" aria-hidden="true">${props.number}</span>`
  const badge = props.recommended === undefined ? '' : `<span class="dsh-question-recommend">${escape(props.recommended)}</span>`
  return `<label class="dsh-question-choice"><input type="${props.multiple ? 'checkbox' : 'radio'}"${props.name === undefined ? '' : ` name="${escape(props.name)}"`}${props.value === undefined ? '' : ` value="${escape(props.value)}"`}${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}>
    ${indicator}<span class="dsh-question-choice-copy">${escape(props.label)}${badge}</span></label>`
}

/** 独立的内联或块答题外观；不实现原生 AnswerField 的镜像增高或草稿规则。 */
export function renderQuestionCustomAnswer({
  label,
  placeholder,
  value,
  inline,
  readOnly,
  disabled
}: {
  label: string
  placeholder?: string
  value?: string
  inline?: boolean
  readOnly?: boolean
  disabled?: boolean
}): string {
  const attributes = `${placeholder === undefined ? '' : ` placeholder="${escape(placeholder)}"`}${readOnly ? ' readonly' : ''}${disabled ? ' disabled' : ''}`
  if (inline) {
    return `<label class="dsh-question-custom-inline"><span class="dsh-question-number" aria-hidden="true">✎</span>${escape(label)}<input type="text"${value === undefined ? '' : ` value="${escape(value)}"`}${attributes}></label>`
  }
  return `<label class="dsh-question-custom-block">${escape(label)}<textarea rows="2"${attributes}>${escape(value ?? '')}</textarea></label>`
}

/** 只绘制可选计时提示；可信 action 的挂载与计时状态由调用方提供。 */
export function renderQuestionTimer(text: string, action: string): string {
  return `<span class="dsh-question-timer"><span>${escape(text)}</span>${action}</span>`
}

/** 用调用方的离线页键连接翻题；未提供方向的页键时，对应按钮原生禁用。 */
export function renderQuestionPager({ progress, previous, next }: { progress: string; previous?: string; next?: string }): string {
  const arrow = (label: string, path: string, key?: string) =>
    `<button class="dsh-question-icon" type="button" aria-label="${escape(label)}"${
      key === undefined ? ' disabled' : ` data-select="${escape(key)}"`
    }>${questionChevron(path)}</button>`
  return `${arrow('上一题', 'm10 4-4 4 4 4', previous)}<span class="dsh-question-progress">${escape(progress)}</span>${arrow('下一题', 'm6 4 4 4-4 4', next)}`
}

/** 提问页脚席位；pager 和 actions 为可信 HTML，不计算提交条件。 */
export function renderQuestionFooter(pager: string, actions = ''): string {
  return `<footer class="dsh-question-footer"><div class="dsh-question-pager">${pager}</div>${actions ? `<div class="dsh-question-footer-actions">${actions}</div>` : ''}</footer>`
}

/** 冻结审阅标题和状态；可信 content 每页只配翻题席，不接草稿或提交。 */
export function renderQuestionReview({ title, status, content }: { title: string; status: string; content: string }): string {
  return renderQuestionPanel({ title, headerActions: `<span class="dsh-question-review-status">${escape(status)}</span>`, content })
}

/** 已答气泡与时间／操作分列；复制操作为调用方提供的可信 HTML。 */
export function renderQuestionReply({
  label,
  answers,
  time,
  actions
}: {
  label: string
  answers: readonly { question: string; answer: string }[]
  time: string
  actions: string
}): string {
  return `<div class="dsh-question-reply" role="group" aria-label="${escape(label)}"><div class="dsh-question-reply-bubble">
    <span>${escape(label)}</span><dl>${answers.map(({ question, answer }) => `<div><dt>${escape(question)}</dt><dd>${escape(answer)}</dd></div>`).join('')}</dl></div>
    <div class="dsh-question-reply-actions">${actions}<time datetime="${escape(time)}">${escape(time)}</time></div></div>`
}
