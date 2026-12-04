const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

const micIcon = '<path d="M6 4a2 2 0 0 1 4 0v4a2 2 0 0 1-4 0ZM4 7v1a4 4 0 0 0 8 0V7M8 12v2" fill="none" stroke="currentColor" stroke-linecap="round"/>'
const closeIcon = '<path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" stroke-linecap="round"/>'
const stopIcon = '<rect x="4" y="4" width="8" height="8" rx="1" fill="currentColor"/>'

/** 紧凑麦克风与展开圆钮只呈现状态；attributes 为可信预览属性，不启动录音。 */
export function renderVoiceInputButton({
  label,
  kind,
  disabled,
  attributes = ''
}: {
  label: string
  kind: 'trigger' | 'cancel' | 'stop' | 'retry'
  disabled?: boolean
  attributes?: string
}): string {
  const glyph = kind === 'cancel' ? closeIcon : kind === 'stop' ? stopIcon : micIcon
  const shape = kind === 'trigger' ? 'dsh-voice-trigger' : 'dsh-voice-round'
  const size = kind === 'trigger' || kind === 'retry' ? 18 : 14
  return `<button class="dsh-button dsh-button-ghost dsh-button-small ${shape}" type="button" aria-label="${escape(label)}"${disabled ? ' disabled' : ''}${attributes ? ` ${attributes}` : ''}>
    <svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true">${glyph}</svg></button>`
}

/** 展开行只接收调用方给出的动作、等待点或波形 HTML，不拥有语音阶段。 */
export function renderVoiceInputActivity({
  start,
  end = '',
  ...content
}: {
  start: string
  end?: string
} & ({ waveform: string } | { message: string; indicator?: string })): string {
  const body =
    'waveform' in content
      ? content.waveform
      : `<span class="dsh-voice-feedback" role="status" title="${escape(content.message)}">
    ${content.indicator ?? ''}<span>${escape(content.message)}</span></span>`
  return `<div class="dsh-voice-activity">${start}${body}${end}</div>`
}

/** 只绘制调用方给出的有限高度线段；不采样、播放或读取设备。高度单位为视图框坐标。 */
export function renderVoiceWaveform(label: string, heights: readonly number[]): string {
  const lines = heights
    .map((height, index) => {
      const x = index * 6 + 3
      const radius = Number.isFinite(height) ? Math.min(10, Math.max(1, height)) : 1
      return `<line x1="${x}" x2="${x}" y1="${12 - radius}" y2="${12 + radius}"/>`
    })
    .join('')
  return `<svg class="dsh-voice-waveform" viewBox="0 0 ${Math.max(1, heights.length) * 6} 24" preserveAspectRatio="none"
    role="img" aria-label="${escape(label)}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${lines}</svg>`
}

/** 保留原生 select；选项与音量样本由调用方提供，音量格是独立的自绘层。 */
export function renderVoiceDeviceField({
  id,
  label,
  options,
  disabled,
  meter,
  error
}: {
  id: string
  label: string
  options: readonly { label: string; disabled?: boolean }[]
  disabled?: boolean
  meter?: { label: string; active: number }
  error?: string
}): string {
  const choices = options.map((option) => `<option${option.disabled ? ' disabled' : ''}>${escape(option.label)}</option>`).join('')
  const level = meter
    ? `<span class="dsh-voice-meter" role="img" aria-label="${escape(meter.label)}">
    ${Array.from({ length: 8 }, (_, index) => `<span${index < meter.active ? ' data-active="true"' : ''}></span>`).join('')}</span>`
    : ''
  return `<div class="dsh-voice-device"><label for="${escape(id)}">${escape(label)}</label><span class="dsh-voice-device-field">
    <select id="${escape(id)}"${meter ? ' class="dsh-voice-device-with-meter"' : ''}${disabled ? ' disabled' : ''}>${choices}</select>${level}</span>
    ${error ? `<span class="dsh-voice-device-error" role="alert">${escape(error)}</span>` : ''}</div>`
}

/** 准备卡只负责已证外沿和错误文案；content 与 actions 为可信 HTML。 */
export function renderVoicePreparation({
  title,
  content = '',
  error,
  actions = ''
}: {
  title: string
  content?: string
  error?: string
  actions?: string
}): string {
  return `<section class="dsh-voice-preparation"><strong>${escape(title)}</strong>${content}
    ${error ? `<p class="dsh-voice-preparation-error" role="alert">${escape(error)}</p>` : ''}
    ${actions ? `<div class="dsh-voice-preparation-actions">${actions}</div>` : ''}</section>`
}

/** 仅在总量已知时调用。原生进度不自绘轨道、填充和动画；value 与 max 使用同一单位。 */
export function renderVoiceDownloadProgress(label: string, value: number, max: number): string {
  if (!Number.isFinite(max) || max <= 0 || !Number.isFinite(value)) return ''
  return `<progress class="dsh-voice-download-progress" aria-label="${escape(label)}" max="${max}" value="${Math.max(0, value)}"></progress>`
}

/** 读数由调用方决定；未知总量仍可只陈述已下载量。 */
export function renderVoiceDownloadReadout(text: string): string {
  return `<span class="dsh-voice-download-readout" role="status">${escape(text)}</span>`
}

/** 所有者 headless Modal 的自有内层。body 与 footer 为可信 HTML；不替代宿主弹层或关闭逻辑。 */
export function renderLiveshareOwnerPanel({
  title,
  sessionTitle,
  closeLabel,
  body,
  footer
}: {
  title: string
  sessionTitle: string
  closeLabel: string
  body: string
  footer: string
}): string {
  return `<section class="dsh-liveshare-owner-panel"><header class="dsh-liveshare-owner-head">
      <div><h2>${escape(title)}</h2><span class="dsh-liveshare-owner-session" title="${escape(sessionTitle)}">${escape(sessionTitle)}</span></div>
      <button class="dsh-liveshare-owner-close" type="button" aria-label="${escape(closeLabel)}" data-close-dialog>
        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">${closeIcon}</svg></button></header>
    <div class="dsh-liveshare-owner-body">${body}</div><footer class="dsh-liveshare-owner-footer">${footer}</footer></section>`
}

/** 提示、身份和结果分开呈现；管理错误只写管理正文，不给风险确认框配色。 */
export function renderLiveshareOwnerFeedback(text: string, kind: 'hint' | 'identity' | 'testing' | 'success' | 'warning' | 'error', attributes = ''): string {
  const role = kind === 'error' ? ' role="alert"' : kind === 'hint' || kind === 'identity' ? '' : ' role="status"'
  return `<span class="dsh-liveshare-owner-feedback dsh-liveshare-owner-${kind}"${role}${attributes ? ` ${attributes}` : ''}>${escape(text)}</span>`
}

/** Relay 地址与只读分享链接用同一输入外形及等宽文字；actions 为可信 HTML，不复制或访问链接。 */
export function renderLiveshareOwnerField({
  label,
  value,
  placeholder,
  readOnly,
  disabled,
  actions = ''
}: {
  label: string
  value?: string
  placeholder?: string
  readOnly?: boolean
  disabled?: boolean
  actions?: string
}): string {
  return `<div class="dsh-liveshare-owner-field"><label><span>${escape(label)}</span><span class="dsh-input">
    <input type="text"${value === undefined ? '' : ` value="${escape(value)}"`}${placeholder === undefined ? '' : ` placeholder="${escape(placeholder)}"`}${readOnly ? ' readonly' : ''}${disabled ? ' disabled' : ''}></span></label>${actions}</div>`
}

/** 只呈现提供的库存行；在线点与文字分开，actions 为可信 HTML。 */
export function renderLiveshareInventory(rows: readonly { title: string; online: boolean; status: string; actions: string }[]): string {
  return `<ul class="dsh-liveshare-inventory">${rows
    .map(
      ({ title, online, status, actions }) => `<li>
    <strong title="${escape(title)}">${escape(title)}</strong><span class="dsh-liveshare-inventory-status" data-online="${online}">${escape(status)}</span>
    <div class="dsh-liveshare-inventory-actions">${actions}</div></li>`
    )
    .join('')}</ul>`
}

/** 观看文档横幅的内容和颜色，不把离线标本挂到 body 或开启跨文档桥；action 为可信 HTML。 */
export function renderLiveshareViewerBanner(message: string, hint?: string, action = ''): string {
  return `<div class="dsh-liveshare-viewer-banner" role="status" aria-live="polite"><div>${escape(message)}</div>
    ${hint ? `<div class="dsh-liveshare-viewer-hint">${escape(hint)}</div>` : ''}${action}</div>`
}

/** 权限始终是只读标签；模型按钮只呈现通用座位的有条件分支，attributes 为可信预览属性。 */
export function renderLiveshareViewerSeat({
  kind,
  value,
  note,
  attributes
}: {
  value: string
  note?: string
} & ({ kind: 'permission'; attributes?: never } | { kind: 'model'; attributes?: string })): string {
  const body = `<span class="dsh-liveshare-viewer-value">${escape(value)}</span>${note ? `<span class="dsh-liveshare-viewer-note">${escape(note)}</span>` : ''}`
  const attr = `class="dsh-liveshare-viewer-seat" data-liveshare-viewer-seat="${kind}"`
  return attributes ? `<button ${attr} type="button" ${attributes}>${body}</button>` : `<span ${attr} aria-disabled="true">${body}</span>`
}

/** 观看者文档的品牌文字；不重现导航或从运行时读取所有者身份。 */
export function renderLiveshareViewerBrand(wordmark: string, owner: string, version?: string): string {
  return `<div class="dsh-liveshare-viewer-brand"><span class="dsh-liveshare-viewer-brand-top"><strong>${escape(wordmark)}</strong>
    ${version ? `<span class="dsh-liveshare-viewer-version">${escape(version)}</span>` : ''}</span>
    <span class="dsh-liveshare-viewer-owner">${escape(owner)}</span></div>`
}

/** 仅来源标记，不接收或绘制访客消息。 */
export function renderLiveshareViewerOrigin(label: string): string {
  return `<div class="dsh-liveshare-viewer-origin">${escape(label)}</div>`
}

/** 翻译服务用独立的原生下拉；库只负责闭合外观，不接服务或接管选项列表。 */
export function renderTranslationServiceField({
  id,
  label,
  options,
  disabled
}: {
  id: string
  label: string
  options: readonly { label: string; disabled?: boolean }[]
  disabled?: boolean
}): string {
  const optionsHtml = options.map((option) => `<option${option.disabled ? ' disabled' : ''}>${escape(option.label)}</option>`).join('')
  return `<div class="dsh-translation-field"><label for="${escape(id)}">${escape(label)}</label>
    <select id="${escape(id)}"${disabled ? ' disabled' : ''}>${optionsHtml}</select></div>`
}

/** 推理正文的专用工具条，正文、请求和本地示例切换都由调用方供给。 */
export function renderTranslationToolbar({
  label,
  next,
  waiting,
  failure
}: {
  label: string
  next?: string
  waiting?: string
  failure?: { text: string; retryLabel: string; retryPanel: string }
}): string {
  const toggle = `<button class="dsh-button dsh-button-ghost dsh-button-small dsh-translation-toggle" type="button"${
    next && !failure && !waiting ? ` data-select="${escape(next)}"` : ' disabled'
  }>${escape(label)}</button>`
  const pending = waiting ? `<span role="status" aria-label="${escape(waiting)}"><span class="dsh-translation-spinner" aria-hidden="true"></span></span>` : ''
  const error = failure
    ? `<span class="dsh-translation-failure" role="status">${escape(failure.text)}</span><button class="dsh-button dsh-button-ghost dsh-button-small" type="button" data-select="${escape(failure.retryPanel)}">${escape(failure.retryLabel)}</button>`
    : ''
  return `<div class="dsh-translation-toolbar">${toggle}${pending}${error}</div>`
}

/** 只画设置内权限座位；正文与操作为调用方提供的可信离线标记。 */
export function renderCuaPermissionRow({
  title,
  description,
  actions,
  configured,
  pending,
  error
}: {
  title: string
  description?: string
  actions?: string
  configured?: string
  pending?: boolean
  error?: string
}): string {
  const action = configured
    ? `<button class="dsh-button dsh-button-outline dsh-button-small dsh-cua-configured" type="button" disabled>${escape(configured)}</button>`
    : ''
  const failure = error ? `<p class="dsh-cua-error" role="alert">${escape(error)}</p>` : ''
  return `<div class="dsh-cua-permission-row"${pending ? ' aria-busy="true"' : ''}><div><strong>${escape(title)}</strong>${description ?? ''}${failure}</div>${action}${actions ?? ''}</div>`
}

export function renderCuaPermissionCard(content: string): string {
  return `<div class="dsh-cua-permission-card">${content}</div>`
}

/** 已提供的应用行与原生动作座；不查询或改授权。 */
export function renderCuaApplications(title: string, rows: readonly { name: string; details: string; actions?: string }[]): string {
  return `<section class="dsh-cua-applications"><h4>${escape(title)}</h4><ul role="list">${rows
    .map((row) => `<li><div><strong>${escape(row.name)}</strong><p>${escape(row.details)}</p></div>${row.actions ?? ''}</li>`)
    .join('')}</ul></section>`
}

export function renderCuaEmpty(text: string): string {
  return `<p class="dsh-cua-empty">${escape(text)}</p>`
}
