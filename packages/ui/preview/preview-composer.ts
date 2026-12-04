import { renderMenuSurface } from './preview-overlay.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)
const select = (key?: string) => (key === undefined ? '' : `${attr('data-select', key)} aria-pressed="false"`)
const icon = (body: string, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`
const close = icon('<path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" stroke-linecap="round"/>', 12)
const refresh = icon('<path d="M13 4v4H9m4 .1a5 5 0 1 0-.8 3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>')
const warn = icon('<path d="M8 2 15 14H1ZM8 6v3m0 2v.3" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"/>')

/** InputBar 卡与控制行仅放置调用方的可信 HTML；不读取宿主席位。 */
export function renderComposerFrame({
  draft,
  controls,
  classes
}: {
  draft: string
  controls?: string | { leading: string; trailing: string }
  classes?: string
}): string {
  const row =
    controls === undefined
      ? ''
      : `<div class="dsh-composer-controls">${
          typeof controls === 'string'
            ? controls
            : `<div class="dsh-composer-tools">${controls.leading}</div><div class="dsh-composer-trailing">${controls.trailing}</div>`
        }</div>`
  return `<div class="dsh-composer-frame${classes ? ` ${escape(classes)}` : ''}">${draft}${row}</div>`
}

/** 离线用原生 textarea 保留可写、只读与不可用语义，不实现 Lexical、快捷键或发送。 */
export function renderComposerEditor({
  label,
  value,
  placeholder,
  readOnly,
  disabled,
  classes
}: {
  label: string
  value: string
  placeholder?: string
  readOnly?: boolean
  disabled?: boolean
  classes?: string
}): string {
  return `<textarea class="dsh-composer-editor${classes ? ` ${escape(classes)}` : ''}" rows="2"${attr('aria-label', label)}${attr('placeholder', placeholder)}${readOnly ? ' readonly' : ''}${disabled ? ' disabled' : ''}>${escape(value)}</textarea>`
}

const primaryIcons = {
  send: icon('<path d="M8 14V2M3 7l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
  sending: icon(
    '<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/><path d="M8 2a6 6 0 0 1 6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  ),
  stop: icon('<rect x="3" y="3" width="10" height="10" rx="3" fill="currentColor"/>'),
  retry: icon('<path d="M5 2.5v11L13 8Z" fill="currentColor"/>')
}

/** 专用 info 主操作；仅呈现分支，selectKey 属于离线样例切换而非发送。 */
export function renderComposerPrimaryAction({
  kind,
  label,
  disabled,
  selectKey,
  classes
}: {
  kind: keyof typeof primaryIcons
  label: string
  disabled?: boolean
  selectKey?: string
  classes?: string
}): string {
  const busy = kind === 'sending'
  return `<button class="dsh-composer-primary${classes ? ` ${escape(classes)}` : ''}" type="button"${attr('aria-label', label)}${busy ? ' aria-busy="true"' : ''}${busy || disabled ? ' disabled' : select(selectKey)}>${primaryIcons[kind]}</button>`
}

/** Summary 用于已有离线折叠；静态控制行的席位不额外添加操作。 */
export function renderCommandTrigger(label: string, disclosure = false): string {
  const tag = disclosure ? 'summary' : 'span'
  const plus = icon('<path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>', 14)
  return `<${tag} class="dsh-command-trigger"${disclosure ? attr('aria-label', label) : ''}>${plus}<span${disclosure ? ' aria-hidden="true"' : ''}>${escape(label)}</span></${tag}>`
}

/** PopupSelectView 只共用 MenuSurface 材质；content 为可信 HTML，不接管宿主定位或键盘。 */
export function renderCommandPopup(content: string): string {
  return `<div class="dsh-command-popup">${renderMenuSurface(`<div class="dsh-command-viewport">${content}</div>`)}</div>`
}

/** 命令列表内的专用搜索行，只参与既有本地过滤。 */
export function renderCommandSearch({ label, placeholder, filterKey }: { label: string; placeholder: string; filterKey: string }): string {
  return `<search><label class="dsh-command-search">${escape(label)}<input type="search"${attr('data-local-filter', filterKey)}${attr('placeholder', placeholder)} spellcheck="false"></label></search>`
}

/** 离线用原生单选语义；行的高亮与当前项勾标独立。 */
export function renderCommandOption({
  name,
  label,
  detail,
  filterKey,
  highlighted,
  checked
}: {
  name: string
  label: string
  detail: string
  filterKey: string
  highlighted?: boolean
  checked?: boolean
}): string {
  return `<label class="dsh-command-option${highlighted ? ' is-highlighted' : ''}"${attr('data-filter-item', filterKey)}>
    <input type="radio"${attr('name', name)}${checked ? ' checked' : ''}><span>${escape(label)}</span><small>${escape(detail)}</small>
    <span class="dsh-command-check" aria-hidden="true">✓</span></label>`
}

/** 状态不是选项；读取失败的重试键只承接离线用点切换。 */
export function renderCommandStatus({
  text,
  kind,
  retry,
  filterKey
}: {
  text: string
  kind: 'loading' | 'empty' | 'error'
  retry?: { label: string; selectKey: string }
  filterKey?: string
}): string {
  const action = kind === 'error' && retry ? `<button class="dsh-command-retry" type="button"${select(retry.selectKey)}>${escape(retry.label)}</button>` : ''
  return `<div class="dsh-command-status${kind === 'error' ? ' is-error' : ''}"${attr('data-filter-empty', filterKey)}${filterKey === undefined ? '' : ' hidden'}>
    <span>${escape(text)}</span>${action}</div>`
}

/** 内联的遮罩标本，不安装拖放事件或创建门户。图示为合成标记。 */
export function renderAttachmentDropOverlay({ title, description, rejected }: { title: string; description?: string; rejected?: boolean }): string {
  return `<div class="dsh-attachment-drop" role="status"><span aria-hidden="true">${rejected ? '⊘' : '⇩'}</span><strong>${escape(title)}</strong>${rejected || description === undefined ? '' : `<p>${escape(description)}</p>`}</div>`
}

/** 附件轨只画调用方指定的边缘；items 为可信 HTML，滚动能力与页切换由调用方决定。 */
export function renderAttachmentRail({ items, edge, label, selectKey }: { items: string; edge: 'start' | 'end'; label: string; selectKey: string }): string {
  const path = edge === 'start' ? 'M10 4 6 8l4 4' : 'm6 4 4 4-4 4'
  return `<div class="dsh-attachment-rail"><div class="dsh-attachment-rail-items">${items}</div>
    <button class="dsh-attachment-arrow is-${edge}" type="button"${attr('aria-label', label)}${select(selectKey)}>${icon(`<path d="${path}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>`)}</button></div>`
}

/** 文件卡外观；progress、remove 为可信 HTML，状态不从文件或上传对象推断。 */
export function renderAttachmentFileCard({
  name,
  status,
  busy,
  failed,
  progress,
  remove
}: {
  name: string
  status?: string
  busy?: boolean
  failed?: boolean
  progress?: string
  remove?: string
}): string {
  return `<div class="dsh-attachment-file${failed ? ' is-failed' : ''}"><span class="dsh-attachment-file-icon" aria-hidden="true">${busy ? '<span class="dsh-attachment-spinner"></span>' : '▤'}</span>
    <span class="dsh-attachment-file-body"><strong>${escape(name)}</strong>${status === undefined ? '' : `<small>${escape(status)}</small>`}</span>${progress ?? ''}${remove ?? ''}</div>`
}

/** 缩略图内容及进度为可信 HTML；失败重试是独立按钮，拒绝仅展示原因。 */
export function renderAttachmentThumbnail({
  image,
  label,
  state,
  progress,
  retryKey
}: {
  image: string
  label: string
  state?: 'retry' | 'rejected' | 'failed'
  progress?: string
  retryKey?: string
}): string {
  const mark = state ? `<span class="dsh-attachment-thumbnail-mark" aria-hidden="true">${state === 'retry' ? refresh : warn}</span>` : ''
  const content = `<span class="dsh-attachment-thumbnail-image" aria-hidden="true">${image}</span>${mark}`
  const tag = state === 'retry' ? 'button' : 'span'
  return `<span class="dsh-attachment-thumbnail"><${tag} class="dsh-attachment-thumbnail-face${state ? ` is-${state}` : ''}"${tag === 'button' ? ` type="button"${select(retryKey)}` : ' role="img"'}${attr('aria-label', label)}>${content}</${tag}>${progress ?? ''}</span>`
}

/** 附件项内的移除键，使用本页切换键而不操作附件对象。 */
export function renderAttachmentRemove(label: string, selectKey: string): string {
  return `<button class="dsh-attachment-remove" type="button"${attr('aria-label', label)}${select(selectKey)}>${close}</button>`
}

/** 输入触发建议使用自己的容器，不复用命令浮层；content 为可信 HTML。 */
export function renderInputSuggestionSurface(props: { content: string } | { loadingLabel: string }): string {
  const content =
    'content' in props
      ? props.content
      : `<div role="status"${attr('aria-label', props.loadingLabel)}>
    <div class="dsh-input-suggestion-skeleton" aria-hidden="true"><span></span></div>
    <div class="dsh-input-suggestion-skeleton" aria-hidden="true"><span></span></div></div>`
  return `<div class="dsh-input-suggestion">${renderMenuSurface(content)}</div>`
}
