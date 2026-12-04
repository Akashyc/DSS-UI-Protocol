import { renderMarkdown, renderTerminalOutput } from './preview-content.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

type WorkState = 'idle' | 'ongoing' | 'done' | 'warning' | 'error'

function stateDot(state: WorkState): string {
  if (state === 'ongoing') {
    return (
      '<svg class="dsh-work-dot dsh-work-ongoing" viewBox="0 0 16 16" aria-hidden="true">' +
      '<path d="M8 2a6 6 0 1 1-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
    )
  }
  return `<span class="dsh-work-dot dsh-work-${state}" aria-hidden="true"></span>`
}

/** 队列承载仅渲染已经组成的可信行内容；count 存在时才加可折叠的计数头。 */
export function renderQueueDock({ content, count }: { content: string; count?: string }): string {
  if (!content) return ''
  return count === undefined
    ? `<div class="dsh-work-queue">${content}</div>`
    : `<details class="dsh-work-queue"><summary>${escape(count)}</summary><ol role="list">${content}</ol></details>`
}

/** 草稿、附件摘要和待提交标签分开；actions 是调用方提供的可信离线操作 HTML。 */
export function renderQueueRow({ text, attachment, pending, actions }: { text: string; attachment?: string; pending?: string; actions?: string }): string {
  return `<div class="dsh-work-queue-row">${pending ? `${stateDot('ongoing')} <span class="dsh-work-queue-pending" role="status">${escape(pending)}</span> ` : ''}
    <span class="dsh-work-queue-text">${escape(text)}</span>${attachment ? `<span class="dsh-work-queue-attachment">${escape(attachment)}</span>` : ''}${
      actions ? `<div class="dsh-work-queue-actions">${actions}</div>` : ''
    }</div>`
}

/** 单项引导、编辑、移除共享队列内按钮外观；attrs 仅接收可信离线演示属性。 */
export function renderQueueAction(label: string, attrs = ''): string {
  return `<button class="dsh-work-queue-action" type="button"${attrs ? ` ${attrs}` : ''}>${escape(label)}</button>`
}

type TaskState = 'idle' | 'ongoing' | 'done'
type TodoItem = { state: TaskState; text: string; status: string }

/** 待办面板不从文案推断进度；空项不渲染，状态点旁保留供阅读的标签。 */
export function renderConversationTodo({ title, progress, items }: { title: string; progress: string; items: readonly TodoItem[] }): string {
  if (items.length === 0) return ''
  const list = items
    .map(({ state, text, status }) => `<li>${stateDot(state)}<span>${escape(text)}</span><span class="dsh-work-todo-status">${escape(status)}</span></li>`)
    .join('')
  return `<details class="dsh-work-todo"><summary><span>${escape(title)}</span><span class="dsh-work-todo-progress">${escape(progress)}</span></summary>
    <ul role="list">${list}</ul></details>`
}

/** 已有计划时显示退出 Chip；禁用和错误由调用方提供，不执行退出。 */
export function renderPlanExitChip({ label, disabled = false, select, error }: { label: string; disabled?: boolean; select?: string; error?: string }): string {
  return `<span class="dsh-work-plan-exit"><button class="dsh-work-plan-chip" type="button"${attr('data-select', select)}${
    select === undefined ? '' : ' aria-pressed="false"'
  }${disabled ? ' disabled' : ''}><span aria-hidden="true"></span> ${escape(label)}</button>${
    error ? `<span class="dsh-work-plan-exit-error" role="status">${escape(error)}</span>` : ''
  }</span>`
}

/** 接收已渲染可信 Markdown 或无文档说明，不读取计划或挂载侧栏。 */
export function renderPlanPreview(props: { title: string; body: string } | { empty: string }): string {
  return 'empty' in props
    ? `<div class="dsh-work-plan-preview dsh-work-plan-empty" role="status">${escape(props.empty)}</div>`
    : `<article class="dsh-work-plan-preview" aria-label="${escape(props.title)}">${renderMarkdown(props.body)}</article>`
}

/** 由计划插件贡献的查看全文动作；select 只选择离线预览，不导航宿主侧栏。 */
export function renderPlanReviewPreviewAction({
  label,
  title,
  select,
  controls,
  expanded = false
}: {
  label: string
  title: string
  select: string
  controls: string
  expanded?: boolean
}): string {
  return `<button class="dsh-work-review-open" type="button"${attr('title', title)}${attr('aria-controls', controls)} aria-expanded="${expanded}" data-focus-selected-panel${attr('data-select', select)}>${escape(label)}<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="m6 4 4 4-4 4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
}

/** 计划审核的警示头、纯文本摘要和反馈席；previewAction、actions 接可信离线控件，不负责导航或送交。 */
export function renderPlanReview({
  label,
  banner,
  title,
  description,
  previewAction,
  actions,
  busy,
  error
}: {
  label: string
  banner: string
  title: string
  description: string
  previewAction?: string
  actions: string
  busy?: boolean
  error?: string
}): string {
  return `<section class="dsh-work-plan-review" aria-label="${escape(label)}"${busy ? ' aria-busy="true"' : ''}>
    <div class="dsh-work-review-banner">${stateDot(busy ? 'ongoing' : 'warning')}${escape(banner)}${
      previewAction ? `<div class="dsh-work-review-preview-actions">${previewAction}</div>` : ''
    }</div>
    <div class="dsh-work-review-summary"><h4>${escape(title)}</h4>${description && description !== title ? `<p>${escape(description)}</p>` : ''}</div>
    <footer class="dsh-work-review-footer">${error ? `<span class="dsh-work-review-error" role="status">${escape(error)}</span>` : ''}
      <div class="dsh-work-review-actions">${actions}</div></footer></section>`
}

/** 组装已有 Switch 和合成说明；label、control 和 help 均为可信 HTML，不实现宿主整行命中。 */
export function renderTeamModeRow({ label, control, help }: { label: string; control: string; help?: string }): string {
  return `<div class="dsh-work-team-mode"><div class="dsh-work-team-mode-label"><span>${label}</span>${help ?? ''}</div>${control}</div>`
}

/** 用作共享警告 Modal 内文；失败是独立反馈，不设勾选门槛。 */
export function renderTeamDisableContent(description: string, error?: string): string {
  return `<div class="dsh-work-team-disable"><p>${escape(description)}</p>${
    error ? `<p class="dsh-work-team-error" role="alert">${escape(error)}</p>` : ''
  }</div>`
}

/** 看板只编排给定成员描述、摘要和可信任务行；投影错误不是任务状态。 */
export function renderTeamBoard({
  title,
  progress,
  members,
  tasks,
  error
}: {
  title?: string
  progress?: string
  members?: string
  tasks?: string
  error?: string
}): string {
  if (!tasks && !error) return ''
  return `<section class="dsh-work-team-board">${members ? `<p class="dsh-work-team-members">${escape(members)}</p>` : ''}${
    title ? `<h4>${escape(title)}${progress ? ` <span>${escape(progress)}</span>` : ''}</h4>` : ''
  }${error ? `<p class="dsh-work-team-error" role="alert">${stateDot('error')} ${escape(error)}</p>` : ''}${
    tasks ? `<div class="dsh-work-team-tasks">${tasks}</div>` : ''
  }</section>`
}

/** 阻塞待办独立使用警告点；detail 是已构造的任务详情 HTML。 */
export function renderTeamTask({
  state,
  text,
  status,
  detail,
  group
}: Omit<TodoItem, 'state'> & { state: TaskState | 'warning'; detail: string; group?: string }): string {
  return `<details${attr('name', group)}><summary>${stateDot(state)} <span>${escape(text)}</span><span>${escape(status)}</span></summary>
    <div class="dsh-work-team-task-detail">${detail}</div></details>`
}

/** 显示调用方选择的目标摘要或编辑区；editor、actions 为可信 HTML，不持有目标状态。 */
export function renderGoalBar({
  label,
  summary,
  editor,
  error,
  reportResult,
  actions
}: {
  label?: string
  summary?: string
  editor?: string
  error?: string
  reportResult?: boolean
  actions?: string
}): string {
  return `<div class="dsh-work-goal${editor === undefined ? '' : ' dsh-work-goal-edit'}">${
    label ? `<strong>${escape(label)}</strong>` : ''
  }${summary === undefined ? '' : `<span class="dsh-work-goal-summary">${escape(summary)}</span>`}${
    editor ?? ''
  }${error ? `<span class="dsh-work-goal-error"${reportResult ? ' data-result' : ''} role="status">${escape(error)}</span>` : ''}${
    actions ? `<div class="dsh-work-goal-actions">${actions}</div>` : ''
  }</div>`
}

/** 作业触发与列表承载使用调用方提供的可信行，不订阅后台作业。 */
export function renderConversationJobs({ label, rows }: { label?: string; rows: string }): string {
  return label === undefined
    ? `<div class="dsh-work-jobs">${rows}</div>`
    : `<details class="dsh-work-jobs-disclosure"><summary>${escape(label)}</summary><ul class="dsh-work-jobs" role="list">${rows}</ul></details>`
}

/** 作业状态不是进度；停止操作的可见分支通过可信 actions HTML 传入。 */
export function renderConversationJobRow({ state, title, status, actions }: { state: WorkState; title: string; status: string; actions?: string }): string {
  return `<li class="dsh-work-job"><div class="dsh-work-job-line">${stateDot(state)}<strong>${escape(title)}</strong><span>${escape(status)}</span></div>${actions ?? ''}</li>`
}

/** 只读输出接共用终端正文，不重复显示运行点、不执行命令。 */
export function renderConversationJobOutput({
  title,
  state,
  notice,
  output,
  error
}: {
  title: string
  state: WorkState
  notice?: string
  output?: string
  error?: string
}): string {
  return `<details class="dsh-work-job-output"><summary>${stateDot(state)} ${escape(title)}</summary><div class="dsh-work-job-output-body">${
    notice ? `<p class="dsh-work-job-notice">${escape(notice)}</p>` : ''
  }${error ? `<p class="dsh-work-job-error">${escape(error)}</p>` : ''}${output === undefined ? '' : renderTerminalOutput(output)}</div></details>`
}

/** 工作流的运行摘要单独可折叠；content 只接收可信的阶段或说明 HTML。 */
export function renderWorkflowRun({
  label,
  state,
  status,
  content,
  empty,
  open
}: {
  label: string
  state: WorkState
  status: string
  content?: string
  empty?: string
  open?: boolean
}): string {
  return `<details class="dsh-work-workflow"${open ? ' open' : ''}><summary>${escape(label)} <span class="dsh-work-workflow-status">${stateDot(
    state
  )} ${escape(status)}</span></summary>${empty ? `<p class="dsh-work-workflow-empty">${escape(empty)}</p>` : (content ?? '')}</details>`
}

/** 阶段标题和可展开成员层级；members 为可信行 HTML。 */
export function renderWorkflowStage({ label, members, open }: { label: string; members: string; open?: boolean }): string {
  return `<details class="dsh-work-workflow-stage"${open ? ' open' : ''}><summary>${escape(label)}</summary><ul role="list">${members}</ul></details>`
}

/** 未给入口时只画成员文本；给定的 demo 反馈不导航真实会话。 */
export function renderWorkflowMember({ text, state, entry }: { text: string; state: WorkState; entry?: { label: string; resultText: string } }): string {
  return `<li>${stateDot(state)}<span>${escape(text)}</span>${
    entry ? `<button class="dsh-work-workflow-entry" type="button"${attr('data-result-text', entry.resultText)}>${escape(entry.label)}</button>` : ''
  }</li>`
}
