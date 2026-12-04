const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text: string) => text.replace(/[&<>"']/gu, (character) => entities[character])

/** AppFrame 应用内绘制部位；列宽、系统窗控、系统材质和拖动均留给宿主。 */
export const appFrameParts = {
  base: 'dsh-app-base',
  sidebar: 'dsh-app-sidebar',
  caption: 'dsh-app-caption',
  windowsCenter: 'dsh-app-win-center',
  darwinTint: 'dsh-app-darwin-tint',
  darwinReducedTint: 'dsh-app-darwin-reduced-tint',
  darwinCenter: 'dsh-app-darwin-center',
  sidebarDivider: 'dsh-app-sidebar-divider',
  centerDivider: 'dsh-app-center-divider',
  drawer: 'dsh-app-drawer'
} as const

/** 应用内紧凑图标动作。图标与额外属性只接收可信标记，调用方拥有事件与访问条件。 */
export function renderAppShellIconAction(
  label: string,
  iconHtml: string,
  attributes = '',
  kind: 'shell' | 'rightbar' | 'dock-float' | 'dock-add' | 'dock-close' = 'shell'
): string {
  return `<button class="dsh-app-icon-action dsh-app-icon-${kind}" type="button" aria-label="${escape(label)}" title="${escape(label)}"${attributes ? ` ${attributes}` : ''}>${iconHtml}</button>`
}

/** 默认右栏引导，非宿主贡献槽。行内结构与图标由调用方提供可信 HTML。 */
export const rightSidebarGuideParts = { hero: 'dsh-app-guide-hero', entry: 'dsh-app-guide-entry', icon: 'dsh-app-guide-icon' } as const

/** 侧栏导航行和取消固定按钮的独立应用内外观，不控制路由或固定结果。 */
export const sidebarNavigationParts = { row: 'dsh-app-navigation-row', current: 'dsh-app-navigation-current', unpin: 'dsh-app-navigation-unpin' } as const

/** 标题、预览徽记和默认矢量标记的座位；brandHtml 只接收可信图形，不携带品牌资产。 */
export function renderAppHomeHeadline(title: string, badge: string, brandHtml: string): string {
  return `<div class="dsh-app-home-headline"><span class="dsh-app-home-brand">${brandHtml}</span><div class="dsh-app-home-title"><span>${escape(title)}</span>${badge ? `<span class="dsh-app-home-badge">${escape(badge)}</span>` : ''}</div></div>`
}

/** 首页工作区/Preset 座位；原生折叠只供离线使用，菜单、锁定及选择业务由调用方提供。 */
export function renderAppHomeSeat({
  kind,
  label,
  iconHtml = '',
  menuHtml
}: {
  kind: 'workspace' | 'preset'
  label: string
  iconHtml?: string
  menuHtml?: string
}): string {
  const classes = `dsh-app-home-seat dsh-app-home-${kind}`
  const chevronSvg =
    '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const content = `${iconHtml}<span class="dsh-app-home-seat-label">${escape(label)}</span><span class="dsh-app-home-chevron" aria-hidden="true">${chevronSvg}</span>`
  return menuHtml === undefined
    ? `<button class="${classes}" type="button" disabled>${content}</button>`
    : `<details class="dsh-app-home-disclosure"><summary class="${classes}">${content}</summary>${menuHtml}</details>`
}

/** 工作区分组、会话行和静态落线的外观；层次、拖放和排序由调用方负责。 */
export const workspaceTreeParts = {
  group: 'dsh-app-workspace-group',
  session: 'dsh-app-session',
  selected: 'dsh-app-session-selected',
  dropBefore: 'dsh-app-workspace-drop-before',
  dropAfter: 'dsh-app-workspace-drop-after'
} as const

/** Workspace 会话行的有色状态点；状态判定与状态文案由调用方负责。 */
export function renderWorkspaceSessionDot(state: 'waiting' | 'done' | 'idle'): string {
  return `<span class="dsh-app-session-dot dsh-app-session-${state}" aria-hidden="true"></span>`
}

/** 同名路径后缀和失败提示，不负责任何目录选择。 */
export function renderWorkspacePickerName(name: string, suffix: string): string {
  return `<span class="dsh-app-workspace-picker-name"><span>${escape(name)}</span><span>${escape(suffix)}</span></span>`
}

/** 选择／重命名失败的本地提示；不包含校验规则。 */
export function renderWorkspaceError(message: string, kind: 'picker' | 'rename' | 'directory'): string {
  const tag = kind === 'rename' ? 'div' : 'p'
  return `<${tag} class="dsh-app-workspace-error dsh-app-workspace-error-${kind}"${kind === 'rename' ? ' role="alert"' : ''}>${escape(message)}</${tag}>`
}

/** 自绘目录浏览器的已证部位，离线不访问文件系统，不包含路径层级和面板宽度约束。 */
export const directoryBrowserParts = {
  address: 'dsh-app-directory-address',
  divider: 'dsh-app-directory-divider',
  row: 'dsh-app-directory-row',
  selected: 'dsh-app-directory-selected'
} as const

/** 重命名弹层专用字段；不复用共享 Input，也不保存工作区。 */
export function renderWorkspaceRenameInput(label: string, value: string, attributes = ''): string {
  return `<input class="dsh-app-workspace-rename" value="${escape(value)}" aria-label="${escape(label)}"${attributes ? ` ${attributes}` : ''}>`
}

/** 外开控件的边界、主键和下拉触发；下拉内容仍由离线示例用原生折叠组织。 */
export const openTargetParts = {
  split: 'dsh-app-open-target',
  prominent: 'dsh-app-open-target-prominent',
  main: 'dsh-app-open-target-main',
  secondary: 'dsh-app-open-target-secondary'
} as const

/** Dockkit 应用 DOM 外观；不承担窗口定位、面板约束、拖拽命中或真实页签生命周期。 */
export const dockShellParts = {
  pane: 'dsh-app-dock-pane',
  separator: 'dsh-app-dock-divider',
  empty: 'dsh-app-dock-empty',
  strip: 'dsh-app-dock-strip',
  float: 'dsh-app-dock-float',
  floatCorner: 'dsh-app-dock-float-corner',
  insertion: 'dsh-app-dock-insertion',
  scrim: 'dsh-app-dock-scrim',
  hint: 'dsh-app-dock-hint',
  activeHint: 'dsh-app-dock-hint-active'
} as const

/** Dockkit 页签标题及独立关闭动作，保持原生按钮或静态标签的语义。内容、关闭控件及属性为可信标记。 */
export function renderAppDockTab({
  titleHtml,
  active = false,
  clipped = false,
  closeHtml,
  attributes
}: {
  titleHtml: string
  active?: boolean
  clipped?: boolean
  closeHtml?: string
  attributes?: string
}): string {
  const titleClass = `dsh-app-dock-title${clipped ? ' dsh-app-dock-title-clipped' : ''}`
  const title =
    attributes === undefined
      ? `<span class="${titleClass}">${titleHtml}</span>`
      : `<button class="${titleClass}" type="button" ${attributes}>${titleHtml}</button>`
  return `<div class="dsh-app-dock-tab${active ? ' dsh-app-dock-tab-active' : ''}${closeHtml ? ' dsh-app-dock-tab-closable' : ''}">${title}${closeHtml ?? ''}</div>`
}

/** 浏览器页签标题座；已解析的页签名由调用方提供，不读取页面。 */
export function renderAppBrowserTitle(title: string): string {
  return `<svg class="dsh-app-browser-title-icon" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor"/><ellipse cx="10" cy="10" rx="3" ry="7" fill="none" stroke="currentColor"/>
    <path d="M3 10h14" stroke="currentColor"/></svg>${escape(title)}`
}

/** TerminalTitle 内联名称字段，仅展示编辑态；不处理拖柄双击、提交或终端实例。 */
export function renderAppTerminalTitleEditor(label: string, value: string): string {
  return `<input class="dsh-app-terminal-title-editor" aria-label="${escape(label)}" value="${escape(value)}" maxlength="120">`
}

/** 仅表达关闭、停靠和面板全屏的应用内布局；座位是可信 HTML。 */
export function renderAppRightSidebarFrame({
  mode,
  main = '',
  sidebar = ''
}: {
  mode: 'closed' | 'panel' | 'fullscreen'
  main?: string
  sidebar?: string
}): string {
  return `<div class="dsh-app-right-frame dsh-app-right-frame-${escape(mode)}">
    ${mode === 'fullscreen' ? '' : `<div class="dsh-app-right-main">${main}</div>`}
    ${mode === 'closed' ? '' : `<aside class="dsh-app-right-pane">${sidebar}</aside>`}</div>`
}

/** 指南业务正文与滚动座，不接管 Modal 焦点循环；content 是可信 HTML。 */
export function renderPresetGuidePanel({ label, content, usage }: { label: string; content: string; usage?: boolean }): string {
  return `<div class="dsh-preset-guide-panel${usage ? ' dsh-preset-guide-usage' : ''}" role="region" aria-label="${escape(label)}" tabindex="0">${content}</div>`
}
