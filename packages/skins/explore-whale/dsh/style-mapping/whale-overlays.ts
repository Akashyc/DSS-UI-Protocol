import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { whalePickerBindings } from '../../whale-surfaces.ts'

// DSH 的插槽和独立浮层可能带有插件归属。只处理宿主，不向 DSS 或第三方的子树投影材质。
const foreign = ':is([data-plugin]:not([data-plugin^="@deepseek-ai/"]),[class^="dss-"],[class*=" dss-"])'
const host = `:not(:where(${foreign},${foreign} *))`

// 优先用宿主的语义标记。没有独立标记的部位限定到 0.3.0-rc.1 的 CSS 模块及实际节点。
const surfaces = [
  'aside[data-session-panel="overlay"]',
  'aside[data-files-navigator-mode="overlay"]',
  'section[data-files-search-settings][role="dialog"]',
  'div[data-document-zoom-controls][role="toolbar"]',
  'div.eze_pW_panel[role="dialog"][aria-describedby]', // 缺失字体详情
  'fieldset[data-install-registry]',
  'div[data-forge-review-status-float][role="group"]',
  'div[data-forge-change-status-menu][role="group"]',
  'section.nAwbUW_panel[aria-label][tabindex="-1"]', // 中断会话恢复
  // 普通悬停提示有独立的反色文字。仅主题详情、变更预览与媒体预览使用面板配色。
  'div.KGxpjW_card:is(.KGxpjW_surfaceTheme,.KGxpjW_preview,.KGxpjW_media)',
  'nav > div[role="tooltip"][style*="--turn-preview-center"]',
  'span[data-role-kind] [role="tooltip"]',
  'div._5hIrkG_playbackControls[role="toolbar"][data-visible]',
  'div[role="status"]:is(._3zXc5G_loadingFloat,[class*="_loadingFloat_"])',
  // 使用菜单材质但未经过 MenuSurface 的用量、上下文、计划和日程浮层。
  'div.xXe6ja_panel[role="dialog"]',
  'div.A6Bq1a_panel[role="dialog"]',
  'section[data-testid="todo-panel"]',
  'ul.Luqt-a_menu[aria-label]',
  'div.Z17U9a_panel[role="dialog"]',
  'div.js5r2G_list[role="menu"]'
]

// 这些底板由宿主的伪元素绘制。滤镜只落在底板，避免改变内容区的定位参照。
const plates = [
  '[data-queue-dock] > div.F07MqG_panel',
  'section[data-cordis-panel]',
  '[data-goal-bar] > div.Gc24Bq_bar',
  ':is([data-forge-creation],[data-forge-missing]) > section.n75qPq_card',
  'section.timeline-dock > div.timeline-dock-bar[data-status]',
  'form.timeline-annotation-editor[aria-busy]'
]
const requestTip = 'button[data-request-run-index][data-label][aria-pressed]'

// 0.2.2-rc.5 与 0.3.0-rc.1 的 MenuSurface 只取首个材质子节点，保留 Darwin 单独挂载的 data-menu-backing。
const menu = 'div[data-menu-material="translucent"]:is(._surface_1w4el_1,._4xPJAW_surface)'
const material = 'div[aria-hidden="true"]:first-child:is(._material_1w4el_21,._4xPJAW_material)'
const heading = `${menu} [data-menu-group] > [data-menu-group-heading]${host}`

// 0.3.0-rc.2 任务编辑器也会单独挂在任务页签里。保留宿主的托管禁用态和行高。
const calendar = `div.Z17U9a_panel.TlO7Ga_calendar[role="dialog"]${host}`
const clock = `div.Z17U9a_panel.wS8JCq_clock[role="dialog"]${host}`
const picker = whalePickerBindings(calendar, clock, `${calendar} button.TlO7Ga_nav`)
const task = `aside.olCj9W_detail${host}`
const editor = `${task} fieldset.olCj9W_taskEditor`
const preset = `li.Wsg8iW_card[data-agent-preset-id]${host}`
const failure = `${preset}.Wsg8iW_cardBroken .Wsg8iW_brokenBadge`
const invalidRecorder = `[role="dialog"][data-shortcut-modal="shortcuts"] button.St8tea_recorder.St8tea_invalid${host}`
// 普通弹窗的面板、阴影与折角共用同一范围。设置窗口单独装配，遮罩保持原样。
const mask = 'div.YND1Ca_root[role="presentation"] > div.YND1Ca_mask[aria-hidden="true"]'
const dialog = 'div.YND1Ca_dialog[role="dialog"][aria-modal="true"]:not([data-shortcut-modal="settings"])'
const ordinaryDialog = `${mask} + ${dialog}${host},
  ._mask_1ytzq_18 + ._dialog_1ytzq_33[aria-modal="true"]:not([data-shortcut-modal="settings"])${host}`

export const whalePanelBindings: SurfaceBindings = {
  ...picker,
  'control.palette': invalidRecorder,
  'field.invalid': invalidRecorder,
  'field.error': invalidRecorder,
  'material.elevation': ordinaryDialog,
  'popover.elevation': ordinaryDialog,
  'panel.edge': `${picker['panel.edge']}, ${ordinaryDialog}, ${menu}${host}, div[data-menu-backing]._4xPJAW_backing${host},
    div[data-document-zoom-controls][role="toolbar"]${host}, ${editor} .olCj9W_ruleRows, ${preset}`,
  'control.edge': `${picker['control.edge']}, ${failure},
    [data-testid="task-manager-page"] :is(.olCj9W_row,.olCj9W_recommendation,.olCj9W_filterTab)${host},
    ${editor} :is(.olCj9W_ruleValueFace,button.olCj9W_pickerTrigger)`,
  'label.secondary': `${picker['label.secondary']}, ${task} :is(.olCj9W_nextRun,.olCj9W_saveNotice), ${editor} .olCj9W_editorField > h3,
    .olCj9W_tabBody${host} .olCj9W_empty[role="status"] > :is(h2,h3)`,
  'label.disabled': `${editor}:not(.olCj9W_editorHeld) :is(button.olCj9W_ruleValue,button.olCj9W_ruleInput):disabled`,
  'control.danger-ink': failure,
  'status.error.surface': failure
}

export const whaleOverlayBindings: SurfaceBindings = {
  'overlay.surface': `:is(${surfaces.join(',')})${host}, :is(${plates.join(',')})${host}::before, ${requestTip}${host}::after`,
  'overlay.menu-backing': `${menu} > ${material}${host}`,
  'menu.frame': `${menu}:is(._surface_1w4el_1._list_70kcw_7,._4xPJAW_surface.i9XceG_list)${host}`,
  'menu.frame.child': `${menu}:is(._surface_1w4el_1._submenu_70kcw_8,._4xPJAW_surface.i9XceG_submenu)${host}`,
  'menu.group.heading': heading,
  'menu.group.stuck': `${heading}[data-stuck]`,
  'overlay.modal': `${mask} + ${dialog}${host}`,
  'modal.frame': ordinaryDialog
}
