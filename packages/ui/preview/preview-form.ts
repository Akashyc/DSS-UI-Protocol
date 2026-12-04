const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

export function renderCheckbox(props: { label: string; id?: string; checked?: boolean; disabled?: boolean }): string {
  return `<label class="dsh-checkbox"><input type="checkbox"${attr('id', props.id)}${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}>${escape(props.label)}</label>`
}

export function renderPill(label: string): string {
  return `<span class="dsh-preview-pill">${escape(label)}</span>`
}

/** 多选 Pill 另有交互和选中外观；普通状态标签始终不参与。 */
export function renderCheckboxPill(props: { label: string; checked?: boolean; disabled?: boolean }): string {
  return `<label class="dsh-checkbox-pill"><input type="checkbox"${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}>${renderPill(props.label)}</label>`
}

type Segment = { label: string; panel?: string; selected?: boolean; disabled?: boolean; autofocus?: boolean }
type SegmentGroup = { label: string; options: readonly Segment[] }

function segmentButtons(options: readonly Segment[]): string {
  return options
    .map(
      (option) =>
        `<button type="button"${attr('data-select', option.panel)} aria-pressed="${Boolean(option.selected)}"${option.disabled ? ' disabled' : ''}${option.autofocus ? ' autofocus' : ''}>${escape(option.label)}</button>`
    )
    .join('')
}

/** 离线外观保留原来的按钮组；面板及切换逻辑由调用方管理。 */
export function renderSegmentedTabs({ label, options, small }: SegmentGroup & { small?: boolean }): string {
  return `<div class="dsh-segment-tabs${small ? ' dsh-segment-tabs-small' : ''}" role="group"${attr('aria-label', label)}>${segmentButtons(options)}</div>`
}

export function renderSegmentedControl({ label, options }: SegmentGroup): string {
  return `<div class="dsh-segment-control" role="group"${attr('aria-label', label)}>${segmentButtons(options)}</div>`
}
