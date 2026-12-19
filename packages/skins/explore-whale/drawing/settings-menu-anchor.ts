import type { DrawingTargets, SurfaceBindings } from '../../../ui/index.ts'
import { selectionMenuGapPx } from '../selection-menu.ts'

// 宿主在锚盒外再留 4px。
const extension = selectionMenuGapPx - 4
const menuFlag = 'data-dss-whale-settings-selection'

/** 透视后的滚动容器会让 CSS 锚点偏移。用按钮的视口矩形作同名锚，仍由宿主决定对齐、翻转和避让。 */
function projectSelectionAnchor(panel: HTMLElement, button: HTMLElement, name: string) {
  const anchor = panel.ownerDocument.createElement('span')
  anchor.style.cssText = 'position:fixed;pointer-events:none'
  anchor.style.setProperty('anchor-name', name)
  const place = () => {
    const { left, top, width, height } = button.getBoundingClientRect()
    anchor.style.left = `${left}px`
    anchor.style.top = `${top - extension}px`
    anchor.style.width = `${width}px`
    anchor.style.height = `${height + 2 * extension}px`
  }
  place()
  panel.before(anchor)
  const dialog = button.closest('[role="dialog"]')!
  const sizes = new ResizeObserver(place)
  sizes.observe(button)
  sizes.observe(dialog)
  // 只在菜单打开时观察窗面变换和使透视暂停的子浮层。二者都不一定改变布局尺寸。
  const projection = new MutationObserver((records) => {
    if (records.some(({ target, attributeName }) => target === dialog || attributeName !== 'style')) place()
  })
  projection.observe(dialog, {
    subtree: true,
    childList: true,
    attributeFilter: ['style', 'data-fullscreen', 'aria-modal', 'data-side', 'data-portal', 'popover', 'hidden', 'data-dss-whale-viewport-fixed']
  })
  // 视口锚不受设置滚动区裁切，需让它跟随原按钮的可见性，保留宿主自动隐藏菜单的行为。
  const visibility = new IntersectionObserver(([entry]) => {
    anchor.style.visibility = entry?.isIntersecting ? '' : 'hidden'
  })
  visibility.observe(button)
  dialog.addEventListener('scroll', place, true)
  window.addEventListener('resize', place)
  return {
    button,
    place,
    dispose() {
      sizes.disconnect()
      projection.disconnect()
      visibility.disconnect()
      dialog.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
      anchor.remove()
    }
  }
}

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
  const triggers = fields.map(
    ([target, selector]) => `${target} > span${host.part('Menu.root')} > button${host.part(selector)}[aria-haspopup="menu"][aria-expanded]`
  )
  const query = portal && host.selector(`${section} :is(${triggers.join(',')})`)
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

  const anchors = new Map<HTMLElement, ReturnType<typeof projectSelectionAnchor>>()
  function syncSettingsSelectionMenus(root: HTMLElement, clear = false) {
    if (!query || !portal) return
    const panels = root.querySelectorAll<HTMLElement>(`:scope > ${portal}`)
    for (const panel of new Set([...anchors.keys(), ...panels])) {
      const name = panel.style.getPropertyValue('position-anchor')
      const button =
        !clear && name && panel.parentElement === root && panel.matches(portal)
          ? [...root.querySelectorAll<HTMLElement>(`${query}[aria-expanded="true"]`)].find(
              (node) => node.parentElement?.style.getPropertyValue('anchor-name') === name
            )
          : undefined
      const previous = anchors.get(panel)
      if (previous?.button === button) {
        previous?.place()
        continue
      }
      previous?.dispose()
      panel.toggleAttribute(menuFlag, Boolean(button))
      if (button) anchors.set(panel, projectSelectionAnchor(panel, button, name))
      else anchors.delete(panel)
    }
  }

  // 设置目录搜索和带固定 ID 的翻译入口没有对应结构。

  const interaction = `${options} [data-slot="settings.general.group.interaction.item"] > [data-plugin="@deepseek-ai/dsh-client-ui-shortcuts"]`
  const shortcuts = `:is(${general},${interaction}) > div${host.part('Reference.setting')}:has(> button[aria-keyshortcuts])`
  const form = `:is(${body},[data-preview-pane] [data-slot="main"]) div${host.part('SettingsForm.form')}${outsidePlugin}`
  const saveFooter = `${form} > div${host.part('SettingsForm.footer')}`
  const fieldHead = `${form} ${host.part('fields.field')} > ${host.part('fields.head')}`
  const resetButton = `button${host.part('fields.reset')}`
  const importRow = `${body} [data-slot="settings.general.group.data.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-deepseek-chat-import"] > div`
  const settingsOutlineButton = `:is(${shortcuts} > button[aria-keyshortcuts], ${importRow} > button[type="button"])`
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
    'size.form': `${row}, ${rows}, ${font}, ${fontRows}, ${shortcuts}, ${importRow}, ${toggleRow}, ${field}, ${body} ${config}, ${saveFooter}, ${modelActions},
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

  return {
    settingsFieldBindings: host.bindings(bindings),
    settingsSaveButton,
    settingsResetButton: `${fieldHead} ${resetButton}`,
    overrideTag: `${fieldHead} span${host.part('Tag.tag')}[data-tone="neutral"]:has(+ ${resetButton})`,
    settingsOutlineButton,
    syncSettingsSelectionMenus
  }
}
