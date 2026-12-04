const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

type ModelPickerTrigger = { model: string; effort?: string; label?: string; controls?: string; disabled?: boolean; displayOnly?: boolean }

/** 仅渲染模型触发器。展开状态、选中结果和静态席位由调用方决定。 */
export function renderModelPickerTrigger({ model, effort, label, controls, disabled, displayOnly }: ModelPickerTrigger): string {
  const content = `${label ? `<span class="dsh-model-picker-trigger-label">${escape(label)}：</span>` : ''}
    <span class="dsh-model-picker-name" data-model-label="name">${escape(model)}</span>
    ${effort ? `<span class="dsh-model-picker-effort" data-model-label="effort">${escape(effort)}</span>` : ''}
    <svg class="dsh-model-picker-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m3 4.5 3 3 3-3"/></svg>`
  return displayOnly
    ? `<span class="dsh-model-picker-trigger">${content}</span>`
    : `<button class="dsh-model-picker-trigger" type="button"${controls ? ` aria-expanded="false" aria-controls="${escape(controls)}"` : ''}${disabled ? ' disabled' : ''}>${content}</button>`
}

/** 模型菜单专用搜索行。调用方用原生 input 事件筛选，并处理清空按钮的点击。 */
export function renderModelPickerSearch({ label, placeholder, filterKey }: { label: string; placeholder: string; filterKey: string }): string {
  return `<search class="dsh-model-picker-search-row">
    <div class="dsh-model-picker-search">
      <input class="dsh-model-picker-search-field" type="search" aria-label="${escape(label)}" data-local-filter="${escape(filterKey)}" placeholder="${escape(placeholder)}" spellcheck="false">
    </div>
    <button class="dsh-model-picker-search-clear" type="button" data-model-search-clear aria-label="清空模型搜索">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m3 3 6 6m0-6-6 6"/></svg>
    </button>
  </search>`
}
