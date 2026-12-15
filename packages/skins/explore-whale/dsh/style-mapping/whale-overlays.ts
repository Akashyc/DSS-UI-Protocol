import type { HostBindings, SurfaceBindings } from '../../../../ui/index.ts'
import { whalePlaneTarget } from '../../explore-whale.ts'
import { whalePickerBindings, whalePresetTagBindings } from '../../whale-surfaces.ts'

// DSH 的插槽和独立浮层可能带有插件归属。只处理宿主，不向 DSS 或第三方的子树投影材质。
const foreign = ':is([data-plugin]:not([data-plugin^="@deepseek-ai/"]),[class^="dss-"],[class*=" dss-"])'
const scope = `:not(:where(${foreign},${foreign} *))`

/** 图鉴沿用固定标本。按宿主编译名装配时，缺少部位只停用相关分支，不扩大到插件子树。 */
export function createWhaleOverlays(host?: HostBindings) {
  const pickerPanel = host?.part('PickerPopover.panel') ?? '.Z17U9a_panel'
  // 优先用宿主语义标记，其他部位要求实际节点和同包样式同时匹配。
  const floatingSurfaces = [
    'aside[data-session-panel="overlay"]',
    'aside[data-files-navigator-mode="overlay"]',
    'section[data-files-search-settings][role="dialog"]',
    'div[data-document-zoom-controls][role="toolbar"]',
    `div${host?.part('FontNotice.panel') ?? '.eze_pW_panel'}[role="dialog"][aria-describedby]`, // 缺失字体详情
    'fieldset[data-install-registry]',
    'div[data-forge-review-status-float][role="group"]',
    'div[data-forge-change-status-menu][role="group"]',
    `section${host?.part('RecoveryCard.panel') ?? '.nAwbUW_panel'}[aria-label][tabindex="-1"]`, // 中断会话恢复
    // 普通悬停提示有独立的反色文字。仅主题详情、变更预览与媒体预览使用面板配色。
    host
      ? `div${host.part('HoverCard.card')}:is(${host.part('HoverCard.surfaceTheme')},${host.part('HoverCard.preview')},${host.part('HoverCard.media')})`
      : 'div.KGxpjW_card:is(.KGxpjW_surfaceTheme,.KGxpjW_preview,.KGxpjW_media)',
    'nav > div[role="tooltip"][style*="--turn-preview-center"]',
    'span[data-role-kind] [role="tooltip"]',
    `div${host?.part('Editor.playbackControls') ?? '._5hIrkG_playbackControls'}[role="toolbar"][data-visible]`,
    host ? `div[role="status"]${host.part('DirectoryBrowser.loadingFloat')}` : 'div[role="status"]:is(._3zXc5G_loadingFloat,[class*="_loadingFloat_"])',
    // 使用菜单材质但未经过 MenuSurface 的用量、上下文、计划和日程浮层。
    `div${host?.part('StatDialog.panel') ?? '.xXe6ja_panel'}[role="dialog"]`,
    `div${host?.part('ContextMeter.panel') ?? '.A6Bq1a_panel'}[role="dialog"]`,
    `ul${host?.part('ScheduleCatalogAction.menu') ?? '.Luqt-a_menu'}[aria-label]`,
    `div${pickerPanel}[role="dialog"]`,
    `div${host?.part('TaskMenu.list') ?? '.js5r2G_list'}[role="menu"]`
  ]

  const surfaces = [...floatingSurfaces, 'section[data-testid="todo-panel"]']

  // 这些底板由宿主的伪元素绘制。滤镜只落在底板，避免改变内容区的定位参照。
  const plates = [
    `[data-queue-dock] > div${host?.part('QueueDock.panel') ?? '.F07MqG_panel'}`,
    'section[data-cordis-panel]',
    `[data-goal-bar] > div${host?.part('GoalBar.bar') ?? '.Gc24Bq_bar'}`,
    `:is([data-forge-creation],[data-forge-missing]) > section${host?.part('WorktreeProgress.card') ?? '.n75qPq_card'}`,
    // 时间线使用宿主直接声明的全局类，未经过 CSS 模块编译。
    'section.timeline-dock > div.timeline-dock-bar[data-status]',
    'form.timeline-annotation-editor[aria-busy]'
  ]
  const requestTip = 'button[data-request-run-index][data-label][aria-pressed]'

  // MenuSurface 只取首个材质子节点，保留 Darwin 单独挂载的 data-menu-backing。
  const menu = `div[data-menu-material="translucent"]${host?.part('MenuSurface.surface') ?? ':is(._surface_1w4el_1,._4xPJAW_surface)'}`
  const material = `div[aria-hidden="true"]:first-child${host?.part('MenuSurface.material') ?? ':is(._material_1w4el_21,._4xPJAW_material)'}`
  const heading = `${menu} [data-menu-group] > [data-menu-group-heading]${scope}`

  // 只倾斜可见外壳。菜单背板、装饰层和正文随外壳移动，停靠卡片、全屏预览与遮罩不接入。
  const floats = [
    ...floatingSurfaces,
    `${menu}:not([data-menu-material="translucent"] *)`,
    'section[data-cordis-panel]',
    '[data-dockkit-float]',
    'form.timeline-annotation-editor[aria-busy]',
    `section${host?.part('FloatLayer.panel') ?? '.KrldvW_panel'}[aria-busy]:has(> div${host?.part('FloatLayer.surface') ?? '.KrldvW_surface'})`,
    `div${host?.part('HoverCard.card') ?? '.KGxpjW_card'}`,
    `span${host?.part('Tooltip.bubble') ?? '.eHXGia_bubble'}[role="tooltip"][data-side]`,
    `div${host?.part('Toast.toast') ?? '.IeL-4W_toast'}[role="alert"]`
  ]
  const floatPanel = `:is(${floats.join(',')})${scope}${whalePlaneTarget}`

  // 任务编辑器也会单独挂在任务页签里。保留宿主的托管禁用态和行高。
  const calendar = `div${pickerPanel}${host?.part('DatePicker.calendar') ?? '.TlO7Ga_calendar'}[role="dialog"]${scope}`
  const clock = `div${pickerPanel}${host?.part('ClockPicker.clock') ?? '.wS8JCq_clock'}[role="dialog"]${scope}`
  const picker = whalePickerBindings(calendar, clock, `${calendar} button${host?.part('DatePicker.nav') ?? '.TlO7Ga_nav'}`)
  const task = `aside${host?.part('TaskManagerPage.detail') ?? '.olCj9W_detail'}${scope}`
  const editor = `${task} fieldset${host?.part('TaskManagerPage.taskEditor') ?? '.olCj9W_taskEditor'}`
  const preset = `li${host?.part('AgentPresetSection.card') ?? '.Wsg8iW_card'}[data-agent-preset-id]${scope}`
  const presetMain = `${preset} > button${host?.part('AgentPresetSection.cardMain') ?? '.Wsg8iW_cardMain'}`
  const presetHead = host?.part('AgentPresetSection.cardHead') ?? '.Wsg8iW_cardHead'
  const presetIdentity = host?.part('AgentPresetSection.cardIdentity') ?? '.Wsg8iW_cardIdentity'
  const presetTag = `span${presetHead} > span${presetIdentity} > span${host?.part('Tag.tag') ?? '.FywRda_tag'}`
  const broken = host?.part('AgentPresetSection.cardBroken') ?? '.Wsg8iW_cardBroken'
  const failure = `${preset}${broken} ${host?.part('AgentPresetSection.brokenBadge') ?? '.Wsg8iW_brokenBadge'}`

  const recorder = host?.part('Reference.recorder') ?? '.St8tea_recorder'
  const invalid = host?.part('Reference.invalid') ?? '.St8tea_invalid'
  const invalidRecorder = `[role="dialog"][data-shortcut-modal="shortcuts"] button${recorder}${invalid}${scope}`
  // 普通弹窗的面板、阴影与折角共用同一范围。设置窗口单独装配，遮罩保持原样。
  const mask = `div${host?.part('Modal.root') ?? '.YND1Ca_root'}[role="presentation"] > div${host?.part('Modal.mask') ?? '.YND1Ca_mask'}[aria-hidden="true"]`
  const dialog = `div${host?.part('Modal.dialog') ?? '.YND1Ca_dialog'}[role="dialog"][aria-modal="true"]:not([data-shortcut-modal="settings"])`
  const modal = `${mask} + ${dialog}${scope}`
  const ordinaryDialog = host
    ? modal
    : `${modal},
  ._mask_1ytzq_18 + ._dialog_1ytzq_33[aria-modal="true"]:not([data-shortcut-modal="settings"])${scope}`

  const backing = host?.part('MenuSurface.backing') ?? '._4xPJAW_backing'
  // 任务页签与编辑器的外框和状态使用不同部位。编辑器托管条件缺失时整条禁用规则退出。
  const row = host?.part('TaskManagerPage.row') ?? '.olCj9W_row'
  const recommendation = host?.part('TaskManagerPage.recommendation') ?? '.olCj9W_recommendation'
  const filterTab = host?.part('TaskManagerPage.filterTab') ?? '.olCj9W_filterTab'
  const face = host?.part('TaskManagerPage.ruleValueFace') ?? '.olCj9W_ruleValueFace'
  const trigger = host?.part('TaskManagerPage.pickerTrigger') ?? '.olCj9W_pickerTrigger'
  const run = host?.part('TaskManagerPage.nextRun') ?? '.olCj9W_nextRun'
  const notice = host?.part('TaskManagerPage.saveNotice') ?? '.olCj9W_saveNotice'
  const field = host?.part('TaskManagerPage.editorField') ?? '.olCj9W_editorField'
  const tabBody = host?.part('TaskManagerPage.tabBody') ?? '.olCj9W_tabBody'
  const empty = host?.part('TaskManagerPage.empty') ?? '.olCj9W_empty'
  const held = host?.part('TaskManagerPage.editorHeld') ?? '.olCj9W_editorHeld'
  const value = host?.part('TaskManagerPage.ruleValue') ?? '.olCj9W_ruleValue'
  const input = host?.part('TaskManagerPage.ruleInput') ?? '.olCj9W_ruleInput'
  const whalePanelBindings: SurfaceBindings = {
    ...picker,
    ...whalePresetTagBindings(presetMain, presetTag),
    'control.palette': invalidRecorder,
    'field.invalid': invalidRecorder,
    'field.error': invalidRecorder,
    'material.elevation': ordinaryDialog,
    'popover.elevation': ordinaryDialog,
    'panel.edge': `${picker['panel.edge']}, ${ordinaryDialog}, ${menu}${scope}, div[data-menu-backing]${backing}${scope},
    div[data-document-zoom-controls][role="toolbar"]${scope}, ${editor} ${host?.part('TaskManagerPage.ruleRows') ?? '.olCj9W_ruleRows'}, ${preset}`,
    'control.edge': `${picker['control.edge']}, ${failure},
    [data-testid="task-manager-page"] :is(${row},${recommendation},${filterTab})${scope},
    ${editor} :is(${face},button${trigger})`,
    'label.secondary': `${picker['label.secondary']}, ${task} :is(${run},${notice}), ${editor} ${field} > h3,
    ${tabBody}${scope} ${empty}[role="status"] > :is(h2,h3)`,
    'label.disabled': `${editor}:not(${held}) :is(button${value},button${input}):disabled`,
    'control.danger-ink': failure,
    'status.error.surface': failure
  }

  const whaleOverlayBindings: SurfaceBindings = {
    'overlay.surface': `:is(${surfaces.join(',')})${scope}, :is(${plates.join(',')})${scope}::before, ${requestTip}${scope}::after`,
    'overlay.plane': `${floatPanel}, ${requestTip}${scope}::after`,
    'overlay.menu-backing': `${menu} > ${material}${scope}`,
    'menu.frame': `${menu}${host?.part('Menu.list') ?? ':is(._surface_1w4el_1._list_70kcw_7,._4xPJAW_surface.i9XceG_list)'}${scope}`,
    'menu.frame.child': `${menu}${host?.part('Menu.submenu') ?? ':is(._surface_1w4el_1._submenu_70kcw_8,._4xPJAW_surface.i9XceG_submenu)'}${scope}`,
    'menu.group.heading': heading,
    'menu.group.stuck': `${heading}[data-stuck]`,
    'overlay.modal': modal,
    'modal.frame': ordinaryDialog
  }

  return {
    whalePanelBindings: host ? host.bindings(whalePanelBindings) : whalePanelBindings,
    whaleOverlayBindings: host ? host.bindings(whaleOverlayBindings) : whaleOverlayBindings
  }
}

export const { whalePanelBindings, whaleOverlayBindings } = createWhaleOverlays()
