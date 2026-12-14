import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { selectionMenuGapPx } from '../../selection-menu.ts'

// 两版 Windows 宿主都将 anchor-name 放在 inline-flex span，菜单定位及其翻转候选在锚盒外再留 4px。
// 仅伸展已展开设置单选的锚盒，用等量负外距保持按钮和整行原位；不触碰任何 portal 或菜单项。
const nativeGapPx = 4
const extension = selectionMenuGapPx - nativeGapPx
// 功能包的 CSS Module 名可为 _row_hash 或 scope_row。
const cssPart = (name: string) => `:is([class*="_${name}_"],[class$="_${name}"],[class*="_${name} "])`
const options = '[role="dialog"][data-shortcut-modal="settings"] > div[class*="_options"]'
const body = `${options} > [data-slot="settings.section"]`
const general = `${body} [data-slot="settings.general.item"]`
const row = `${general} > div${cssPart('row')}`
// rc.2 的单选和字体经过设置工厂插槽。只认领这些内置条目，其他设置字段沿用各自的入口。
const rc2Section = `[role="dialog"][data-shortcut-modal="settings"] > div.AnXs9G_options
  > [data-slot-factory="settings.section.view"] > [data-slot="settings.section"]`
const rc2General = '[data-slot="settings.general.item"]'
const display = '[data-slot="settings.general.group.display.item"]'
const behavior = '[data-slot="settings.general.group.interaction.item"]'
const rc2Row = `${rc2Section} :is(
  ${rc2General} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-locale"] > div.CDP_Dq_row,
  ${display} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-permission-presets"] > div._1jfq5W_row,
  :is(${display},${behavior}) > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-chat"] > div.-TO4SG_row,
  ${behavior} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-conversation"] > div.V68kMG_row,
  [data-slot="settings.general.group.updates.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-general"] > div.vXE6rG_row
)`
const anchor = `:is(${row} > span._root_70kcw_1, ${rc2Row} > span.i9XceG_root)`
const selectorButton = `button${cssPart('selector')}[aria-haspopup="menu"]`
const trigger = `${anchor} > ${selectorButton}[aria-expanded]`
const font = `${general} ._7qxJPq_control`
const stepper = `${font} > ._7qxJPq_stepper`
const arrows = `${stepper} > ._7qxJPq_arrows > button._7qxJPq_arrow`
const fontActions = `:is(${arrows}, ${font} > button._7qxJPq_expander[aria-controls])`
const rc2Font = `${rc2Section} ${rc2General} > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-theme"] ._7qxJPq_stacked`
const rc5Wrap = `${general} ._7qxJPq_stacked > span._wrap_14sgc_1.ySdeRa_field`
const rc2Wrap = `${rc2Font} > span.dqzJAG_wrap.ySdeRa_field`
const fontWrap = `:is(${rc5Wrap}, ${rc2Wrap})`
const fontInput = `:is(${rc5Wrap} > input._input_14sgc_25, ${rc2Wrap} > input.dqzJAG_input)`
const field = `${body} ._field_181ew_3`
const subagentHelp = `[data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] > [data-slot="plugins.item"]
  > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-subagent"] .MozPBa_limits > .MozPBa_limit
  > .uAHg4a_field > .uAHg4a_head > .uAHg4a_labelGroup > button.uAHg4a_helpButton[aria-controls][aria-expanded]`
const config = `div${cssPart('field')}:has(> div${cssPart('head')} > label[for])`
const text = `${body} :is(._field_181ew_3 > input._input_181ew_115:is([type="text"],[type="password"]), input.jrmgQW_input[type="text"]:not([autocomplete="new-password"]),
  ${config} > :is(textarea,input[type="password"][autocomplete="new-password"])[id][aria-invalid])`
const select = `${body} :is(select.jrmgQW_input.jrmgQW_selectInput, ${config} > select[id][aria-invalid], [data-voice-input-device] select[id="voice-input-device"],
  div${cssPart('preferences')}:has([data-voice-input-device]) > label > select, [data-speech-provider] div${cssPart('sourceChoice')} > label > select):not([multiple],[size])`
const face = `:is(${text}, ${select}, ${trigger})`
const menuFlag = 'data-dss-whale-settings-selection'
const rc5Portal = '._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"]'
const rc2Portal = '._4xPJAW_surface.i9XceG_list.i9XceG_portal[data-menu-material][role="menu"]'
const portal = `:is(${rc5Portal}, ${rc2Portal})`
const menu = `${portal}[${menuFlag}]`
const rc5Item = `${rc5Portal}[${menuFlag}] > ._viewport_70kcw_19 > ._itemWrap_70kcw_173 > button._item_70kcw_173[role="menuitem"]`
const rc2Item = `${rc2Portal}[${menuFlag}] > .i9XceG_viewport > .i9XceG_itemWrap > button.i9XceG_item[role="menuitem"]`
const item = `:is(${rc5Item}, ${rc2Item})`

// 门户在 body 下；用宿主写入的锚名认领，不从弹窗开启状态推断菜单归属。
export function syncSettingsSelectionMenus(root: HTMLElement, clear = false) {
  for (const panel of root.querySelectorAll<HTMLElement>(`:scope > :is(${portal}, [${menuFlag}])`)) {
    const name = panel.style.getPropertyValue('position-anchor')
    const owner =
      !clear &&
      name &&
      panel.matches(portal) &&
      [...root.querySelectorAll<HTMLElement>(`${trigger}[aria-expanded="true"]`)].some(
        (button) => button.parentElement?.style.getPropertyValue('anchor-name') === name
      )
    panel.toggleAttribute(menuFlag, Boolean(owner))
  }
}

// rc.2 未提供此目录插槽，插件市场搜索框由市场自行管理。
const searchLabel = `${body} [data-slot="settings.plugins.tab"] .qgYWUG_catalog > label.qgYWUG_search`
const catalogSearch = `${searchLabel} > input[type="search"]`
// 0.3.0-rc.1 在设置区与交互分组内都增加了插件容器。只认领快捷键插件提供的设置行。
const interaction = `${options} [data-slot="settings.general.group.interaction.item"] > [data-plugin="@deepseek-ai/dsh-client-ui-shortcuts"]`
const shortcuts = `:is(${general},${interaction}) > div${cssPart('setting')}:has(> button[aria-keyshortcuts])`
const saveFooter = `${body} div${cssPart('form')} > div${cssPart('footer')}`
export const settingsShortcutButton = `${shortcuts} > button[aria-keyshortcuts]`
export const settingsSaveButton = `${saveFooter} > button${cssPart('save')}`
const modelActions = `${body} :is(div${cssPart('editorActions')},span${cssPart('rowActions')})`
const toggle = 'button:is(._switch_1ik0f_5,.PoE2lq_switch)[role="switch"]:is([aria-checked="true"],[aria-checked="false"])'
const toggleRow = `${body} :is(div${cssPart('row')},div${cssPart('toggleRow')},div${cssPart('modelReasoningHead')}):has(> ${toggle})`
const translation = `${body} div${cssPart('field')}:has(> select[id="cot-provider"])`
export const settingsFieldBindings: SurfaceBindings = {
  'size.form': `${row}, ${rc2Row}, ${font}, ${general} ._7qxJPq_stacked, ${rc2Font}, ${shortcuts}, ${toggleRow}, ${field}, ${body} ${config}, ${saveFooter}, ${modelActions},
    ${body} :is(label,div):has(> .jrmgQW_input), ${body} [data-voice-input-device], ${body} div${cssPart('preferences')}:has([data-voice-input-device]),
    ${body} [data-speech-provider] div${cssPart('sourceChoice')}, ${translation}, ${searchLabel}`,
  'size.control': `${catalogSearch}, ${trigger}, ${stepper}, ${font} > button._7qxJPq_expander, ${fontWrap}, ${fontInput}, ${toggleRow} > ${toggle},
    :is(${text}):not(textarea), ${select}, ${field} button._reset_181ew_94,
    ${body} ${config} > div${cssPart('head')} > button,
    ${translation} > select:not([multiple],[size]), ${translation} > div${cssPart('toolbar')} > button`,
  'size.touch': `${field} button._helpButton_181ew_41, ${subagentHelp}`,
  'search.native-clear': catalogSearch,
  'field.system-focus': `${fontWrap}:focus-within, ${catalogSearch}:focus-visible`,
  'control.palette': `${body}, ${rc2Row}, ${rc2Font}, ${menu}`,
  'field.chrome': `${face}, ${fontWrap}, ${stepper}`,
  'field.text': `${text}, ${fontWrap}`,
  'field.copy': fontInput,
  'field.copy.placeholder': `${fontInput}::placeholder`,
  'field.select': `${select}, ${trigger}, ${stepper}`,
  'field.select.native-chevron': `${body} select.jrmgQW_input.jrmgQW_selectInput:not([multiple],[size])`,
  'field.picker': select,
  'field.focus': `${face}:focus, ${fontWrap}:focus-within, ${stepper}:focus-within, ${catalogSearch}:focus-visible`,
  'field.disabled': `${face}:disabled`,
  'field.invalid': `${face}[aria-invalid="true"]`,
  'field.error': `${field} > ._invalid_181ew_141, ${body} ${config} > [aria-invalid="true"] ~ [role="status"], ${row} > div${cssPart('rowText')} > div${cssPart('desc')}[role="alert"]`,
  'label.primary': `${stepper} > ._7qxJPq_value`,
  'label.secondary': `${font} > ._7qxJPq_unit`,
  'disclosure.trigger': fontActions,
  'disclosure.trigger.hover': `${fontActions}:enabled:hover, ${trigger}:enabled:is(:hover,[aria-expanded="true"])`,
  'choice.option.hover': `${item}:enabled:not(._selected_70kcw_308,.i9XceG_selected,:active,[aria-disabled="true"]):hover`,
  'action.button.pressed': `${item}:enabled:not([aria-disabled="true"]):active`,
  'choice.option.selected': `${rc5Item}._selected_70kcw_308, ${rc2Item}.i9XceG_selected`,
  'control.disabled': `${arrows}:disabled, ${item}:disabled`,
  // 菜单行沿用共用菜单的内描边，避免首末项的焦点轮廓被滚动区裁切。
  'control.focus': `${face}:focus-visible, ${fontActions}:focus-visible`
}

export const settingsMenuAnchorStyles = `
@media (forced-colors: none) {
  html[data-windows-titlebar] body[data-dss-whale-scheme] ${anchor}:has(> ${selectorButton}[aria-expanded="true"]) {
    padding-block: ${extension}px;
    margin-block: ${-extension}px;
  }
}`
