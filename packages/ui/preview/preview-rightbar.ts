import { renderCodeBlock, renderCodeBody } from './preview-content.ts'
import { fileArtwork } from './preview-rightbar-file-artwork.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text: string) => text.replace(/[&<>"']/gu, (character) => entities[character])

/** 文件导航底座；内容由调用方提供安全 HTML，布局变化、拖动和文件搜索仍由宿主管理。 */
export function renderRightbarFileNavigator(bodyHtml: string, mode: 'page' | 'push' | 'overlay' = 'page'): string {
  return `<div class="dsh-file-navigator dsh-file-navigator-${mode}">${bodyHtml}</div>`
}

/** 文件页路径与同排工具；路径及可信工具 HTML 由调用方给出，不发现或加载宿主贡献。 */
export function renderRightbarWorkspaceHeader(directory: string, name: string, actionsHtml: string): string {
  return `<header class="dsh-files-header"><span class="dsh-files-path" title="${escape(directory + name)}"><span>${directory ? `<span class="dsh-files-path-directory">${escape(directory)}</span>` : ''}${escape(name)}</span></span>${actionsHtml}</header>`
}

/** 文件页无工作区反馈，和目录为空使用不同布局和前景。 */
export function renderRightbarWorkspaceMissing(text: string): string {
  return `<div class="dsh-files-missing"><p>${escape(text)}</p></div>`
}

/** 文件树筛选框保留原生搜索输入；filterKey 只供离线图库过滤合成条目。 */
export function renderRightbarFileSearchField({
  label,
  placeholder,
  filterKey,
  id,
  hidden
}: {
  label: string
  placeholder?: string
  filterKey?: string
  id?: string
  hidden?: boolean
}): string {
  const idAttribute = id === undefined ? '' : ` id="${escape(id)}"`
  const placeholderAttribute = placeholder === undefined ? '' : ` placeholder="${escape(placeholder)}"`
  const filterAttribute = filterKey === undefined ? '' : ` data-local-filter="${escape(filterKey)}"`
  return `<div class="dsh-files-page-search"${idAttribute}${hidden ? ' hidden' : ''}>
    <input type="search" aria-label="${escape(label)}"${placeholderAttribute}${filterAttribute}></div>`
}

/** 文件页自绘刷新／搜索工具；图标及额外属性须为可信标记，动作由调用方提供。 */
export function renderRightbarFileTool(label: string, iconHtml: string, attributes = ''): string {
  return `<button class="dsh-files-tool" type="button" aria-label="${escape(label)}" title="${escape(label)}"${attributes ? ` ${attributes}` : ''}>${iconHtml}</button>`
}

/** 目录贡献的紧凑分体外观；图标、操作属性及菜单为可信标记，不探测应用或外开。 */
export function renderRightbarDirectoryAction({
  label,
  iconHtml,
  attributes = '',
  menuHtml,
  busy = false
}: {
  label: string
  iconHtml: string
  attributes?: string
  menuHtml?: string
  busy?: boolean
}): string {
  const name = escape(label)
  const disabled = busy ? ' disabled' : ''
  const primary = `<button class="dsh-files-directory-primary" type="button" aria-label="${name}" title="${name}"${disabled}${attributes ? ` ${attributes}` : ''}>${iconHtml}</button>`
  const arrow = '<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="m2 4 3 3 3-3" fill="none" stroke="currentColor"/></svg>'
  const toggle = !menuHtml
    ? ''
    : busy
      ? `<button class="dsh-files-directory-chevron" type="button" aria-label="更多打开方式" disabled>${arrow}</button>`
      : `<details data-local-action-menu><summary class="dsh-files-directory-chevron" aria-label="更多打开方式">${arrow}</summary>${menuHtml}</details>`
  return `<div class="dsh-files-directory-action">${primary}${toggle}</div>`
}

const searchSpinner =
  '<svg class="dsh-files-search-spinner" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">' +
  '<g><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="9.5"/></g></svg>'

/** 搜索状态行、结果说明及失败；提示或重试可传可信 HTML，不实现查询。 */
export function renderRightbarSearchStatus(kind: 'count' | 'loading' | 'empty' | 'incomplete' | 'truncated' | 'failed', text: string, actionHtml = ''): string {
  const body = escape(text)
  if (kind === 'failed') return `<div class="dsh-files-search-failed"><p class="dsh-files-search-note" role="alert">${body}</p>${actionHtml}</div>`
  if (kind === 'loading') return `<div class="dsh-files-search-status" role="status" aria-label="${body}">${searchSpinner}</div>`
  if (kind === 'count') return `<div class="dsh-files-search-status" role="status"><span>${body}</span></div>`
  return `<div class="dsh-files-search-note${kind === 'empty' ? ' dsh-files-search-empty' : ''}"><span role="status">${body}</span>${actionHtml}</div>`
}

/** 目录内的加载、失败、空、仅隐藏和截断共用这条说明；不执行目录读取。 */
export function renderRightbarDirectoryStatus(text: string): string {
  return `<div class="dsh-file-directory-status">${escape(text)}</div>`
}

/** 原生目录折叠；浏览文件系统、目录状态及其安全 HTML 由调用方提供。 */
export function renderRightbarDirectory(label: string, bodyHtml: string, open = false): string {
  return `<details class="dsh-file-directory"${open ? ' open' : ''}><summary><span class="dsh-file-folder" aria-hidden="true"></span>${escape(label)}</summary><div class="dsh-file-directory-body">${bodyHtml}</div></details>`
}

/** 16px 代表性文件图标；类型由调用方明确提供，其他分类使用非品牌占位。 */
export function renderRightbarFileTypeIcon(kind: 'markdown' | 'image' | 'other' | 'placeholder'): string {
  const artwork =
    kind === 'placeholder'
      ? '<path d="m11 8-6 6 6 6m6-12 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      : fileArtwork(kind)
  return `<svg class="dsh-file-tree-icon dsh-file-tree-icon-${kind}" width="16" height="16" viewBox="0 0 28 28" aria-hidden="true">${artwork}</svg>`
}

/** 共用条目行；调用方提供安全的按钮或非交互条目 HTML，附属位缺席时不渲染。 */
export function renderRightbarFileRow(itemHtml: string, { hidden = false, accessoryHtml }: { hidden?: boolean; accessoryHtml?: string } = {}): string {
  return `<div class="dsh-file-row${hidden ? ' dsh-file-row-subdued' : ''}">${itemHtml}${accessoryHtml ? `<span class="dsh-file-accessory">${accessoryHtml}</span>` : ''}</div>`
}

/** 应用的路径、工具区与正文壳；调用方提供安全 HTML，不创建查看器或宿主贡献控件。 */
export function renderDocumentPreviewFrame({
  path,
  bodyHtml,
  actionsHtml = '',
  label = '文档预览'
}: {
  path: string
  bodyHtml: string
  actionsHtml?: string
  label?: string
}): string {
  return `<section class="dsh-document-frame" aria-label="${escape(label)}"><header class="dsh-document-header"><code>${escape(path)}</code>${actionsHtml}</header>${bodyHtml}</section>`
}

/** 应用 DOM 的读取反馈、保留正文通知或格式兼容提示；不承担加载和重试。 */
export function renderDocumentPreviewStatus(bodyHtml: string, options: { notice?: boolean; alert?: boolean; warning?: boolean } = {}): string {
  const surface = options.warning ? ' dsh-document-warning' : options.notice ? ' dsh-document-notice' : ''
  return `<div class="dsh-document-status${surface}" role="${options.alert ? 'alert' : 'status'}">${bodyHtml}</div>`
}

/** 只在多个查看器时显示触发器；名称和选项为可信 HTML，实际发现与切换由调用方负责。 */
export function renderDocumentViewerPicker(count: number, currentHtml: string, choicesHtml: string): string {
  if (count < 2) return ''
  return `<details class="dsh-document-viewer"><summary aria-label="查看方式">${currentHtml}</summary>${choicesHtml}</details>`
}

/** 纯文本分页和源行标记；安全的增页展示由调用方给出，不读取文件或定位源行。 */
export function renderDocumentTextPreview({
  lines,
  markedLine,
  controlsHtml,
  footerHtml
}: {
  lines: readonly string[]
  markedLine?: number
  controlsHtml?: string
  footerHtml?: string
}): string {
  const page = lines
    .map(
      (line, index) =>
        `<span class="dsh-document-line">${escape(line) || '\n'}${
          markedLine === index + 1 ? '<span class="dsh-document-line-mark" aria-hidden="true"></span>' : ''
        }</span>`
    )
    .join('')
  return `<div class="dsh-document-text-preview">${controlsHtml ?? ''}<div class="dsh-document-text-scroll" tabindex="0" role="region" aria-label="纯文本正文"><div class="dsh-document-text"><pre class="dsh-document-text-page">${page}</pre>${footerHtml ?? ''}</div></div></div>`
}

/** 代码预览覆盖透明外框与内层滚动；语言名和行内容不会触发解析、执行或语法高亮。 */
export function renderDocumentCodePreview(language: string, lines: readonly string[], wrapHtml = ''): string {
  const bodyHtml = `<div class="dsh-document-code-scroll" tabindex="0" role="region" aria-label="代码预览">${renderCodeBody(lines)}</div>`
  return `<div class="dsh-document-code-preview">${wrapHtml}${renderCodeBlock({ language, className: 'dsh-document-code', bodyHtml })}</div>`
}

/** 只包裹安全的 Markdown 正文及其元数据，不实现 Markdown 解析或图片读取。 */
export function renderDocumentMarkdownPreview(bodyHtml: string, frontMatterHtml = ''): string {
  return `<div class="dsh-document-markdown">${frontMatterHtml}${bodyHtml}</div>`
}

/** YAML 元数据盒；字段 HTML 或原始文本二选一，不解析 YAML。 */
export function renderDocumentFrontMatter(content: { fieldsHtml: string } | { source: string }): string {
  const body = 'fieldsHtml' in content ? content.fieldsHtml : content.source ? `<pre>${escape(content.source)}</pre>` : ''
  return `<div class="dsh-document-frontmatter">${body}</div>`
}

/** 格式预览的具名滚动视口；安全控件与正文由调用方提供，不实现手势、缩放或绘制。 */
export function renderDocumentPreviewViewport(controlsHtml: string, bodyHtml: string, label: string): string {
  return `<div class="dsh-document-zoom">${controlsHtml}<div class="dsh-document-viewport" role="region" aria-label="${escape(label)}" tabindex="0">${bodyHtml}</div></div>`
}

/** 浏览器自绘地址栏；工具按钮槽接收安全 HTML，不绑定导航、站点访问或外开。 */
export function renderBrowserPreviewToolbar({
  address,
  unknown = false,
  historyHtml,
  goHtml,
  externalHtml,
  isolationHtml = ''
}: {
  address: string
  unknown?: boolean
  historyHtml: string
  goHtml: string
  externalHtml: string
  isolationHtml?: string
}): string {
  return `<div class="dsh-browser-toolbar"><div class="dsh-browser-history">${historyHtml}</div><div class="dsh-browser-address${unknown ? ' dsh-browser-address-unknown' : ''}"><input type="text" aria-label="地址" inputmode="url" value="${escape(address)}" placeholder="输入地址"><span class="dsh-browser-go">${goHtml}</span></div>${externalHtml}${isolationHtml}</div>`
}

/** Web 隔离工具与仅关闭时出现的警示条；属性只接收可信标记，不改变浏览器隔离。 */
export function renderBrowserIsolationNotice({
  enabled,
  label,
  warning,
  iconHtml,
  attributes = ''
}: {
  enabled: boolean
  label: string
  warning: string
  iconHtml: string
  attributes?: string
}): { actionHtml: string; warningHtml: string } {
  const actionHtml = `<button class="dsh-browser-tool${enabled ? '' : ' dsh-browser-isolation-off'}" type="button" aria-label="${escape(label)}" title="${escape(label)}"${attributes ? ` ${attributes}` : ''}>${iconHtml}</button>`
  const warningHtml = enabled ? '' : renderBrowserPreviewFeedback('warning', escape(warning))
  return { actionHtml, warningHtml }
}

/** 只保留应用内网页承载盒，不创建 iframe、guest 或网页内容。 */
export function renderBrowserPreviewCarrier(label: string): string {
  return `<div class="dsh-browser-carrier" role="region" aria-label="${escape(label)}"></div>`
}

/** 浏览器应用反馈外层；接收安全 HTML，不检测地址／载入结果或更改隔离状态。 */
export function renderBrowserPreviewFeedback(kind: 'placeholder' | 'recovery' | 'failure' | 'warning', bodyHtml: string, alert = false): string {
  const role = alert ? ' role="alert"' : kind === 'placeholder' || kind === 'failure' || kind === 'warning' ? ' role="status"' : ''
  return `<div class="dsh-browser-${kind}"${role}>${bodyHtml}</div>`
}

/** 预览交互终端的应用屏幕容器；不挂载 xterm、模拟输出或提供终端权限。 */
export function renderTerminalScreenSurface(label: string): string {
  return `<div class="dsh-terminal-screen-surface" role="region" aria-label="${escape(label)}"></div>`
}

/** 文件审阅工具区；调用方传入安全的选择列表及动作，不管理比较模式、换行或原生外开。 */
export function renderReviewToolbar(selectorLabel: string, filesHtml: string, actionsHtml: string): string {
  return `<header class="dsh-review-toolbar"><details class="dsh-review-selector"><summary>${escape(selectorLabel)}</summary>${filesHtml}</details>${actionsHtml}</header>`
}

/** 文件审阅顶栏摘要，与变更卡计数及 FileDiff 正文分开。 */
export function renderReviewSummary(file: string, added?: string, removed?: string): string {
  return `<div class="dsh-review-summary">${escape(file)}${added ? ` <span class="dsh-review-added">${escape(added)}</span>` : ''}${removed ? ` <span class="dsh-review-removed">${escape(removed)}</span>` : ''}</div>`
}

/** PDF 页承载盒、绘制状态或 DOM 选区；只接收安全应用内容，不绘画布或实现 PDF 选择。 */
export function renderPdfPreviewPage(kind: 'pending' | 'error' | 'text-layer' | 'carrier', bodyHtml = '', label?: string): string {
  const name = label ? ` role="region" aria-label="${escape(label)}"` : ''
  const body = kind === 'error' ? renderDocumentPreviewStatus(bodyHtml, { alert: true }) : bodyHtml
  return `<div class="dsh-pdf-preview-page dsh-pdf-preview-${kind}"${name}>${body}</div>`
}

/** Office 缺字体说明及条目；打开方式、字体信息和转换结果由调用方提供。 */
export function renderOfficeFontNotice(description: string, fonts: readonly string[]): string {
  return `<div class="dsh-office-font-notice"><p>${escape(description)}</p><ul>${fonts.map((font) => `<li>${escape(font)}</li>`).join('')}</ul></div>`
}

/** HTML 预览的应用承载盒；不创建 iframe、加载 srcDoc 或 Blob。 */
export function renderHtmlPreviewCarrier(label: string): string {
  return `<div class="dsh-html-preview-carrier" role="region" aria-label="${escape(label)}"></div>`
}

/** 图片正文盒；调用方提供可信图片地址，不提供解码反馈、平移或缩放行为。 */
export function renderDocumentPreviewImage({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }): string {
  return `<img class="dsh-document-image" width="${width}" height="${height}" alt="${escape(alt)}" src="${escape(src)}">`
}

/** 终端的业务反馈（清理告警由调用方放在根级）；安全 HTML 不得实现连接或权限操作。 */
export function renderTerminalFeedback(kind: 'status' | 'error' | 'missing' | 'cleanup', text: string, actionsHtml = '', iconHtml = ''): string {
  if (kind === 'missing') return `<div class="dsh-terminal-missing">${iconHtml}<p role="alert">${escape(text)}</p>${actionsHtml}</div>`
  if (kind === 'error') return `<p class="dsh-terminal-error" role="alert">${escape(text)}</p>`
  return `<div class="dsh-terminal-${kind}" role="${kind === 'cleanup' ? 'alert' : 'status'}">${escape(text)}${actionsHtml}</div>`
}

/** 会话标题内仅在恢复失败时显示的普通按钮；错误文案和可信动作属性由调用方提供。 */
export function renderTerminalRecoveryAction(label: string, failure?: string, attributes = ''): string {
  if (failure === undefined) return ''
  return `<button class="dsh-terminal-recovery-action" type="button" title="${escape(failure)}"${attributes ? ` ${attributes}` : ''}>${escape(label)}</button>`
}

/** 终端引导项及安全菜单内容；折叠是离线语义，菜单动作和真实终端数据留给调用方。 */
export function renderTerminalGuide(title: string, iconHtml: string, menuHtml: string, open = false): string {
  return `<details class="dsh-terminal-guide"${open ? ' open' : ''}><summary><span aria-hidden="true">${iconHtml}</span> ${escape(title)}</summary>${menuHtml}</details>`
}
