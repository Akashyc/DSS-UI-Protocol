import { whaleControlRules } from '../../packages/appearance/whale-controls.ts'
import { whaleConversationRules } from '../../packages/appearance/whale-conversation.ts'
import { whaleMotion } from '../../packages/appearance/whale-motion.ts'
import { whalePrimitiveRules } from '../../packages/appearance/whale-primitives.ts'
import { whaleShellRules } from '../../packages/appearance/whale-shell.ts'
import { renderSurfaceRules, type SurfaceBindings, type SurfaceRule } from '../../packages/ui/component-surfaces.ts'
import type { SkinDefinition } from '../../packages/ui/style-contract.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}
const nativeSwitch = 'button.switch[role="switch"]:has(> .thumb)'
const checked = `${nativeSwitch}[aria-checked="true"]`
const switchBindings = {
  'material.palette': nativeSwitch,
  'control.palette': nativeSwitch,
  'switch.face': nativeSwitch,
  'switch.thumb': `${nativeSwitch} > .thumb`,
  'switch.caption': `${nativeSwitch}::before`,
  'switch.face.checked': checked,
  'switch.face.hover': `${nativeSwitch}[aria-checked="false"]:hover:not(:disabled)`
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
const shared: readonly SurfaceRule[] = [
  ...whalePrimitiveRules,
  ...whaleConversationRules,
  ...whaleShellRules,
  ...whaleControlRules,
  {
    part: 'shape.tokens',
    css: ['xs', 'sm', 'md', 'lg', 'xl', 'panel'].map((size) => `--dsw-radius-${size}:var(--dss-whale-radius-${size});`).join('')
  },
  { part: 'control.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  { part: 'panel.edge', css: 'border-radius:var(--dss-whale-radius-panel);corner-shape:round;' },
  { part: 'tree.nested', css: '--dss-chat-tree-axis:-4px;' },
  { part: 'tree.tokens', css: '--dss-chat-tree-gap:4px;--dss-chat-tree-font-delta:0px;--dss-chat-tree-subcall-shift:11px;--dss-chat-tree-inset:4px;' },
  { part: 'shimmer.tokens', css: '--dsw-alias-label-shimmer:var(--dss-whale-shimmer);' },
  { part: 'progress.track', css: 'border-radius:0;' },
  { part: 'progress.fill', css: 'border-radius:0;background:var(--dss-whale-accent);' },
  { part: 'menu.tokens', css: '--dsw-menu-surface-fill:var(--dss-whale-menu); --dsw-menu-backdrop-filter:var(--dss-whale-menu-filter);' },
  { part: 'popover.tokens', css: '--dsw-specific-menu:var(--dss-whale-menu); --dsw-menu-backdrop-filter:var(--dss-whale-menu-filter);' }
]
const toastSkin = '--dsw-alias-toast-bg:var(--dss-whale-toast); --dsw-alias-toast-label:var(--dss-whale-toast-text);'
const tooltipSkin = '--dsw-alias-tooltip-bg:var(--dss-whale-tooltip); --dsw-alias-tooltip-key-bg:var(--dss-whale-tooltip-key);'

export function whaleShadowOverlay(id: string, html: string, skin: SkinDefinition): string {
  const surface = Object.hasOwn(sharedBindings, id) ? sharedBindings[id] : undefined
  const tokenCss = id === 'toast' || id.endsWith('-toast') || id === 'toast-entry' ? toastSkin : id === 'tooltip' ? tooltipSkin : ''
  if (surface || tokenCss) {
    return `${whaleMotion}\n${renderSurfaceRules(
      [...shared, ...(tokenCss ? [{ part: 'native.tokens', css: tokenCss }] : [])],
      { ...palettes, ...surface, 'native.tokens': ':scope' },
      scopes
    )}`
  }
  if (id !== 'switch' && id !== 'input') return ''
  const classes = new Set(Array.from(html.matchAll(/\bclass="([^"]*)"/gu), (match) => match[1].split(/\s+/u)).flat())
  if (id === 'switch' && classes.has('switch') && classes.has('thumb') && html.includes('role="switch"')) {
    const colors = skin.rules.flatMap((rule): SurfaceRule[] =>
      rule.part === 'switch.track' && rule.state === 'checked' ? [{ part: 'switch.accent', css: `--dss-whale-accent: ${rule.value};` }] : []
    )
    return renderSurfaceRules([...colors, ...whalePrimitiveRules, ...whaleControlRules], { ...switchBindings, 'switch.accent': checked }, scopes)
  }
  if (id !== 'input' || !classes.has('wrap') || !classes.has('input')) return ''
  const focus = skin.rules.flatMap((rule): SurfaceRule[] =>
    rule.part === 'input.surface' && rule.state === 'focus' ? [{ part: rule.part, css: `border-color: ${rule.value};` }] : []
  )
  return renderSurfaceRules(
    [...shared, ...focus],
    {
      'material.palette': ':scope',
      'control.edge': '.wrap',
      'search.field': '.wrap:has(> input[type="search"])',
      'input.surface': classes.has('forceFocus') ? '.wrap:focus-within, .wrap.forceFocus' : '.wrap:focus-within'
    },
    scopes
  )
}
