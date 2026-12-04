import { renderAttachmentThumbnail, renderInputSuggestionSurface } from './preview-composer.ts'
import { renderMenu, renderMenuSelectionMark, renderToast } from './preview-overlay.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)
const chevron =
  '<svg class="dsh-conv-permission-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m3 5 3 3 3-3" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const modeIcon =
  '<svg class="dsh-conv-permission-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m8 2 5 2v4c0 2-2 4.5-5 6-3-1.5-5-4-5-6V4z" fill="none" stroke="currentColor" stroke-linejoin="round"/></svg>'

/** 专用自绘菜单表面；可信内容与离线开关交给调用方，不接管原生门户或模型目录。 */
export function renderConversationModelMenu({ id, label, content }: { id: string; label: string; content: string }): string {
  return `<div class="dsh-conv-model-menu"${attr('id', id)} role="group"${attr('aria-label', label)} tabindex="-1" hidden>${content}</div>`
}

/** 模型或力度行的本地原生单选；选中是尾部勾标，不是高亮底。 */
export function renderConversationModelGroup({
  label,
  name,
  field,
  filterKey,
  options
}: {
  label: string
  name: string
  field: 'name' | 'effort'
  filterKey?: string
  options: readonly { label: string; checked?: boolean; disabled?: boolean }[]
}): string {
  const rows = options
    .map(
      (
        option
      ) => `<label class="dsh-conv-model-option"${attr('data-filter-item', filterKey)}${filterKey === undefined ? '' : attr('data-filter-text', `${option.label} ${label}`)}>
    <input type="radio"${attr('name', name)}${attr('value', option.label)}${attr('data-model-value', field)}${option.checked ? ' checked' : ''}${option.disabled ? ' disabled' : ''}>
    <span class="dsh-conv-model-name">${escape(option.label)}</span><span class="dsh-conv-model-check">${renderMenuSelectionMark()}</span></label>`
    )
    .join('')
  return `<fieldset class="dsh-conv-model-group${filterKey === undefined ? '' : ' dsh-conv-model-filter-group'}"><legend>${escape(label)}</legend>${rows}</fieldset>`
}

/** 状态由调用者给定；重试键只切换离线用点，不发起目录读取。 */
export function renderConversationModelStatus({
  kind,
  text,
  filterKey,
  retry
}: {
  kind: 'loading' | 'none' | 'empty' | 'error' | 'warning'
  text: string
  filterKey?: string
  retry?: { label: string; select: string }
}): string {
  const notice = kind === 'error' || kind === 'warning'
  const action = notice && retry ? `<button class="dsh-conv-model-retry" type="button"${attr('data-select', retry.select)}>${escape(retry.label)}</button>` : ''
  return `<div class="dsh-conv-model-status is-${kind}"${notice || filterKey === undefined ? ' role="status"' : ''}${attr('data-filter-empty', filterKey)}${filterKey === undefined ? '' : ' hidden'}>
    <span>${escape(text)}</span>${action}</div>`
}

/** 会话专用触发器与共享 Menu 列表；单选只改本地预览，不决定模式可用性或是否须确认。 */
export function renderConversationPermissionSelector(
  props: { label: string; name: string; current: string; options: readonly string[] } | { label: string; current: string; disabled: true }
): string {
  const content = `${modeIcon}<span class="dsh-conv-permission-label">${escape(props.current)}</span>${chevron}`
  if ('disabled' in props) return `<button class="dsh-conv-permission-trigger" type="button"${attr('aria-label', props.label)} disabled>${content}</button>`
  const rows = props.options
    .map(
      (option) => `<li><label class="fnd-menu-item dsh-conv-permission-option">
    <input type="radio"${attr('name', props.name)}${attr('value', option)}${option === props.current ? ' checked' : ''}>
    ${modeIcon}<span class="dsh-conv-permission-name">${escape(option)}</span><span class="dsh-conv-permission-check">${renderMenuSelectionMark()}</span></label></li>`
    )
    .join('')
  return `<details class="dsh-conv-permission"><summary class="dsh-conv-permission-trigger"${attr('aria-label', props.label)}>${content}</summary>${renderMenu(rows)}</details>`
}

/** 已知合格选区的可见动作，不读取、定位或判断选区。 */
export function renderConversationQuoteAction({ label, resultText }: { label: string; resultText: string }): string {
  return `<button class="dsh-conv-quote-action" type="button"${attr('data-result-text', resultText)}><span aria-hidden="true">↪</span> ${escape(label)}</button>`
}

const quoteCopy = (label: string, text: string) => `<span class="dsh-conv-quote-label">${escape(label)}</span><p>${escape(text)}</p>`

/** 已发送的引用摘要没有编辑器按钮；未把局部外观登记为独立宿主色。 */
export function renderConversationQuotePreview({ label, text }: { label: string; text: string }): string {
  return `<blockquote class="dsh-conv-quote-preview">${quoteCopy(label, text)}</blockquote>`
}

/** 整体引用节点与移除键；不注册编辑器节点，也不修改草稿。 */
export function renderConversationQuoteNode({
  label,
  text,
  removeLabel,
  removeKey
}: {
  label: string
  text: string
  removeLabel: string
  removeKey: string
}): string {
  return `<div class="dsh-conv-quote-node"><blockquote class="dsh-conv-quote-preview">${quoteCopy(label, text)}</blockquote>
    <button class="dsh-conv-quote-remove" type="button"${attr('data-select', removeKey)} aria-pressed="false"${attr('aria-label', removeLabel)}>×</button></div>`
}

/** 反馈成功走成功 Toast；拒绝或失败不套成功色、不改写 Modal。 */
export function renderConversationFeedbackResult({ message, kind, hidden }: { message: string; kind: 'success' | 'failure'; hidden?: boolean }): string {
  return `<div class="dsh-conv-feedback-result" data-feedback-result="${kind}"${hidden ? ' hidden aria-hidden="true"' : ''}>${renderToast({ message, icon: kind === 'success' ? 'success' : 'ordinary' })}</div>`
}

/** 已选图片被拒绝：警示与原因说明分开，点按只展开／固定说明，不重试上传。image 为可信合成图。 */
export function renderAttachmentRejection({ image, name, reason, reasonId }: { image: string; name: string; reason: string; reasonId: string }): string {
  return `<details class="dsh-conv-attachment-rejection"><summary class="dsh-conv-attachment-rejection-face"${attr('aria-label', `${name} · 附件被拒绝`)}${attr('aria-describedby', reasonId)}>
    <span aria-hidden="true">${renderAttachmentThumbnail({ image, label: '附件被拒绝', state: 'rejected' })}</span></summary>
    <div class="dsh-conv-attachment-rejection-reason"${attr('id', reasonId)}>${escape(reason)}</div></details>`
}

type SuggestionItem = { id: string; label: string; glyph: string; detail?: string; drill?: { label: string; select: string }; resultText?: string }

/** 专用候选表面、分组、候选内容与钻入；路径为可信离线操作，不读取宿主候选。 */
export function renderConversationSuggestionListbox({
  label,
  groups,
  activeId,
  path
}: {
  label: string
  groups: readonly { label: string; items: readonly SuggestionItem[] }[]
  activeId?: string
  path?: string
}): string {
  const content = groups
    .filter((group) => group.items.length > 0)
    .map(
      (group) => `<div class="dsh-conv-suggestion-group" role="group"${attr('aria-label', group.label)}>
    <p class="dsh-conv-suggestion-heading" aria-hidden="true">${escape(group.label)}</p>
    ${group.items
      .map(
        (
          item
        ) => `<button class="dsh-conv-suggestion-option" type="button" role="option"${attr('id', item.id)} aria-selected="${item.id === activeId}"${attr('data-select', item.drill?.select)}${attr('data-result-text', item.resultText)}>
      <span aria-hidden="true">${escape(item.glyph)}</span><span class="dsh-conv-suggestion-copy">${escape(item.label)}${item.detail ? `<small>${escape(item.detail)}</small>` : ''}</span>
      ${item.drill ? `<small>${escape(item.drill.label)} <span aria-hidden="true">›</span></small>` : ''}</button>`
      )
      .join('')}</div>`
    )
    .join('')
  return renderInputSuggestionSurface({
    content: `${path ? `<nav class="dsh-conv-suggestion-path" aria-label="候选路径">${path}</nav>` : ''}
    <div class="dsh-conv-suggestion-listbox" role="listbox"${attr('aria-label', label)}${attr('aria-activedescendant', activeId)}>${content}</div>`
  })
}
