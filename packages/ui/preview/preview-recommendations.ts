const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

type Feedback = { text: string; alert?: boolean }
const feedback = (className: string, { text, alert }: Feedback) => `<p class="${className}" role="${alert ? 'alert' : 'status'}">${escape(text)}</p>`

/** Action Cards 与两种已登记正文共用的外壳；content 为可信 HTML，不实现宿主挂载。 */
export function renderActionCardFrame(title: string, content: string, busy = false): string {
  return `<section class="dsh-action-card" aria-label="${escape(title)}"${busy ? ' aria-busy="true"' : ''}>${content}</section>`
}

/** 过程行的离线展现，不是卡框或进度；只在有原因时展开，检查动作仍由调用方提供。 */
export function renderActionCardProcessRow({
  heading,
  state,
  label,
  title,
  reason,
  inspect
}: {
  heading: string
  state: string
  label: string
  title?: string
  reason?: string
  inspect?: { label: string; attributes: string }
}): string {
  const icon = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M2.5 2.5h4v4h-4zM9.5 2.5h4v4h-4zM2.5 9.5h4v4h-4zM9 11.5h5m-2.5-2.5v5"/></svg>`
  const summary = `${icon}${escape(heading)}<span class="dsh-action-process-summary"><span>${escape(label)}</span>
    ${title ? `<span class="dsh-action-process-title">${escape(title)}</span>` : ''}</span>`
  const row = reason
    ? `<details><summary class="dsh-action-process-line">${summary}</summary>
    <pre class="dsh-action-process-reason">${escape(reason)}</pre>
    ${inspect ? `<button class="dsh-action-process-inspect" type="button" ${inspect.attributes}>${escape(inspect.label)}</button>` : ''}</details>`
    : `<div class="dsh-action-process-line">${summary}</div>`
  return `<div class="dsh-action-process" data-state="${escape(state)}">${row}</div>`
}

/** 原生标题、说明和 ghost 展开按钮；折叠文本与切换动作由离线用点提供。 */
export function renderActionCardDescription({
  title,
  text,
  fold
}: {
  title: string
  text: string
  fold?: { id: string; preview: string; expand: string; collapse: string }
}): string {
  const toggle = fold
    ? `<button class="dsh-button dsh-button-ghost dsh-button-small dsh-action-card-toggle" type="button"
    aria-expanded="false" aria-controls="${escape(fold.id)}" data-full-text="${escape(text)}" data-compact-text="${escape(fold.preview)}"
    data-expand-label="${escape(fold.expand)}" data-collapse-label="${escape(fold.collapse)}">${escape(fold.expand)}</button>`
    : ''
  return `<strong class="dsh-action-card-title">${escape(title)}</strong>
    <p class="dsh-action-card-description"${fold ? ` id="${escape(fold.id)}"` : ''}>${escape(fold?.preview ?? text)}</p>${toggle}`
}

/** 正文缺席时的独立内层；summary 和 dismiss 为可信 HTML，未提供按钮则不开动作区。 */
export function renderActionCardFeedback(summary: string, status?: Feedback, dismiss = ''): string {
  return `<div class="dsh-action-card-body">${summary}${status ? feedback('dsh-action-card-status', status) : ''}
    ${dismiss ? `<footer class="dsh-action-card-footer">${dismiss}</footer>` : ''}</div>`
}

/** 创建使用自己的标签行、费用说明和正文；按钮、说明与内容为可信 HTML。 */
export function renderCreationRecommendation({
  heading,
  phase,
  noticeButton = '',
  notice = '',
  summary,
  status,
  actions
}: {
  heading: string
  phase?: string
  noticeButton?: string
  notice?: string
  summary: string
  status?: Feedback
  actions: string
}): string {
  return `<header class="dsh-creation-header"><span class="dsh-creation-heading">${escape(heading)}${noticeButton}</span>
    ${phase ? `<span class="dsh-creation-phase" role="status">${escape(phase)}</span>` : ''}</header>${notice}
    <div class="dsh-creation-body">${summary}${status ? feedback('dsh-creation-status', status) : ''}${actions}</div>`
}

/** 位置行、可选自定义字段及限制；picker 为可信 HTML，不实现宿主菜单或权限校验。 */
export function renderCreationLocationInput(
  label: string,
  picker: string,
  custom?: {
    id: string
    label: string
    placeholder: string
    hidden?: boolean
    disabled?: boolean
  }
): string {
  return `<div class="dsh-creation-location"><span class="dsh-creation-location-label">${escape(label)}</span>${picker}</div>
    ${
      custom
        ? `<div class="dsh-creation-custom"${custom.hidden ? ' hidden' : ''}>
      <label class="dsh-creation-location-label" for="${escape(custom.id)}">${escape(custom.label)}</label>
      <textarea class="dsh-creation-custom-input" id="${escape(custom.id)}" rows="2" maxlength="1000" placeholder="${escape(custom.placeholder)}"${custom.disabled ? ' disabled' : ''}></textarea>
    </div>`
        : ''
    }`
}

/** 区分创建前的控制区与结算后的安装位置；位置字段和动作按钮为可信 HTML。 */
export function renderCreationActions(props: { locationInput: string; actions: string } | { placement: string; actions: string }): string {
  if ('placement' in props) {
    return `<div class="dsh-creation-placement"><p class="dsh-creation-placement-label">${escape(props.placement)}</p>${props.actions}</div>`
  }
  return `<div class="dsh-creation-controls">${props.locationInput}<footer class="dsh-creation-footer">
    <div class="dsh-creation-actions">${props.actions}</div></footer></div>`
}

/** 目录标题、官方标记、详情按钮与描述占位；detailsAttributes 与 result 为可信 HTML。 */
export function renderPluginRecommendationCatalog({
  heading,
  badge,
  title,
  detailsLabel,
  detailsAttributes,
  description,
  loading,
  result
}: {
  heading: string
  badge: string
  title: string
  detailsLabel: string
  detailsAttributes: string
  description?: { id: string; text: string }
  loading?: boolean
  result?: string
}): string {
  const text = description
    ? `<span class="dsh-plugin-recommend-description" id="${escape(description.id)}">${escape(description.text)}</span>`
    : loading
      ? '<span class="dsh-plugin-recommend-description" aria-hidden="true"><span class="dsh-plugin-recommend-placeholder"></span></span>'
      : ''
  return `<header class="dsh-plugin-recommend-header"><span>${escape(heading)}</span><span class="dsh-plugin-recommend-badge">${escape(badge)}</span></header>
    <div class="dsh-plugin-recommend-body"${loading ? ' aria-busy="true"' : ''}>
      <button class="dsh-plugin-recommend-details" type="button" aria-label="${escape(detailsLabel)}"${description ? ` aria-describedby="${escape(description.id)}"` : ''} ${detailsAttributes}>
        <strong class="dsh-plugin-recommend-title">${escape(title)}</strong>${text}</button>${result ?? ''}
    </div>`
}

/** 插件推荐自己的状态行和范围／操作区；actions 为可信 HTML，是否提供动作由调用方决定。 */
export function renderPluginRecommendationResult(statuses: readonly Feedback[], offer?: { scope: string; actions: string }): string {
  return (
    statuses.map((status) => feedback('dsh-plugin-recommend-status', status)).join('') +
    (offer
      ? `<footer class="dsh-plugin-recommend-footer"><span class="dsh-plugin-recommend-scope">${escape(offer.scope)}</span>
      <div class="dsh-plugin-recommend-actions">${offer.actions}</div></footer>`
      : '')
  )
}
