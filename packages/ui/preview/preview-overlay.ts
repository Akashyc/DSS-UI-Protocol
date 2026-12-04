const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

/** 菜单卡和独立材质层；content 为调用方提供的可信 HTML。 */
export function renderMenuSurface(content: string): string {
  return `<div class="fnd-menu"><span aria-hidden="true" class="fnd-material"></span>${content}</div>`
}

/** 列表和可选固定操作区；行和操作内容为可信 HTML，触发和走位由调用方管理。 */
export function renderMenu(rows: string, footer = ''): string {
  return renderMenuSurface(`<ul>${rows}</ul>${footer ? `<div class="fnd-menu-footer">${footer}</div>` : ''}`)
}

/** 菜单行保留原生按钮；html 与 attrs 仅接收可信标记，业务动作由调用方提供。 */
export function renderMenuItem(html: string, attrs = '', classes = ''): string {
  return `<li><button class="fnd-menu-item${classes ? ` ${escape(classes)}` : ''}" type="button"${attrs ? ` ${attrs}` : ''}>${html}</button></li>`
}

export function renderMenuSelectionMark(): string {
  return '<span aria-hidden="true">✓</span>'
}

export function renderMenuShortcut(key: string): string {
  return `<kbd>${escape(key)}</kbd>`
}

/** 仅返回不接收指针的背板；平台选择、挂载及定位由调用方负责。 */
export function renderMenuBacking(): string {
  return '<div class="fnd-backing-ink" aria-hidden="true"></div>'
}

const closeIcon =
  '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" stroke-linecap="round"/></svg>'
const warningIcon = (classes: string) =>
  `<svg class="${classes}" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 17H1Z M10 7v5m0 2v1" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5"/></svg>`

type ModalFrame = { name: string; title: string; classes?: string }
type StandardModal = ModalFrame & { description?: string; body?: string; actions: string; warning?: boolean }

/** 原生 dialog 外框；headless 只复用承载和遮罩，body、actions、headless 为可信 HTML。 */
export function renderModal(props: StandardModal | (ModalFrame & { headless: string })): string {
  const classes = `dsh-modal${props.classes ? ` ${props.classes}` : ''}${'warning' in props && props.warning ? ' dsh-modal-warning' : ''}`
  const frame = `<dialog${attr('class', classes)}${attr('data-dialog', props.name)}${attr('aria-label', props.title)}>`
  if ('headless' in props) return `${frame}${props.headless}</dialog>`
  const title = `<h2 class="dsh-modal-title">${props.warning ? warningIcon('dsh-modal-warning-icon') : ''}${escape(props.title)}</h2>`
  const close = `<button class="dsh-modal-close" type="button" data-close-dialog aria-label="关闭弹层">${closeIcon}</button>`
  const description = props.description ? `<p class="dsh-modal-description">${escape(props.description)}</p>` : ''
  const body = props.body ? `<div class="dsh-modal-body">${props.body}</div>` : ''
  return `${frame}<div class="dsh-modal-content"><header class="dsh-modal-header">${title}${close}</header>${description}${body}</div>
    <footer class="dsh-modal-footer">${props.actions}</footer></dialog>`
}

/** 警告弹层中的专用说明和勾选行；初始状态与操作按钮由调用方给定，不实现确认门槛。 */
export function renderRiskConfirmation(
  props: Omit<ModalFrame, 'classes'> & {
    description: string
    acknowledgement: string
    actions: string
    checked?: boolean
    disabled?: boolean
    gate?: boolean
    autofocus?: boolean
  }
): string {
  const input = `<input type="checkbox"${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}${props.gate ? ' data-gate' : ''}${props.autofocus ? ' autofocus' : ''}>`
  const body = `<p>${escape(props.description)}</p><label class="dsh-risk-ack">${input}${escape(props.acknowledgement)}</label>`
  return renderModal({ name: props.name, title: props.title, body, actions: props.actions, classes: 'dsh-risk', warning: true })
}

export function renderTooltipKeycap(key: string): string {
  return `<kbd>${escape(key)}</kbd>`
}

/** 内联提示外观；trigger 和 content 为可信 HTML，不实现宿主 portal 或碰撞处理。 */
export function renderTooltip({ trigger, content, above, id }: { trigger: string; content: string; above?: boolean; id?: string }): string {
  return `<span class="fnd-hint">${trigger}<span class="fnd-tip${above ? ' fnd-tip-above' : ''}"${attr('id', id)}>${content}</span></span>`
}

/** 分开渲染信息、文档及行内媒体表面；内容为可信 HTML，触发和定位留给调用方。 */
export function renderHoverCard(kind: 'info' | 'document' | 'inline-media', content: string): string {
  if (kind === 'inline-media') return `<span class="fnd-media-card">${content}</span>`
  return `<div class="${kind === 'document' ? 'fnd-hover-doc' : 'fnd-hover-info'}">${content}</div>`
}

export function renderHoverCardCopyFeedback(message: string): string {
  return `<p class="fnd-copy">${escape(message)}</p>`
}

/** 复用 Toast 内容和图标；消息的挂载、播报和关闭仍由调用方负责。 */
export function renderToast({ message, icon, exiting }: { message: string; icon?: 'ordinary' | 'success'; exiting?: boolean }): string {
  const mark = icon
    ? `<span class="shared-toast-icon${icon === 'success' ? ' is-success' : ''}" aria-hidden="true">${icon === 'success' ? '✓' : warningIcon('fnd-icon')}</span>`
    : ''
  return `<p class="shared-toast fnd-toast${exiting ? ' fnd-toast-exit' : ''}">${mark}${escape(message)}</p>`
}

/** 原图舞台仅承载调用方提供的可信图像 HTML；原生关闭控件通过外部交互绑定。 */
export function renderImageLightbox(props: { name: string; title: string; closeLabel: string; image: string; caption?: string }): string {
  const close = `<button class="fnd-btn fnd-ghost" type="button" data-close-dialog="" autofocus>${escape(props.closeLabel)}</button>`
  const caption = props.caption ? `<figcaption>${escape(props.caption)}</figcaption>` : ''
  return `<dialog class="fnd-lightbox"${attr('aria-label', props.title)}${attr('data-dialog', props.name)}>${close}<figure>${props.image}${caption}</figure></dialog>`
}
