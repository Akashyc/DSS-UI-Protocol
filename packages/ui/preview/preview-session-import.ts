const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

type ImportField = { label: string; labelId: string; value: string; after?: string }

/** 会话导入的字段行；value 与 after 为调用方提供的可信 HTML，不实现 ZIP 或工作区选择。 */
export function renderSessionImportFields(fields: readonly ImportField[]): string {
  const rows = fields.map(
    ({ label, labelId, value, after = '' }) => `<div class="dsh-import-field">
    <span class="dsh-import-label" id="${escape(labelId)}">${escape(label)}</span><div class="dsh-import-value">${value}</div>${after}</div>`
  )
  return `<div class="dsh-import-fields">${rows.join('')}</div>`
}

const folderIcon = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
  <path d="M2.5 4h4l1.5 1.5h5.5v6a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/></svg>`
const chevronIcon = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="m3.5 5.5 3.5 3.5 3.5-3.5"/></svg>`

/** 专用工作区触发表面；title 与 attributes 为可信 HTML，锚定和选择行为不归库。 */
export function renderSessionImportWorkspaceButton(title: string, attributes = ''): string {
  return `<button class="dsh-import-workspace" type="button"${attributes ? ` ${attributes}` : ''}>${folderIcon}${title}${chevronIcon}</button>`
}

/** 完成摘要的显示表面；content 为调用方准备的可信 HTML，库不计算导入结果。 */
export function renderSessionImportSummary(content: string, hidden = false): string {
  return `<div class="dsh-import-summary" role="status"${hidden ? ' hidden' : ''}>${content}</div>`
}
