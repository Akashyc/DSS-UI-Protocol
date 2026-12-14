import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { selectionMenuGapPx } from '../../selection-menu.ts'

// rc.5 Win：Menu 将 anchor-name 放在 inline-flex span；body portal 及其翻转候选在锚盒外再留 4px。
// 仅伸展已展开设置单选的锚盒，用等量负外距保持按钮和整行原位；不触碰任何 portal 或菜单项。
const nativeGapPx = 4
const extension = selectionMenuGapPx - nativeGapPx
// 功能包的 CSS Module 名可为 _row_hash 或 scope_row；Menu 本身沿用本版公共组件哈希。
const cssPart = (name: string) => `:is([class*="_${name}_"],[class$="_${name}"],[class*="_${name} "])`
const options = '[role="dialog"][data-shortcut-modal="settings"] > div[class*="_options"]'
const body = `${options} > [data-slot="settings.section"]`
const general = `${body} [data-slot="settings.general.item"]`
const row = `${general} > div${cssPart('row')}`
const anchor = `${row} > span._root_70kcw_1`
const trigger = `${anchor} > button${cssPart('selector')}[aria-haspopup="menu"][aria-expanded]`
const font = `${general} ._7qxJPq_control`
const stepper = `${font} > ._7qxJPq_stepper`
const arrows = `${stepper} > ._7qxJPq_arrows > button._7qxJPq_arrow`
const fontActions = `:is(${arrows}, ${font} > button._7qxJPq_expander[aria-controls])`
const fontWrap = `${general} ._7qxJPq_stacked > span._wrap_14sgc_1.ySdeRa_field`
const fontInput = `${fontWrap} > input._input_14sgc_25`
const field = `${body} ._field_181ew_3`
const config = `div${cssPart('field')}:has(> div${cssPart('head')} > label[for])`
const text = `${body} :is(._field_181ew_3 > input._input_181ew_115:is([type="text"],[type="password"]), input.jrmgQW_input[type="text"]:not([autocomplete="new-password"]),
  ${config} > :is(textarea,input[type="password"][autocomplete="new-password"])[id][aria-invalid])`
const select = `${body} :is(select.jrmgQW_input.jrmgQW_selectInput, ${config} > select[id][aria-invalid], [data-voice-input-device] select[id="voice-input-device"],
  div${cssPart('preferences')}:has([data-voice-input-device]) > label > select, [data-speech-provider] div${cssPart('sourceChoice')} > label > select):not([multiple],[size])`
const face = `:is(${text}, ${select}, ${trigger})`
const menuFlag = 'data-dss-whale-settings-selection'
const portal = '._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"]'
const menu = `${portal}[${menuFlag}]`
const item = `${menu} > ._viewport_70kcw_19 > ._itemWrap_70kcw_173 > button._item_70kcw_173[role="menuitem"]`

// 门户在 body 下；用宿主写入的锚名认领，不从弹窗开启状态推断菜单归属。
export function syncSettingsSelectionMenus(root: HTMLElement, clear = false) {
  for (const panel of root.querySelectorAll<HTMLElement>(`:scope > :is(${portal}, [${menuFlag}])`)) {
    const name = panel.style.getPropertyValue('position-anchor')
    const owner =
      !clear &&
      name &&
      [...root.querySelectorAll<HTMLElement>(`${trigger}[aria-expanded="true"]`)].some(
        (button) => button.parentElement?.style.getPropertyValue('anchor-name') === name
      )
    panel.toggleAttribute(menuFlag, Boolean(owner))
  }
}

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
  'size.form': `${row}, ${font}, ${general} ._7qxJPq_stacked, ${shortcuts}, ${toggleRow}, ${field}, ${body} ${config}, ${saveFooter}, ${modelActions},
    ${body} :is(label,div):has(> .jrmgQW_input), ${body} [data-voice-input-device], ${body} div${cssPart('preferences')}:has([data-voice-input-device]),
    ${body} [data-speech-provider] div${cssPart('sourceChoice')}, ${translation}, ${searchLabel}`,
  'size.control': `${catalogSearch}, ${trigger}, ${stepper}, ${font} > button._7qxJPq_expander, ${fontWrap}, ${fontInput}, ${toggleRow} > ${toggle},
    :is(${text}):not(textarea), ${select}, ${field} button._reset_181ew_94,
    ${body} ${config} > div${cssPart('head')} > button,
    ${translation} > select:not([multiple],[size]), ${translation} > div${cssPart('toolbar')} > button`,
  'size.touch': `${field} button._helpButton_181ew_41`,
  'search.native-clear': catalogSearch,
  'field.system-focus': `${fontWrap}:focus-within, ${catalogSearch}:focus-visible`,
  'control.palette': `${body}, ${menu}`,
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
  'choice.option.hover': `${item}:enabled:not(._selected_70kcw_308,:active,[aria-disabled="true"]):hover`,
  'action.button.pressed': `${item}:enabled:not([aria-disabled="true"]):active`,
  'choice.option.selected': `${item}._selected_70kcw_308`,
  'control.disabled': `${arrows}:disabled, ${item}:disabled`,
  'control.focus': `${face}:focus-visible, ${fontActions}:focus-visible, ${item}:focus-visible`
}

export const settingsMenuAnchorStyles = `
@media (forced-colors: none) {
  html[data-windows-titlebar] body[data-dss-whale-scheme] ${anchor}:has(> button${cssPart('selector')}[aria-haspopup="menu"][aria-expanded="true"]) {
    padding-block: ${extension}px;
    margin-block: ${-extension}px;
  }
}`
