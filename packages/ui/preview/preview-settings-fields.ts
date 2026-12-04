const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

type FieldProps = { id?: string; label?: string; describedBy?: string; disabled?: boolean }
type TextFieldProps = FieldProps & {
  value?: string
  placeholder?: string
  inputMode?: 'numeric' | 'decimal'
  invalid?: boolean
}

function renderFieldInput(className: string, type: string, props: TextFieldProps, extra = ''): string {
  return `<input class="${escape(className)}" type="${type}"${attr('id', props.id)}${attr('aria-label', props.label)}${attr('inputmode', props.inputMode)}${attr('placeholder', props.placeholder)}${attr('value', props.value)}${props.invalid ? ' aria-invalid="true"' : ''}${attr('aria-describedby', props.describedBy)}${props.disabled ? ' disabled' : ''}${extra}>`
}

/** 主 Web 181ew 的 34px SettingsField 输入；数值草稿仍以文本输入承载。 */
export function renderSettingsField(props: TextFieldProps & { type?: 'text' | 'password' }): string {
  return renderFieldInput('dsh-settings-field', props.type ?? 'text', props)
}

type SettingsFieldAssistance = {
  id: string
  label: string
  input: string
  helpLabel: string
  help: string
  resetLabel: string
  badgeHtml?: string
  hint?: string
}

/** 181ew 字段标题、帮助、状态、提示和离线重置；input 与 badgeHtml 为可信座位。 */
export function renderSettingsFieldAssistance({ id, label, input, helpLabel, help, resetLabel, badgeHtml, hint }: SettingsFieldAssistance): string {
  return `<div class="dsh-field-assistance"><div class="dsh-field-assistance-head"><label for="${escape(id)}">${escape(label)}</label>
    ${badgeHtml ? `<span class="dsh-field-assistance-badges">${badgeHtml}</span>` : ''}
    <button class="dsh-field-reset" type="reset">${escape(resetLabel)}</button></div>
    <details class="dsh-field-assistance-help"><summary>${escape(helpLabel)}</summary><p>${escape(help)}</p></details>
    ${input}${hint ? `<p class="dsh-field-hint" id="${escape(`${id}-hint`)}">${escape(hint)}</p>` : ''}</div>`
}

/** 181ew 的独立错误行，不代替输入上的无效标记。 */
export function renderSettingsFieldError(id: string, text: string): string {
  return `<p class="dsh-settings-field-error"${attr('id', id)}>${escape(text)}</p>`
}

/** 模型配置区的 32px 专用输入；aria-invalid 只保留语义，不绘制 181ew 的无效红边。 */
export function renderModelInput(
  props: TextFieldProps & {
    type?: 'text' | 'password' | 'search'
    className?: string
    readOnly?: boolean
    autofocus?: boolean
    localFilter?: string
  }
): string {
  const className = props.className ? `dsh-model-input ${props.className}` : 'dsh-model-input'
  return renderFieldInput(
    className,
    props.type ?? 'text',
    props,
    `${props.readOnly ? ' readonly' : ''}${props.autofocus ? ' autofocus' : ''}${attr('data-local-filter', props.localFilter)}`
  )
}

/** 模型配置区的原生 select：只绘制闭合控件，展开与选项交给浏览器。 */
export function renderModelSelect(
  props: FieldProps & {
    className?: string
    options: readonly { label: string; value?: string; selected?: boolean }[]
  }
): string {
  const className = props.className ? `dsh-model-input dsh-model-select ${props.className}` : 'dsh-model-input dsh-model-select'
  const options = props.options.map((option) => `<option${attr('value', option.value)}${option.selected ? ' selected' : ''}>${escape(option.label)}</option>`)
  return `<select class="${escape(className)}"${attr('id', props.id)}${attr('aria-label', props.label)}${attr('aria-describedby', props.describedBy)}${props.disabled ? ' disabled' : ''}>${options.join('')}</select>`
}
