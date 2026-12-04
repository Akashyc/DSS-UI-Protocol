import { renderSettingsField, renderSettingsFieldError } from './preview-settings-fields.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

/** 只描述已定位的插件设置和配置部位；不定义贡献、服务或字段写入。 */
export const extensionConfigParts = {
  tabs: 'dsh-extension-tabs',
  panel: 'dsh-extension-tab-panel',
  empty: 'dsh-extension-tab-empty',
  detail: 'dsh-extension-detail',
  detailTitle: 'dsh-extension-detail-title',
  detailSection: 'dsh-extension-detail-section',
  form: 'dsh-extension-form',
  logRow: 'dsh-extension-log-row',
  logTitle: 'dsh-extension-log-title',
  logHint: 'dsh-extension-log-hint',
  limits: 'dsh-extension-limits',
  access: 'dsh-extension-access',
  accessToggle: 'dsh-extension-access-toggle',
  accessList: 'dsh-extension-access-list',
  accessOption: 'dsh-extension-access-option',
  accessHint: 'dsh-extension-access-hint',
  accessError: 'dsh-extension-access-error',
  providerSection: 'dsh-extension-provider-section',
  providerField: 'dsh-extension-provider-field',
  providerSelect: 'dsh-extension-provider-select',
  providerPanel: 'dsh-extension-provider-panel',
  providerHint: 'dsh-extension-provider-hint',
  providerError: 'dsh-extension-provider-error'
} as const

/** 快捷键参考的专属布局与录键器外观；录键、冲突判断和恢复仍由宿主负责。 */
export const shortcutReferenceParts = {
  dialog: 'dsh-shortcut-reference',
  header: 'dsh-shortcut-header',
  list: 'dsh-shortcut-list',
  group: 'dsh-shortcut-group',
  row: 'dsh-shortcut-row',
  keycap: 'dsh-shortcut-keycap',
  hint: 'dsh-shortcut-hint',
  footer: 'dsh-shortcut-footer',
  reset: 'dsh-shortcut-reset',
  editor: 'dsh-shortcut-editor',
  recorder: 'dsh-shortcut-recorder'
} as const

/** Cordis 已知的库存及工具卡部位；不含动态业务正文。 */
export const cordisPreviewParts = {
  entry: 'dsh-cordis-entry',
  panel: 'dsh-cordis-panel',
  inventory: 'dsh-cordis-inventory',
  group: 'dsh-cordis-group',
  row: 'dsh-cordis-inventory-row',
  rowHead: 'dsh-cordis-row-head',
  name: 'dsh-cordis-name',
  version: 'dsh-cordis-version',
  purpose: 'dsh-cordis-purpose',
  status: 'dsh-cordis-status',
  define: 'dsh-cordis-define',
  sourceTabs: 'dsh-cordis-source-tabs',
  sourcePanel: 'dsh-cordis-source-panel',
  output: 'dsh-cordis-define-output',
  run: 'dsh-cordis-run',
  message: 'dsh-cordis-message'
} as const

type NumberField = {
  id: string
  label: string
  placeholder?: string
  value?: string
  disabled?: boolean
  hint?: string
  error?: { id: string; text: string }
}

/** SettingsValueField 的离线数值草稿。复用设置字段和错误行，不运行格式校验、保存或重置到宿主。 */
export function renderExtensionNumberField({ id, label, placeholder, value, disabled, hint, error }: NumberField): string {
  const hintId = hint === undefined ? undefined : `${id}-hint`
  const describedBy = [hintId, error?.id].filter(Boolean).join(' ') || undefined
  return `<div class="dsh-extension-number"><label for="${escape(id)}">${escape(label)}</label>
    ${renderSettingsField({ id, inputMode: 'numeric', placeholder, value, disabled, invalid: error !== undefined, describedBy })}
    ${hintId === undefined ? '' : `<p id="${escape(hintId)}">${escape(hint ?? '')}</p>`}
    ${error === undefined ? '' : renderSettingsFieldError(error.id, error.text)}</div>`
}

/** 参考弹层自己的搜索框；离线仅用调用方给定的本地筛选键。 */
export function renderShortcutReferenceSearch({ label, placeholder, filter }: { label: string; placeholder: string; filter: string }): string {
  return `<label class="dsh-shortcut-search"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"/><path d="m12 12 5 5" stroke-linecap="round"/></svg>
    <input type="search" aria-label="${escape(label)}" data-local-filter="${escape(filter)}" placeholder="${escape(placeholder)}" autofocus></label>`
}
