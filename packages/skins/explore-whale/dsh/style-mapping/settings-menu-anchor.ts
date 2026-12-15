import type { HostBindings, SurfaceBindings } from '../../../../ui/index.ts'
import { selectionMenuGapPx } from '../../selection-menu.ts'

// 宿主在锚盒外再留 4px。只伸展已展开单选的锚盒，用等量负外距保持按钮和整行原位。
const nativeGapPx = 4
const extension = selectionMenuGapPx - nativeGapPx
const menuFlag = 'data-dss-whale-settings-selection'

/** 设置单选的定位、识别与选项样式共用同一份映射。省略映射时保留图鉴的取样选择器。 */
export function createWhaleSettings(host?: HostBindings) {
  const part = (id: string, sample: string) => host?.part(id) ?? sample
  const cssPart = (name: string, ...ids: string[]) => host?.part(...ids) ?? `:is([class*="_${name}_"],[class$="_${name}"],[class*="_${name} "])`
  const settings = '[role="dialog"][data-shortcut-modal="settings"]'
  const options = `${settings} > div${part('SettingsRoot.options', '[class*="_options"]')}`
  // display:contents 保留工厂、插槽和实际提供设置页的插件节点。图鉴的平铺标本仍按原层级读取。
  const rc2Section = `${settings} > div${part('SettingsRoot.options', '.AnXs9G_options')}
  > [data-slot-factory="settings.section.view"] > [data-slot="settings.section"]`
  const body = host ? `${rc2Section} > [data-slot-item][data-plugin^="@deepseek-ai/"]` : `${options} > [data-slot="settings.section"]`
  const outsidePlugin = host ? ':not(:where([data-plugin]:not([data-plugin^="@deepseek-ai/"]) *))' : ''
  const rc2General = '[data-slot="settings.general.item"]'
  const general = `${body} ${rc2General}`
  const theme = `${rc2Section} ${rc2General} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-theme"]`
  const row = host
    ? `${theme} div${host.part('FontSizeRow.row')}${outsidePlugin}`
    : `${general} > div${cssPart('row', 'LanguageRow.row', 'FontSizeRow.row', 'PermissionRow.row')}`

  // 工厂插槽内的行和按钮必须来自同一模块。缺少某行的选择器时，只撤下这一行的下拉识别。
  const display = '[data-slot="settings.general.group.display.item"]'
  const behavior = '[data-slot="settings.general.group.interaction.item"]'
  const rows = [
    [`${rc2General} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-locale"] > div${part('LanguageRow.row', '.CDP_Dq_row')}`, 'LanguageRow.selector'],
    [
      `${display} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-permission-presets"] > div${part('PermissionRow.row', '._1jfq5W_row')}`,
      'PermissionRow.selector'
    ],
    [
      `:is(${display},${behavior}) > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-chat"] > div${part('PreferenceRow.row', '.-TO4SG_row')}`,
      'PreferenceRow.selector'
    ],
    [
      `${behavior} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-conversation"] > div${part('EnterBehaviorRow.row', '.V68kMG_row')}`,
      'EnterBehaviorRow.selector'
    ],
    [
      `[data-slot="settings.general.group.updates.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-general"] > div${part('DesktopChannelRow.row', '.vXE6rG_row')}`,
      'DesktopChannelRow.selector'
    ]
  ]
  const rc2Row = `${rc2Section} :is(
  ${rows.map(([target]) => target).join(',\n  ')}
)`
  const rc5Portal = '._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"]'
  const rc2Portal = '._4xPJAW_surface.i9XceG_list.i9XceG_portal[data-menu-material][role="menu"]'
  const portal = host
    ? host.selector(`${host.part('MenuSurface.surface')}${host.part('Menu.list')}${host.part('Menu.portal')}[data-menu-material][role="menu"]`)
    : `:is(${rc5Portal}, ${rc2Portal})`
  /** 选项锚与脚本查询引用相同的行和触发键，独立退出缺失的组合。 */
  function selectionTarget(expanded: boolean) {
    if (!host) {
      const anchor = `:is(${row} > span._root_70kcw_1, ${rc2Row} > span.i9XceG_root)`
      const selectorButton = `button${cssPart('selector')}[aria-haspopup="menu"]`
      return expanded ? `${anchor}:has(> ${selectorButton}[aria-expanded="true"])` : `${anchor} > ${selectorButton}[aria-expanded]`
    }
    if (!portal) return ''
    const variants = rows.map(([target, selector]) => {
      const base = `${target} > span${host.part('Menu.root')}`
      const button = `button${host.part(selector)}[aria-haspopup="menu"]`
      return expanded ? `${base}:has(> ${button}[aria-expanded="true"])` : `${base} > ${button}[aria-expanded]`
    })
    return host.selector(`${rc2Section} :is(${variants.join(',')})`)
  }
  const openAnchor = selectionTarget(true)
  const query = selectionTarget(false)
  const trigger = host && !query ? host.part() : query
  const font = `${host ? `${row} >` : general} ${part('FontSizeRow.control', '._7qxJPq_control')}`
  const stepper = `${font} > ${part('FontSizeRow.stepper', '._7qxJPq_stepper')}`
  const arrows = `${stepper} > ${part('FontSizeRow.arrows', '._7qxJPq_arrows')} > button${part('FontSizeRow.arrow', '._7qxJPq_arrow')}`
  const expander = `${font} > button${part('FontSizeRow.expander', '._7qxJPq_expander')}`
  const fontActions = `:is(${arrows}, ${expander}[aria-controls])`
  const stacked = part('FontSizeRow.stacked', '._7qxJPq_stacked')
  const rc2Font = `${theme} ${stacked}${outsidePlugin}`
  const fontRows = host ? rc2Font : `${general} ${stacked}, ${rc2Font}`
  const fontFamily = part('FontFamilyRow.field', '.ySdeRa_field')
  const rc5Wrap = `${general} ${stacked} > span._wrap_14sgc_1${fontFamily}`
  const rc2Wrap = `${rc2Font} > span${part('Input.wrap', '.dqzJAG_wrap')}${fontFamily}`
  const fontWrap = host ? rc2Wrap : `:is(${rc5Wrap}, ${rc2Wrap})`
  const rc2Input = `${rc2Wrap} > input${part('Input.input', '.dqzJAG_input')}`
  const fontInput = host ? rc2Input : `:is(${rc5Wrap} > input._input_14sgc_25, ${rc2Input})`
  const fieldClass = part('Fields.field', '._field_181ew_3')
  const field = `${body} ${fieldClass}${outsidePlugin}`
  const subagentHelp = `[data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] > [data-slot="plugins.item"]
  > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-subagent"] ${part('SubagentLimitsFields.limits', '.MozPBa_limits')} > ${part('SubagentLimitsFields.limit', '.MozPBa_limit')}
  > ${part('Fields.field', '.uAHg4a_field')} > ${part('Fields.head', '.uAHg4a_head')} > ${part('Fields.labelGroup', '.uAHg4a_labelGroup')} > button${part('Fields.helpButton', '.uAHg4a_helpButton')}[aria-controls][aria-expanded]`
  // ConfigField 的 field 与 head 缺少编译证据，不能用 SettingsForm 的同名部位替代。
  const config = `div${cssPart('field', 'ConfigField.field')}:has(> div${cssPart('head', 'ConfigField.head')} > label[for])${outsidePlugin}`
  const modelOwner = host ? ':where([data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] *)' : ''
  const modelInput = `${part('ModelsSection.input', '.jrmgQW_input')}${modelOwner}${outsidePlugin}`
  const modelSelect = `select${modelInput}${part('ModelsSection.selectInput', '.jrmgQW_selectInput')}`
  const text = `${body} :is(${fieldClass}${outsidePlugin} > input${part('Fields.input', '._input_181ew_115')}:is([type="text"],[type="password"]), input${modelInput}:is([type="text"],[type="password"]),
  ${config} > :is(textarea,input[type="password"][autocomplete="new-password"])[id][aria-invalid])`
  const preferences = `div${cssPart('preferences', 'VoiceInput.preferences')}:has([data-voice-input-device])${outsidePlugin}`
  const sourceChoice = `[data-speech-provider] div${cssPart('sourceChoice', 'VoiceInput.sourceChoice')}${outsidePlugin}`
  const select = `${body} :is(${modelSelect}, ${config} > select[id][aria-invalid], [data-voice-input-device] select[id="voice-input-device"],
  ${preferences} > label > select, ${sourceChoice} > label > select):not([multiple],[size])${outsidePlugin}`
  const selection = `:is(${select}, ${trigger})`
  const face = `:is(${text}, ${selection})`
  const menu = host && !query ? host.part() : `${portal}[${menuFlag}]`
  const rc5Item = `${rc5Portal}[${menuFlag}] > ._viewport_70kcw_19 > ._itemWrap_70kcw_173 > button._item_70kcw_173[role="menuitem"]`
  const rc2Item = `${rc2Portal}[${menuFlag}] > .i9XceG_viewport > .i9XceG_itemWrap > button.i9XceG_item[role="menuitem"]`
  const item = host
    ? `${menu} > ${host.part('Menu.viewport')} > ${host.part('Menu.itemWrap')} > button${host.part('Menu.item')}[role="menuitem"]`
    : `:is(${rc5Item}, ${rc2Item})`
  const selected = host ? `${item}${host.part('Menu.selected')}` : `${rc5Item}._selected_70kcw_308, ${rc2Item}.i9XceG_selected`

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
  const searchLabel = host ? host.part() : `${body} [data-slot="settings.plugins.tab"] .qgYWUG_catalog > label.qgYWUG_search`
  const catalogSearch = `${searchLabel} > input[type="search"]`
  const interaction = `${options} [data-slot="settings.general.group.interaction.item"] > [data-plugin="@deepseek-ai/dsh-client-ui-shortcuts"]`
  const shortcuts = `:is(${general},${interaction}) > div${cssPart('setting', 'Reference.setting')}:has(> button[aria-keyshortcuts])`
  const saveFooter = `${body} div${cssPart('form', 'SettingsForm.form')}${outsidePlugin} > div${cssPart('footer', 'SettingsForm.footer')}`
  const settingsShortcutButton = `${shortcuts} > button[aria-keyshortcuts]`
  const settingsSaveButton = `${saveFooter} > button${cssPart('save', 'SettingsForm.save')}`
  const modelActions = `${body} :is(div${cssPart('editorActions', 'ModelsSection.editorActions')},span${cssPart('rowActions', 'ModelsSection.rowActions')})${modelOwner}${outsidePlugin}`
  const reasoningHead = `${rc2Section} [data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] div${cssPart('modelReasoningHead', 'ModelsSection.modelReasoningHead')}`
  const reasoningLabel = `${reasoningHead} > span${cssPart('modelReasoningLabel', 'ModelsSection.modelReasoningLabel')}`
  const reasoningHelp = `button${cssPart('helpButton', 'ModelsSection.helpButton')}[type="button"][aria-label]:only-child`
  const toggle = `button${part('Switch.switch', ':is(._switch_1ik0f_5,.PoE2lq_switch)')}[role="switch"]:is([aria-checked="true"],[aria-checked="false"])`
  const switchRow = cssPart('row', 'DeveloperToolsRow.row', 'UploadRow.row', 'ActionSettingsRow.row', 'PreviewSettingsRow.row')
  const toggleRow = `${body} :is(div${switchRow},div${cssPart('toggleRow', 'SubagentModelSelectionFields.toggleRow')},div${cssPart('modelReasoningHead', 'ModelsSection.modelReasoningHead')}):has(> ${toggle})${outsidePlugin}`
  const translation = host ? host.part() : `${body} div${cssPart('field')}:has(> select[id="cot-provider"])`
  const permission = `${general} > div${cssPart('row', 'PermissionRow.row')} > div${cssPart('rowText', 'PermissionRow.rowText')}`
  const bindings: SurfaceBindings = {
    'size.form': `${row}, ${rc2Row}, ${font}, ${fontRows}, ${shortcuts}, ${toggleRow}, ${field}, ${body} ${config}, ${saveFooter}, ${modelActions},
    ${body} :is(label,div):has(> ${modelInput}), ${body} [data-voice-input-device]${outsidePlugin}, ${body} ${preferences},
    ${body} ${sourceChoice}, ${translation}, ${searchLabel}`,
    'size.control': `${catalogSearch}, ${trigger}, ${stepper}, ${expander}, ${fontWrap}, ${fontInput}, ${toggleRow} > ${toggle},
    :is(${text}):not(textarea,input${modelInput}:is([type="password"],[autocomplete="new-password"])), ${select}, ${field} button${part('Fields.reset', '._reset_181ew_94')},
    ${body} ${config} > div${cssPart('head', 'ConfigField.head')} > button,
    ${translation} > select:not([multiple],[size]), ${translation} > div${cssPart('toolbar')} > button`,
    'size.touch': `${field} button${part('Fields.helpButton', '._helpButton_181ew_41')}, ${subagentHelp}`,
    'search.native-clear': catalogSearch,
    'control.palette': `${body}, ${rc2Row}, ${rc2Font}, ${menu}`,
    'field.chrome': `${face}, ${fontWrap}, ${stepper}`,
    'field.text': `${text}, ${fontWrap}, ${catalogSearch}`,
    'field.copy': fontInput,
    'field.copy.placeholder': `${fontInput}::placeholder`,
    'field.select': `${select}, ${trigger}, ${stepper}`,
    'field.select.native-chevron': `${body} ${modelSelect}:not([multiple],[size])`,
    'field.picker': select,
    'field.focus': `${selection}:focus, ${stepper}:focus-within`,
    'field.disabled': `${face}:disabled`,
    'field.invalid': `${face}[aria-invalid="true"]`,
    'field.error': `${field} > ${part('Fields.invalid', '._invalid_181ew_141')}, ${body} ${config} > [aria-invalid="true"] ~ [role="status"], ${permission} > div${cssPart('desc', 'PermissionRow.desc')}[role="alert"]`,
    'label.primary': `${stepper} > ${part('FontSizeRow.value', '._7qxJPq_value')}`,
    'label.secondary': `${font} > ${part('FontSizeRow.unit', '._7qxJPq_unit')}`,
    'label.reasoning': `${reasoningLabel}:has(> ${reasoningHelp})`,
    'disclosure.trigger': fontActions,
    'disclosure.trigger.hover': `${fontActions}:enabled:hover, ${trigger}:enabled:is(:hover,[aria-expanded="true"])`,
    'choice.option.hover': `${item}:enabled:not(${part('Menu.selected', '._selected_70kcw_308,.i9XceG_selected')},:active,[aria-disabled="true"]):hover`,
    'action.button.pressed': `${item}:enabled:not([aria-disabled="true"]):active`,
    'choice.option.selected': selected,
    'control.disabled': `${arrows}:disabled, ${item}:disabled`,
    // 菜单行沿用共用菜单的内描边，避免首末项的焦点轮廓被滚动区裁切。
    'control.focus': `${selection}:focus-visible, ${fontActions}:focus-visible`
  }

  const settingsMenuAnchorStyles = openAnchor
    ? `
@media (forced-colors: none) {
  html[data-windows-titlebar] body[data-dss-whale-scheme] ${openAnchor} {
    padding-block: ${extension}px;
    margin-block: ${-extension}px;
  }
}`
    : ''

  return {
    settingsFieldBindings: host?.bindings(bindings) ?? bindings,
    settingsMenuAnchorStyles,
    settingsSaveButton,
    settingsShortcutButton,
    syncSettingsSelectionMenus
  }
}

export const { settingsFieldBindings, settingsMenuAnchorStyles, settingsSaveButton, settingsShortcutButton, syncSettingsSelectionMenus } = createWhaleSettings()
