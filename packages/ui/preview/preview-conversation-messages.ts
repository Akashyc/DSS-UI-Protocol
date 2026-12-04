const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

/** 离线消息列和回合分组；内容与选择的滚动高度由调用方提供，不加载记录。 */
export function renderMessageFlow({
  turns,
  older = '',
  compact = false,
  label
}: {
  turns: readonly { prompt: string; process?: string; response?: string }[]
  older?: string
  compact?: boolean
  label: string
}): string {
  return `<div class="dsh-conv-flow${compact ? ' is-compact' : ''}" role="region" aria-label="${escape(label)}" tabindex="0"><div class="dsh-conv-column">${older}${turns.map(({ prompt, process, response }) => `<div class="dsh-conv-turn">${renderUserMessage(prompt)}${process ? `<p class="dsh-conv-process">${escape(process)}</p>` : ''}${response ? `<div class="dsh-conv-response">${response}</div>` : ''}</div>`).join('')}</div></div>`
}

/** 旧历史的按钮外观；只提供与离线页面约定的结果属性。 */
export function renderMessageHistory({ label, busy = false, resultText }: { label: string; busy?: boolean; resultText?: string }): string {
  return `<div class="dsh-conv-history"><button type="button"${busy ? ' disabled aria-busy="true"' : attr('data-result-text', resultText)}>${busy ? spinner : ''}${escape(label)}</button></div>`
}

/** 普通、回显与引导共用文字气泡；actions 是气泡外的可信 HTML。 */
export function renderUserMessage(text: string, { pending = false, echo = false, batchStart = false, actions = '' } = {}): string {
  return `<div class="dsh-conv-user"${pending ? ' data-pending-steering' : ''}${echo ? ' data-submission-echo' : ''}${batchStart ? ' data-steering-batch="start"' : ''}><p class="dsh-conv-bubble">${escape(text)}</p>${actions ? `<div class="dsh-conv-actions">${actions}</div>` : ''}</div>`
}

/** 正文与中断徽条互不替代；body 接收调用方已处理的 HTML。空内容不补壳。 */
export function renderAssistantMessage({ body = '', interruption }: { body?: string; interruption?: string }): string {
  if (!body && !interruption) return ''
  return `<div class="dsh-conv-assistant">${body ? `<div class="dsh-conv-assistant-body">${body}</div>` : ''}${interruption ? `<span class="dsh-conv-interrupted">${escape(interruption)}</span>` : ''}</div>`
}

/** 几何留在会话层，表格线和可达的滚动区仍由仓内共用 Markdown 表格提供。 */
export const assistantWideTableParts = { transcript: 'dsh-conv-table-transcript', table: 'dsh-conv-wide-table' } as const

const spinner = '<span class="dsh-conv-spinner" aria-hidden="true"></span>'

type MessageImage = { variant: 'single' | 'tile' | 'thumbnail'; label: string } & (
  | { state: 'ready'; image: string; open?: string }
  | { state: 'loading' }
  | { state: 'failed'; retry: string }
)

/** 图片外框与合成状态独立于灯箱；image 是可信图像 HTML，触发属性不读取文件。 */
export function renderMessageImage(props: MessageImage): string {
  const { variant, label, state } = props
  const base = `class="dsh-conv-image" data-variant="${variant}" data-image-state="${state}" aria-label="${escape(label)}"`
  if (state === 'failed')
    return `<button type="button" ${base}${attr('data-select', props.retry)} aria-pressed="false">${variant === 'thumbnail' ? '↻' : escape(label)}</button>`
  if (state === 'loading') return `<span ${base} role="status">${variant === 'thumbnail' ? spinner : escape(label)}</span>`
  return props.open ? `<button type="button" ${base}${attr('data-open', props.open)}>${props.image}</button>` : `<span ${base} role="img">${props.image}</span>`
}

/** 承载调用方已分好组的连续图片，不按会话消息做分组推断。 */
export function renderMessageImageGallery(images: readonly string[]): string {
  return `<div class="dsh-conv-image-gallery">${images.join('')}</div>`
}

/** 思考标题与可选收起摘要；body 为受信任的正文 HTML。 */
export function renderReasoningRow({ title, summary, body, running = false }: { title: string; summary?: string; body: string; running?: boolean }): string {
  return `<details class="dsh-conv-disclosure dsh-conv-reason"><summary>${running ? spinner : ''}${escape(title)}${summary ? `<span class="dsh-conv-reason-summary">${escape(summary)}</span>` : ''}</summary><div class="dsh-conv-disclosure-body">${body}</div></details>`
}

type Readings = readonly (readonly [label: string, value: string])[]
const readings = (rows: Readings, classes: string) =>
  `<dl class="${classes}">${rows.map(([label, value]) => `<dt>${escape(label)}</dt><dd>${escape(value)}</dd>`).join('')}</dl>`

/** 倒计时是文字，不执行重试；保留原生折叠语义。 */
export function renderTurnRetry(title: string, rows: Readings): string {
  return `<details class="dsh-conv-disclosure dsh-conv-retry"><summary><span aria-hidden="true">↻</span>${escape(title)}</summary>${readings(rows, 'dsh-conv-retry-details')}</details>`
}

/** 回合错误与令牌告警共用行结构，不把告警当成用量图。 */
export function renderTurnNotice(kind: 'error' | 'warning', title: string, text: string): string {
  return `<div class="dsh-conv-notice is-${kind}"><span aria-hidden="true"></span><p><strong>${escape(title)}</strong> ${escape(text)}</p></div>`
}

type TurnMark = { key: string; label: string; current?: boolean; unloaded?: boolean; preview?: boolean; busy?: boolean }

/** 侧轨只上屏现成的回合标记；preview 是调用方已有的可信离线摘要。 */
export function renderTurnNavigator(label: string, marks: readonly TurnMark[], preview: string): string {
  if (marks.length < 2) return ''
  return `<div class="dsh-conv-rail-container"><div class="dsh-conv-rail-layout"><div class="dsh-conv-rail-preview">${preview}</div><div class="dsh-conv-rail" role="group" aria-label="${escape(label)}">${marks.map((mark) => `<button type="button" class="${['dsh-conv-rail-mark', mark.unloaded && 'is-unloaded', mark.preview && 'is-preview', mark.busy && 'is-busy'].filter(Boolean).join(' ')}" data-select="${escape(mark.key)}" aria-pressed="${Boolean(mark.current)}" aria-label="${escape(mark.label)}"${mark.busy ? ' aria-busy="true"' : ''}></button>`).join('')}</div></div></div>`
}

/** 单条工具改动可只渲染标题；body 不推断注入正文或解析结果。 */
export function renderContextInjectionRow({ title, icon, body }: { title: string; icon: string; body?: string }): string {
  const heading = `<span aria-hidden="true">${escape(icon)}</span>${escape(title)}`
  return body
    ? `<details class="dsh-conv-disclosure dsh-conv-injection"><summary>${heading}</summary><div class="dsh-conv-disclosure-body">${body}</div></details>`
    : `<p class="dsh-conv-injection dsh-conv-injection-static">${heading}</p>`
}

/** 自绘统计读数与业务明细；非共用 Pill，无明细时无交互入口。 */
export function renderConversationStatistic(label: string, detail?: { title: string; headline?: string; rows: Readings }): string {
  if (!detail?.rows.length) return `<span class="dsh-conv-stat-label">${escape(label)}</span>`
  return `<details class="dsh-conv-stat"><summary class="dsh-conv-stat-label">${escape(label)}</summary><div class="dsh-conv-stat-panel" role="dialog" aria-label="${escape(detail.title)}"><strong>${escape(detail.title)}${detail.headline ? `<span>${escape(detail.headline)}</span>` : ''}</strong>${readings(detail.rows, 'dsh-conv-stat-details')}</div></details>`
}

type MeterKind = 'system' | 'tools' | 'messages'
type MeterDetail = { heading?: string; percent: string; total: string; segments?: readonly { kind: MeterKind; width: number; label: string; value: string }[] }

/** 独立业务计量明细。分段宽度是调用方提供的显示数据，不推算占用率。 */
export function renderContextMeterDetail({ heading, percent, total, segments }: MeterDetail): string {
  const bar = segments
    ? `<div class="dsh-conv-meter-bar" aria-hidden="true">${segments.map(({ kind, width }) => `<span class="is-${kind}" style="--segment-width:${width}%"></span>`).join('')}</div>`
    : ''
  const rows = segments?.length
    ? `<dl class="dsh-conv-meter-rows">${segments.map(({ kind, label, value }) => `<dt><span class="is-${kind}" aria-hidden="true"></span>${escape(label)}</dt><dd>${escape(value)}</dd>`).join('')}</dl>`
    : ''
  return `<div class="dsh-conv-meter-detail" role="dialog" aria-label="上下文用量明细"><p>${heading ? `${escape(heading)} ` : ''}<strong>${escape(percent)}</strong><strong>${escape(total)}</strong></p>${bar}${rows}</div>`
}

/** 环轨和进度各自读色，百分比随触发器变化。值是合成展示输入，不读取上下文。 */
export function renderContextMeter(detail: MeterDetail, progress: number): string {
  const fill =
    progress > 0
      ? `<circle class="dsh-conv-meter-fill" cx="7" cy="7" r="5.5" pathLength="100" stroke-dasharray="${progress} 100" transform="rotate(-90 7 7)"/>`
      : ''
  return `<details class="dsh-conv-meter"><summary><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle class="dsh-conv-meter-track" cx="7" cy="7" r="5.5"/>${fill}</svg>${escape(detail.percent)}</summary>${renderContextMeterDetail(detail)}</details>`
}

const icon = (path: string, filled = false) =>
  `<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="${path}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const copy = icon('M5 5h8v8H5z M3 11H2V2h9v1')
const check = icon('m3 8 3 3 7-7')
const branch = icon('M5 3v10m0-5h3a3 3 0 0 0 3-3 M11 3v2')
const thumb = (down: boolean, filled: boolean) => icon(down ? 'M3 3h7l2 2v3l-2 1-2 4H7V9H3z' : 'M3 13h7l2-2V8l-2-1-2-4H7v4H3z', filled)

/** 消息图标动作，不接剪贴板或分支服务。不可用原因可由调用方以 described-by 关联。 */
export function renderMessageAction({
  kind,
  label,
  select,
  pressed,
  resultText,
  reasonId
}: {
  kind: 'copy' | 'copied' | 'branch'
  label: string
  select?: string
  pressed?: boolean
  resultText?: string
  reasonId?: string
}): string {
  return `<button class="dsh-conv-icon-action" type="button" aria-label="${escape(label)}"${attr('data-select', select)}${attr('aria-pressed', pressed?.toString())}${reasonId ? ` aria-disabled="true"${attr('aria-describedby', reasonId)}` : attr('data-result-text', resultText)}>${kind === 'copy' ? copy : kind === 'copied' ? check : branch}</button>`
}

/** 时间是单独的文字位，不附着于复制或分支动作。 */
export function renderMessageTime(display: string, datetime: string): string {
  return `<time class="dsh-conv-time" datetime="${escape(datetime)}">${escape(display)}</time>`
}

/** 离线投票按钮与独立忙碌、失败状态；不生成反馈或发送请求。 */
export function renderFeedbackVote(props: { kind: 'up' | 'down'; label: string; select: string } | { kind: 'busy' | 'failure'; label: string }): string {
  if (props.kind === 'failure') return `<span class="dsh-conv-vote-failure">${escape(props.label)}</span>`
  if (props.kind === 'busy')
    return `<button class="dsh-conv-icon-action" type="button" aria-label="${escape(props.label)}" aria-busy="true" disabled>${spinner}</button>`
  if (!('select' in props)) return ''
  const symbols = `<span class="dsh-conv-vote-rest">${thumb(props.kind === 'down', false)}</span><span class="dsh-conv-vote-active">${thumb(props.kind === 'down', true)}</span>`
  return `<button class="dsh-conv-icon-action" type="button" aria-label="${escape(props.label)}" data-select="${escape(props.select)}" aria-pressed="false">${symbols}</button>`
}

/** 反馈分类和只读文本框；无需业务提交逻辑，Modal 与通知由调用方组合。 */
export function renderMessageFeedbackContent({
  name,
  legend,
  categories,
  label,
  text
}: {
  name: string
  legend: string
  categories: readonly string[]
  label: string
  text: string
}): string {
  const choices = categories
    .map((category, index) => `<label><input type="radio" name="${escape(name)}"${index === 0 ? ' checked' : ''}><span>${escape(category)}</span></label>`)
    .join('')
  return `<div class="dsh-conv-feedback"><fieldset><legend>${escape(legend)}</legend><div class="dsh-conv-feedback-categories">${choices}</div></fieldset><label>${escape(label)}<textarea readonly rows="2">${escape(text)}</textarea></label></div>`
}

/** 引用标签只呈现合法／无效状态，不打开文件。 */
export function renderConversationReferenceChip(text: string, invalid = false): string {
  return `<span class="dsh-conv-reference${invalid ? ' is-invalid' : ''}"><span aria-hidden="true">◇</span><span>${escape(text)}</span></span>`
}

/** 行内脱敏外观只处理传入的合成值；遮罩模式不放入原文。 */
export function renderSecretText(value: string, { masked, select, label }: { masked: boolean; select: string; label: string }): string {
  const display = masked
    ? `<span class="dsh-conv-secret-mask" aria-label="已遮罩">${escape(value)}</span>`
    : `<span class="dsh-conv-secret-value">${escape(value)}</span>`
  const eye = masked ? icon('M2 8s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z m6-1v2') : icon('M2 8s2-4 6-4 6 4 6 4-2 4-6 4-6-4-6-4z M3 3l10 10')
  return `<span class="dsh-conv-secret">${display}<button type="button" data-select="${escape(select)}" aria-pressed="false" aria-label="${escape(label)}">${eye}</button></span>`
}
