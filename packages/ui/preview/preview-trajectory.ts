const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text: string) => text.replace(/[&<>"']/gu, (character) => entities[character])
const slot = (attributes: string) => (attributes ? ` ${attributes}` : '')

/** 轨迹工具栏表面和控制分区；只接收可信 HTML，保留调用方的原生键盘与操作约定。 */
export function renderTrajectoryToolbar(controlsHtml: string, searchHtml: string): string {
  return `<div class="dsh-trajectory-toolbar"><div class="dsh-trajectory-controls">${controlsHtml}</div>${searchHtml}</div>`
}

/** 工具栏专用搜索外观；不复用通用 Input，不实现查询或账本与时间线联动。 */
export function renderTrajectoryToolbarSearch(label: string, placeholder: string, filterKey: string): string {
  return `<label class="dsh-trajectory-search"><svg aria-hidden="true" viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor"><circle cx="6.5" cy="6.5" r="4"/><path d="m9.5 9.5 3.5 3.5"/></svg><input type="search" aria-label="${escape(label)}" placeholder="${escape(placeholder)}" data-local-filter="${escape(filterKey)}"></label>`
}

/** 同屏依次放置工具栏、时间线和账本，检查器与账本并列；各槽接收可信 HTML，不负责联动和调宽。 */
export function renderTrajectoryBody(toolbarHtml: string, timelineHtml: string, ledgerHtml: string, inspectorHtml = ''): string {
  return `<div class="dsh-trajectory-body">${toolbarHtml}${timelineHtml}<div class="dsh-trajectory-split"><div class="dsh-trajectory-body-ledger">${ledgerHtml}</div>${inspectorHtml}</div></div>`
}

/** 账本内容底座；分组、事件和状态均由调用方提供可信 HTML。 */
export function renderTrajectoryLedger(bodyHtml: string): string {
  return `<div class="dsh-trajectory-ledger">${bodyHtml}</div>`
}

/** 账本初次加载条和补旧页忙态；状态为现成样本，不发起分页。 */
export function renderTrajectoryLedgerLoading(kind: 'initial' | 'older', label: string): string {
  const content = `<span class="dsh-trajectory-loading-dot" aria-hidden="true"></span>${escape(label)}`
  return kind === 'initial'
    ? `<div class="dsh-trajectory-history-bar" role="status">${content}</div>`
    : `<button class="dsh-trajectory-history-row" type="button" disabled>${content}</button>`
}

/** 离线分组表面；原生折叠由 details 提供，不执行宿主请求归并或全局折叠策略。 */
export function renderTrajectoryLedgerGroup(kind: 'turn' | 'request' | 'call', label: string, bodyHtml: string, open = false): string {
  return `<details class="dsh-trajectory-group dsh-trajectory-group-${kind}"${open ? ' open' : ''}><summary>${escape(label)}</summary>${bodyHtml}</details>`
}

/** 账本事件的标记和内容列；动作 HTML 与用于离线联动的属性必须由可信调用方提供。 */
export function renderTrajectoryEventRow({
  contentHtml,
  detail,
  state,
  selected = false,
  outside = false,
  attributes = ''
}: {
  contentHtml: string
  detail: string
  state?: 'running' | 'error'
  selected?: boolean
  outside?: boolean
  attributes?: string
}): string {
  return `<div class="dsh-trajectory-row"${state ? ` data-state="${state}"` : ''}${selected ? ' data-selected="true"' : ''}${outside ? ' data-outside="true"' : ''}${slot(attributes)}><span class="dsh-trajectory-row-mark" aria-hidden="true"></span><span class="dsh-trajectory-row-title">${contentHtml}</span><span class="dsh-trajectory-row-detail">${escape(detail)}</span></div>`
}

/** 检查器内容表面和标题分隔；正文是可信 HTML，不创建 Modal、同屏侧栏或宽度控制。 */
export function renderTrajectoryInspectorContent(title: string, contentHtml: string): string {
  return `<section class="dsh-trajectory-inspector-content" aria-label="${escape(title)}"><header>${escape(title)}</header><div>${contentHtml}</div></section>`
}

/** 同屏检查器的标题、关闭和内容区；可信正文与关闭属性由调用方提供，不挂载、调宽或解析轨迹。 */
export function renderTrajectoryInspectorPanel({
  title,
  location,
  bodyHtml,
  closeAttributes,
  attributes = ''
}: {
  title: string
  location: string
  bodyHtml: string
  closeAttributes: string
  attributes?: string
}): string {
  return `<aside class="dsh-trajectory-inspector" aria-label="事件检查器：${escape(title)}"${slot(attributes)}><header><span>${escape(title)}</span><span class="dsh-trajectory-inspector-location">${escape(location)}</span><button class="dsh-trajectory-inspector-close" type="button" aria-label="关闭事件检查器"${slot(closeAttributes)}><span aria-hidden="true">×</span></button></header><div class="dsh-trajectory-inspector-body">${bodyHtml}</div></aside>`
}

type TrajectoryDetailTab = { label: string; bodyHtml?: string; rawText?: string; emptyLabel?: string }

const trajectoryDetailBody = ({ bodyHtml, rawText, emptyLabel }: TrajectoryDetailTab) =>
  emptyLabel !== undefined
    ? `<p class="dsh-trajectory-detail-empty">${escape(emptyLabel)}</p>`
    : rawText !== undefined
      ? `<pre class="dsh-trajectory-detail-raw">${escape(rawText)}</pre>`
      : (bodyHtml ?? '')

/** 只展示已分派的详情标签与正文；提供唯一 group 时由离线调用方接切换，不查记录或派生标签。正文 HTML 必须可信。 */
export function renderTrajectoryInspectorDetails(tabs: readonly TrajectoryDetailTab[], group?: string): string {
  if (tabs.length === 0) return ''
  if (group === undefined) {
    const active = Math.max(
      0,
      tabs.findIndex((tab) => tab.bodyHtml !== undefined || tab.rawText !== undefined || tab.emptyLabel !== undefined)
    )
    const titles = tabs.map((tab, i) => `<span${i === active ? ' data-active' : ''}>${escape(tab.label)}</span>`).join('')
    return `<div class="dsh-trajectory-detail-tabs">${titles}</div><div class="dsh-trajectory-detail-panel">${trajectoryDetailBody(tabs[active])}</div>`
  }
  const key = (index: number) => escape(`${group}-${index}`)
  const titles = tabs
    .map(
      (tab, i) =>
        `<button id="${key(i)}-tab" type="button" role="tab" aria-controls="${key(i)}-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-select="${key(i)}">${escape(tab.label)}</button>`
    )
    .join('')
  const panels = tabs
    .map(
      (tab, i) =>
        `<div id="${key(i)}-panel" class="dsh-trajectory-detail-panel" role="tabpanel" aria-labelledby="${key(i)}-tab" tabindex="0" data-panel="${key(i)}" data-panel-group="${escape(group)}"${i === 0 ? '' : ' hidden'}>${trajectoryDetailBody(tab)}</div>`
    )
    .join('')
  return `<div class="dsh-trajectory-detail-tabs" role="tablist" aria-label="事件详情" data-select-group="${escape(group)}">${titles}</div>${panels}`
}

/** 时间线左缘更早历史的忙态，仅给出焦点可达的说明，不提供分页动作。 */
export function renderTrajectoryTimelineHistory(label: string): string {
  return `<button class="dsh-trajectory-history-boundary" type="button" aria-label="${escape(label)}" aria-disabled="true" title="${escape(label)}">…</button>`
}

/** 时间线绘图区、泳道、回合边界与可选静态选区；百分比位置由调用方提供，不计算时序或处理拖拽。 */
export function renderTrajectoryTimeline({
  label,
  lanes = [],
  boundary,
  selection,
  empty,
  historyHtml = ''
}: {
  label: string
  lanes?: readonly { label: string; eventHtml: string }[]
  boundary?: number
  selection?: { start: number; size: number }
  empty?: string
  historyHtml?: string
}): string {
  const laneRows = lanes.map((lane) => `<div class="dsh-trajectory-lane"><span>${escape(lane.label)}</span><div>${lane.eventHtml}</div></div>`).join('')
  const turn = boundary === undefined ? '' : `<span class="dsh-trajectory-boundary" aria-hidden="true" style="--dsh-trajectory-position:${boundary}%"></span>`
  const range = selection
    ? `<span class="dsh-trajectory-selection" aria-hidden="true" style="--dsh-trajectory-position:${selection.start}%;--dsh-trajectory-size:${selection.size}%"></span>`
    : ''
  return `<div class="dsh-trajectory-plot" role="group" aria-label="${escape(label)}">${empty === undefined ? `${laneRows}<div class="dsh-trajectory-guides">${range}${turn}</div>` : `<p class="dsh-trajectory-empty">${escape(empty)}</p>`}${historyHtml}</div>`
}

/** 柱块只负责呈现与键盘可达性；可信属性用于调用方提供的操作、搜索连接与位置。 */
export function renderTrajectoryTimelineEvent({
  label,
  kind,
  error = false,
  current = false,
  outside = false,
  attributes = ''
}: {
  label: string
  kind: 'user' | 'context' | 'message' | 'tool'
  error?: boolean
  current?: boolean
  outside?: boolean
  attributes?: string
}): string {
  return `<button class="dsh-trajectory-event" type="button" aria-label="${escape(label)}" data-kind="${kind}"${error ? ' data-error="true"' : ''} aria-current="${current}"${outside ? ' data-outside="true"' : ''}${slot(attributes)}></button>`
}
