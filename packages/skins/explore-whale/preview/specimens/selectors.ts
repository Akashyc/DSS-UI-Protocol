import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { whaleComposerViewportOverlay } from '../../dsh/style-mapping/whale-conversation.ts'
import { whaleScrollbarBindings } from '../../whale-primitives.ts'

// 跨标本复用的控件尺寸、层级与状态选择器。
export const formSize = (owner: string, control: string): SurfaceBindings => ({ 'size.form': owner, 'size.control': `${owner} :is(${control})` })

export const compact = (owner: string, control = owner): SurfaceBindings => ({ 'size.compact': owner, 'size.control': control })

export const nativeShellScroll = (target: string): SurfaceBindings => whaleScrollbarBindings(target, false)

export const inputScroll = nativeShellScroll('[data-input-scroll]')

export const composerCard = {
  'chat.composer': '[data-composer-card]',
  'chat.composer-open': whaleComposerViewportOverlay,
  'chat.composer-focus': '[data-composer-card]:focus-within'
}

export const processScroll = nativeShellScroll('[data-step-process]:not([data-group-expanded-mode]) > [data-step-process-body]:not([hidden])')

export const menu = (surface: string, prefix: string): SurfaceBindings => {
  const item = `button.${prefix}-item[role="menuitem"]`
  const available = `${item}:not(:disabled,[aria-disabled="true"])`
  const enabled = `${available}:not(.${prefix}-danger)`
  const danger = `${available}.${prefix}-danger`
  const disabled = `${item}:is(:disabled,[aria-disabled="true"])`
  return {
    'menu.tokens': surface,
    'panel.separator': `.${prefix}-separator[role="separator"]`,
    'label.secondary': `${item} .${prefix}-shortcutKeys`,
    'menu.viewport': `.${prefix}-viewport`,
    'menu.viewport.scrollbar': `.${prefix}-viewport::-webkit-scrollbar`,
    'menu.item': item,
    'menu.item.idle': `${enabled}:not(:hover,:focus-visible,.forceHover,.${prefix}-selectedFill,[aria-haspopup="menu"][aria-expanded="true"])`,
    'menu.item.hover': `${enabled}:is(:hover,.forceHover,[aria-haspopup="menu"][aria-expanded="true"]):not(:active,.${prefix}-selectedFill)`,
    'menu.item.pressed': `${enabled}:active`,
    'menu.item.edge': item,
    'menu.item.icon': `${item} > .${prefix}-itemIcon`,
    'menu.item.danger': `${danger}, ${danger} > .${prefix}-itemIcon`,
    'menu.item.danger.hot': `${danger}:is(:hover,:focus-visible,.forceHover)`,
    'menu.item.disabled': `${disabled}, ${disabled} > .${prefix}-itemIcon`,
    'menu.item.selected.fill': `${enabled}.${prefix}-selectedFill`,
    'menu.item.selected.check': `${enabled} > .${prefix}-check`,
    'menu.item.focus': `${item}:focus-visible`
  }
}

export const navigationTabs = (tab: string): SurfaceBindings => {
  const selected = `${tab}[aria-selected="true"]`
  return {
    'navigation.tab': tab,
    'navigation.tab.hover': `${tab}:enabled:not(:active,[aria-disabled="true"],[aria-selected="true"]):is(:hover,.forceHover)`,
    'action.button.pressed': `${tab}:enabled:not([aria-disabled="true"]):active`,
    'control.disabled': `${tab}:is(:disabled,[aria-disabled="true"])`,
    'navigation.tab.selected': selected,
    'navigation.tab.marker': `${tab}::after`,
    'navigation.tab.marker.visible': `${selected}::after`
  }
}

export const toolSeparator = ':is(.c2-root > .c2-content,.c3-root > .c3-content) > [data-shimmer-decoration]'

export const confirmation = '[role="dialog"][aria-modal="true"]'

export const modalMask = `:is(.c0-mask,.c1-mask,.c2-mask)[aria-hidden="true"]:has(~ ${confirmation})`

export const modalElevation = `${confirmation}:is(.c0-dialog,.c1-dialog,.c2-dialog)`

export const panelClose = {
  'control.icon-action': `${confirmation} button.c1-close`,
  'control.icon-action.hover': `${confirmation} button.c1-close:enabled:is(:hover,:focus-visible)`,
  'control.focus': `${confirmation} button.c1-close:focus-visible`
}

export const session = '.c1-sessionRow[role="treeitem"]'

/** 同一轨只有已选页签画顶线，内部关闭按钮沿用自己的焦点。 */
export function dockTabBindings(selector: string) {
  const tab = `${selector}:not(.tabQuiet,.c0-tabQuiet,.c1-tabQuiet,.c2-tabQuiet,[data-dockkit-tab-quiet])`
  const current = `${tab}[aria-selected="true"]`
  return {
    'dock.tab': tab,
    'dock.tab-hover': `${tab}[aria-selected="false"]:hover`,
    'dock.tab-active': current,
    'dock.tab-title-active': `${current} > :is([data-dockkit-tab-title],.tabTitle,.c0-tabTitle,.c1-tabTitle,.c2-tabTitle)`,
    'dock.tab-line': `${current}::after`
  }
}

export const markdownTable = (scroll: string): SurfaceBindings => ({
  'table.heading': `${scroll} thead th`,
  'table.heading-rule': `${scroll} thead th`,
  'table.cell-rule': `${scroll} tbody td`
})

/** 自带顶边的代码卡只复用操作键，保留换行选中线和键盘焦点。 */
export function outputActions(action: string): SurfaceBindings {
  return {
    'chat.output-action': action,
    'chat.output-action-hover': `${action}:enabled:is(:hover,.forceHover)`,
    'chat.output-action-pressed': `${action}[aria-pressed="true"]`,
    'control.focus': `${action}:focus-visible`
  }
}

/** 独立工具栏由标题绘制顶边。 */
export function outputToolbar(prefix: string, action = `[data-code-block-banner] .${prefix}actions > button.${prefix}action`): SurfaceBindings {
  const banner = '[data-code-block-banner]'
  return {
    ...outputActions(action),
    'chat.output-banner': banner,
    'chat.output-metadata': `${banner} :is(.${prefix}language,.${prefix}title,.${prefix}status)`
  }
}

export const shellIcon = (action: string): SurfaceBindings => ({
  'control.edge': action,
  'button.studs': action,
  'shell.icon-button': action,
  'shell.icon-button-hover': `${action}:enabled:is(:hover,.forceHover)`,
  'control.focus': `${action}:focus-visible`
})

export const documentLoading: SurfaceBindings = {
  'label.secondary': '[data-document-loading]',
  'status.spinner': '[data-document-loading] > svg',
  'status.spinner.track': '[data-document-loading] :is(.c1-spinnerTrack,.c2-spinnerTrack)'
}

export const selectField = (select: string): SurfaceBindings => ({
  'field.surface': select,
  'field.select': select,
  'field.select.native-chevron': select,
  'field.picker': select,
  'field.focus': `${select}:focus`,
  'field.disabled': `${select}:disabled`,
  'control.focus': `${select}:focus-visible`
})
