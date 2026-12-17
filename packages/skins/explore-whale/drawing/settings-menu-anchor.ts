import type { DrawingTargets, SurfaceBindings } from '../../../ui/index.ts'
import { selectionMenuGapPx } from '../selection-menu.ts'

// 宿主在锚盒外再留 4px。只伸展已展开单选的锚盒，用等量负外距保持按钮和整行原位。
const nativeGapPx = 4
const extension = selectionMenuGapPx - nativeGapPx
const menuFlag = 'data-dss-whale-settings-selection'

/** 设置单选的定位、识别与选项样式共用同一份映射。 */
export function createWhaleSettings(host: DrawingTargets) {
  const settings = '[role="dialog"][data-shortcut-modal="settings"]'
  const options = `${settings} > div${host.part('SettingsRoot.options')}`

  const section = `${options} > [data-slot-factory="settings.section.view"] > [data-slot="settings.section"]`
  const body = `${section} > [data-slot-item][data-plugin^="@deepseek-ai/"]`
  const outsidePlugin = ':not(:where([data-plugin]:not([data-plugin^="@deepseek-ai/"]) *))'
  const generalSlot = '[data-slot="settings.general.item"]'
  const general = `${body} ${generalSlot}`
  const theme = `${section} ${generalSlot} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-theme"]`
  const row = `${theme} div${host.part('FontSizeRow.row')}${outsidePlugin}`

  // 工厂插槽内的行和按钮必须来自同一模块。缺少某行的选择器时，只撤下这一行的下拉识别。
  const display = '[data-slot="settings.general.group.display.item"]'
  const behavior = '[data-slot="settings.general.group.interaction.item"]'
  const fields = [
    [`${generalSlot} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-locale"] > div${host.part('LanguageRow.row')}`, 'LanguageRow.selector'],
    [
      `${display} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-permission-presets"] > div${host.part('PermissionRow.row')}`,
      'PermissionRow.selector'
    ],
    [
      `:is(${display},${behavior}) > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-chat"] > div${host.part('PreferenceRow.row')}`,
      'PreferenceRow.selector'
    ],
    [
      `${behavior} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-conversation"] > div${host.part('EnterBehaviorRow.row')}`,
      'EnterBehaviorRow.selector'
    ],
    [
      `[data-slot="settings.general.group.updates.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-general"] > div${host.part('DesktopChannelRow.row')}`,
      'DesktopChannelRow.selector'
    ]
  ]
  const rows = `${section} :is(
  ${fields.map(([target]) => target).join(',\n  ')}
)`

  const portal = host.selector(`${host.part('MenuSurface.surface')}${host.part('Menu.list')}${host.part('Menu.portal')}[data-menu-material][role="menu"]`)
  /** 选项锚与脚本查询引用相同的行和触发键，独立退出缺失的组合。 */
  function selectionTarget(expanded: boolean) {
    if (!portal) return ''
    const variants = fields.map(([target, selector]) => {
      const base = `${target} > span${host.part('Menu.root')}`
      const button = `button${host.part(selector)}[aria-haspopup="menu"]`
      return expanded ? `${base}:has(> ${button}[aria-expanded="true"])` : `${base} > ${button}[aria-expanded]`
    })
    return host.selector(`${section} :is(${variants.join(',')})`)
  }
  const openAnchor = selectionTarget(true)
  const query = selectionTarget(false)
  const trigger = !query ? host.part() : query
  const font = `${row} > ${host.part('FontSizeRow.control')}`
  const stepper = `${font} > ${host.part('FontSizeRow.stepper')}`
  const arrows = `${stepper} > ${host.part('FontSizeRow.arrows')} > button${host.part('FontSizeRow.arrow')}`
  const expander = `${font} > button${host.part('FontSizeRow.expander')}`
  const fontActions = `:is(${arrows}, ${expander}[aria-controls])`
  const stacked = host.part('FontSizeRow.stacked')
  const fontRows = `${theme} ${stacked}${outsidePlugin}`
  const fontFamily = host.part('FontFamilyRow.field')

  const fontWrap = `${fontRows} > span${host.part('Input.wrap')}${fontFamily}`
  const fontInput = `${fontWrap} > input${host.part('Input.input')}`
  const fieldClass = host.part('fields.field')
  const field = `${body} ${fieldClass}${outsidePlugin}`
  const subagentHelp = `[data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] > [data-slot="plugins.item"]
  > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-subagent"] ${host.part('SubagentLimitsFields.limits')} > ${host.part('SubagentLimitsFields.limit')}
  > ${host.part('fields.field')} > ${host.part('fields.head')} > ${host.part('fields.labelGroup')} > button${host.part('fields.helpButton')}[aria-controls][aria-expanded]`
  // 只匹配 fields 组件内带标签的实际字段，避免依赖已失配的 ConfigField 同名类。
  const config = `div${host.part('fields.field')}:has(> div${host.part('fields.head')} > label[for])${outsidePlugin}`
  const modelOwner = ':where([data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] *)'
  const modelInput = `${host.part('ModelsSection.input')}${modelOwner}${outsidePlugin}`
  const modelSelect = `select${modelInput}${host.part('ModelsSection.selectInput')}`
  const text = `${body} :is(${fieldClass}${outsidePlugin} > input${host.part('fields.input')}:is([type="text"],[type="password"]), input${modelInput}:is([type="text"],[type="password"]),
  ${config} > :is(textarea,input[type="password"][autocomplete="new-password"])[id][aria-invalid])`
  const preferences = `div${host.part('VoiceInput.preferences')}:has([data-voice-input-device])${outsidePlugin}`
  const sourceChoice = `[data-speech-provider] div${host.part('VoiceInput.sourceChoice')}${outsidePlugin}`
  const select = `${body} :is(${modelSelect}, ${config} > select[id][aria-invalid], [data-voice-input-device] select[id="voice-input-device"],
  ${preferences} > label > select, ${sourceChoice} > label > select):not([multiple],[size])${outsidePlugin}`
  const selection = `:is(${select}, ${trigger})`
  const face = `:is(${text}, ${selection})`
  const menu = !query ? host.part() : `${portal}[${menuFlag}]`

  const item = `${menu} > ${host.part('Menu.viewport')} > ${host.part('Menu.itemWrap')} > button${host.part('Menu.item')}[role="menuitem"]`
  const selected = `${item}${host.part('Menu.selected')}`

  /** 用宿主写入的锚名认领设置单选菜单。锚点或面板缺失时不再写标记。 */
  function syncSettingsSelectionMenus(root: HTMLElement, clear = false) {
    if (!query || !portal) return
    for (const panel of root.querySelectorAll<HTMLElement>(`:scope > :is(${portal}, [${menuFlag}])`)) {
      const name = panel.style.getPropertyValue('position-anchor')
      const owner =
        !clear &&
        name &&
        panel.matches(portal) &&
        [...root.querySelectorAll<HTMLElement>(`${query}[aria-expanded="true"]`)].some(
          (button) => button.parentElement?.style.getPropertyValue('anchor-name') === name
        )
      panel.toggleAttribute(menuFlag, Boolean(owner))
    }
  }

  // 设置目录搜索和带固定 ID 的翻译入口没有对应结构。

  const interaction = `${options} [data-slot="settings.general.group.interaction.item"] > [data-plugin="@deepseek-ai/dsh-client-ui-shortcuts"]`
  const shortcuts = `:is(${general},${interaction}) > div${host.part('Reference.setting')}:has(> button[aria-keyshortcuts])`
  const form = `:is(${body},[data-preview-pane] [data-slot="main"]) div${host.part('SettingsForm.form')}${outsidePlugin}`
  const saveFooter = `${form} > div${host.part('SettingsForm.footer')}`
  const fieldHead = `${form} ${host.part('fields.field')} > ${host.part('fields.head')}`
  const resetButton = `button${host.part('fields.reset')}`
  const settingsShortcutButton = `${shortcuts} > button[aria-keyshortcuts]`
  const settingsSaveButton = `${saveFooter} > button${host.part('SettingsForm.save')}`
  const modelActions = `${body} :is(div${host.part('ModelsSection.editorActions')},span${host.part('ModelsSection.rowActions')})${modelOwner}${outsidePlugin}`
  const reasoningHead = `${section} [data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] div${host.part('ModelsSection.modelReasoningHead')}`
  const reasoningLabel = `${reasoningHead} > span${host.part('ModelsSection.modelReasoningLabel')}`
  const reasoningHelp = `button${host.part('ModelsSection.helpButton')}[type="button"][aria-label]:only-child`
  const toggle = `button${host.part('Switch.switch')}[role="switch"]:is([aria-checked="true"],[aria-checked="false"])`
  const switchRow = host.part('DeveloperToolsRow.row', 'UploadRow.row', 'ActionSettingsRow.row', 'PreviewSettingsRow.row')
  const toggleRow = `${body} :is(div${switchRow},div${host.part('SubagentModelSelectionFields.toggleRow')},div${host.part('ModelsSection.modelReasoningHead')}):has(> ${toggle})${outsidePlugin}`

  const permission = `${general} > div${host.part('PermissionRow.row')} > div${host.part('PermissionRow.rowText')}`
  const bindings: SurfaceBindings = {
    'size.form': `${row}, ${rows}, ${font}, ${fontRows}, ${shortcuts}, ${toggleRow}, ${field}, ${body} ${config}, ${saveFooter}, ${modelActions},
    ${body} :is(label,div):has(> ${modelInput}), ${body} [data-voice-input-device]${outsidePlugin}, ${body} ${preferences},
    ${body} ${sourceChoice}`,
    'size.control': `${trigger}, ${stepper}, ${expander}, ${fontWrap}, ${fontInput}, ${toggleRow} > ${toggle},
    :is(${text}):not(textarea,input${modelInput}:is([type="password"],[autocomplete="new-password"])), ${select}, ${field} button${host.part('fields.reset')},
    ${body} ${config} > div${host.part('fields.head')} > button`,
    'size.touch': `${field} button${host.part('fields.helpButton')}, ${subagentHelp}`,

    'control.palette': `${body}, ${rows}, ${fontRows}, ${menu}`,
    'field.chrome': `${face}, ${fontWrap}, ${stepper}`,
    'field.text': `${text}, ${fontWrap}`,
    'field.copy': fontInput,
    'field.copy.placeholder': `${fontInput}::placeholder`,
    'field.select': `${select}, ${trigger}, ${stepper}`,
    'field.select.native-chevron': `${body} ${modelSelect}:not([multiple],[size])`,
    'field.picker': select,
    'field.focus': `${selection}:focus, ${stepper}:focus-within`,
    'field.disabled': `${face}:disabled`,
    'field.invalid': `${face}[aria-invalid="true"]`,
    'field.error': `${field} > ${host.part('fields.invalid')}, ${body} ${config} > [aria-invalid="true"] ~ [role="status"], ${permission} > div${host.part('PermissionRow.desc')}[role="alert"]`,
    'label.primary': `${stepper} > ${host.part('FontSizeRow.value')}`,
    'label.secondary': `${font} > ${host.part('FontSizeRow.unit')}`,
    'label.reasoning': `${reasoningLabel}:has(> ${reasoningHelp})`,
    'disclosure.trigger': fontActions,
    'disclosure.trigger.hover': `${fontActions}:enabled:hover, ${trigger}:enabled:is(:hover,[aria-expanded="true"])`,
    'choice.option.hover': `${item}:enabled:not(${host.part('Menu.selected')},:active,[aria-disabled="true"]):hover`,
    'action.button.pressed': `${item}:enabled:not([aria-disabled="true"]):active`,
    'choice.option.selected': selected,
    'control.disabled': `${arrows}:disabled, ${item}:disabled`,
    // 菜单行沿用共用菜单的内描边，避免首末项的焦点轮廓被滚动区裁切。
    'control.focus': `${selection}:focus-visible, ${fontActions}:focus-visible`
  }

  const settingsMenuAnchorStyles = openAnchor
    ? `
@media (forced-colors: none) {
  html[data-windows-titlebar] body ${openAnchor} {
    padding-block: ${extension}px;
    margin-block: ${-extension}px;
  }
}`
    : ''

  return {
    settingsFieldBindings: host.bindings(bindings),
    settingsMenuAnchorStyles,
    settingsSaveButton,
    settingsResetButton: `${fieldHead} ${resetButton}`,
    overrideTag: `${fieldHead} span${host.part('Tag.tag')}[data-tone="neutral"]:has(+ ${resetButton})`,
    settingsShortcutButton,
    syncSettingsSelectionMenus
  }
}
