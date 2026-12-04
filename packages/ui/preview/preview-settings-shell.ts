const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text: string) => text.replace(/[&<>"']/gu, (character) => entities[character])
const chevron =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const close =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-linecap="round"/></svg>'
const spinner =
  '<svg class="dsh-settings-spinner" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2a6 6 0 1 1-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'

/** 独立设置 DOM 的四座与罩层；窄分支由调用方指定，不代管 portal、初焦或窗口标记。 */
export const settingsShellParts = {
  scrim: 'dsh-settings-scrim',
  panel: 'dsh-settings-panel',
  narrow: 'dsh-settings-panel-narrow',
  title: 'dsh-settings-title',
  header: 'dsh-settings-header',
  actions: 'dsh-settings-header-actions',
  close: 'dsh-settings-close',
  nav: 'dsh-settings-nav',
  navList: 'dsh-settings-nav-list',
  navCell: 'dsh-settings-nav-cell',
  content: 'dsh-settings-content'
} as const

/** General 的专用行和反馈座位，不承担文档可用性、保存或版本探测。 */
export const settingsGeneralParts = {
  document: 'dsh-settings-document',
  documentError: 'dsh-settings-document-error',
  developer: 'dsh-settings-developer',
  developerDescription: 'dsh-settings-developer-description',
  choiceRow: 'dsh-settings-choice-row',
  rowText: 'dsh-settings-row-text',
  channelError: 'dsh-settings-channel-error',
  version: 'dsh-settings-version',
  release: 'dsh-settings-release'
} as const

/** 外观三按钮取偏好而非解析主题；图标和选项动作由离线调用方指定。 */
export function renderSettingsAppearance(label: string, choices: readonly { label: string; target: string; icon: string; selected?: boolean }[]): string {
  return `<div class="dsh-settings-appearance" role="group" aria-label="${escape(label)}"><span>${escape(label)}</span><div class="dsh-settings-cubes">${choices
    .map(
      (choice) =>
        `<button type="button" data-select="${escape(choice.target)}" aria-pressed="${Boolean(choice.selected)}">${choice.icon}${escape(choice.label)}</button>`
    )
    .join('')}</div></div>`
}

/** 语言与 Desktop 渠道使用相同胶囊外观；离线 details 只承载可信 Menu 内容，不实现 portal 或切换。 */
export function renderSettingsChoice({ label, menu, busy = false }: { label: string; menu?: string; busy?: boolean }): string {
  const text = `<span>${escape(label)}</span>${busy ? spinner : chevron}`
  if (menu === undefined) {
    return `<button class="dsh-settings-choice" type="button" disabled${busy ? ' aria-busy="true"' : ''}>${text}</button>`
  }
  return `<details class="dsh-settings-options"><summary class="dsh-settings-choice">${text}</summary><div class="dsh-settings-menu">${menu}</div></details>`
}

/** 原用点把展开键与会话字号放在同一行。独立 details 保存离线展开状态，可信字段 HTML 由调用方提供。 */
export function renderSettingsFontGroup({
  label,
  expandLabel,
  control,
  fields
}: {
  label: string
  expandLabel: string
  control: string
  fields: string
}): string {
  return `<div class="dsh-settings-font-group"><div class="dsh-settings-font-top dsh-settings-choice-row"><span class="dsh-settings-row-text">${escape(label)}</span>${control}</div><details class="dsh-settings-font-details"><summary class="dsh-settings-font-expand" aria-label="${escape(expandLabel)}" title="${escape(expandLabel)}">${chevron}</summary><div class="dsh-settings-font-fields">${fields}</div></details></div>`
}

/** 字号胶囊不是可输入框；可信数字标记、动作与边界由调用方指定。 */
export function renderSettingsFontStepper({
  valueHtml,
  increase,
  decrease
}: {
  valueHtml: string
  increase: { label: string; attrs?: string }
  decrease: { label: string; attrs?: string }
}): string {
  const arrow = (action: typeof increase, up: boolean) =>
    `<button type="button" aria-label="${escape(action.label)}"${action.attrs ? ` ${action.attrs}` : ''}><span aria-hidden="true">${up ? '▴' : '▾'}</span></button>`
  return `<div class="dsh-settings-font-control"><div class="dsh-settings-font-stepper"><span class="dsh-settings-font-value">${valueHtml}</span><span class="dsh-settings-font-arrows">${arrow(increase, true)}${arrow(decrease, false)}</span></div><span class="dsh-settings-font-unit">px</span></div>`
}

/** 字体族行只拥有排版；字段由调用方复用共享 Input，提交语义留给宿主。 */
export function renderSettingsFontFamily(label: string, input: string): string {
  return `<div class="dsh-settings-font-family dsh-settings-choice-row"><span class="dsh-settings-row-text">${escape(label)}</span>${input}</div>`
}

/** Desktop 更新侧栏的应用内帧；百分比是文本，错误点随字色，不模拟更新服务。 */
export function renderSettingsUpdateStatus(props: { state: 'downloading' | 'checking' | 'error' | 'collapsed'; label: string }): string {
  if (props.state === 'collapsed') {
    return `<span class="dsh-settings-update-collapsed" role="img" aria-label="${escape(props.label)}"><span aria-hidden="true">‹</span></span>`
  }
  const icon =
    props.state === 'checking'
      ? spinner
      : props.state === 'error'
        ? '<span class="dsh-settings-update-error"></span>'
        : '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M8 2v8M5 7l3 3 3-3M3 10v3h10v-3" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  return `<button class="dsh-settings-update" type="button" aria-disabled="true"><span class="dsh-settings-update-icon" aria-hidden="true">${icon}</span><span${props.state === 'downloading' ? ' class="dsh-settings-update-progress"' : ''}>${escape(props.label)}</span></button>`
}

/** Host 发布提示的完成／待刷新连接线，版本值由调用方提供。 */
export function renderSettingsReleaseTransitions(transitions: readonly { label: string; from: string; to: string; done?: boolean }[]): string {
  return `<div class="dsh-settings-transitions">${transitions.map(({ label, from, to, done }) => `<span class="dsh-settings-transition-label">${escape(label)}</span><span class="dsh-settings-transition-version${done ? ' is-faded' : ''}">${escape(from)}</span><span class="dsh-settings-transition-line${done ? ' is-done' : ''}" aria-hidden="true"></span><span class="dsh-settings-transition-version${done ? '' : ' is-faded'}">${escape(to)}</span>`).join('')}</div>`
}

/** 账户页条件分支的本地外层；不包含身份、余额、路由或账户能力读取。 */
export const settingsAccountPageParts = {
  page: 'dsh-settings-account',
  card: 'dsh-settings-account-card',
  identity: 'dsh-settings-account-identity',
  name: 'dsh-settings-account-name',
  signedOut: 'dsh-settings-account-signed-out',
  signedOutCopy: 'dsh-settings-account-signed-out-copy',
  muted: 'dsh-settings-account-muted',
  balance: 'dsh-settings-account-balance',
  row: 'dsh-settings-account-row',
  divider: 'dsh-settings-account-divider',
  link: 'dsh-settings-account-link',
  unavailable: 'dsh-settings-account-unavailable',
  sidebarMenu: 'dsh-settings-account-menu',
  sidebarSignedOutMenu: 'dsh-settings-account-menu-signed-out'
} as const

/** 仅画合成头像占位，不读图像或账户。 */
export function renderSettingsAccountAvatar(placeholder: string): string {
  return `<span class="dsh-settings-account-avatar" aria-hidden="true">${escape(placeholder)}</span>`
}

/** 宽栏身份／更多与折叠座分开；menu 为可信 Menu 内容，离线不复刻 portal。 */
export function renderSettingsAccountLauncher({
  layout,
  label,
  icon,
  menu
}: {
  layout: 'identity' | 'signed-out' | 'collapsed'
  label: string
  icon: string
  menu: string
}): string {
  const content = `${icon}${layout === 'collapsed' ? '' : `<span class="dsh-settings-account-trigger-label">${escape(label)}</span>`}`
  return `<details class="dsh-settings-account-launcher dsh-settings-account-${layout}-launcher"><summary class="dsh-settings-account-trigger" aria-label="${escape(label)}">${content}</summary><div class="dsh-settings-menu">${menu}</div></details>`
}

/** 通知叠层不是 Toast；后层仅有装饰框，内容与模拟操作由调用方提供。 */
export function renderSettingsAccountNotifications({
  title,
  icon,
  message,
  actions
}: {
  title: string
  icon: string
  message: string
  actions: string
}): string {
  return `<div class="dsh-settings-notice-stack"><article class="dsh-settings-notice-card dsh-settings-notice-back" aria-hidden="true" inert></article><article class="dsh-settings-notice-card"><div class="dsh-settings-notice-copy"><strong><span aria-hidden="true">${icon}</span>${escape(title)}</strong><p>${escape(message)}</p></div><div class="dsh-settings-notice-actions">${actions}</div></article></div>`
}

/** 账户授权与退出的自绘头部和正文座，只作为既有 headless Modal 内容。 */
export function renderSettingsAccountDialogBody(title: string, content: string): string {
  return `<div class="dsh-settings-account-dialog-content"><header><h3>${escape(title)}</h3><button type="button" class="dsh-settings-close" data-close-dialog aria-label="关闭弹层">${close}</button></header><div class="dsh-settings-account-dialog-body">${content}</div></div>`
}

/** Desktop 应用内首次引导舞台，不包含插图、根区隔离、进程或系统窗口。 */
export const settingsAccountOnboardingParts = {
  stage: 'dsh-settings-onboarding',
  title: 'dsh-settings-onboarding-title',
  description: 'dsh-settings-onboarding-description',
  cards: 'dsh-settings-onboarding-cards',
  actions: 'dsh-settings-onboarding-actions',
  returnAction: 'dsh-settings-onboarding-return',
  secondary: 'dsh-settings-onboarding-secondary',
  status: 'dsh-settings-onboarding-status'
} as const

/** 应用内用途／过程的局部选项卡；用途才有自绘勾选，原生输入仍保有操作和状态语义。 */
export function renderSettingsOnboardingChoice({
  label,
  icon,
  name,
  checked,
  tone
}: {
  label: string
  icon: string
  name?: string
  checked?: boolean
  tone: 'violet' | 'blue' | 'cyan'
}): string {
  return `<label class="dsh-settings-onboarding-card dsh-settings-onboarding-${tone}"><input type="${name ? 'radio' : 'checkbox'}"${name ? ` name="${escape(name)}"` : ''}${checked ? ' checked' : ''}><span class="dsh-settings-onboarding-card-icon" aria-hidden="true">${icon}</span>${name ? '' : '<span class="dsh-settings-onboarding-check" aria-hidden="true">✓</span>'}<span>${escape(label)}</span></label>`
}
