import type { DrawingTargets, SurfaceBindings } from '../../../ui/index.ts'
import { whalePlaneTarget } from '../material.ts'
import { whalePickerBindings, whalePresetTagBindings } from '../whale-surfaces.ts'

// DSH 的插槽和独立浮层可能带有插件归属。只处理宿主，不向 DSS 或第三方的子树投影材质。
const foreign = ':is([data-plugin]:not([data-plugin^="@deepseek-ai/"]),[class^="dss-"],[class*=" dss-"])'
const scope = `:not(:where(${foreign},${foreign} *))`

/** 缺少部位只停用相关分支，不扩大到插件子树。 */
export function createWhaleOverlays(host: DrawingTargets) {
  const pickerPanel = host.part('PickerPopover.panel')
  // 优先用宿主语义标记，其他部位要求实际节点和同包样式同时匹配。
  const floatingSurfaces = [
    'aside[data-session-panel="overlay"]',
    'aside[data-files-navigator-mode="overlay"]',
    'section[data-files-search-settings][role="dialog"]',
    `div${host.part('WarningNotice.panel')}[role="dialog"][aria-describedby]`, // 文档预览警告详情
    'fieldset[data-install-registry]',
    'div[data-forge-review-status-float][role="group"]',
    'div[data-forge-change-status-menu][role="group"]',
    `section${host.part('RecoveryCard.panel')}[aria-label][tabindex="-1"]`, // 中断会话恢复
    // 普通悬停提示有独立的反色文字。仅主题详情、变更预览与媒体预览使用面板配色。
    `div${host.part('HoverCard.card')}:is(${host.part('HoverCard.surfaceTheme')},${host.part('HoverCard.preview')},${host.part('HoverCard.media')})`,
    'nav > div[role="tooltip"][style*="--turn-preview-center"]',
    'span[data-role-kind] [role="tooltip"]',
    `div${host.part('Editor.playbackControls')}[role="toolbar"][data-visible]`,
    `div[role="status"]${host.part('DirectoryBrowser.loadingFloat')}`,
    // 使用菜单材质但未经过 MenuSurface 的用量、上下文、计划和日程浮层。
    `div${host.part('StatDialog.panel')}[role="dialog"]`,
    `div${host.part('ContextMeter.panel')}[role="dialog"]`,
    `ul${host.part('ScheduleCatalogAction.menu')}[aria-label]`,
    `div${pickerPanel}[role="dialog"]`,
    `div${host.part('TaskMenu.list')}[role="menu"]`
  ]

  const zoom = 'div[data-document-zoom-controls][role="toolbar"]'
  const surfaces = [...floatingSurfaces, zoom, 'section[data-testid="todo-panel"]']

  // 这些底板由宿主的伪元素绘制。滤镜只落在底板，避免改变内容区的定位参照。
  const plates = [
    `[data-queue-dock] > div${host.part('QueueDock.panel')}`,
    'section[data-cordis-panel]',
    `[data-goal-bar] > div${host.part('GoalBar.bar')}`,
    `:is([data-forge-creation],[data-forge-missing]) > section${host.part('WorktreeProgress.card')}`,
    // 时间线使用宿主直接声明的全局类，未经过 CSS 模块编译。
    'section.timeline-dock > div.timeline-dock-bar[data-status]',
    'form.timeline-annotation-editor[aria-busy]'
  ]
  const requestTip = 'button[data-request-run-index][data-label][aria-pressed]'

  // MenuSurface 只取首个材质子节点，保留 Darwin 单独挂载的 data-menu-backing。
  const menu = `div[data-menu-material="translucent"]${host.part('MenuSurface.surface')}`
  const material = `div[aria-hidden="true"]:first-child${host.part('MenuSurface.material')}`
  const heading = `${menu} [data-menu-group] > [data-menu-group-heading]${scope}`

  // 只倾斜可见外壳。菜单背板、装饰层和正文随外壳移动，停靠卡片、全屏预览与遮罩不接入。
  const floats = [
    ...floatingSurfaces,
    `${menu}:not([data-menu-material="translucent"] *)`,
    'section[data-cordis-panel]',
    '[data-dockkit-float]',
    'form.timeline-annotation-editor[aria-busy]',

    `div${host.part('HoverCard.card')}`,
    `span${host.part('Tooltip.bubble')}[role="tooltip"][data-side]`
  ]
  const floating = `:is(${floats.join(',')})${scope}`
  const floatPanel = `${floating}${whalePlaneTarget}`

  // 任务编辑器也会单独挂在任务页签里。保留宿主的托管禁用态和行高。
  const calendar = `div${pickerPanel}${host.part('DatePicker.calendar')}[role="dialog"]${scope}`
  const clock = `div${pickerPanel}${host.part('ClockPicker.clock')}[role="dialog"]${scope}`
  const picker = whalePickerBindings(calendar, clock, `${calendar} button${host.part('DatePicker.nav')}`)
  const task = `aside${host.part('TaskManagerPage.detail')}${scope}`
  const editor = `${task} fieldset${host.part('TaskManagerPage.taskEditor')}`
  const preset = `li${host.part('AgentPresetSection.card')}[data-agent-preset-id]${scope}`
  const presetMain = `${preset} > button${host.part('AgentPresetSection.cardMain')}`
  const presetHead = host.part('AgentPresetSection.cardHead')
  const presetIdentity = host.part('AgentPresetSection.cardIdentity')
  const presetTag = `span${presetHead} > span${presetIdentity} > span${host.part('Tag.tag')}`
  const broken = host.part('AgentPresetSection.cardBroken')
  const failure = `${preset}${broken} ${host.part('AgentPresetSection.brokenBadge')}`

  const recorder = host.part('Reference.recorder')
  const invalid = host.part('Reference.invalid')
  const invalidRecorder = `[role="dialog"][data-shortcut-modal="shortcuts"] button${recorder}${invalid}${scope}`
  // 普通弹窗的面板、阴影与折角共用同一范围。设置窗口单独装配，遮罩保持原样。
  const mask = `div${host.part('Modal.root')}[role="presentation"] > div${host.part('Modal.mask')}[aria-hidden="true"]`
  const dialog = `div${host.part('Modal.dialog')}[role="dialog"][aria-modal="true"]:not([data-shortcut-modal="settings"])`
  const modal = `${mask} + ${dialog}${scope}`
  const ordinaryDialog = modal
  // 仅限定宿主保留了标题、正文和独立底栏的普通弹窗。
  const content = host.part('Modal.content')
  const body = host.part('Modal.body')
  const headed = `${modal}:has(> ${content}:first-child + ${host.part('Modal.footer')}:last-child):has(> ${content} > ${host.part('Modal.header')}:first-child + ${body}:last-child):has(> ${content} > ${host.part('Modal.header')} > h2)`

  const backing = host.part('MenuSurface.backing')
  // 任务页签与编辑器的外框和状态使用不同部位。编辑器托管条件缺失时整条禁用规则退出。
  const row = host.part('TaskManagerPage.row')
  const recommendation = host.part('TaskManagerPage.recommendation')
  const filterTab = host.part('TaskManagerPage.filterTab')
  const face = host.part('TaskManagerPage.ruleValueFace')
  const trigger = host.part('TaskManagerPage.pickerTrigger')
  const run = host.part('TaskManagerPage.nextRun')
  const notice = host.part('TaskManagerPage.saveNotice')
  const field = host.part('TaskManagerPage.editorField')
  const tabBody = host.part('TaskManagerPage.tabBody')
  const empty = host.part('TaskManagerPage.empty')
  const held = host.part('TaskManagerPage.editorHeld')
  const value = host.part('TaskManagerPage.ruleValue')
  const input = host.part('TaskManagerPage.ruleInput')
  const whalePanelBindings: SurfaceBindings = {
    ...picker,
    ...whalePresetTagBindings(presetMain, presetTag),
    'control.palette': invalidRecorder,
    'zoom.action': `${zoom}${scope} button${host.part('Button.button')}`,
    'field.invalid': invalidRecorder,
    'field.error': invalidRecorder,
    'material.elevation': ordinaryDialog,
    'popover.elevation': ordinaryDialog,
    'panel.edge': `${picker['panel.edge']}, ${ordinaryDialog}, ${menu}${scope}, div[data-menu-backing]${backing}${scope},
    ${zoom}${scope}, ${editor} ${host.part('TaskManagerPage.ruleRows')}, ${preset}`,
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
    'menu.frame': `${menu}${host.part('Menu.list')}${scope}`,
    'menu.frame.child': `${menu}${host.part('Menu.submenu')}${scope}`,
    'menu.group.heading': heading,
    'menu.group.stuck': `${heading}[data-stuck]`,
    'overlay.modal': modal,
    'modal.frame': ordinaryDialog,
    'modal.layout': headed,
    'modal.content': `${headed} > ${content}`,
    'modal.scroll': `${headed} > ${content} > ${body}`
  }

  return {
    projectedPanels: host.selector(`${floating},${modal}`),
    whalePanelBindings: host.bindings(whalePanelBindings),
    whaleOverlayBindings: host.bindings(whaleOverlayBindings)
  }
}
