import type { renderWhaleSurfaces } from '../../packages/appearance/whale-surfaces.ts'
import type { SurfaceBindings } from '../../packages/ui/component-surfaces.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}

const menu = (surface: string, prefix: string): SurfaceBindings => {
  const item = `button.${prefix}-item[role="menuitem"]`
  const enabled = `${item}:not(:disabled,[aria-disabled="true"],.${prefix}-danger)`
  return {
    'menu.tokens': surface,
    'menu.viewport': `.${prefix}-viewport`,
    'menu.viewport.scrollbar': `.${prefix}-viewport::-webkit-scrollbar`,
    'menu.item': item,
    'menu.item.idle': `${enabled}:not(:hover,:focus-visible,.forceHover,.${prefix}-selectedFill)`,
    'menu.item.hover': `${enabled}:is(:hover,:focus-visible,.forceHover)`,
    'menu.item.content': `${item} > .${prefix}-itemLabel`,
    'menu.item.content.hover': `${enabled}:hover > .${prefix}-itemLabel`,
    'menu.item.marker': `${enabled}::before`,
    'menu.item.marker.hover': `${enabled}:hover::before`
  }
}

const direct = '.c0-content[data-step-process-content] > .c2-flowItem[data-chat-node-key][data-chat-flow-kind]:not([hidden])'
const nested = '.c3-subCalls[data-subcalls] > .c3-callRow[data-chat-call-id]:not([hidden])'
const rails = (row: string): SurfaceBindings => ({
  'chat.process-tree.row': row,
  'chat.process-tree.rail': `${row}::before`,
  'chat.process-tree.rail-first': `${row}:first-child::before`,
  'chat.process-tree.rail-last': `${row}:last-child::before`
})
const sharedBindings: Readonly<Record<string, SurfaceBindings>> = {
  'chat-group-seat': { ...rails(direct), 'tree.tokens': ':scope', 'chat.process-tree.direct': direct, 'chat.process-tree.echo': `${direct}::after` },
  'tool-call-tree': {
    ...rails(nested),
    'tree.nested': nested,
    'tree.tokens': ':scope',
    'chat.process-tree.subcalls': '.c3-subCalls[data-subcalls]',
    'chat.process-tree.branch': `${nested}::after`,
    'chat.process-tree.junction': '.c3-subCalls[data-subcalls]'
  },
  'text-shimmer': { 'shimmer.tokens': ':scope' },
  menu: menu('.c1-surface[data-menu-material], .c0-submenu[data-menu-material]', 'c0'),
  'menu-item-button': menu('.c1-surface[data-menu-material]', 'c0'),
  'menu-surface': menu('.c0-surface[data-menu-material]', 'c1'),
  'menu-group': menu('.c1-surface[data-menu-material]', 'c2'),
  modal: { 'modal.panel': '.c0-dialog[role="dialog"]', 'panel.edge': '.c0-dialog[role="dialog"]', 'control.edge': '.c1-button,.c0-close' },
  'appearance-row': {
    'settings.cube': 'button.themeCube[aria-pressed]',
    'settings.choice-hover': 'button.themeCube[aria-pressed]:hover',
    'settings.choice-active': 'button.themeCube[aria-pressed="true"]',
    'settings.choice-motion': 'button.themeCube[aria-pressed]'
  },
  'file-card': { 'progress.track': '.c0-progressTrack', 'progress.fill': '.c0-progressBar' },
  'composer-attachments': { 'progress.track': '.c2-progressTrack', 'progress.fill': '.c2-progressBar' },
  'risk-confirmation': { 'modal.panel': '.c1-mask + .c1-dialog.c0-confirmation' },
  'hover-card': { 'popover.tokens': '.card.media', 'material.elevation': '.card:is(.media,.preview)' },
  'picker-popover': { 'popover.tokens': '.c0-panel:is(.c1-calendar,.c2-clock)[role="dialog"]', 'material.elevation': '.c0-panel' },
  'tab-menu': { 'menu.tokens': '.c1-surface.c0-menu[data-dockkit-tab-menu][data-menu-material]' },
  'menu-view': {
    'chat.suggestions': '.c1-surface.c0-menu[data-trigger-menu] > .c1-material',
    'chat.suggestion-scroll': '.c0-viewport[role="listbox"]',
    'chat.option': 'button.c0-item[role="option"]',
    'chat.option-idle': 'button.c0-item[role="option"][aria-selected="false"]',
    'chat.option-active': 'button.c0-item[role="option"][aria-selected="true"]',
    'chat.option-line': 'button.c0-item[role="option"][aria-selected="true"]::after'
  },
  'float-layer': { 'overlay.dock-float': '.float[data-dockkit-float]', 'overlay.dock-float-active': '.float[data-dockkit-float-active]' },
  'tab-strip': {
    'dock.tab': '.tab[data-dockkit-tab][role="tab"]:not(.tabQuiet)',
    'dock.tab-active': '.tab[data-dockkit-tab][role="tab"][aria-selected="true"]:not(.tabQuiet)'
  },
  'segmented-control': {
    'parameter.choice': '.control[role="tablist"] > button.tab[role="tab"]',
    'parameter.choice.hover': '.control > button.tab[role="tab"]:not(:disabled):is(:hover,.forceHover)',
    'parameter.choice.selected': '.control > button.tab[role="tab"][aria-selected="true"]'
  },
  'segmented-tabs': {
    'navigation.tab': '.c1-tabs > button.c1-tab[role="tab"]',
    'navigation.tab.hover': '.c1-tabs > button.c1-tab[role="tab"]:not(:disabled):is(:hover,.forceHover)',
    'navigation.tab.selected': '.c1-tabs > button.c1-tab[role="tab"][aria-selected="true"]'
  },
  'code-block': { 'chat.code-block': '.c1-block', 'chat.code-text': '.c1-content' },
  'terminal-block': { 'chat.code-block': '.c3-block', 'chat.code-text': '.c3-output' },
  'markdown-text': { 'typography.prose': '.c2-markdown', 'chat.inline-code': '.c2-markdown :not(pre) > code', 'chat.code-block': '.c1-block' },
  'assistant-markdown': { 'chat.prose': '.c0-body', 'typography.prose': '.c1-markdown' },
  'assistant-node-view': { 'chat.prose': '.c0-body', 'typography.prose': '.c1-markdown' },
  'user-message-node-view': { 'chat.user-bubble': '.c0-bubble' },
  'composer-content-editable': {
    'chat.composer': '.card',
    'chat.composer-plate': '.card::before',
    'chat.composer-focus': '.card:focus-within',
    'chat.draft': '.input'
  },
  'question-composer': { 'chat.question-card': '.c1-card', 'chat.question-choice': '.c1-option[aria-checked="true"]' },
  'reasoning-row': {
    'chat.reasoning': '.c0-thinkBody',
    'chat.reasoning-active': '[data-variant="think"][data-state="running"] [data-disclosure-header]',
    'chat.process-row': '[data-variant="think"][data-state="running"] [data-disclosure-header]',
    'shimmer.tokens': ':scope'
  },
  'input-bar': {
    'chat.composer': '.c4-card[data-composer-card]',
    'chat.composer-plate': '.c4-card[data-composer-card]::before',
    'chat.composer-focus': '.c4-card[data-composer-card]:focus-within',
    'chat.draft': '.c4-input'
  },
  'settings-root': {
    'settings.panel': '.c0-panel',
    'settings.header': '.c0-header',
    'settings.nav': '.c0-navCell',
    'settings.nav-label': '.c0-navLabel',
    'settings.choice-hover': '.c0-navCell:hover',
    'settings.choice-active': '.c0-navCell.c0-active'
  },
  'general-section': {
    'settings.cube': '.c1-themeCube',
    'settings.choice-hover': '.c1-themeCube:hover',
    'settings.choice-active': '.c1-themeCube.c1-selected'
  },
  'session-node-item': {
    'shell.session': '.c1-sessionRow',
    'shell.row-hover': '.c1-sessionRow:is(:hover,.hoverRow)',
    'shell.row-current': '.c1-sessionRow.c1-selected',
    'shell.row-motion': '.c1-sessionRow'
  },
  'search-result-item': {
    'shell.session': '.c1-searchResultRow',
    'shell.row-hover': '.c1-searchResultRow:hover',
    'shell.row-current': '.c1-searchResultRow.c1-selected',
    'shell.row-motion': '.c1-searchResultRow'
  },
  'project-row-item': { 'shell.workspace': '.projectRow' },
  'question-reply-view': { 'chat.reply-bubble': '.bubble' },
  'question-reply-bubble': { 'chat.reply-bubble': '.bubble' },
  'sidebar-root': {
    'shell.left': '.c4-root',
    'shell.brand-mark': '.c4-brandMark',
    'shell.brand-name': '.c4-brandName',
    'shell.new-session': '.c4-newSession',
    'shell.navigation': '.c4-panelRow',
    'shell.row-hover': '.c4-panelRow:hover, .c4-newSession:hover',
    'shell.row-current': '.c4-panelRow.c4-panelActive',
    'shell.row-motion': '.c4-panelRow, .c4-newSession',
    'shell.search': '.c0-searchInput'
  }
}

const palettes = { 'material.palette': ':scope', 'chat.palette': ':scope', 'shell.palette': ':scope', 'control.palette': ':scope', 'shape.tokens': ':scope' }
export function whaleShadowOverlay(id: string, render: typeof renderWhaleSurfaces): string {
  const surface = Object.hasOwn(sharedBindings, id) ? sharedBindings[id] : undefined
  const tokens = id === 'toast' || id.endsWith('-toast') || id === 'toast-entry' ? 'toast.tokens' : id === 'tooltip' ? 'tooltip.tokens' : undefined
  return surface || tokens ? render({ ...palettes, ...surface, ...(tokens && { [tokens]: ':scope' }) }, scopes) : ''
}
