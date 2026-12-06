import type { SurfaceBindings } from '../../../ui/component-surfaces.ts'
import { whaleComposerViewportOverlay } from '../dsh/style-mapping/whale-conversation.ts'
import { whaleScrollbarBindings } from '../whale-primitives.ts'
import { whaleModelSelectBindings, type renderWhaleSurfaces } from '../whale-surfaces.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}

const formSize = (owner: string, control: string): SurfaceBindings => ({ 'size.form': owner, 'size.control': `${owner} :is(${control})` })
const valueFieldSize = (prefix: string) => formSize(`.${prefix}field`, `input.${prefix}input, button.${prefix}helpButton, button.${prefix}reset`)
const generalSwitchSize = formSize('.c0-row', 'button.c1-switch[role="switch"]')
const compact = (owner: string, control = owner): SurfaceBindings => ({ 'size.compact': owner, 'size.control': control })
const nativeShellScroll = (target: string): SurfaceBindings => whaleScrollbarBindings(target, false)
const inputScroll = nativeShellScroll('[data-input-scroll]')
const composerCard = {
  'chat.composer': '[data-composer-card]',
  'chat.composer-open': whaleComposerViewportOverlay,
  'chat.composer-focus': '[data-composer-card]:focus-within'
}
const conversationScroll = nativeShellScroll('[data-conversation-scroll]')
const processScroll = nativeShellScroll('[data-step-process]:not([data-group-expanded-mode]) > [data-step-process-body]:not([hidden])')

const menu = (surface: string, prefix: string): SurfaceBindings => {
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
    'menu.item.hover': `${enabled}:is(:hover,:focus-visible,.forceHover,[aria-haspopup="menu"][aria-expanded="true"])`,
    'menu.item.content': `${item} > .${prefix}-itemLabel`,
    'menu.item.content.hover': `${enabled}:hover > .${prefix}-itemLabel`,
    'menu.item.marker': `${enabled}::before`,
    'menu.item.marker.hover': `${enabled}:is(:hover,:focus-visible,.forceHover)::before`,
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

const menuListShadow = (prefix: string): SurfaceBindings => {
  const list = `[data-menu-material]:is(.${prefix}-list,.${prefix}-submenu)`
  return { 'material.elevation': list, 'popover.elevation': list }
}

const navigationTabs = (tab: string): SurfaceBindings => {
  const selected = `${tab}[aria-selected="true"]`
  return {
    'navigation.tab': tab,
    'navigation.tab.hover': `${tab}:enabled:not([aria-disabled="true"]):is(:hover,.forceHover)`,
    'navigation.tab.selected': selected,
    'navigation.tab.marker': `${tab}::after`,
    'navigation.tab.marker.visible': `${selected}::after`
  }
}

const toolSeparator = ':is(.c2-root > .c2-content,.c3-root > .c3-content) > [data-shimmer-decoration]'

const questionAnswer = (prefix: string): SurfaceBindings => ({
  'chat.question-card': `.${prefix}card`,
  'panel.edge': `.${prefix}card`,
  'label.primary': `.${prefix}question, .${prefix}answer`,
  'label.secondary': `.${prefix}skipped, .${prefix}unansweredQuestion`,
  'label.tag.warning': `.${prefix}verdict`
})
const questionReply: SurfaceBindings = {
  'chat.reply-bubble': '.bubble',
  'chat.message-bubble-face': '.bubble',
  'panel.edge': '.bubble',
  'panel.border': '.bubble > .details',
  'label.primary': '.bubble :is(.label,.questionText,.text)',
  'label.secondary': '.bubble :is(.summary,.detail,.header,.options,.answerLabel), .bubble .details dt, [data-question-reply] .actions > .time',
  'control.edge': '.bubble button:is(.toggle,.action)',
  'disclosure.trigger.hover': '.bubble button:is(.toggle,.action):hover',
  'control.focus': '.bubble button:is(.toggle,.action):focus-visible'
}

const direct = '.c0-content[data-step-process-content] > .c2-flowItem[data-chat-node-key][data-chat-flow-kind]:not([hidden])'
const nested = '.c3-subCalls[data-subcalls] > .c3-callRow[data-chat-call-id]:not([hidden])'
const rails = (row: string): SurfaceBindings => ({
  'chat.process-tree.row': row,
  'chat.process-tree.rail': `${row}::before`,
  'chat.process-tree.rail-first': `${row}:first-child::before`,
  'chat.process-tree.rail-last': `${row}:last-child::before`
})
const confirmation = '[role="dialog"][aria-modal="true"]'
const modalMask = `:is(.c0-mask,.c1-mask,.c2-mask)[aria-hidden="true"]:has(~ ${confirmation})`
const modalElevation = `${confirmation}:is(.c0-dialog,.c1-dialog,.c2-dialog)`
const panelClose = {
  'control.icon-action': `${confirmation} button.c1-close`,
  'control.icon-action.hover': `${confirmation} button.c1-close:enabled:is(:hover,:focus-visible)`,
  'control.focus': `${confirmation} button.c1-close:focus-visible`
}
const modalBindings = {
  'modal.panel': confirmation,
  'modal.plane': `${modalElevation}:not([data-shortcut-modal="shortcuts"])`,
  'modal.shortcut-plane': `${confirmation}[data-shortcut-modal="shortcuts"]`,
  'panel.edge': confirmation,
  'dialog.scrim': modalMask,
  'material.elevation': modalElevation,
  'popover.elevation': modalElevation
}
const modalCards = [
  'risk-confirmation',
  'voice-setup-dialog',
  'voice-setup-prompt',
  'file-reference',
  'task-detail',
  'session-archive-confirm-dialog',
  'session-rename-dialog',
  'workspace-pick-flow',
  'feedback-dialog',
  'sign-in-dialog',
  'directory-browser',
  'onboarding-confirmation',
  'sign-out-dialog',
  'deepseek-onboarding-dialog',
  'model-list-editor',
  'onboarding-modal',
  'welcome-notice',
  'host-release-prompt',
  'shortcut-reference',
  'account-onboarding',
  'account-quota-notice',
  'agent-preset-section',
  'preset-guide-dialog'
]
const assistantMessage: SurfaceBindings = {
  'chat.prose': '.c0-body',
  'typography.prose': '.c1-markdown',
  'chat.inline-code': '.c1-markdown code:not(pre *)',
  'label.tag': '.c0-stopped'
}
const send = (button: string): SurfaceBindings => ({
  'size.touch': button,
  'chat.send': button,
  'chat.send.visual': button,
  'chat.send.hover': `${button}:enabled:hover`,
  'chat.send-pressed': `${button}:enabled:active`,
  'chat.send-ripple': `${button}:enabled:active::after`,
  'control.focus': `${button}:focus-visible`
})
const workspace = '.c1-projectRow[role="treeitem"]'
const session = '.c1-sessionRow[role="treeitem"]'
const searchResult = '.c1-searchResultRow[role="treeitem"]'
const railToggle = '.c4-collapsed .c4-logoRow > button.c4-toggle'
const workspaceRows = {
  'shell.workspace': workspace,
  'shell.session': `${session}, ${searchResult}`,
  'shell.row-hover': `:is(${workspace},${session},${searchResult}):is(:hover,.hoverRow)`,
  'shell.row-current': `:is(${session},${searchResult})[aria-selected="true"]`,
  'shell.row-motion': `${workspace}, ${session}, ${searchResult}`
}
const markdownTable = (scroll: string): SurfaceBindings => ({
  'table.heading': `${scroll} thead th`,
  'table.heading-rule': `${scroll} thead th`,
  'table.cell-rule': `${scroll} tbody td`
})

const attachmentFile = (prefix: string, iconPrefix: string): SurfaceBindings => ({
  'chat.output-surface': `.${prefix}-card`,
  'label.primary': `.${prefix}-name`,
  'label.secondary': `.${prefix}-meta:not(.${prefix}-metaFailed)`,
  'label.tag.danger': `.${prefix}-metaFailed`,
  'field.invalid': `.${prefix}-card.${prefix}-failed`,
  'icon.file': `.${prefix}-icon > svg`,
  'icon.file.pdf': `.${prefix}-icon > svg.${iconPrefix}-pdf`,
  'status.spinner': `.${prefix}-icon > .${prefix}-spinner`,
  'progress.grid': `.${prefix}-progressTrack`,
  'progress.track': `.${prefix}-progressTrack`,
  'progress.fill': `.${prefix}-progressBar`,
  'feedback.motion': `.${prefix}-icon > .${prefix}-spinner, .${prefix}-progressBar:not([style])`,
  'attachment.retry.hot': `button.${prefix}-retry:enabled:is(:hover,:focus-visible) .${prefix}-metaFailed`
})

const noticeDialog: SurfaceBindings = {
  'dialog.scrim': `${modalMask}::after`,
  'label.primary': `${confirmation} :is(h2.c0-title,p.c0-description)`,
  'control.icon-action': `${confirmation} button.c0-close`,
  'control.icon-action.hover': `${confirmation} button.c0-close:enabled:is(:hover,:focus-visible)`,
  'control.focus': `${confirmation} button.c0-close:focus-visible`
}
const fenceAction = '[data-code-block-banner] :is(.c0-actions > button.c0-action,.c1-action > button.c1-copyButton)'
const fence: SurfaceBindings = {
  ...outputToolbar('c0-', fenceAction),
  'chat.code-block': '.c1-block',
  'chat.code-body': '.c1-block pre.c1-plain',
  'control.icon-action': '[data-code-block-banner] .c1-action:has(> button.c1-copyButton)',
  'chat.output-metadata': '[data-code-block-banner] :is(.c0-language,.c1-infostring), .c1-numbered pre.c1-plain code > .c1-line::before',
  'chat.output-action-pressed': `${fenceAction}:enabled[aria-pressed="true"]`
}
const terminalAction = '[data-terminal] button:is(.c3-copyButton,.c3-expand)'
const sharedBindings: Readonly<Record<string, SurfaceBindings>> = {
  'welcome-notice': {
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c1-title,.c1-body)`,
    'field.error': `${confirmation} p.c0-error[role="alert"]`
  },
  'account-onboarding': {
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c1-title,p.c1-description)`,
    'control.icon-action': `${confirmation} button.c1-close`,
    'control.icon-action.hover': `${confirmation} button.c1-close:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${confirmation} button.c1-close:focus-visible`
  },
  'host-release-prompt': {
    ...noticeDialog,
    'label.primary': `${noticeDialog['label.primary']}, ${confirmation} .c1-release.c1-solid`,
    'label.secondary': `${confirmation} .c1-transitions :is(.c1-label,.c1-faded,.c1-pending)`,
    'label.tag.success': `${confirmation} .c1-line.c1-done`,
    'status.connector': `${confirmation} .c1-line:is(.c1-done,.c1-pending)`
  },
  'account-quota-notice': {
    ...noticeDialog,
    'toast.tokens': '.c1-toast[role="alert"]',
    'toast.surface': '.c1-toast[role="alert"]',
    'material.elevation': `${modalElevation}, .c1-toast[role="alert"]`,
    'label.tag.warning': '.c1-toast[role="alert"] > .c1-icon'
  },
  'risk-confirmation': {
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c1-title,label.c0-acknowledgement)`,
    'label.secondary': `${confirmation} .c0-warning`,
    'label.tag.danger': `${confirmation} .c0-warningIcon`,
    'control.icon-action': `${confirmation} button.c1-close`,
    'control.icon-action.hover': `${confirmation} button.c1-close:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${confirmation} button.c1-close:focus-visible`
  },
  'approval-panel': {
    ...nativeShellScroll('[data-approval-scroll]'),
    'field.select': '.c2-root > .c2-card',
    'feedback.warning.edge': '.c2-root > .c2-card',
    'feedback.warning.surface': '.c2-card > .c2-strip',
    'feedback.warning': '.c2-card > .c2-strip',
    'label.primary': '.c2-card .c2-headline',
    'label.secondary': '.c2-card .c2-command',
    'control.danger-hover': '.c2-card button.c2-reject:enabled:is(:hover,.forceHover)',
    'label.tag.danger': '.c2-card button.c2-reject:enabled:is(:hover,.forceHover)'
  },
  'plan-review-panel': {
    'field.select': '[data-plan-review-key] > section.c0-card',
    'material.elevation': '[data-plan-review-key] > section.c0-card',
    'popover.elevation.panel': '[data-plan-review-key] > section.c0-card',
    'label.primary': '[data-plan-review-key] > section.c0-card',
    'feedback.warning.surface': '[data-plan-review-key] .c0-strip',
    'feedback.warning': '[data-plan-review-key] .c0-strip',
    'label.secondary': '[data-plan-review-key] p.c0-description',
    'field.error': '[data-plan-review-key] .c0-feedback[role="status"]'
  },
  'workspace-browser': {
    ...workspaceRows,
    ...nativeShellScroll('.c2-list'),
    'shell.left-plane': '.c2-root',
    'shell.sidebar-paint': '.c2-fade',
    'shell.search': 'input.c2-searchInput',
    'panel.border': '.c2-searchExpanded',
    'label.primary': '.c2-searchExpanded input.c2-searchInput',
    'label.secondary': '.c2-sectionHeader, .c1-searchResultWorkspace, .c1-searchResultSnippet',
    'field.copy.placeholder': 'input.c2-searchInput::placeholder',
    'control.icon-action': 'button.c2-clearButton',
    'control.icon-action.hover': 'button.c2-clearButton:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button.c2-clearButton:focus-visible'
  },
  'session-archive-confirm-dialog': {
    ...panelClose,
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c1-title,p.c1-description)`
  },
  'session-rename-dialog': {
    ...panelClose,
    'field.error': `${confirmation} .c2-renameError`,
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c1-title,input.c2-renameInput:enabled)`,
    'field.surface': 'input.c2-renameInput',
    'field.text': 'input.c2-renameInput',
    'field.focus': 'input.c2-renameInput:focus-visible'
  },
  'config-field': {
    ...formSize('.field', 'select:not([multiple],[size]), input[type="password"], .head > button'),
    'label.primary': '.field > .head > label, .field > :is(select, textarea, input[type="password"]):enabled',
    'panel.border': '.field + .field',
    'field.surface': '.field > :is(select, textarea, input[type="password"])',
    'field.text': '.field > :is(textarea, input[type="password"])',
    'field.select': '.field > select',
    'field.picker': '.field > select',
    'field.focus': '.field > :is(select, textarea, input[type="password"]):focus',
    'control.focus': '.field > :is(select, textarea, input[type="password"]):focus-visible',
    'field.disabled': '.field > :is(select, textarea, input[type="password"]):disabled',
    'field.invalid': '.field > :is(select, textarea, input[type="password"])[aria-invalid="true"]',
    'field.error': '.field > [role="status"]'
  },
  'settings-value-field': {
    ...valueFieldSize('c0-'),
    'panel.border': '.c0-field + .c0-field',
    'label.primary': '.c0-field .c0-label',
    'label.secondary': '.c0-field :is(.c0-help,.c0-hint)',
    'control.icon-action': '.c0-field button:is(.c0-helpButton,.c0-reset)',
    'control.icon-action.hover': '.c0-field button:is(.c0-helpButton,.c0-reset):enabled:is(:hover,:focus-visible,[aria-expanded="true"])',
    'control.focus': '.c0-field > input.c0-input:focus-visible, .c0-field button:is(.c0-helpButton,.c0-reset):focus-visible',
    'field.error': '.c0-field .c0-invalid',
    'field.surface': '.c0-field > input.c0-input',
    'field.text': '.c0-field > input.c0-input',
    'field.focus': '.c0-field > input.c0-input:focus-visible',
    'field.invalid': '.c0-field > input.c0-input[aria-invalid="true"]',
    'control.disabled': '.c0-field > input.c0-input:disabled'
  },
  'quota-notice-host': { 'toast.tokens': ':scope' },
  'directory-browser': {
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': '.c1-header, .c1-footerBar, .c1-crumbBar:has(.c1-pathInput,.c1-crumbEditZone:enabled:is(:hover,:focus-visible))',
    'label.primary':
      `${confirmation} :is(h2.c1-title,h3.c1-createTitle,p.c1-createIn,.c1-rowName,.c1-crumb:hover,.c1-pathInput), ` +
      '.c1-crumbEditZone:enabled:is(:hover,:focus-visible) .c1-crumbEditGlyph',
    'label.secondary': '.c1-crumb:not(:hover), .c1-crumbEditGlyph, .c1-crumbChevron, .c1-rowIcon, .c1-rowChevron',
    'label.tag.info': '.c1-rowSelected .c1-rowIconSelected',
    'choice.option.hover': 'button.c1-row:enabled:not(.c1-rowSelected):hover',
    'choice.option.selected': 'button.c1-row.c1-rowSelected',
    'control.focus.inset': 'button:is(.c1-crumb,.c1-row):focus-visible',
    'field.error': `${confirmation} .c1-error`
  },
  'agent-preset-section': { 'panel.border': '.c3-cardFoot, button.c3-creatorButton, pre.c3-viewerCode' },
  'deepseek-onboarding-dialog': {
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': 'button:is(.c1-helpButton,.c1-secondaryButton)',
    'label.primary': `${confirmation} h2.c3-title`,
    'label.secondary': `${confirmation} p.c0-description`,
    'control.icon-action': 'button.c1-helpButton',
    'control.icon-action.hover': 'button.c1-helpButton:enabled:is(:hover,:focus-visible)'
  },
  'onboarding-modal': {
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': 'button:is(.c3-helpButton,.c3-secondaryButton)',
    'label.primary': `${confirmation} h2.c0-title`,
    'label.secondary': `${confirmation} p.c2-description`,
    'control.icon-action': 'button.c3-helpButton',
    'control.icon-action.hover': 'button.c3-helpButton:enabled:is(:hover,:focus-visible)'
  },
  'subagent-model-selection-fields': { 'panel.border': 'fieldset.c0-models, .c0-modelGroup + .c0-modelGroup' },
  'model-list-editor': {
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': ':is(.c0-modelCatalog,.c0-modelEntry,.c0-modelEmpty,button.c0-addModelButton)',
    'label.primary': `${confirmation} :is(h2.c1-title,p.c1-description), button.c0-addModelButton`,
    'label.secondary': '.c0-modelCatalogTitle, .c0-modelEmpty, button.c0-linkButton:not(:hover)',
    'control.icon-action.hover': 'button.c0-linkButton:enabled:hover'
  },
  'voice-setup-prompt': { 'dialog.scrim': `${modalMask}::after` },
  'voice-setup-dialog': {
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} h2.c0-title`
  },
  'shortcut-reference': {
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} h2.c0-title`,
    'panel.border': '.c0-searchField, footer.c0-footer, button.c0-recorder:not(.c0-invalid)',
    'control.edge': '.c0-searchField',
    'field.text': '.c0-searchField',
    'field.copy': 'input.c0-search[type="search"]',
    'field.copy.placeholder': 'input.c0-search[type="search"]::placeholder',
    'field.focus': '.c0-searchField:focus-within',
    'control.focus': '.c0-searchField:has(input.c0-search:focus-visible)'
  },
  'workspace-pick-flow': {
    ...menu('.c0-surface.c1-list[role="menu"]', 'c1'),
    'label.secondary': '.c1-item:disabled > .c1-check',
    'panel.border': '.c1-footer',
    'label.primary': `${confirmation} h2.c2-title`,
    'field.error': `${confirmation} .c4-modalError[role="alert"]`,
    'control.icon-action': `${confirmation} button.c2-close`,
    'control.icon-action.hover': `${confirmation} button.c2-close:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${confirmation} button.c2-close:focus-visible`
  },
  'discover-section': {
    'label.primary': '.c0-empty > .c0-emptyTitle, .c0-section :is(.c0-cardOpen,.c0-detailTitle,.c0-sectionTitle,.c0-strong,.c0-facts dd)',
    'label.secondary': '.c0-empty > .c0-muted, .c0-section :is(.c0-description,.c0-detailDescription,.c0-meta,.c0-facts dt)',
    'icon.ink': '.c0-empty > svg[aria-hidden="true"], .c0-search .c3-icon',
    'settings.card.surface': '.c0-card[data-market-entry]',
    'field.select': 'span.c3-wrap.c0-search',
    'field.copy': '.c0-search input.c3-input',
    'chat.output-inline-code': '.c0-facts code',
    'label.tag': '.c0-categories button[aria-pressed="false"]',
    'panel.edge': '.c0-card[data-market-entry], .c0-notice[role="note"]',
    'panel.border': '.c0-versionRow[data-market-version], .c0-facts > div, .c0-section span.c0-icon, span.c3-wrap.c0-search:not(:focus-within)',
    'panel.border.active': 'span.c3-wrap.c0-search:focus-within',
    'feedback.warning.surface': '.c0-notice[role="note"]',
    'feedback.warning': '.c0-notice[role="note"] > svg',
    'chat.output-link': '.c0-facts a.c0-link[href]',
    'field.copy.placeholder': '.c0-search input.c3-input::placeholder',
    'disclosure.trigger.hover': '.c0-card[data-market-entry]:is(:hover,:focus-within)',
    'control.edge': '.c0-search, .c0-categories button[aria-pressed]',
    'choice.pill.active': '.c0-categories button[aria-pressed="true"]',
    'control.focus': '.c0-section :is(button.c0-cardOpen,button.c0-crumb,a.c0-link,input.c3-input,.c0-categories button):focus-visible'
  },
  'task-manager-page': {
    'settings.overlay.surface': 'section.c2-page[data-testid="task-manager-page"]',
    'label.primary': '.c2-pageHeading h1',
    'label.secondary': '.c2-rowSummary, .c2-endedRow .c2-rowTitle, button.c2-filterTab[aria-pressed="false"]',
    'icon.ink': '.c2-rowGlyph, .c2-searchField .c2-icon',
    'choice.pill.hover': 'button.c2-filterTab[aria-pressed="false"]:enabled:hover',
    'choice.pill.active': 'button.c2-filterTab[aria-pressed="true"]',
    'field.copy': '.c2-searchField input.c1-input',
    'field.copy.placeholder': '.c2-searchField input.c1-input::placeholder',
    'control.focus': 'button.c2-filterTab:focus-visible, .c2-searchField input.c1-input:focus-visible'
  },
  'popup-select-view': {
    'chat.suggestions': '.c1-surface.c0-card > .c1-material',
    'chat.suggestion-scroll': '.c0-viewport[role="listbox"]',
    'chat.option': '.c0-row[role="option"]',
    'chat.option-idle': '.c0-row[role="option"][aria-selected="false"]',
    'chat.option-active': '.c0-row[role="option"][aria-selected="true"]',
    'chat.option-line': '.c0-row[role="option"][aria-selected="true"]::after',
    'field.text': '.c0-card > input.c0-search',
    'field.copy.placeholder': '.c0-card > input.c0-search::placeholder',
    'field.focus': '.c0-card > input.c0-search:focus',
    'label.secondary': '.c0-card > .c0-status, .c0-row :is(.c0-detail,.c0-badge)',
    'menu.group.heading': '.c2-heading[data-menu-group-heading]',
    'menu.group.stuck': '.c2-heading[data-menu-group-heading][data-stuck]',
    'menu.item.selected.check': '.c0-row .c0-check',
    'field.error': '.c0-card .c0-error[role="alert"] > .c0-errorText',
    'control.edge': '.c0-card :is(input.c0-search,button.c0-retry)',
    'control.focus': '.c0-card :is(input.c0-search,button.c0-retry):focus-visible',
    'panel.border': '.c0-card button.c0-retry',
    'label.primary': '.c0-card button.c0-retry',
    'choice.option.hover': '.c0-card button.c0-retry:enabled:hover'
  },
  'team-action': {
    'control.edge': 'button:is(.c0-trigger,.c0-expandToggle)',
    'disclosure.trigger': 'button:is(.c0-trigger,.c0-expandToggle)',
    'disclosure.trigger.hover': 'button:is(.c0-trigger,.c0-expandToggle):enabled:hover',
    'control.focus': 'button:is(.c0-trigger,.c0-expandToggle):focus-visible',
    'popover.plate': '.c0-panel',
    'panel.edge': '.c0-panel',
    'panel.artifact': '.c0-panel .c0-task',
    'settings.card.surface': '.c0-panel button.c0-member',
    'label.primary': '.c0-panel h3, button.c0-member, .c0-memberNameText, .c0-taskTitle',
    'label.secondary': '.c0-memberText small, .c0-memberModel, .c0-count, .c0-meta, .c0-panel :is(.c0-taskState,.c0-inactiveIcon,.c0-emptyNotice)',
    'label.tag.warning': '.c0-warning',
    'status.dot': '.c1-dot',
    'status.done': '.c1-dot[data-state="done"]',
    'status.warning': '.c1-dot[data-state="warning"]',
    'status.error': '.c1-dot[data-state="error"]',
    'status.idle': '.c1-dot[data-state="idle"]',
    'status.spinner': '.c0-panel :is(.c0-memberDot,.c0-taskState,.c0-notice) > svg.c1-spinner',
    'status.spinner.track': '.c0-panel svg.c1-spinner .c1-spinnerTrack'
  },
  'tool-row': {
    'panel.border': 'button.c4-inspectButton',
    'chat.tool-running': '[data-tool][data-state="running"]',
    'shimmer.tokens': ':scope',
    'control.edge': '[data-tool] [data-disclosure-row]',
    'disclosure.trigger.hover': '[data-tool] [data-disclosure-row][role="button"]:is(:hover,.forceHover)',
    'control.focus': '[data-tool] [data-disclosure-row]:focus-visible, [data-read] button.c0-action:focus-visible, button.c4-inspectButton:focus-visible',
    'label.primary': '[data-tool] .c4-title',
    'label.tag.warning': '[data-tool][data-state="stopped"] .c4-stoppedSummary',
    'label.tag.danger': '[data-tool][data-state="error"] :is(.c4-errorSummary,.c4-ioText[data-error])',
    'chat.output-surface': '[data-tool] :is(.c4-ioCard,[data-read])',
    'chat.output-banner': '[data-read] [data-code-block-banner]',
    'chat.output-metadata': '[data-tool] :is(.c4-ioLabel,.c0-language,.c0-status,.c1-gutter)',
    'chat.output-action': '[data-read] button.c0-action, button.c4-inspectButton',
    'settings.card.surface': 'button.c4-inspectButton:not(:hover)',
    'chat.output-action-hover': '[data-read] button.c0-action:enabled:hover, button.c4-inspectButton:enabled:hover',
    'chat.output-muted': '.c4-ioCard .c4-ioText:not([data-error])',
    'chat.output-link': '[data-tool] .c4-fileLink'
  },
  'code-body': { 'chat.code-block': '[data-code-preview] .c1-block', 'chat.code-text': '[data-code-preview] .c1-content[data-code-block-content]' },
  'chat-group-seat': {
    ...processScroll,
    ...rails(direct),
    'tree.tokens': ':scope',
    'chat.process-tree.direct': direct,
    'chat.process-tree.echo': `${direct}::after`,
    'chat.process-row': `[data-step-process-body]:not([hidden]) ${direct}`
  },
  'tool-call-tree': {
    ...rails(nested),
    'tree.nested': nested,
    'tree.tokens': ':scope',
    'chat.process-tree.subcalls': '.c3-subCalls[data-subcalls]',
    'chat.process-tree.branch': `${nested}::after`,
    'chat.process-tree.junction': '.c3-subCalls[data-subcalls]'
  },
  input: { 'icon.ink': '[data-dss-whale-input-field] > .icon' },
  'text-shimmer': { 'shimmer.tokens': ':scope', 'shimmer.separator': '.root[data-shimmer] > .content > .separatorDot[data-shimmer-decoration]' },
  menu: { ...menu('.c1-surface[data-menu-material], .c0-submenu[data-menu-material]', 'c0'), ...menuListShadow('c0') },
  'menu-item-button': { ...menu('.c1-surface[data-menu-material]', 'c0'), ...menuListShadow('c0') },
  'zoom-controls': {
    ...menu('.c0-zoomMenu[role="menu"]', 'c2'),
    'popover.plate': '.c0-panel:has(button.c0-percent)',
    'material.elevation': '.c0-panel:has(button.c0-percent)',
    'popover.elevation.panel': '.c0-panel:has(button.c0-percent)',
    'panel.edge': '.c0-panel:has(button.c0-percent)',
    'panel.border': '.c0-panel:has(button.c0-percent)'
  },
  'menu-surface': { ...menu('.c0-surface[data-menu-material]', 'c1'), ...menuListShadow('c1') },
  'menu-group': {
    ...menu('.c1-surface[data-menu-material]', 'c2'),
    ...menuListShadow('c2'),
    'menu.group.heading': '.c0-heading[data-menu-group-heading]',
    'menu.group.stuck': '.c0-heading[data-menu-group-heading][data-stuck]'
  },
  modal: {
    ...modalBindings,
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c0-title,p.c0-description)`,
    'control.edge': '.c1-button,.c0-close',
    'control.icon-action': 'button.c0-close',
    'control.icon-action.hover': 'button.c0-close:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button.c0-close:focus-visible'
  },
  'appearance-row': {
    'panel.border': 'div.group',
    'label.primary': '.group > .title, button.themeCube[aria-pressed]:enabled',
    'settings.cube': 'button.themeCube[aria-pressed]',
    'settings.choice-hover': 'button.themeCube[aria-pressed="false"]:enabled:hover',
    'settings.choice-active': 'button.themeCube[aria-pressed="true"]',
    'settings.choice-motion': 'button.themeCube[aria-pressed]'
  },
  'file-card': {
    ...attachmentFile('c0', 'c1'),
    'attachment.remove': 'button.c0-remove',
    'attachment.remove.active': 'button.c0-remove:is(.c0-removeFailed,:enabled:hover,:focus-visible)',
    'control.focus': 'button:is(.c0-remove,.c0-retry):focus-visible'
  },
  'composer-attachments': {
    'attachment.remove': 'button:is(.c0-remove,.c1-remove,.c2-remove)',
    'attachment.remove.active': 'button:is(.c0-remove,.c1-remove,.c2-remove):is(.c2-removeFailed,:enabled:hover,:focus-visible)',
    'image.frame': 'button:is(.c0-thumbnail,.c1-thumbnail)',
    'panel.edge': 'button:is(.c0-thumbnail,.c1-thumbnail)',
    'panel.border': 'button:is(.c0-thumbnail,.c1-thumbnail)',
    'control.edge': '.c1-root > button.c1-arrow',
    'shell.icon-button-float': '.c1-root > button.c1-arrow',
    'shell.icon-button-hover': '.c1-root > button.c1-arrow:enabled:hover',
    'control.focus': 'button:is(.c0-remove,.c1-remove,.c2-remove,.c2-retry,.c0-thumbnail,.c1-thumbnail,.c1-arrow):focus-visible',
    ...attachmentFile('c2', 'c3')
  },
  'disclosure-row': {
    'shimmer.tokens': ':scope',
    'chat.process-row': '[data-disclosure-header]:has([data-shimmer])',
    'control.edge': '[data-disclosure-row]:is([role="button"],.forceHover)',
    'disclosure.trigger.hover': '[data-disclosure-row]:is([role="button"]:hover,.forceHover)',
    'control.focus': '[data-disclosure-row][role="button"]:focus-visible',
    'label.primary': '[data-disclosure-row] .c0-title:not([data-shimmer] *)',
    'icon.ink': '[data-disclosure-row] .c0-leading'
  },
  'conversation-content': {
    ...compact('[data-composer-card] .c2-row', '[data-composer-card] button.c2-add'),
    ...send('[data-composer-card] button.c2-primary'),
    'chat.composer-add': '[data-composer-card] button.c2-add',
    'chat.frame-surface': '.c0-root[data-phase]:has(> [data-conversation-content][data-content-phase])',
    'shell.corner-marks': '.c0-root[data-phase]:has(> [data-conversation-content][data-content-phase])::after',
    'label.primary': '[data-conversation-content] :is(.c1-headline,button.c1-workspace)',
    'icon.ink': '[data-conversation-content] :is(.c1-fish,.c1-folder)',
    'label.secondary': '[data-conversation-content] :is(.c1-chevron,[data-composer-placeholder])',
    'chat.composer-controls': '[data-composer-card] button.c2-add',
    'label.tag': '[data-conversation-content] .c1-previewBadge',
    'label.tag.info': '[data-conversation-content] .c1-previewBadge',
    ...composerCard,
    'chat.draft': '[data-composer-card] [contenteditable="true"][role="textbox"]'
  },
  'hover-card': {
    'popover.tokens': '.card.media',
    'popover.plate': '.card:is(.preview,.copyable)',
    'material.elevation': '.card',
    'popover.elevation.compact': '.card:not(.media,.preview)',
    'popover.elevation.panel': '.card:is(.media,.preview)',
    'panel.edge': '.card:is(.media,.preview,.copyable)',
    'control.focus': '.card.copyable:focus-visible',
    'label.tag.success': '.card.feedback .copied'
  },
  'voice-input': { 'label.secondary': '.c0-waveform, .c0-activityMessage[role="status"]' },
  'picker-popover': {
    'popover.tokens': '.c0-panel:is(.c1-calendar,.c2-clock)[role="dialog"]',
    'material.elevation': '.c0-panel',
    'label.secondary': '.c1-weekday[role="columnheader"]',
    'control.icon-action': 'button.c1-nav',
    'control.icon-action.hover': 'button.c1-nav:enabled:hover',
    'choice.option.hover': ':is(.c1-cell[role="gridcell"],.c2-option[role="option"])[aria-selected="false"]:hover',
    'choice.option.current': '.c1-cell[aria-current="date"]',
    'choice.option.selected': ':is(.c1-cell,.c2-option)[aria-selected="true"]',
    'control.focus.inset': ':is(button.c1-nav,.c1-cell[aria-selected],.c2-option[aria-selected]):focus-visible'
  },
  'tab-menu': {
    'menu.tokens': '.c1-surface.c0-menu[data-dockkit-tab-menu][data-menu-material]',
    'panel.border': '.c0-menu[data-dockkit-tab-menu]',
    'choice.option': 'button.c0-menuItem[role="menuitem"]',
    'choice.option.hover': 'button.c0-menuItem:enabled:is(:hover,:focus-visible), .c0-menuItem[data-dockkit-menu-close] + button.c0-menuItem:enabled'
  },
  'menu-view': {
    'popover.tokens': '.c0-menu[data-trigger-menu][data-overflow-below]::after',
    'panel.border': 'nav.c0-crumbs',
    'menu.group.heading': '.c0-sectionTitle, .c0-groupTitle',
    'label.secondary': '.c0-itemAlias, .c0-itemDescription, .c0-drillHintText, kbd.c0-drillHint, .c0-crumbSeparator',
    'shortcut.key': 'kbd.c0-drillHint',
    'control.icon-action': '.c0-drill, button.c0-crumb:not(.c0-crumbCurrent)',
    'control.icon-action.hover': '.c0-drill:is(:hover,:focus-visible), button.c0-crumb:enabled:is(:hover,:focus-visible)',
    'label.primary': 'button.c0-crumb.c0-crumbCurrent',
    'preview.skeleton': '[role="status"] .c0-skeletonBar',
    'feedback.motion': '.c0-skeletonBar',
    'chat.suggestions': '.c1-surface.c0-menu[data-trigger-menu] > .c1-material',
    'chat.suggestion-scroll': '.c0-viewport[role="listbox"]',
    'chat.option': 'button.c0-item[role="option"]',
    'chat.option-idle': 'button.c0-item[role="option"][aria-selected="false"]',
    'chat.option-active': 'button.c0-item[role="option"][aria-selected="true"]',
    'chat.option-line': 'button.c0-item[role="option"][aria-selected="true"]::after'
  },
  'float-layer': {
    'overlay.dock-float': '.float[data-dockkit-float]',
    'material.elevation': '.float[data-dockkit-float]',
    'popover.elevation.panel': '.float[data-dockkit-float]',
    'overlay.dock-float-active': '.float[data-dockkit-float-active]',
    'label.primary': '.float[data-dockkit-float] [data-dockkit-float-title]',
    'control.icon-action': 'button:is([data-dockkit-float-dock],[data-dockkit-float-close])',
    'control.icon-action.hover': 'button:is([data-dockkit-float-dock],[data-dockkit-float-close]):enabled:is(:hover,:focus-visible)',
    'control.focus': 'button:is([data-dockkit-float-dock],[data-dockkit-float-close]):focus-visible'
  },
  'segmented-control': {
    'preview.viewport': '.control[role="tablist"]',
    'parameter.choice': '.control[role="tablist"] > button.tab[role="tab"]',
    'parameter.choice.hover': '.control > button.tab[role="tab"]:not(:disabled):is(:hover,.forceHover)',
    'parameter.choice.selected': '.control > button.tab[role="tab"][aria-selected="true"]',
    'control.focus': '.control > button.tab[role="tab"]:focus-visible',
    'navigation.indicator.native': '.control > .indicator'
  },
  'segmented-tabs': {
    ...navigationTabs('.c1-tabs > button.c1-tab[role="tab"]'),
    'preview.viewport': '.c1-tabs[role="tablist"]',
    'control.focus': '.c1-tabs > button.c1-tab[role="tab"]:focus-visible',
    'navigation.indicator.native': '.c1-tabs > .c1-indicator'
  },
  'code-block': { ...fence, 'chat.code-text': '.c1-content' },
  'terminal-block': {
    'chat.code-block': '.c3-block',
    'chat.code-text': '.c3-output',
    'chat.prose': '[data-terminal] .c3-command',
    'chat.output-muted': '[data-terminal] :is(.c3-cwd,.c3-empty)',
    'chat.output-action': terminalAction,
    'chat.output-action-hover': `${terminalAction}:enabled:hover`,
    'chat.output-sticky-action': '[data-terminal] button.c3-copyButton',
    'control.focus': `${terminalAction}:focus-visible`,
    'panel.border': '.c3-block[data-body] .c3-header'
  },
  'markdown-text': {
    ...markdownTable('.c2-tableScroll'),
    ...fence,
    'typography.prose': '.c2-markdown',
    'chat.inline-code': '.c2-markdown code:not(pre *)',
    'chat.output-link': '.c2-markdown a[href]',
    'chat.output-link-underline': '.c2-markdown a[href]',
    'control.focus': `${fence['control.focus']}, .c2-markdown a[href]:focus-visible`
  },
  'assistant-markdown': assistantMessage,
  'assistant-node-view': assistantMessage,
  'translation-body': { 'chat.inline-code': '.c1-markdown code:not(pre *)', 'field.error': '.c0-toolbar .c0-failure[role="status"]' },
  'user-message-node-view': {
    'chat.user-bubble': '.c0-bubble',
    'chat.message-bubble-face': '.c0-bubble',
    'label.secondary': '.c0-referenceSummary',
    'chat.output-action': '.c1-actions button.c1-action',
    'chat.output-action-hover': '.c1-actions button.c1-action:not([data-unavailable]):hover'
  },
  'composer-content-editable': {
    ...inputScroll,
    ...composerCard,
    'chat.composer-picker': '[data-composer-card].cardWorkspaceTrigger',
    'chat.draft': '.input',
    'label.secondary': '.card [data-composer-placeholder]'
  },
  'ask-question-card': { ...questionAnswer(''), 'panel.border': 'dl.card, div.card' },
  'question-tool-row': {
    ...questionAnswer('c3-'),
    'shimmer.separator': toolSeparator,
    'shell.icon-button-float': 'button.c4-panelButton:not(:hover)',
    'panel.border': 'dl.c3-card, button.c0-inspectButton',
    'shimmer.tokens': ':scope',
    'control.edge': 'button:is(.c0-inspectButton,.c4-panelButton)',
    'chat.output-action': 'button.c0-inspectButton',
    'settings.card.surface': 'button.c0-inspectButton:not(:hover)',
    'chat.output-action-hover': 'button.c0-inspectButton:enabled:hover',
    'label.primary': '.c3-question, .c3-answer, .c0-title',
    'label.secondary': '.c3-skipped, .c3-unansweredQuestion, .c0-summary',
    'disclosure.trigger.hover': 'button.c4-panelButton:hover',
    'control.focus': 'button:is(.c0-inspectButton,.c4-panelButton):focus-visible'
  },
  'permission-select': {
    ...compact('button.c0-trigger'),
    ...menu('.c2-surface.c1-list[role="menu"]', 'c1'),
    'panel.edge': '.c2-surface.c1-list[role="menu"], .c2-surface > .c2-material',
    'field.select': 'button.c0-trigger[aria-haspopup="menu"]',
    'control.edge': 'button.c0-trigger, .c1-list button.c1-item[role="menuitem"]',
    'choice.option.selected': '.c1-list button.c1-item.c1-selected',
    'label.tag': '.c0-optionLabel .c0-badge',
    'control.focus': 'button.c0-trigger:focus-visible, .c1-list button.c1-item:focus-visible'
  },
  'question-composer': {
    'chat.question-card': '.c1-card',
    'panel.edge': '.c1-card',
    'panel.border': '.c1-field.c1-customBlock:not(:focus-within), button.c1-option[aria-checked="true"]',
    'panel.border.active': '.c1-field.c1-customBlock:focus-within',
    'chat.question-choice': '.c1-option[aria-checked="true"]',
    'choice.option': 'button.c1-option',
    'choice.option.hover': 'button.c1-option:enabled:hover',
    'choice.option.selected': 'button.c1-option[aria-checked="true"]',
    'control.edge': 'button:is(.c1-option,.c1-iconButton)',
    'control.icon-action': 'button.c1-iconButton',
    'control.icon-action.hover': 'button.c1-iconButton:enabled:hover',
    'control.focus': ':is(button.c1-option,button.c1-iconButton,textarea.c1-fieldInput):focus-visible',
    'chat.editor': 'textarea.c1-fieldInput',
    'chat.editor-focus': 'textarea.c1-fieldInput:focus',
    'label.primary': '.c1-card :is(.c1-title,.c1-optionLabel)',
    'label.secondary': '.c1-card :is(.c1-eyebrow,.c1-description,.c1-progress,.c1-reviewNote)',
    'choice.indicator': '.c1-checkbox:not(.c1-checkboxChecked)::before',
    'choice.indicator.checked': '.c1-checkbox.c1-checkboxChecked::before',
    'choice.indicator.checkmark': '.c1-checkboxChecked > svg',
    'label.tag': '.c1-card :is(.c1-badge,.c1-waitStatus)'
  },
  'reasoning-row': {
    'chat.reasoning': '.c0-thinkBody',
    'chat.reasoning-active': '[data-variant="think"][data-state="running"] [data-disclosure-header]',
    'chat.process-row': '[data-variant="think"][data-state="running"] [data-disclosure-header]',
    'shimmer.tokens': ':scope'
  },
  'input-bar': {
    ...inputScroll,
    ...compact('.c4-row', '.c4-row button:is(.c0-chip,.c1-trigger,.c2-trigger,.c4-add)'),
    ...send('[data-composer-card] button.c4-primary'),
    'chat.composer-add': '[data-composer-card] button.c4-add',
    ...composerCard,
    'chat.composer-picker': '[data-composer-card].c4-cardWorkspaceTrigger',
    'chat.draft': '.c4-input',
    'composer.chip': 'button.c0-chip',
    'chat.composer-controls': 'button:is(.c0-chip,.c1-trigger,.c2-trigger,.c4-add), .c4-cardWorkspaceTrigger::after',
    'label.secondary': '.c4-card :is([data-composer-placeholder],.c1-chevron,.c2-chevron)',
    'chat.message-attachment': 'button.c3-thumbnail',
    'attachment.remove': 'button.c3-remove'
  },
  'settings-root': {
    ...formSize('.c0-options .c3-row', 'button.c3-selector'),
    'label.primary': '.c0-panel :is(.c0-navTitle,.c2-title,.c3-title,button.c0-navCell,button.c2-themeCube,button.c3-selector), button.c0-trigger',
    'field.select': '.c0-panel button.c3-selector',
    'control.icon-action': '.c0-panel button.c0-close',
    'control.icon-action.hover': '.c0-panel button.c0-close:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button.c0-trigger:focus-visible, .c0-panel button:is(.c0-navCell,.c0-close,.c3-selector):focus-visible',
    'panel.border': '.c2-group, .c3-row',
    'settings.panel': '.c0-panel',
    'settings.plane': '.c0-panel',
    'settings.header': '.c0-header',
    'disclosure.trigger.hover': 'button.c0-trigger:enabled:hover',
    'settings.nav': '.c0-navCell',
    'settings.nav-label': '.c0-navLabel',
    'settings.cube': 'button.c2-themeCube[aria-pressed]',
    'settings.choice-hover': '.c0-navCell:hover, button.c2-themeCube:hover',
    'settings.choice-active': '.c0-navCell.c0-active, button.c2-themeCube[aria-pressed="true"]'
  },
  'general-section': {
    ...formSize('.c2-row', 'button.c2-selector, .c3-stepper, button.c3-expander'),
    'panel.border': '.c2-row, .c1-group',
    'label.primary': ':is(.c1-title,.c2-title,.c3-title,.c3-value,.c4-row), button:is(.c1-themeCube,.c2-selector)',
    'label.secondary': '.c3-desc, .c3-unit',
    'field.select': 'button.c2-selector, .c3-stepper',
    'disclosure.trigger.hover': 'button.c2-selector:enabled:hover, button.c3-arrow:enabled:hover',
    'settings.cube': '.c1-themeCube',
    'settings.choice-hover': '.c1-themeCube:hover',
    'settings.choice-active': '.c1-themeCube.c1-selected'
  },
  'session-node-item': {
    'shell.left-plane': ':scope > div:has(> .c1-sessionRow)',
    'shell.session': '.c1-sessionRow',
    'shell.row-hover': '.c1-sessionRow:is(:hover,.hoverRow)',
    'shell.row-current': '.c1-sessionRow.c1-selected',
    'shell.row-motion': '.c1-sessionRow',
    'label.primary': '.c1-sessionRow',
    'label.secondary': '.c1-sessionRow :is(.c1-time,.c1-slot)',
    'icon.ink': '.c1-sessionRow .c1-pinIndicator'
  },
  'search-result-item': {
    'shell.left-plane': ':scope > div:has(> .c1-searchResultRow)',
    'shell.session': '.c1-searchResultRow',
    'shell.row-hover': '.c1-searchResultRow:hover',
    'shell.row-current': '.c1-searchResultRow.c1-selected',
    'shell.row-motion': '.c1-searchResultRow',
    'label.primary': '.c1-searchResultRow',
    'label.secondary': '.c1-searchResultRow :is(.c1-searchResultWorkspace,.c1-searchResultSnippet,.c1-slot)'
  },
  'project-row-item': {
    'shell.left-plane': ':scope > div:has(> .projectRow)',
    'shell.workspace': '.projectRow',
    'shell.row-hover': '.projectRow:is(:hover,.hoverRow,.menuOpen)',
    'disclosure.trigger.hover': '.projectRow:is(:hover,.hoverRow,.menuOpen)'
  },
  'question-reply-view': questionReply,
  'question-reply-bubble': questionReply,
  'sidebar-root': {
    ...workspaceRows,
    'shell.sidebar-paint': '.c4-root',
    'shell.left': '.c4-root',
    'shell.left-plane': '.c4-root, :scope > div > .c0-list',
    'shell.sample-width': '.c4-root',
    'shell.row-track': '.c4-root:not(.c4-collapsed) :is(.c4-logoRow,.c4-newSession,.c4-panelList,.c3-triggerRow,.c0-groupSection)',
    'shell.sample-tree-gutter': '.c4-root:not(.c4-collapsed) .c0-root',
    'shell.tree-row-edge': '.c4-root:not(.c4-collapsed) [role="treeitem"][data-row-key]',
    'shell.row-span': '.c4-root:not(.c4-collapsed) :is(.c4-panelEntryWide,.c4-moreAnchor,.c4-panelRow,button[data-signed-out="true"])',
    'shell.brand-track': '.c4-root:not(.c4-collapsed) .c4-logoRow',
    'shell.row-leading': '.c4-root:not(.c4-collapsed) :is(.c4-brand,.c4-panelRow,button[data-signed-out="true"])',
    'shell.account': '.c4-footArea button[data-signed-out="true"]',
    'shell.rail': '.c4-root.c4-collapsed',
    'shell.rail-group': '.c4-collapsed > :is(.c4-logoRow,.c4-newSession,.c4-panelList,.c4-regionArea,.c4-footArea)',
    'shell.rail-toggle': railToggle,
    'shell.rail-mark': `${railToggle} > .c4-railMark`,
    'shell.rail-icon': `${railToggle} > svg`,
    'shell.rail-icon-show': `${railToggle}:is(:hover,:focus-visible) > svg`,
    'shell.rail-mark-hide': `${railToggle}:is(:hover,:focus-visible) > .c4-railMark`,
    'shell.brand-mark': '.c4-brandMark',
    'shell.brand-name': '.c4-brandName',
    'shell.new-session': '.c4-newSession',
    'panel.border': 'button.c4-newSession',
    'shell.navigation': '.c4-panelRow',
    'shell.row-hover': `${workspaceRows['shell.row-hover']}, .c4-panelRow:hover, .c4-newSession:hover, .c4-footArea button[data-signed-out]:hover`,
    'shell.row-current': `${workspaceRows['shell.row-current']}, .c4-panelRow.c4-panelActive`,
    'shell.row-motion': `${workspaceRows['shell.row-motion']}, .c4-panelRow, .c4-newSession`,
    'shell.search': '.c0-searchInput',
    'label.primary': '.c4-root :is(.c4-newSession,.c0-searchInput,.c1-sessionRow)',
    'label.secondary': '.c4-root :is(.c0-sectionHeader,.c1-time,.c1-slot,.c4-buildVersion)',
    'field.copy.placeholder': '.c4-root .c0-searchInput::placeholder',
    'icon.ink': '.c4-root .c1-sessionRow :is(.c1-pinIndicator,.c1-chevron)'
  }
}

function outputToolbar(prefix: string, action = `[data-code-block-banner] .${prefix}actions > button.${prefix}action`): SurfaceBindings {
  const banner = '[data-code-block-banner]'
  return {
    'chat.output-banner': banner,
    'chat.output-metadata': `${banner} :is(.${prefix}language,.${prefix}title,.${prefix}status)`,
    'chat.output-action': action,
    'chat.output-action-hover': `${action}:enabled:is(:hover,.forceHover)`,
    'chat.output-action-pressed': `${action}[aria-pressed="true"]`,
    'control.focus': `${action}:focus-visible`
  }
}
const searchAction = '[data-search] button:is(.copyButton,.fileHeader[aria-expanded],.expand)'
const outputBindings: Readonly<Record<string, SurfaceBindings>> = {
  'read-block': {
    ...outputToolbar('c0-'),
    'chat.output-surface': '.c0-card[data-read]',
    'chat.output-metadata': '[data-read] :is(.c0-language,.c0-title,.c0-status,.c1-gutter)',
    'chat.prose': '[data-read] .c1-content',
    'chat.monospace': '[data-read] .c0-body'
  },
  'diff-block': {
    ...outputToolbar('c0-'),
    'chat.output-surface': '.c0-card[data-diff]',
    'chat.output-muted': '[data-diff] :is(.c1-path,.c1-context)',
    'chat.output-metadata': `${outputToolbar('c0-')['chat.output-metadata']}, [data-diff] :is(.c0-language,.c1-gap)`,
    'chat.output-diff-add': '[data-diff] .c1-line.c1-add',
    'chat.output-diff-delete': '[data-diff] .c1-line.c1-del',
    'chat.monospace': '[data-diff] .c0-body'
  },
  'search-block': {
    'chat.output-surface': '.block[data-search]',
    'chat.output-banner': '[data-search] > .header',
    'chat.output-muted': '[data-search] :is(.summary,.empty)',
    'chat.output-metadata': '[data-search] :is(.lineNumber,.fileCount)',
    'chat.prose': '[data-search] .filePath',
    'chat.monospace': '[data-search] > .body',
    'chat.output-action': searchAction,
    'chat.output-action-hover': `${searchAction}:enabled:hover`,
    'chat.output-focus-inset': `${searchAction}:focus-visible`
  },
  'web-block': {
    'chat.output-surface': '.c0-block[data-web]',
    'chat.prose': '[data-web] .c0-answer > .c1-markdown',
    'chat.output-inline-code': '[data-web] .c1-markdown :not(pre) > code',
    'chat.output-link': '[data-web] :is(a.c0-sourceLink,a.c0-fetchUrl)',
    'chat.output-muted': '[data-web] :is(.c0-snippet,.c0-status), [data-web] .c0-source::marker',
    'chat.output-metadata': '[data-web] :is(.c0-published,.c0-truncated)',
    'control.focus': '[data-web] :is(a.c0-sourceLink,a.c0-fetchUrl):focus-visible'
  },
  'json-block': {
    'chat.output-surface': '.root > pre.body',
    'chat.monospace': '.root > pre.body',
    'chat.output-action': '.root > button.toggle',
    'chat.output-action-hover': '.root > button.toggle:enabled:hover',
    'control.focus': '.root > button.toggle:focus-visible'
  },
  'command-text': {
    'chat.prose': '.text[data-command-text]',
    'chat.monospace': '.text[data-command-text]',
    'chat.output-focus-inset': '.text[data-command-text][tabindex="0"]:focus-visible'
  },
  'user-text-run': { 'chat.prose': '.plainRun', 'chat.output-reference': 'span.refChip[data-ref-chip]' },
  'file-reference': {
    'chat.prose': '.c0-plainRun',
    'chat.output-link': 'button[data-ref-chip="file"]',
    'chat.output-link-underline': 'button[data-ref-chip="file"]:is(:hover,:focus-visible,.forceHover)',
    'chat.output-link-focus': 'button[data-ref-chip="file"]:focus-visible',
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} :is(h2.c2-title,p.c2-description)`,
    'control.icon-action': `${confirmation} button.c2-close`,
    'control.icon-action.hover': `${confirmation} button.c2-close:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${confirmation} button.c2-close:focus-visible`
  },
  'reference-chip': {
    'chat.prose': '.c0-plainRun',
    'chat.output-reference': 'span.c0-refChip[data-ref-chip]',
    'chat.output-link': 'button.c0-refChip.c1-fileMention[data-ref-chip]',
    'chat.output-link-underline': 'button.c0-refChip.c1-fileMention[data-ref-chip]:is(:hover,:focus,.forceHover)',
    'chat.output-link-focus': 'button.c0-refChip.c1-fileMention[data-ref-chip]:focus-visible'
  },
  'code-toolbar': { ...outputToolbar(''), 'chat.output-surface': '.card:has(> [data-code-block-banner])' }
}

const panelSpecimenBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const scroll = whaleScrollbarBindings
  const clock = '.c1-panel.c0-clock[role="dialog"]'
  const calendar = '.c1-panel.c0-calendar[role="dialog"]'
  const clockOption = '.c0-column[role="listbox"] > .c0-option[role="option"]'
  const calendarCell = '.c0-grid[role="grid"] .c0-cell[role="gridcell"][aria-selected]'
  const goal = '[data-goal-bar] > .c0-bar'
  const goalButton = `${goal} .c0-actions > button.c0-iconBtn`
  const goalBindings = {
    'material.elevation': goal,
    'popover.elevation.panel': goal,
    'popover.plate': `${goal}::before`,
    'panel.edge': `${goal}, ${goal}::before`,
    'label.primary': `${goal} .c0-label`,
    'label.secondary': `${goal} :is(.c0-objective,.c0-goalGlyph)`,
    'control.edge': goalButton,
    'control.icon-action': goalButton,
    'control.icon-action.hover': `${goalButton}:enabled:hover`,
    'control.focus': `${goalButton}:focus-visible`
  }
  const permissionTrigger = 'button.c0-selector[aria-haspopup="menu"]'
  const permissionMenu = '.c2-surface.c1-list[role="menu"]'
  const permissionItem = `${permissionMenu} button.c1-item[role="menuitem"]`
  const taskMenu = '.list[role="menu"]'
  const taskItem = `${taskMenu} button.item[role="menuitem"]`
  const reminders = 'ul.menu.snapshotStatic'
  const reminderTrigger = 'button.trigger[data-schedule-reminder-entry]'
  const cordis = '[data-cordis-panel="true"]'
  const cordisBadge = 'button.c0-badge[data-cordis-badge]'
  const cordisAction = `${cordis} button.c0-actionButton`
  const cordisVersion = `${cordis} .c0-versionPicker > select`
  return {
    'clock-picker': {
      'material.elevation': clock,
      'popover.elevation': clock,
      'popover.plate': clock,
      'panel.edge': clock,
      'control.edge': clockOption,
      'choice.option': clockOption,
      'choice.option.hover': `${clockOption}:hover`,
      'choice.option.selected': `${clockOption}[aria-selected="true"]`,
      'control.focus': `${clockOption}:focus-visible`,
      ...scroll(`${clock} .c0-column[role="listbox"]`)
    },
    'date-picker': {
      'material.elevation': calendar,
      'popover.elevation': calendar,
      'popover.plate': calendar,
      'panel.edge': calendar,
      'label.primary': `${calendar} .c0-title`,
      'label.secondary': `${calendar} .c0-weekday[role="columnheader"]`,
      'control.edge': `${calendarCell}, ${calendar} button.c0-nav`,
      'control.icon-action': `${calendar} button.c0-nav`,
      'control.icon-action.hover': `${calendar} button.c0-nav:is(:hover,.forceHover)`,
      'choice.option': calendarCell,
      'choice.option.hover': `${calendarCell}:is(:hover,.forceHover)`,
      'choice.option.current': `${calendarCell}[aria-current="date"]`,
      'choice.option.selected': `${calendarCell}[aria-selected="true"]`,
      'control.focus': `${calendarCell}:is(:focus-visible,.forceFocus), ${calendar} button.c0-nav:focus-visible`
    },
    'goal-bar': {
      ...goalBindings,
      'field.surface': `${goal} textarea.c1-editor`,
      'field.text': `${goal} textarea.c1-editor`,
      'field.focus': `${goal}.c0-editBar textarea.c1-editor, ${goal} textarea.c1-editor:focus`,
      'control.focus': `${goalBindings['control.focus']}, ${goal} textarea.c1-editor:focus-visible`,
      ...scroll(`${goal} textarea.c1-editor`)
    },
    'goal-dock': goalBindings,
    'plan-preview': {
      'chat.prose': '[data-plan-preview] .c1-markdown',
      'chat.output-inline-code': '[data-plan-preview] .c1-markdown :not(pre) > code',
      'label.secondary': '[data-plan-preview] .c1-markdown li::marker, [data-plan-preview] .c0-message[role="status"]',
      ...scroll('section.c0-preview[data-plan-preview]')
    },
    'permission-row': {
      'panel.border': '.c0-row',
      'label.primary': '.c0-row .c0-title',
      'label.secondary': '.c0-row .c0-desc, .c1-check',
      'field.error': '.c0-row .c0-desc[role="alert"]',
      'action.button': permissionTrigger,
      'action.button.hover': `${permissionTrigger}:enabled:is(:hover,[aria-expanded="true"])`,
      'control.disabled': `${permissionTrigger}:disabled`,
      'material.elevation': permissionMenu,
      'popover.elevation': permissionMenu,
      'popover.plate': `${permissionMenu} > .c2-material`,
      'panel.edge': `${permissionMenu}, ${permissionMenu} > .c2-material`,
      'control.edge': permissionItem,
      'choice.option': permissionItem,
      'choice.option.hover': `${permissionItem}:enabled:is(:hover,:focus-visible)`,
      'choice.option.selected': `${permissionItem}.c1-selected`,
      'control.focus': `${permissionTrigger}:focus-visible, ${permissionItem}:focus-visible`,
      ...scroll(`${permissionMenu} .c1-viewport`)
    },
    'task-menu': {
      'material.elevation': taskMenu,
      'popover.elevation': taskMenu,
      'popover.plate': taskMenu,
      'panel.edge': taskMenu,
      'panel.separator': `${taskMenu} .separator[role="separator"]`,
      'label.secondary': `${taskMenu} :is(.label,.itemIcon,.check)`,
      'control.edge': taskItem,
      'choice.option': taskItem,
      'choice.option.hover': `${taskItem}:enabled:not(.danger):is(:hover,:focus-visible)`,
      'choice.option.selected': `${taskItem}.selected`,
      'control.danger-ink': `${taskItem}.danger, ${taskItem}.danger .itemIcon`,
      'control.danger-hover': `${taskItem}.danger:enabled:is(:hover,:focus-visible)`,
      'control.focus': `${taskItem}:focus-visible`,
      'control.disabled': `${taskItem}:disabled`,
      ...scroll(`${taskMenu} .viewport`)
    },
    'schedule-catalog-action': {
      ...compact(reminderTrigger),
      'material.elevation': reminders,
      'popover.elevation': reminders,
      'popover.plate': reminders,
      'panel.edge': reminders,
      'label.primary': `${reminders} .rowTask`,
      'label.secondary': `${reminders} :is(.metadata,.nextRun,.row[role="status"])`,
      'field.error': `${reminders} .row > [role="alert"]`,
      'feedback.warning': `${reminders} .metadataOverdue`,
      'feedback.warning.surface': `${reminders} .rowOverdue`,
      'choice.option.hover': `${reminders} .rowTask:not(.rowOverdue):hover`,
      'action.button': `${reminders} .row:not(.rowTask) > button`,
      'action.button.hover': `${reminders} .row:not(.rowTask) > button:enabled:hover`,
      'control.edge': `${reminderTrigger}, ${reminders} button.deleteButton`,
      'control.icon-action': `${reminderTrigger}, ${reminders} button.deleteButton`,
      'control.icon-action.hover': `${reminderTrigger}:is(:hover,.forceHover), ${reminders} button.deleteButton:enabled:hover`,
      'choice.option.selected': `${reminderTrigger}[aria-expanded="true"]`,
      'control.danger-ink': `${reminders} button.deleteButton`,
      'control.danger-hover': `${reminders} button.deleteButton:enabled:is(:hover,:focus-visible)`,
      'control.focus': `${reminderTrigger}:focus-visible, ${reminders} button:not(.openButton):focus-visible, ${reminders} button.openButton:focus-visible::after`,
      ...scroll(reminders)
    },
    'cordis-panel': {
      'material.elevation': cordis,
      'popover.elevation': cordis,
      'popover.plate': `${cordis}::before`,
      'panel.edge': `${cordis}, ${cordis}::before, ${cordis} .c0-row[data-cordis-row]`,
      'panel.border': `${cordis} .c0-row[data-cordis-row]`,
      'panel.border.active': `${cordis} .c0-row[data-cordis-awaiting]`,
      'label.primary': `${cordis} :is(.c0-title,.c0-rowName)`,
      'label.secondary': `${cordis} :is(.c0-group,.c0-rowId,.c0-rowPurpose,.c0-rowStatus,.c0-versionPicker,.c0-activeVersion,.c0-transition,.c0-note), .c0-badgeCount`,
      'feedback.warning': `${cordis} [data-cordis-status="awaiting-approval"] .c0-rowStatus`,
      'field.error': `${cordis} [role="alert"], ${cordis} [data-cordis-status="failed"] .c0-rowStatus`,
      'status.dot': `${cordis} .c1-dot[data-state]`,
      'status.done': `${cordis} .c1-dot[data-state="done"]`,
      'status.warning': `${cordis} .c1-dot[data-state="warning"]`,
      'status.error': `${cordis} .c1-dot[data-state="error"]`,
      'field.surface': cordisVersion,
      'field.select': cordisVersion,
      'field.picker': cordisVersion,
      'field.focus': `${cordisVersion}:focus`,
      'control.edge': `${cordisBadge}, ${cordisAction}`,
      'control.icon-action': `${cordisBadge}, ${cordisAction}`,
      'control.icon-action.hover': `${cordisBadge}:hover, ${cordisAction}:enabled:hover`,
      'choice.option.selected': `${cordisBadge}[data-active]`,
      'control.danger-ink': `${cordisAction}:is([data-cordis-decline],[data-cordis-remove])`,
      'control.danger-hover': `${cordisAction}:is([data-cordis-decline],[data-cordis-remove]):enabled:is(:hover,:focus-visible)`,
      'action.button': `${cordis} .c0-transitionActions > button`,
      'action.button.hover': `${cordis} .c0-transitionActions > button:enabled:hover`,
      'control.focus': `${cordisBadge}:focus-visible, ${cordis} :is(button,select):focus-visible`,
      ...scroll(`${cordis} > .c0-body`)
    }
  }
})()

const tagTones = ['outline', 'solid', 'quiet', 'success', 'info', 'warning', 'danger']
const basicBindings: Readonly<Record<string, SurfaceBindings>> = {
  'file-type-icon': {
    'icon.file': 'svg.icon',
    'icon.file.folder': 'svg.icon.folder',
    'icon.file.pdf': 'svg.icon.pdf',
    'icon.file.image': 'svg.icon.image',
    'label.secondary': 'div > svg + span'
  },
  'code-file-icon': { 'label.secondary': 'div > svg + span' },
  'fish-logo': { 'brand.tokens': ':scope' },
  'brand-wordmark': { 'brand.tokens': ':scope' },
  'reference-icon': { 'icon.ink': 'div > svg', 'label.secondary': 'div > svg + span' },
  'link-icon': { 'icon.ink': 'div > svg', 'label.secondary': 'div > svg + span' },
  'permission-icon': { 'icon.ink': 'div > svg', 'label.secondary': 'div > svg + span' },
  'plugin-artwork': { 'label.secondary': 'div > svg + span' },
  'guide-artwork': { 'label.secondary': 'div > svg + span' },
  'inline-editor': {
    'field.surface': 'textarea.editor',
    'field.text': 'textarea.editor',
    'field.focus': 'textarea.editor:is(:focus,.forceFocus)',
    'control.focus': 'textarea.editor:focus-visible'
  },
  'shortcut-keys': {
    'label.secondary': '.keys',
    'shortcut.key': '.keys:not(.tooltip) .key',
    'tooltip.tokens': ':scope'
  },
  'connection-indicator': {
    'connection.paint': '.c0-indicator:is(.c0-warning,.c0-success)',
    'control.edge': '.c0-indicator',
    'label.tag.warning': '.c0-indicator.c0-warning',
    'label.tag.success': '.c0-indicator.c0-success',
    'control.focus': 'button.c0-indicator:focus-visible',
    'status.spinner.track': '.c1-spinnerTrack'
  },
  'state-dot': {
    ...Object.fromEntries(['done', 'warning', 'error', 'idle'].map((state) => [`status.${state}`, `:is(.dot,.step)[data-state="${state}"]`])),
    'status.dot': '.dot[data-state]',
    'status.step': '.step[data-state]',
    'status.spinner': '.spinner',
    'status.spinner.track': '.spinnerTrack'
  },
  'json-tree': {
    'code.json.palette': '.root',
    'preview.viewport': '.root',
    'label.primary':
      '.root, .root :is(button.stringToggle,button.actionButton:not([aria-pressed="true"],[data-state="failed"]),[data-json-expander]):is(:hover,:focus-visible)',
    'label.secondary': '.root :is(button.stringToggle,button.actionButton:not([aria-pressed="true"],[data-state="failed"])):not(:hover,:focus-visible)',
    'label.tag.info': '.root button.actionButton[aria-pressed="true"]:not([data-state="failed"])',
    'label.tag.danger': '.root button.actionButton[data-state="failed"]',
    'control.edge': '.root :is(button.stringToggle,button.actionButton)',
    'control.focus': '.root :is(button,[tabindex]):focus-visible'
  },
  'path-label': { 'label.secondary': '[data-path-label] .directory', 'label.primary': '[data-path-label] .name' },
  'image-preview': {
    'image.frame': '.frame',
    'panel.edge': '.frame, .frame > .image',
    'label.secondary': '.frame:has(> img.image) > .status[role="status"]',
    'status.spinner': '.frame:has(> img.image) > .status[role="status"] > svg[aria-hidden="true"]',
    'field.error': '.frame:not(:has(> img.image)) > .status[role="status"]'
  },
  'image-lightbox': {
    'image.scrim': '.backdrop .mask',
    'modal.plane': '.backdrop > .stage > img.image',
    'material.elevation': '.backdrop img.image',
    'image.lightbox-picture': '.backdrop img.image',
    'panel.edge': '.backdrop .image',
    'image.close': '.backdrop button.close',
    'image.close.hover': '.backdrop button.close:hover',
    'control.edge': '.backdrop button.close',
    'control.focus': '.backdrop button.close:is(:focus-visible,.forceFocus)'
  },
  'fold-toggle': {
    'disclosure.trigger': 'button.expand',
    'disclosure.trigger.hover': 'button.expand:hover',
    'control.focus': 'button.expand:focus-visible'
  },
  'settings-secret-field': {
    ...valueFieldSize('c0-'),
    'field.surface': 'input.c0-input[type="password"]',
    'field.text': 'input.c0-input[type="password"]',
    'field.focus': 'input.c0-input[type="password"]:focus-visible',
    'field.disabled': 'input.c0-input[type="password"]:disabled',
    'field.invalid': 'input.c0-input[aria-invalid="true"]',
    'field.error': '.c0-invalid',
    'label.secondary': '.c0-hint, .c0-help',
    'label.primary': '.c0-label, input.c0-input[type="password"]:enabled',
    'disclosure.trigger': 'button:is(.c0-reset,.c0-helpButton)',
    'disclosure.trigger.hover': 'button:is(.c0-reset,.c0-helpButton):enabled:hover',
    'control.focus': 'button:is(.c0-reset,.c0-helpButton):focus-visible, input.c0-input:focus-visible',
    'label.tag': '.c1-tag[data-tone]',
    ...Object.fromEntries(tagTones.map((tone) => [`label.tag.${tone}`, `.c1-tag[data-tone="${tone}"]`]))
  },
  checkbox: { 'choice.checkbox': 'label.checkbox > input[type="checkbox"]', 'control.focus': 'label.checkbox > input:is(:focus-visible,.forceFocus)' },
  tag: {
    'label.tag': '.tag[data-tone]',
    ...Object.fromEntries(tagTones.map((tone) => [`label.tag.${tone}`, `.tag[data-tone="${tone}"]`]))
  },
  pill: {
    'label.tag': '.pill',
    'choice.pill.hover': 'button.pill.interactive:hover:not(:disabled)',
    'choice.pill.active': '.pill.active',
    'control.focus': 'button.pill:focus-visible'
  }
}
const fontStepBindings = (prefix: string): SurfaceBindings => {
  const actions = `button:is(.${prefix}arrow,.${prefix}expander)`
  return {
    'field.select': `.${prefix}stepper`,
    'control.edge': `.${prefix}stepper`,
    'label.primary': `.${prefix}title, .${prefix}value`,
    'label.secondary': `.${prefix}desc, .${prefix}unit`,
    'disclosure.trigger': actions,
    'disclosure.trigger.hover': `${actions}:enabled:hover`,
    'control.focus': `${actions}:focus-visible`
  }
}
const fontFieldBindings = (prefix: string): SurfaceBindings => ({
  'field.surface': `span.${prefix}wrap`,
  'field.text': `span.${prefix}wrap`,
  'field.copy': `input.${prefix}input`,
  'field.copy.placeholder': `input.${prefix}input::placeholder`,
  'field.focus': `span.${prefix}wrap:is(:focus-within,.forceFocus)`,
  'field.system-focus': `span.${prefix}wrap:is(:focus-within,.forceFocus)`
})
const settingSpecimenBindings: Readonly<Record<string, SurfaceBindings>> = {
  'language-row': {
    ...formSize('.row', 'button.selector'),
    'panel.border': '.row',
    'label.primary': '.row .title',
    'field.select': 'button.selector',
    'control.edge': 'button.selector',
    'disclosure.trigger.hover': 'button.selector:is(:hover,.forceHover)',
    'control.focus': 'button.selector:focus-visible'
  },
  'font-size-row': { ...formSize('.row', '.stepper, button.expander'), ...fontStepBindings(''), 'panel.border': '.row' },
  'font-family-row': { ...formSize('.c1-row', 'span.c2-wrap, input.c2-input'), ...fontFieldBindings('c2-'), 'panel.border': '.c1-row' },
  'font-settings-group': {
    ...formSize('.c1-row', '.c1-stepper, button.c1-expander, span.c3-wrap, input.c3-input'),
    ...fontStepBindings('c1-'),
    ...fontFieldBindings('c3-'),
    'label.primary': `${fontStepBindings('c1-')['label.primary']}, input.c3-input:enabled`,
    'panel.border': '.c1-row'
  },
  'developer-tools-row': { ...generalSwitchSize, 'panel.border': '.c0-row' },
  'api-key-input': {
    'field.surface': 'input.input',
    'field.text': 'input.input',
    'field.focus': 'input.input:focus',
    'field.invalid': 'input.input[aria-invalid="true"]',
    'field.disabled': 'input.input:disabled',
    'disclosure.trigger': 'button.keyToggle',
    'disclosure.trigger.hover': 'button.keyToggle:enabled:hover',
    'control.focus': 'button.keyToggle:focus-visible, input.input:focus-visible'
  },
  'secret-text': {
    'label.secondary': '[data-secret] .mask',
    'disclosure.trigger': '[data-secret] button.toggle',
    'disclosure.trigger.hover': '[data-secret] button.toggle:enabled:hover',
    'control.focus': '[data-secret] button.toggle:focus-visible'
  },
  'model-input-types': {
    'choice.checkbox': 'label.c1-checkbox > input[type="checkbox"]',
    'control.focus': 'label.c1-checkbox > input:focus-visible'
  },
  'shortcuts-row': {
    ...formSize('.c0-setting', 'button.c0-button'),
    'panel.border': '.c0-setting',
    'control.edge': 'button.c0-button',
    'label.primary': 'button.c0-button',
    'disclosure.trigger.hover': 'button.c0-button:is(:hover,.forceHover)',
    'control.focus': 'button.c0-button:focus-visible',
    'tooltip.tokens': ':scope'
  }
}

const shellIcon = (action: string): SurfaceBindings => ({
  'control.edge': action,
  'button.studs': action,
  'shell.icon-button': action,
  'shell.icon-button-hover': `${action}:enabled:is(:hover,.forceHover)`,
  'control.focus': `${action}:focus-visible`
})
const rightbarTab = '.c0-tab[data-dockkit-tab][role="tab"]'
const rightbarTabActive = `${rightbarTab}[aria-selected="true"]`
const fileTreeRow = '.c2-body li.c2-item > button.c2-row'
const imageButton = 'button:is(.frame,.error)[data-variant]'
const imageError = 'button.error[data-variant]'
const imageFrameBindings = {
  'image.frame': 'button.frame[data-variant]',
  'panel.edge': imageButton,
  'preview.image-error': imageError,
  'preview.image-error-hover': `${imageError}:hover`,
  'control.focus': `${imageButton}:focus-visible`
}
const imageLoadingBindings = {
  'label.secondary': 'button.frame[data-variant] > .loading',
  'status.spinner': 'button.frame[aria-busy="true"] > .loading > svg.spinner'
}
const shellSpecimenBindings: Readonly<Record<string, SurfaceBindings>> = {
  'app-frame': {
    'shell.frame': '.frame',
    'shell.frame-wide': '.frame:not([data-sidebar-drawer],[data-rightbar-fullscreen])',
    'shell.left': '.frame:not([data-sidebar-drawer]) > .sidebarCol',
    'shell.left-plane': '.frame:not([data-sidebar-drawer]) > .sidebarCol',
    'shell.right': '.frame:not([data-rightbar-collapsed],[data-rightbar-fullscreen]) > .rightbarCol, .frame[data-rightbar-collapsed] > .rightbarCol > div',
    'shell.right-plane':
      '.frame:not([data-rightbar-collapsed],[data-rightbar-fullscreen]) > .rightbarCol, .frame[data-rightbar-collapsed] > .rightbarCol > div',
    'shell.center': '.frame > .centerCol',
    'shell.corner-marks': '.frame > .centerCol::before',
    'shell.bottom-band': '.frame > .bottomRow'
  },
  'header-leading-controls': { ...compact('.controls', '.controls > button.iconButton'), ...shellIcon('.controls > button.iconButton') },
  'expand-button': compact('button[data-sidebar-right-expand]'),
  'rightbar-seat': {
    ...shellIcon('button:is(.c0-tabClose,.c0-addTab,.c1-iconButton)'),
    'shell.right': '.c1-panel[data-sidebar-right-panel="push"]',
    'shell.right-plane': '.c1-panel[data-sidebar-right-panel="push"]',
    'shell.dock-clear': '.c1-panel[data-sidebar-right-panel="push"] [data-dockkit-host="dock"] > section[data-dockkit-pane]',
    'dock.tab': rightbarTab,
    'dock.tab-hover': `${rightbarTab}:is(:hover,:focus-visible)`,
    'dock.tab-active': rightbarTabActive,
    'dock.tab-line': `${rightbarTab}:is(:hover,:focus-visible,[aria-selected="true"])::after`,
    'control.focus': `${rightbarTab}:focus-visible, button:is(.c0-tabClose,.c0-addTab,.c1-iconButton):focus-visible`,
    'label.secondary': '.c1-tabBody > p.c1-unavailable'
  },
  'files-body': {
    ...shellIcon('.c2-header > button.c2-tool'),
    ...nativeShellScroll('.c2-body'),
    'shell.separator': '.c2-root > .c2-header',
    'dock.file': fileTreeRow,
    'dock.file-hover': `${fileTreeRow}:is(:hover,:focus-visible)`,
    'dock.file-line': `${fileTreeRow}:is(:hover,:focus-visible)::after`,
    'control.focus': `${fileTreeRow}:focus-visible, .c2-header > button.c2-tool:focus-visible`,
    'label.primary': '[data-path-label] .c0-name',
    'label.secondary': '[data-path-label] .c0-directory, .c2-note:not([data-files-row="failed"]), .c2-statusLine, .c2-other[aria-disabled="true"]',
    'shell.notice-error': '.c2-note[data-files-row="failed"]'
  },
  'message-feedback-actions': {
    ...shellIcon('button.action[aria-pressed]'),
    'shell.icon-button-pressed': 'button.action[data-active][aria-pressed="true"]',
    'shell.notice-error': 'span.failure[role="status"]'
  },
  'attachment-rail': {
    'image.frame': '.c0-rail[role="group"] button.c1-thumbnail',
    'panel.edge': '.c0-rail[role="group"] button.c1-thumbnail',
    'panel.border': '.c0-rail[role="group"] button.c1-thumbnail',
    'control.edge': '.c0-root > button.c0-arrow, .c1-imageItem > button.c1-remove',
    'shell.icon-button-float': '.c0-root > button.c0-arrow, .c1-imageItem > button.c1-remove',
    'shell.icon-button-hover': '.c0-root > button.c0-arrow:enabled:hover, .c1-imageItem > button.c1-remove:enabled:hover',
    'control.focus': 'button:is(.c0-arrow,.c1-thumbnail,.c1-remove):focus-visible'
  },
  'message-image': { ...imageFrameBindings, ...imageLoadingBindings, 'control.focus': `${imageButton}:is(:focus-visible,.forceFocus)` },
  'image-gallery': imageFrameBindings,
  'message-images-content': { ...imageFrameBindings, ...imageLoadingBindings },
  'frontmatter-fields': {
    'preview.metadata': '.c1-frontmatter[data-document-frontmatter]',
    'panel.edge': '.c1-frontmatter[data-document-frontmatter]',
    'panel.border': '.c1-frontmatter[data-document-frontmatter]',
    'label.primary': '[data-document-frontmatter] :is(.c0-value,.c0-block,.c1-frontmatterSource)',
    'label.secondary': '[data-document-frontmatter] dt.c0-key',
    'typography.monospace': '[data-document-frontmatter] :is(dt.c0-key,.c0-block,.c1-frontmatterSource)'
  },
  'image-body': {
    ...nativeShellScroll('[data-document-zoom-scrollport]'),
    'preview.viewport': '[data-image-preview]',
    'panel.edge': '[data-image-preview] img.c0-image',
    'label.secondary': '[data-image-preview] [data-document-loading]',
    'status.spinner': '[data-image-preview] [data-document-loading] > svg[data-state="ongoing"]',
    'shell.notice-error': 'p.c0-status[role="alert"]'
  },
  'text-body': {
    ...nativeShellScroll('.body[data-textpreview-body]'),
    'preview.viewport': '.body[data-textpreview-body]',
    'label.primary': '[data-textpreview-plain]',
    'typography.monospace': '[data-textpreview-page]',
    'preview.line-target': '[data-textpreview-line][data-textpreview-target]'
  }
}
const conversationBatchBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const bubble = (seat: string): SurfaceBindings => ({ 'chat.user-bubble': seat, 'chat.message-bubble-face': seat })
  const messageActions = (prefix: string): SurfaceBindings => {
    const clock = `.${prefix}actions[data-clock]`
    const action = `${clock} > button.${prefix}action[aria-label]`
    const interactive = ':enabled:not([aria-disabled="true"],[data-unavailable])'
    const hot = `${interactive}:is(:hover,.forceHover,:focus-visible)`
    return {
      'control.edge': action,
      'shell.icon-button': `${action}${interactive}`,
      'control.icon-action.hover': `${action}${hot}`,
      'icon.ink': `${action}:not(${hot})`,
      'control.focus': `${action}:focus-visible`,
      'label.secondary': `${clock} > .${prefix}timeStart, ${clock} > .${prefix}endInfo > .${prefix}timeEnd`
    }
  }
  const attachment = '[data-message-attachments] > .c0-fileCard'
  const messageAttachments = {
    'chat.message-attachment': attachment,
    'label.primary': `${attachment} .c0-fileName`,
    'label.secondary': `${attachment} .c0-fileMeta`,
    'icon.file': `${attachment} > svg.c0-fileIcon`
  }
  const markdown = (body: string): SurfaceBindings => ({
    'chat.prose': body,
    'typography.prose': body,
    'chat.output-inline-code': `${body} :not(pre) > code:not(pre *)`
  })
  const running = '[data-chat-running]'
  const runningParts = {
    'chat.running-divider': `${running} > .c0-runningDivider`,
    'chat.running-status': `${running}.c0-running`,
    'shimmer.tokens': `${running} [data-shimmer]`
  }
  const turnStatus = '.c0-turnErrorRow[role="status"]'
  const turnDot = `${turnStatus} > .c0-turnErrorDot`
  const retryTrigger = 'details.c0-retryRow > summary.c0-retrySummary'
  const process = 'button.c0-root[data-turn-process]'
  const processTitle = '[data-step-process] button.c1-title[aria-expanded][data-process-activity]'
  const sessionReference = 'span.c0-refChip[data-ref-chip="session"]'
  return {
    'pending-steering-bubble': {
      ...bubble('.c0-userRow > .c0-userStack > .c0-bubble'),
      ...messageActions('c1-')
    },
    'pending-submission-bubble': {
      ...bubble('.c0-userRow[data-submission-echo] > .c0-userStack > .c0-bubble'),
      ...messageAttachments,
      ...messageActions('c1-'),
      'label.secondary': '.c1-actions[data-clock="start"] > .c1-timeStart, [data-message-attachments] .c0-fileMeta'
    },
    'user-content': {
      ...bubble('.c0-userStack > .c0-bubble'),
      ...messageAttachments,
      'label.secondary': '.c0-userStack > .c0-referenceSummary, [data-message-attachments] .c0-fileMeta'
    },
    'user-text': { 'chat.prose': '.c0-plainRun', 'chat.output-reference': sessionReference },
    'plain-user-text': { 'chat.prose': 'span.plainRun' },
    'session-reference': { 'chat.output-reference': sessionReference },
    'message-icon-actions': messageActions(''),
    'turn-tail-node-view': messageActions('c1-'),
    'chat-flow': {
      ...processScroll,
      ...bubble('[data-chat-flow-kind="user"] .c3-bubble'),
      ...messageActions('c7-'),
      ...markdown('[data-chat-flow-kind="assistant-step"] .c5-markdown'),
      ...runningParts,
      'disclosure.trigger': processTitle,
      'disclosure.trigger.hover': `${processTitle}:hover`,
      'control.focus': `${processTitle}:focus-visible, [data-clock] > button.c7-action[aria-label]:focus-visible`
    },
    'chat-node-seat': markdown('[data-chat-flow-kind="assistant-step"] .c2-markdown'),
    'reasoning-content': {
      ...markdown('.markdown[data-markdown-variant="compact"]'),
      'chat.prose-quote': '.markdown[data-markdown-variant="compact"] blockquote',
      'chat.prose-divider': '.markdown[data-markdown-variant="compact"] hr'
    },
    'running-status': runningParts,
    'retry-node-view': {
      'label.secondary': `${retryTrigger}:not(:hover,:focus-visible) > .c0-retryText, details.c0-retryRow[open] .c0-retryDetailLabel`,
      'label.primary': `details.c0-retryRow[open] > .c0-retryDetails, ${retryTrigger}:is(:hover,:focus-visible) > .c0-retryText`,
      'disclosure.trigger.hover': `${retryTrigger}:hover`,
      'control.focus': `${retryTrigger}:focus-visible`,
      'shimmer.tokens': 'details.c0-retryRow[data-active] [data-shimmer]'
    },
    'turn-error-node-view': {
      'status.dot': turnDot,
      'status.error': `${turnDot}[data-state="error"]`,
      'shell.notice-error': `${turnStatus} .c0-turnErrorTitle`,
      'label.secondary': `${turnStatus} .c0-turnErrorMessage`,
      'chat.output-metadata': `${turnStatus} > code.c0-turnErrorCode`
    },
    'turn-max-tokens-node-view': {
      'status.dot': turnDot,
      'status.warning': `${turnDot}[data-state="warning"]`,
      'label.primary': `${turnStatus} .c0-maxTokensTitle`,
      'label.secondary': `${turnStatus} .c0-turnErrorMessage`
    },
    'turn-process-node-view': {
      'shell.separator': process,
      'label.secondary': process,
      'disclosure.trigger.hover': `${process}:enabled:hover`,
      'control.focus': `${process}:focus-visible`,
      'chat.monospace': `${process} .c0-durationNumber`
    }
  }
})()

const sessionMenuItem = 'button.c0-item[role="menuitem"]'
const sessionMenu: SurfaceBindings = {
  'control.edge': sessionMenuItem,
  'choice.option': sessionMenuItem,
  'choice.option.hover': `${sessionMenuItem}:enabled:is(:hover,.forceHover)`,
  'control.focus': `${sessionMenuItem}:focus-visible`,
  'icon.ink': `${sessionMenuItem} .c0-itemIcon`,
  'label.secondary': `${sessionMenuItem} .c0-shortcut, ${sessionMenuItem} .c0-shortcutKeys`
}
const sessionActions: SurfaceBindings = {
  'shell.session': '.c0-sessionRow[role="treeitem"]',
  'shell.row-hover': '.c0-sessionRow[role="treeitem"]:is(:hover,.hoverRow)',
  'shell.row-current': '.c0-sessionRow[role="treeitem"][aria-selected="true"]',
  'control.edge': 'button.c0-iconButton',
  'control.icon-action': 'button.c0-iconButton',
  'control.icon-action.hover': 'button.c0-iconButton:enabled:hover',
  'control.focus': 'button.c0-iconButton:focus-visible'
}
const sessionActionBindings: Readonly<Record<string, SurfaceBindings>> = {
  'archive-session-menu-item': sessionMenu,
  'fork-session-menu-item': sessionMenu,
  'pin-session-menu-item': sessionMenu,
  'rename-session-menu-item': sessionMenu,
  'session-id-menu-item': sessionMenu,
  'archive-session-row-button': sessionActions,
  'pin-session-row-button': sessionActions
}
const dockBatchBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const tab = '[data-dockkit-tab][role="tab"]:not(.tabQuiet,.c1-tabQuiet,[data-dockkit-tab-quiet])'
  const activeTab = `${tab}[aria-selected="true"]`
  const frozenHoverTab = '.tab[data-dockkit-tab="tab-review"]:last-child'
  const stripAction = 'button:is([data-dockkit-tab-close],[data-dockkit-add-tab])'
  const floatTitle = '[data-dockkit-float-title]'
  const chrome =
    'button:is([data-dockkit-tab-close],[data-dockkit-add-tab],[data-dockkit-split-button],[data-dockkit-float-dock],[data-dockkit-float-close],[data-dockkit-strip-chrome] > .iconButton,[data-sidebar-right-mode],[data-sidebar-right-toggle])'
  const controls = shellIcon(chrome)
  const tabChrome = {
    ...controls,
    'dock.tab': tab,
    'dock.tab-hover': `${tab}:is(:hover,:focus-within)`,
    'dock.tab-active': activeTab,
    'dock.tab-line': `${tab}:is(:hover,:focus-within,[aria-selected="true"])::after`,
    'control.focus': `${controls['control.focus']}, ${tab}:focus-visible`
  }
  const floatHeader = {
    ...controls,
    'shell.separator': '[data-dockkit-float-grip]',
    'label.primary': floatTitle
  }
  const pane = 'section[data-dockkit-pane]:not([inert])'
  const panes = {
    ...tabChrome,
    ...nativeShellScroll(`${pane} > :is(.paneBody,.tabHostBody,.c1-tabHostBody)`),
    'shell.sidebar-paint': ':scope > div',
    'shell.dock-sample-bounds': ':scope > div',
    'shell.right': ':scope > div',
    'shell.right-plane': ':scope > div:not(:has([data-dockkit-float],[data-dockkit-dock-scrim]))',
    'shell.dock-clear': pane,
    'shell.separator': `${pane} [data-dockkit-strip][role="tablist"]`,
    'label.secondary': `${pane} :is(.paneBody,.tabHostBody) > .empty`
  }
  const dividers = { 'dock.divider': '[data-dockkit-divider]' }
  const dropCard = '[data-dockkit-dock-zone] > .dockHintCard'
  const drop = {
    'dock.drop-scrim': '[data-dockkit-dock-scrim]',
    'dock.drop-card': dropCard,
    'feedback.motion': `[data-dockkit-dock-scrim], ${dropCard}`,
    'dock.drop-active': '[data-dockkit-dock-zone][data-dockkit-drop-active] > .dockHintCard'
  }
  const guide = (prefix: string, keys: string): SurfaceBindings => {
    const entry = '[data-sidebar-right-guide] button[data-sidebar-right-guide-entry]'
    const hover = `${entry}:enabled:is(:hover,:focus-visible)`
    return {
      'panel.border': entry,
      'dock.guide-entry': entry,
      'dock.guide-corners': `${entry}::before`,
      'dock.guide-hover': hover,
      'dock.guide-hover-corners': `${hover}::before`,
      'dock.guide-line': `${hover}::after`,
      'control.focus': `${entry}:focus-visible`,
      'dock.guide-watermark': `[data-sidebar-right-guide] > .${prefix}hero`,
      'label.secondary': `${entry} :is(.${prefix}entryIcon,.${prefix}entryDescription), .${keys}key`,
      'shortcut.key': `kbd.${keys}key`
    }
  }
  const rightbar = '.c0-panel[data-sidebar-right-open]:not([data-sidebar-right-panel="fullscreen"])'
  const retry = '.notice[role="alert"] > button[type="button"]'
  const rename = 'input.name[type="text"]'
  return {
    'dock-surface': { ...panes, ...dividers, ...drop },
    'dock-layout': {
      ...panes,
      ...dividers,
      'shell.separator': `${panes['shell.separator']}, ${floatHeader['shell.separator']}`,
      'label.primary': floatTitle,
      'overlay.dock-float': 'section[data-dockkit-float]',
      'material.elevation': 'section[data-dockkit-float]',
      'popover.elevation.panel': 'section[data-dockkit-float]',
      'overlay.dock-float-active': 'section[data-dockkit-float][data-dockkit-float-active]'
    },
    'float-header': floatHeader,
    'pane-tree': { ...panes, ...dividers, 'progress.fill': '[data-dockkit-caret]::before' },
    'tab-layout': {
      ...panes,
      ...dividers,
      'preview.viewport': '.emptyTabHost[data-dockkit-empty="true"]',
      'label.secondary': `${panes['label.secondary']}, .emptyTabHost[data-dockkit-empty="true"] > .empty`
    },
    'pane-drop-hints': { ...panes, ...drop },
    'tab-panel': { ...panes, ...drop },
    'tab-strip': {
      'dock.tab': tab,
      'dock.tab-active': activeTab,
      'dock.tab-hover': `${tabChrome['dock.tab-hover']}, ${frozenHoverTab}`,
      'dock.tab-line': `${tabChrome['dock.tab-line']}, ${frozenHoverTab}::after`,
      'control.icon-action': stripAction,
      'control.icon-action.hover': `${stripAction}:enabled:is(:hover,:focus-visible)`,
      'control.focus': `${stripAction}:focus-visible, ${tab}:focus-visible`,
      'progress.fill': '[data-dockkit-caret]::before'
    },
    'tab-title': tabChrome,
    'rightbar-root': {
      ...panes,
      ...guide('c2-', 'c3-'),
      'shell.sidebar-paint': rightbar,
      'shell.right': rightbar,
      'shell.right-plane': rightbar,
      'control.focus': `${tabChrome['control.focus']}, [data-sidebar-right-guide] button[data-sidebar-right-guide-entry]:focus-visible`
    },
    'guide-body': { ...guide('c0-', 'c1-'), 'dock.guide-placeholder': 'svg.c0-placeholderInk' },
    'terminal-guide': {
      ...menu('.c3-surface[role="menu"]', 'c2'),
      'panel.border': 'div.c0-entry[data-sidebar-right-guide-entry]',
      'settings.card.surface': 'div.c0-entry[data-sidebar-right-guide-entry]',
      'label.primary': '.c0-entry .c0-title',
      'label.secondary': '.c0-entry :is(.c0-description,.c4-keys)',
      'icon.ink': '.c0-entry :is(.c0-icon,button.c0-trigger svg)',
      'shortcut.key': '.c0-entry kbd.c4-key',
      'control.focus': 'button.c0-trigger:focus-visible'
    },
    'guide-title': { ...floatHeader, 'label.primary': `[data-dockkit-tab-quiet], ${floatTitle}`, 'icon.ink': 'svg.c0-titleIcon' },
    'browser-title': tabChrome,
    'terminal-title': {
      'label.primary': `span.title, ${rename}`,
      'dock.inline-field': rename,
      'control.edge': rename,
      'field.text': rename,
      'field.focus': `${rename}:focus`,
      'control.focus': `${rename}:focus-visible`
    },
    'lazy-terminal-body': {
      'settings.overlay.surface': 'section[data-sidebar-terminal] > .c0-screen',
      'label.primary': 'section[data-sidebar-terminal]',
      'typography.monospace': 'section[data-sidebar-terminal] > .c0-screen > pre'
    },
    'terminal-cleanup': {
      ...shellIcon(retry),
      'shell.notice-panel': '.notice[role="alert"]',
      'panel.edge': '.notice[role="alert"]',
      'panel.border': `.notice[role="alert"], ${retry}`
    }
  }
})()
const providerSeat: SurfaceBindings = {
  'shell.frame': '[data-slot="root"] > .frame',
  'shell.frame-wide': '[data-slot="root"] > .frame:not([data-sidebar-drawer],[data-rightbar-fullscreen])',
  'shell.left': '[data-slot="root"] > .frame > .sidebarCol',
  'shell.left-plane': '[data-slot="root"] > .frame:not([data-sidebar-drawer]) > .sidebarCol',
  'shell.center': '[data-slot="root"] > .frame > .centerCol',
  'shell.right': '[data-slot="root"] > .frame > .rightbarCol',
  'shell.right-plane': '[data-slot="root"] > .frame:not([data-rightbar-fullscreen],[data-rightbar-collapsed]) > .rightbarCol'
}
const rootProviderSeat = { ...providerSeat, 'shell.bottom-band': '[data-slot="root"] > .frame > .bottomRow' }
const scopeProviderSeat = { ...providerSeat, 'shell.sidebar-paint': '[data-slot="root"] > .frame > :is(.sidebarCol,.rightbarCol)' }
const toolDetails = (prefix: string): SurfaceBindings => {
  const row = `[data-tool] [data-disclosure-header] > .${prefix}row[data-disclosure-row]`
  const action = `[data-tool] button.${prefix}inspectButton`
  return {
    'shimmer.tokens': ':scope',
    'shimmer.separator': toolSeparator,
    'chat.tool-running': '[data-tool][data-state="running"]',
    'control.edge': `${row}, ${action}`,
    'panel.border': action,
    'disclosure.trigger.hover': `:is(${row}):is(:hover,.forceHover)`,
    'label.primary': `[data-tool] .${prefix}title`,
    'label.secondary': `[data-tool] .${prefix}summary, [data-tool] .${prefix}summarySuffix, ${action}:not(:hover)`,
    'control.icon-action.hover': `${action}:enabled:hover`,
    'settings.card.surface': `${action}:not(:hover)`,
    'control.focus': `${action}:focus-visible, :is(${row}):focus-visible`
  }
}
const additionalDockBindings: Readonly<Record<string, SurfaceBindings>> = {
  'compass-glyph': { 'icon.ink': '.titleIcon, .entryIcon', 'dock.guide-watermark': '.hero, :scope([data-ds-dark-theme]) .hero' },
  'cube-glyph': {
    'panel.border': 'button.entry[data-sidebar-right-guide-entry]',
    'dock.guide-entry': 'button.entry[data-sidebar-right-guide-entry]',
    'dock.guide-corners': 'button.entry[data-sidebar-right-guide-entry]::before',
    'dock.guide-hover': 'button.entry[data-sidebar-right-guide-entry]:is(:hover,:focus-visible)',
    'control.focus': 'button.entry[data-sidebar-right-guide-entry]:focus-visible',
    'icon.ink': '.entryIcon',
    'dock.guide-placeholder': 'svg.placeholderInk',
    'label.primary': '.entryTitle',
    'label.secondary': '.entryDescription'
  },
  'terminal-icon': { 'icon.ink': 'div > svg', 'label.secondary': 'div > svg + span' },
  'terminal-recovery': {
    'control.edge': 'div > button[type="button"][title]',
    'disclosure.trigger': 'div > button[type="button"][title]',
    'disclosure.trigger.hover': 'div > button[type="button"][title]:hover',
    'control.focus': 'div > button[type="button"][title]:focus-visible',
    'label.secondary': 'div > button + span'
  },
  'details-row': {
    ...toolDetails('c3-'),
    'panel.border': `${toolDetails('c3-')['panel.border']}, [data-tool] .c3-bodyWrap > .c0-root, [data-tool] li.c0-item + li.c0-item`,
    'chat.output-surface': '[data-tool] :is(.c3-bodyWrap,.c3-detailsBodyWrap) > .c0-root',
    'chat.output-muted': '[data-tool] .c0-root :is(.c0-fields .c0-field > dt,.c0-caption)'
  },
  'file-mutation-row': {
    ...toolDetails('c4-'),
    ...outputToolbar('c0-'),
    'chat.output-surface': '[data-tool] [data-diff]',
    'chat.output-muted': '[data-diff] :is(.c1-path,.c1-context)',
    'chat.output-metadata': `${outputToolbar('c0-')['chat.output-metadata']}, [data-diff] :is(.c0-language,.c1-gap)`,
    'chat.output-link': '[data-tool] .c4-fileLink',
    'chat.output-diff-add': '[data-tool] :is(.c4-diffAdded,.c1-line.c1-add)',
    'chat.output-diff-delete': '[data-tool] :is(.c4-diffRemoved,.c1-line.c1-del)',
    'control.focus': `${toolDetails('c4-')['control.focus']}, ${outputToolbar('c0-')['control.focus']}`
  },
  'generic-tool-card': {
    ...toolDetails('c4-'),
    ...outputToolbar('c0-'),
    'chat.output-surface': '[data-tool] :is([data-read],.c4-errorBody)',
    'chat.output-metadata': `${outputToolbar('c0-')['chat.output-metadata']}, [data-read] .c1-gutter`,
    'chat.prose': '[data-read] .c1-content',
    'chat.output-link': '[data-tool] .c4-fileLink',
    'label.tag.danger': '[data-tool] .c4-errorSummary',
    'label.tag.warning': '[data-tool] .c4-stoppedSummary',
    'control.focus': `${toolDetails('c4-')['control.focus']}, ${outputToolbar('c0-')['control.focus']}, [data-tool] .c4-fileLink:focus-visible`
  },
  'search-row': {
    ...toolDetails('c3-'),
    'chat.output-surface': '[data-tool] [data-search]',
    'chat.output-banner': '[data-search] > .c0-header',
    'chat.output-metadata': '[data-search] :is(.c0-fileCount,.c0-lineNumber)',
    'chat.output-muted': '[data-search] :is(.c0-summary,.c0-empty), [data-tool] .c3-searchRecovery',
    'chat.prose': '[data-search] .c0-filePath',
    'chat.output-action': '[data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand)',
    'chat.output-action-hover': '[data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand):enabled:hover',
    'control.focus': `${toolDetails('c3-')['control.focus']}, [data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand):focus-visible`
  },
  'todo-row': {
    ...toolDetails('c3-'),
    'panel.border': `${toolDetails('c3-')['panel.border']}, li.c0-item + li.c0-item, details.c0-unchanged, [data-tool] .c0-status > .c0-pending`,
    'chat.output-surface': '[data-tool] .c3-detailsBodyWrap > .c0-root',
    'chat.output-muted': '[data-tool] :is(.c0-caption,.c0-statusText,.c0-previous,details.c0-unchanged,li.c0-item[data-change="removed"] .c0-text)',
    'label.tag.success': '[data-tool] li.c0-item[data-change="added"] .c0-status',
    'label.tag.danger': '[data-tool] :is(li.c0-item[data-change="removed"] .c0-status,.c3-errorSummary)',
    'chat.output-focus-inset': '[data-tool] details.c0-unchanged > summary:focus-visible'
  },
  'web-row': {
    ...toolDetails('c3-'),
    'chat.output-surface': '[data-tool] [data-web]',
    'chat.prose': '[data-web] .c0-answer',
    'chat.output-link': '[data-web] :is(a.c0-sourceLink,a.c0-fetchUrl), [data-tool] a.c3-fileLink',
    'chat.output-muted': '[data-web] :is(.c0-snippet,.c0-status), [data-web] .c0-source::marker',
    'chat.output-metadata': '[data-web] :is(.c0-published,.c0-truncated)',
    'control.focus': `${toolDetails('c3-')['control.focus']}, [data-web] :is(a.c0-sourceLink,a.c0-fetchUrl):focus-visible, [data-tool] a.c3-fileLink:focus-visible`
  },
  'host-context': rootProviderSeat,
  'root-standard-provider': rootProviderSeat,
  'scope-provider': scopeProviderSeat,
  'scope-binding-provider': scopeProviderSeat,
  'folder-reference': { 'chat.prose': '.plainRun', 'chat.output-reference': 'span.refChip[data-ref-chip="folder"]' }
}
const conversationCombosBatch: Readonly<Record<string, SurfaceBindings>> = (() => {
  const pill = (button: string): SurfaceBindings => ({
    'control.edge': button,
    'choice.pill.hover': `${button}:enabled:hover`,
    'choice.pill.active': `${button}:enabled[aria-expanded="true"]`,
    'control.focus': `${button}:focus-visible`
  })
  const stats = (seat: string) => ({
    ...pill(`${seat} > button.pill[aria-haspopup="dialog"]`),
    'label.secondary': `${seat} > .pill:not(button[aria-expanded="true"])`
  })
  const todo = (prefix: string, indicator: string): SurfaceBindings => {
    const panel = `section.${prefix}root[data-testid="todo-panel"]`
    const button = `${panel} button.${prefix}header[aria-expanded]`
    const dot = `${panel} span.${indicator}dot[data-state]`
    return {
      'popover.tokens': panel,
      'panel.edge': panel,
      'label.primary': `${button} > .${prefix}title`,
      'label.secondary': `${button} > :is(.${prefix}progress,.${prefix}lead,.${prefix}chevron), ${panel} li.${prefix}item[data-status]`,
      'disclosure.trigger.hover': `${button}:hover`,
      'control.focus': `${button}:focus-visible`,
      'status.dot': dot,
      'status.done': `${dot}[data-state="done"]`,
      'status.idle': `${dot}[data-state="idle"]`,
      'status.spinner': `${panel} svg.${indicator}spinner[data-state="ongoing"]`
    }
  }
  const header = 'header.header[data-window-drag]'
  const crumb = `${header} .crumbs button.crumb`
  const tab = `${header} [data-conversation-tabs] > button.tab[role="tab"]`
  const currentTab = `${tab}[aria-selected="true"]`
  const headerParts = {
    'chat.header': `${header}:not(.headerBlank,.headerSessionless)`,
    'panel.border': `${header}.headerSessionless`,
    'label.primary': `${header} .crumbCurrent`,
    'label.secondary': `${crumb}, ${header} .crumbSep, ${tab}[aria-selected="false"]`,
    'choice.pill.hover': `${crumb}:is(:hover,.crumbHover), ${tab}[aria-selected="false"]:hover`,
    'control.focus': `${crumb}:focus-visible, ${tab}:focus-visible`,
    'chat.tab-active': currentTab,
    'chat.navigation-accent': `${currentTab}::after`
  }
  const content = '[data-conversation-content]'
  const composerPlaceholder = `${content} [data-composer-seat] > .composerStack`
  const sessionParts = {
    ...conversationScroll,
    ...composerCard,
    'chat.composer': `[data-composer-card], ${composerPlaceholder}:not(:has([data-composer-card])) > div:last-child`,
    'chat.frame-surface': `${content}[data-content-phase]`,
    'chat.prose': `${content} .viewArea, ${composerPlaceholder}`
  }
  const navCurrent = (prefix: string) => `nav.${prefix}frame button:where(:not(:focus-visible)).${prefix}mark[aria-current="true"]::before`
  const queuePanel = '[data-queue-dock] > .panel'
  const queueHeader = `${queuePanel} > button.header[aria-expanded]`
  const queueAction = `${queuePanel} .actions > button.action[aria-label]`
  const queueFile = `${queuePanel} .row .attachments > :is(.file,.thumb)`
  const draftCard = '.c0-card[data-composer-card]'
  const draft = `${draftCard} .c0-input[data-composer-input][role="textbox"]`
  const usageAction = '[data-clock="end"] > button.c1-action[aria-label]'
  const contextPanel = '.panel[role="dialog"]'
  return {
    'activity-pill': stats('[data-composer-stat="activity"]'),
    'usage-pill': stats('[data-composer-stat="usage"]'),
    'turn-usage-panel': {
      ...pill('button.c0-trigger[aria-haspopup="dialog"]'),
      'label.secondary': 'button.c0-trigger .c0-label, [data-clock="end"] .c1-timeEnd',
      ...shellIcon(usageAction),
      'control.edge': `button.c0-trigger[aria-haspopup="dialog"], ${usageAction}`,
      'control.focus': `button.c0-trigger:focus-visible, ${usageAction}:focus-visible`
    },
    'turn-navigator': {
      'chat.navigation-accent': navCurrent(''),
      'chat.navigation-mark': 'nav.frame button.mark',
      'material.elevation': '.preview[role="tooltip"]',
      'popover.elevation.panel': '.preview[role="tooltip"]',
      'label.primary': '.preview[role="tooltip"] > .previewPrompt',
      'shell.dock-panel': '.preview[role="tooltip"]',
      'panel.edge': '.preview[role="tooltip"]',
      'label.secondary': '.preview[role="tooltip"] > .previewResponse'
    },
    'context-meter': {
      ...pill('button.trigger[aria-haspopup="dialog"]'),
      'popover.tokens': contextPanel,
      'panel.edge': contextPanel,
      'label.primary': `${contextPanel} :is(.percent,.figures,.row dd)`,
      'label.secondary': `${contextPanel} :is(.headline,.row dt)`,
      'progress.grid': `${contextPanel} > .bar`,
      'progress.breakdown': `${contextPanel} > .bar`,
      'progress.track': `${contextPanel} > .bar`,
      'progress.ring.track': 'button.trigger svg > circle.track',
      'progress.ring.fill': 'button.trigger svg > circle.fill',
      'progress.segment.system': `${contextPanel} :is(.segment,.swatch).colorSystem`,
      'progress.segment.tools': `${contextPanel} :is(.segment,.swatch).colorTools`,
      'progress.segment.messages': `${contextPanel} :is(.segment,.swatch).colorMessages`
    },
    'todo-panel': todo('c1-', 'c0-'),
    'todo-dock': todo('c0-', 'c1-'),
    'queue-dock': {
      'popover.tokens': `${queuePanel}::before`,
      'panel.edge': queuePanel,
      'panel.border': `${queuePanel}::after`,
      'label.primary': `${queueHeader} > .count, ${queuePanel} :is(.preview,.fileName)`,
      'label.secondary': `${queuePanel} .fileSize, ${queueAction}:disabled`,
      'icon.ink': `${queueHeader} :is(.lead,.chevron), ${queuePanel} .fileIcon`,
      'chat.running-status': `${queuePanel} .status[role="status"]`,
      'chat.message-attachment': queueFile,
      'preview.viewport': `${queuePanel} .attachments > img.thumb`,
      'disclosure.trigger.hover': `${queueHeader}:hover`,
      'control.edge': queueAction,
      'control.icon-action': `${queueAction}:enabled`,
      'control.icon-action.hover': `${queueAction}:enabled:hover`,
      'control.focus': `${queueAction}:focus-visible, ${queueHeader}:focus-visible`
    },
    'chat-view': {
      ...nativeShellScroll('.c0-scroll'),
      'chat.user-bubble': '[data-chat-flow-kind="user"] .c2-bubble',
      'chat.message-bubble-face': '[data-chat-flow-kind="user"] .c2-bubble',
      'chat.prose': '[data-chat-flow-kind="assistant-step"] .c4-markdown',
      'chat.inline-code': '[data-chat-flow-kind="assistant-step"] .c4-markdown code:not(pre *)',
      'label.secondary': '.c0-column > .c0-hint',
      'shell.notice-error': '.c0-column > .c0-openError',
      'chat.navigation-accent': navCurrent('c1-'),
      'shell.icon-button-float': 'button.c0-toBottom[aria-label]',
      'shell.icon-button-hover': 'button.c0-toBottom[aria-label]:hover',
      'control.focus': 'button.c0-toBottom:focus-visible'
    },
    'draft-editor': {
      ...inputScroll,
      ...composerCard,
      'chat.composer-focus': `${draftCard}:focus-within:has([data-composer-input]:not([aria-disabled="true"]))`,
      'chat.draft': `${draft}:not([aria-disabled="true"])`,
      'chat.output-reference': `${draft} [data-composer-chip="file"] > .c1-reference`,
      'label.secondary': `${draftCard}:has([data-composer-input]:not([aria-disabled="true"])) [data-composer-placeholder]`
    },
    'conversation-header': headerParts,
    'conversation-main-panel': { ...headerParts, ...sessionParts },
    'conversation-root': { ...headerParts, ...sessionParts },
    'conversation-session-header': headerParts,
    'conversation-session': sessionParts,
    'conversation-width-controls': { ...conversationScroll, 'chat.width-handle': `${content} .widthHandle[data-width-handle]` },
    'default-conversation-views': { 'chat.frame-surface': '.viewArea:has(> [data-slot="conversation.view"])' },
    'workspace-chip': {
      ...pill('button.c0-workspace[aria-haspopup="menu"]'),
      'label.primary': 'button.c0-workspace[aria-expanded="false"] > .c0-workspaceLabel, button.c0-workspace .c0-folder',
      'label.secondary': 'button.c0-workspace .c0-chevron'
    },
    'hero-shell': {
      'label.primary': '.headline > .titleGroup > span:not(.previewBadge), .headline .fish',
      'label.tag': '.headline > .titleGroup > .previewBadge',
      'label.tag.info': '.headline > .titleGroup > .previewBadge'
    }
  }
})()
const fileOpenControls: SurfaceBindings = {
  'field.select': '.c0-split[data-open-target]',
  'control.edge': '.c0-split[data-open-target], .c0-split > button',
  'panel.border': '.c0-split[data-open-target], .c0-split > button.c0-chevron',
  'label.primary': '.c0-split > button.c0-main:enabled',
  'label.secondary': '.c0-split > button.c0-chevron:enabled:not(:hover,.forceHover,:focus-visible,[aria-expanded="true"])',
  'control.icon-action.hover': '.c0-split > button:enabled:is(:hover,.forceHover,:focus-visible,[aria-expanded="true"])',
  'control.focus.inset': '.c0-split > button:focus-visible',
  'control.disabled': '.c0-split > button:disabled',
  'preview.skeleton': '.c0-split [data-open-target-skeleton]'
}
const documentLoading: SurfaceBindings = {
  'label.secondary': '[data-document-loading]',
  'status.spinner': '[data-document-loading] > svg',
  'status.spinner.track': '[data-document-loading] :is(.c1-spinnerTrack,.c2-spinnerTrack)'
}
const pdfPreview = (placeholder: string, viewport = '[data-pdf-preview]'): SurfaceBindings => ({
  'preview.viewport': viewport,
  'preview.skeleton': `[data-pdf-preview] .${placeholder}`,
  'settings.overlay.surface': '[data-document-zoom-controls][role="toolbar"]',
  'material.elevation': '[data-document-zoom-controls][role="toolbar"]',
  'popover.elevation.panel': '[data-document-zoom-controls][role="toolbar"]',
  'panel.border': '[data-document-zoom-controls][role="toolbar"]'
})
const additionalShellBindings: Readonly<Record<string, SurfaceBindings>> = {
  'file-route-action': fileOpenControls,
  'open-in-app-action': fileOpenControls,
  'file-open-target': fileOpenControls,
  'open-path-action': fileOpenControls,
  'open-path-empty-action': fileOpenControls,
  'open-target-button': {
    ...fileOpenControls,
    ...menu('.c2-surface.c1-list[role="menu"]', 'c1'),
    'panel.border': `${fileOpenControls['panel.border']}, .c1-list .c1-footer`,
    'panel.edge': '.c2-surface.c1-list[role="menu"], .c2-surface > .c2-material',
    'control.edge': `${fileOpenControls['control.edge']}, .c1-list button.c1-item`,
    'control.focus': '.c1-list button.c1-item:focus-visible'
  },
  'official-brand-mark': { 'brand.tokens': ':scope', 'icon.ink': '.brandMark, .railMark', ...shellIcon('button.iconButton.toggle') },
  'official-brand-name': { 'brand.tokens': ':scope', 'label.primary': '.brandName' },
  'drop-overlay': {
    'dock.drop-scrim': '.mask[role="status"]',
    'icon.ink': '.mask .illustration',
    'label.primary': '.mask .title',
    'label.secondary': '.mask .desc'
  },
  'html-body': {
    ...documentLoading,
    'preview.viewport': 'iframe.c0-frame[data-html-preview]',
    'field.error': '.c0-status[role="alert"]'
  },
  'loading-indicator': documentLoading,
  'markdown-body': {
    ...markdownTable('.c1-tableScroll'),
    'preview.metadata': '[data-document-markdown] .c0-frontmatter',
    'panel.edge': '[data-document-markdown] .c0-frontmatter',
    'panel.border': '[data-document-markdown] .c0-frontmatter',
    'label.secondary': '[data-document-markdown] .c2-key',
    'chat.prose': '[data-document-markdown] .c1-markdown',
    'chat.prose-quote': '[data-document-markdown] .c1-markdown blockquote',
    'chat.output-inline-code': '[data-document-markdown] .c1-markdown :not(pre) > code:not(pre *)',
    'chat.output-surface': '[data-document-markdown] .c3-card',
    'chat.output-link': '[data-document-markdown] .c1-markdown a[href]'
  },
  'text-preview': {
    ...documentLoading,
    'panel.border': 'button.c0-more, p.c0-changed, button.c0-action',
    ...shellIcon('button.c0-tool'),
    'shell.icon-button-pressed': 'button.c0-tool[aria-pressed="true"]',
    'shell.separator': '.c0-preview > .c0-header',
    'preview.viewport': '.c0-preview > .c0-body',
    'settings.card.surface': 'p.c0-changed[data-textpreview-changed], button:is([data-textpreview-more],[data-textpreview-reload-now]):not(:hover:enabled)',
    'disclosure.trigger.hover': 'button:is([data-textpreview-more],[data-textpreview-reload-now]):enabled:hover',
    'label.primary': '[data-path-label] .c1-name, button[data-textpreview-reload-now], button[data-textpreview-more]:enabled:hover',
    'label.secondary':
      '[data-path-label] .c1-directory, [data-document-loading], p.c0-changed[data-textpreview-changed], button[data-textpreview-more]:not(:hover:enabled)',
    'control.focus': 'button:is(.c0-tool,[data-textpreview-more],[data-textpreview-reload-now]):focus-visible',
    'control.disabled': 'button:is([data-textpreview-more],[data-textpreview-reload-now]):disabled'
  },
  'text-title': { 'icon.ink': '.c0-titleIcon' },
  'lazy-excel-body': {
    ...documentLoading,
    'preview.viewport': '.c2-body',
    'label.tag.warning': 'button[data-excel-formula-warning]',
    'feedback.warning.surface': 'button[data-excel-formula-warning]:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button[data-excel-formula-warning]:focus-visible',
    'label.secondary': '[data-document-loading]'
  }
}
const settingsControlsBatch: Readonly<Record<string, SurfaceBindings>> = (() => {
  const action = (button: string) => ({
    'action.button': button,
    'action.button.hover': `${button}:enabled:hover`,
    'action.button.pressed': `${button}:enabled:active`,
    'control.disabled': `${button}:disabled`,
    'control.focus': `${button}:focus-visible`
  })
  const field = (input: string) => ({
    'field.surface': input,
    'field.focus': `${input}:focus`,
    'field.disabled': `${input}:disabled`,
    'field.invalid': `${input}[aria-invalid="true"]`,
    'field.copy.placeholder': `${input}::placeholder`
  })
  const provider = (prefix: string, checkbox = false, reasoningSwitch?: string) => {
    const input = `:is(input,select).${prefix}input`
    const select = `select.${prefix}selectInput`
    const button = `button:is(.${prefix}primaryButton,.${prefix}secondaryButton,.${prefix}addButton,.${prefix}addModelButton,.${prefix}dangerButton)`
    const icon = `button:is(.${prefix}iconButton,.${prefix}keyToggle,.${prefix}helpButton,.${prefix}linkButton)`
    const summary = `details.${prefix}customized > summary.${prefix}customizedSummary`
    const check = 'label.c1-checkbox > input[type="checkbox"]'
    const toggle = `button.${reasoningSwitch}switch[role="switch"]`
    const focus = [input, button, icon, summary, ...(checkbox ? [check] : []), ...(reasoningSwitch ? [toggle] : [])]
    return {
      ...field(input),
      ...action(button),
      ...formSize(
        `:is(.${prefix}field,.${prefix}modelRow,.${prefix}modelField,.${prefix}modelReasoningRow,.${prefix}modelReasoningHead,.${prefix}editorActions,.${prefix}rowActions)`,
        `input.${prefix}input[type="text"]:not([autocomplete="new-password"]),${select}:not([multiple],[size]),.${prefix}editorActions > button,.${prefix}rowActions > button${reasoningSwitch ? `,${toggle}` : ''}`
      ),
      'field.text': `input.${prefix}input`,
      'field.select': select,
      'field.select.native-chevron': select,
      'field.picker': select,
      'field.error': `.${prefix}error`,
      'credential.field': `input.${prefix}input.${prefix}keyInputFilled`,
      'settings.card.surface': `.${prefix}editor, .${prefix}rowCard`,
      'panel.edge': `:is(.${prefix}rowCard,.${prefix}editor,.${prefix}modelEntry,.${prefix}modelEmpty,.${prefix}customized)`,
      'panel.border': `:is(.${prefix}modelEntry,.${prefix}modelEmpty,.${prefix}customized,.${prefix}modelReasoning,.${prefix}modelCatalog), button.${prefix}helpButton`,
      'panel.border.active': `button.${prefix}helpButton:focus-visible`,
      'label.primary': `:is(.${prefix}title,.${prefix}rowName,.${prefix}editorTitle), ${input}:enabled`,
      'label.secondary': `:is(.${prefix}intro,.${prefix}editorRoute,.${prefix}advancedHint,.${prefix}fieldLabel,.${prefix}modelFieldLabel,.${prefix}modelCatalogTitle,.${prefix}modelCatalogMeta,.${prefix}modelEmpty)`,
      'label.tag.success': `.${prefix}savedNotice`,
      'label.tag': `.${prefix}rowTag`,
      'action.button.primary': `button.${prefix}primaryButton`,
      'action.button.danger': `button.${prefix}dangerButton`,
      'control.edge': icon,
      'control.icon-action': icon,
      'control.icon-action.hover': `${icon}:enabled:hover, ${icon}[aria-expanded="true"]`,
      'control.danger-ink': `button.${prefix}iconButton.${prefix}iconButtonDanger`,
      'control.danger-hover': `button.${prefix}iconButton.${prefix}iconButtonDanger:enabled:hover`,
      'disclosure.trigger': summary,
      'disclosure.trigger.hover': `${summary}:hover`,
      'control.focus': focus.map((target) => `${target}:focus-visible`).join(', '),
      'control.disabled': `${button}:disabled, ${icon}:disabled${reasoningSwitch ? `, ${toggle}:disabled` : ''}`,
      ...(checkbox && { 'choice.checkbox': check })
    }
  }
  const form = (fieldPrefix: string, formPrefix: string, tagPrefix: string, switchPrefix?: string) => {
    const input = `.${fieldPrefix}field > input.${fieldPrefix}input`
    const save = `button.${formPrefix}save`
    const utility = `button:is(.${fieldPrefix}reset,.${fieldPrefix}helpButton)`
    const toggle = `button.${switchPrefix}switch[role="switch"]`
    return {
      ...field(input),
      ...action(save),
      ...formSize(
        `:is(.${fieldPrefix}field,.${formPrefix}footer${switchPrefix ? `,div:has(> ${toggle})` : ''})`,
        `${input},${save},${utility}${switchPrefix ? `,${toggle}` : ''}`
      ),
      'field.text': input,
      'field.error': `.${fieldPrefix}invalid, .${formPrefix}failed[role="status"]`,
      'panel.border': `.${fieldPrefix}field + .${fieldPrefix}field`,
      'label.primary': `.${fieldPrefix}label`,
      'label.secondary': `.${fieldPrefix}hint, .${fieldPrefix}help, .${formPrefix}readOnly[role="status"]`,
      'label.tag': `.${tagPrefix}tag[data-tone="neutral"]`,
      'action.button.primary': save,
      'disclosure.trigger': utility,
      'disclosure.trigger.hover': `${utility}:enabled:hover, ${utility}[aria-expanded="true"]`,
      'control.focus': `${input}:focus-visible, ${save}:focus-visible, ${utility}:focus-visible${switchPrefix ? `, ${toggle}:focus-visible` : ''}`,
      'control.disabled': `${save}:disabled, ${utility}:disabled${switchPrefix ? `, ${toggle}:disabled` : ''}`
    }
  }
  const upload = 'button.c1-switch[role="switch"]'
  const selection = 'label.c4-model'
  const selectionInput = `${selection} > input[type="checkbox"]`
  const subagent = form('c2-', 'c1-', 'c6-', 'c5-')
  const limits = form('c1-', 'c0-', 'c2-')
  const search = form('c2-', 'c1-', 'c4-', 'c3-')
  return {
    'models-section': {
      ...provider(''),
      'status.done': '.credentialDotConfigured',
      'status.error': '.credentialDotMissing',
      'settings.status.dot': '.credentialDot',
      'label.tag.success': '.accountStatus',
      'label.tag': '.rowTag, .accountStatus'
    },
    'custom-provider-card': provider('c0-', true),
    'deepseek-models-editor': provider('c0-', true),
    'editor-footer': {
      ...formSize('.editorActions', 'button.secondaryButton, button.primaryButton'),
      ...action('.editorActions > button:is(.secondaryButton,.primaryButton)'),
      'action.button.primary': '.editorActions > button.primaryButton'
    },
    'agent-loop-card': form('c1-', 'c0-', 'c2-'),
    'web-search-card': {
      ...search,
      'label.primary': `${search['label.primary']}, .c0-toggleRow`,
      'label.secondary': `${search['label.secondary']}, .c0-hint`,
      'label.tag': '.c4-tag[data-tone]',
      'disclosure.trigger': `${search['disclosure.trigger']}, a.c0-link`,
      'disclosure.trigger.hover': `${search['disclosure.trigger.hover']}, a.c0-link:hover`,
      'control.focus': `${search['control.focus']}, a.c0-link:focus-visible`
    },
    'shell-card': form('c1-', 'c0-', 'c2-'),
    'model-row': provider('c0-', true, 'c2-'),
    'provider-editor': provider(''),
    'deepseek-model-label': {
      'label.primary': ':scope, .c0-label',
      'label.tag': '.c1-tag[data-tone="info"]',
      'label.tag.info': '.c1-tag[data-tone="info"]'
    },
    'upload-row': {
      ...generalSwitchSize,
      'panel.border': '.c0-row',
      'label.primary': '.c0-row .c0-title',
      'label.secondary': '.c0-row .c0-description',
      'control.focus': `${upload}:focus-visible`,
      'control.disabled': `${upload}:disabled`
    },
    'subagent-card': {
      ...subagent,
      ...nativeShellScroll('fieldset.c4-models'),
      'panel.edge': `fieldset.c4-models, ${selection}`,
      'panel.border': `${subagent['panel.border']}, fieldset.c4-models, .c4-modelGroup + .c4-modelGroup`,
      'label.primary': `${subagent['label.primary']}, .c0-heading, .c4-toggleLabel, .c4-modelName`,
      'label.secondary': `:scope, ${subagent['label.secondary']}, .c4-hint, .c4-providerName, .c4-route, .c4-unavailable, fieldset.c4-models > legend`,
      'choice.checkbox': selectionInput,
      'choice.option.hover': `${selection}:is(:hover,:focus-within)`,
      'choice.option.selected': `${selection}:has(> input:checked)`,
      'control.focus': `${subagent['control.focus']}, ${selectionInput}:focus-visible`
    },
    'subagent-limits-fields': {
      ...limits,
      'table.heading': 'table.c0-depthTable th[scope="row"]',
      'panel.border': `${limits['panel.border']}, table.c0-depthTable, table.c0-depthTable tr + tr`,
      'label.primary': `${limits['label.primary']}, table.c0-depthTable th`
    },
    'current-version-row': {
      ...action('button.c1-button.c1-outline'),
      'label.primary': '.c0-row'
    }
  }
})()
const preferenceChoice: SurfaceBindings = {
  ...formSize('.c0-row', 'button.c0-selector'),
  ...menu('.c2-surface.c1-list[role="menu"]', 'c1'),
  'panel.border': '.c0-row',
  'label.primary': '.c0-row .c0-title',
  'label.secondary': '.c0-row .c0-desc, .c1-item .c1-check',
  'control.edge': 'button.c0-selector, .c1-list button.c1-item',
  'field.select': 'button.c0-selector',
  'panel.edge': '.c2-surface.c1-list, .c2-surface > .c2-material',
  'choice.option.selected': '.c1-list button.c1-item.c1-selected',
  'control.focus': 'button.c0-selector:focus-visible, .c1-list button.c1-item:focus-visible'
}
const selectField = (select: string): SurfaceBindings => ({
  'field.surface': select,
  'field.select': select,
  'field.select.native-chevron': select,
  'field.picker': select,
  'field.focus': `${select}:focus`,
  'field.disabled': `${select}:disabled`,
  'control.focus': `${select}:focus-visible`
})
const voiceDevice = (prefix: string): SurfaceBindings => {
  const select = prefix ? ':is([data-voice-input-device] select,.c0-preferences label > select)' : '[data-voice-input-device] select'
  const meter = `.${prefix}inputLevel[role="img"]`
  return {
    ...selectField(select),
    ...formSize(':is([data-voice-input-device],.c0-preferences)', `${select}:not([multiple],[size])`),
    'label.primary': `[data-voice-input-device] label[for="voice-input-device"], ${select}:enabled`,
    'field.error': `.${prefix}deviceError, .${prefix}preparationError`,
    'audio.meter.active': `${meter} > span[data-active="true"]`,
    'audio.meter.idle': `${meter} > span[data-active="false"]`
  }
}
const embeddedChips: SurfaceBindings = {
  ...composerCard,
  'chat.draft': '[data-composer-input][role="textbox"]',
  'composer.chip': '[data-composer-input] .c2-chip',
  'composer.chip.invalid': '[data-composer-input] .c2-chip.c2-invalid',
  ...inputScroll
}
const continuedConversationBindings: Readonly<Record<string, SurfaceBindings>> = {
  'running-whale-tail': { 'chat.running-status': '.running' },
  'microphone-picker': voiceDevice(''),
  'preparation-card': {
    ...selectField('section.c0-preparation select[aria-label]'),
    ...formSize('.c0-sourceChoice', 'label > select:not([multiple],[size])'),
    'status.step': '.c0-preparation .c3-step[data-state]',
    'status.done': '.c0-preparation .c3-step[data-state="done"]',
    'status.idle': '.c0-preparation .c3-step[data-state="idle"]',
    'status.error': '.c0-preparation .c3-step[data-state="error"]',
    'panel.edge': 'section.c0-preparation',
    'panel.border': 'section.c0-preparation',
    'preview.viewport': 'section.c0-preparation .c0-setupEstimate',
    'label.primary': '.c0-summaryTitle, section.c0-preparation :is(.c0-setupEstimate dd,select[aria-label]:enabled)',
    'label.secondary': '.c0-metric, section.c0-preparation :is(.c0-setupEstimate,.c0-setupEstimate dt,.c0-setupEstimate small,.c0-stepProgress small)',
    'field.error': '.c0-preparationError, .c0-downloadFailure',
    'status.spinner': 'svg.c3-spinner[data-state="ongoing"]',
    'status.spinner.track': 'svg.c3-spinner .c3-spinnerTrack',
    'progress.grid': 'progress.c0-progress[value]',
    'progress.native': 'progress.c0-progress[value]',
    'progress.native.track': 'progress.c0-progress[value]::-webkit-progress-bar',
    'progress.native.fill.webkit': 'progress.c0-progress[value]::-webkit-progress-value',
    'progress.native.fill.moz': 'progress.c0-progress[value]::-moz-progress-bar'
  },
  'voice-preparation': {
    ...voiceDevice('c0-'),
    'status.step': '.c0-preparation .c3-step[data-state="done"]',
    'status.done': '.c0-preparation .c3-step[data-state="done"]',
    'label.primary': `${voiceDevice('c0-')['label.primary']}, .c0-summaryTitle`,
    'label.secondary': '.c0-metric',
    'panel.edge': '.c0-preparation',
    'panel.border': 'section.c0-preparation'
  },
  waveform: { 'audio.wave': 'svg.waveform[role="img"]' },
  band: {
    'terminal.band.tokens': '.band[role="group"]',
    'panel.edge': '.band[role="group"]',
    'control.edge': '.band button.button',
    'panel.border': '.band button.button',
    'control.focus': '.band button.button:focus-visible',
    'shortcut.key': '.band .hotkey'
  },
  'system-prompt-row': {
    'control.edge': '.c0-row[data-disclosure-row]',
    'disclosure.trigger.hover': '.c0-row[data-disclosure-row]:is(:hover,.forceHover)',
    'control.focus': '.c0-row[data-disclosure-row]:focus-visible',
    'label.primary': '.c0-row .c0-title',
    'icon.ink': '[data-disclosure-row] .c1-chevron',
    'chat.output-surface': '.c1-body',
    'chat.output-muted': '.c1-body pre[data-context-text]',
    'chat.monospace': '.c1-body .c2-text'
  },
  'turn-trigger-node-view': {
    'panel.border': 'section.c0-root[data-turn-trigger]',
    'settings.card.surface': 'section.c0-root[data-turn-trigger]:not(:hover,.forceHover)',
    'choice.option.hover': 'section.c0-root[data-turn-trigger]:is(:hover,.forceHover)',
    'control.edge': 'button.c0-header[aria-expanded]',
    'disclosure.trigger.hover': 'button.c0-header:is(:hover,.forceHover)',
    'control.focus': 'button.c0-header:focus-visible',
    'label.primary': '.c0-header .c0-title',
    'label.secondary': '.c0-header .c0-time, .c0-body .c0-explanation, .c0-content pre.c1-text',
    'chat.output-surface': '.c0-body .c0-content'
  },
  'link-opening-row': preferenceChoice,
  'performance-usage-row': preferenceChoice,
  'preference-row': preferenceChoice,
  'transcript-view-row': preferenceChoice,
  'enter-behavior-row': preferenceChoice,
  'reference-chip-node': embeddedChips,
  'command-chip-node': embeddedChips,
  'command-chip': embeddedChips,
  'decorator-portals': embeddedChips
}
const remainingSettingsBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const focus = (...targets: string[]) => targets.map((target) => `${target}:focus-visible`).join(', ')
  const resize = (target: string): SurfaceBindings => ({
    'diagnostic.separator.tokens': target,
    'diagnostic.separator.active': `${target}:is(:hover,:active,:focus-visible)`,
    'control.focus': focus(target)
  })
  const trajectoryRows = (prefix: string): SurfaceBindings => ({
    'diagnostic.palette': `.${prefix}root[data-kind]`,
    'diagnostic.row.current': `.${prefix}root[data-kind][data-selected="true"]`,
    'panel.edge': `.${prefix}root[data-kind]`,
    'control.focus': focus(`.${prefix}root[data-kind][tabindex]`)
  })
  const trajectoryTimeline = (prefix: string): SurfaceBindings => {
    const track = `.${prefix}track[tabindex]`
    const history = `button.${prefix}earlierHistory[data-earlier-history]`
    return {
      'diagnostic.palette': `section.${prefix}root`,
      'control.edge': history,
      'control.focus': focus(track, history)
    }
  }
  const trajectoryTable = (prefix: string): SurfaceBindings => {
    const pane = `.${prefix}tablePane[data-trajectory-scroll]`
    const event = `table.${prefix}table[data-scroll-ready] tr[data-kind][tabindex]`
    const boundary = `button.${prefix}requestBoundaryControl[data-request-run-index]`
    const tab = `button.${prefix}detailTab[role="tab"]`
    const close = `.${prefix}detailsHeader > button.${prefix}close`
    const handle = `.${prefix}detailsResizeHandle[role="separator"]`
    return {
      ...nativeShellScroll(`:is(${pane}, .${prefix}summaryScrollRegion)`),
      'diagnostic.separator.vertical': `${handle}:is(:hover,:active,:focus-visible)`,
      'diagnostic.palette': `.${prefix}split:has(> ${pane})`,
      'diagnostic.row.current': `${event}[data-selected="true"]`,
      ...navigationTabs(tab),
      'control.icon-action': close,
      'control.icon-action.hover': `${close}:hover`,
      'control.focus': focus(event, boundary, tab, close, handle, `button.${prefix}historyLoadButton`)
    }
  }
  const inspectorTree = (prefix: string): SurfaceBindings => {
    const tree = `ul.${prefix}objectTree`
    const branch = `${tree} details > summary`
    const ref = `${tree} button.${prefix}objectReference`
    return {
      'diagnostic.object.key': `${tree} .${prefix}objectField`,
      'label.secondary': `${tree} .${prefix}objectMuted`,
      'label.primary': `${tree} .${prefix}objectValue`,
      'disclosure.trigger': ref,
      'disclosure.trigger.hover': `${ref}:hover, ${branch}:hover`,
      'control.focus': focus(branch, ref)
    }
  }
  const inspectorDetails = (prefix: string): SurfaceBindings => {
    const details = `.${prefix}details`
    const handle = `${details} > .${prefix}detailsResize[role="separator"]`
    const toolbar = `${details} > .${prefix}toolbar > button`
    const raw = `${details} > pre`
    const object = `.${prefix}objectDetails`
    const tree = inspectorTree(prefix)
    return {
      ...tree,
      ...resize(handle),
      ...nativeShellScroll(`:is(${raw}, ${object})`),
      'diagnostic.palette': details,
      'settings.card.surface': details,
      'control.edge': toolbar,
      'choice.option.hover': `${toolbar}:enabled:hover`,
      'typography.monospace': `${raw}, ${object}`,
      'control.focus': `${tree['control.focus']}, ${focus(handle, toolbar)}`
    }
  }
  const inspectorFilter = (prefix: string): SurfaceBindings => {
    const trigger = `button.${prefix}typeFilterButton[aria-haspopup="dialog"]`
    const panel = `.${prefix}typeFilterPanel[role="dialog"][data-menu-material]`
    const input = `${panel} input.${prefix}typeFilterInput[role="combobox"]`
    const option = `${panel} .${prefix}typeFilterOptions[role="listbox"] > button[role="option"]`
    const action = `${panel} .${prefix}typeFilterActions > button`
    return {
      'diagnostic.palette': panel,
      'menu.tokens': panel,
      'panel.edge': panel,
      'field.text': input,
      'field.copy.placeholder': `${input}::placeholder`,
      'field.focus': `${input}:focus`,
      'field.error': `${panel} [role="alert"]`,
      'label.secondary': `${panel} .${prefix}typeFilterHelp, ${panel} [role="status"]`,
      'control.edge': `${action}, ${trigger}, ${input}, ${option}`,
      'control.icon-action': trigger,
      'control.icon-action.hover': `${trigger}:hover`,
      'choice.pill.active': `${trigger}[aria-pressed="true"]`,
      'choice.option.hover': `${action}:enabled:hover, ${option}:enabled:hover`,
      'choice.option.selected': `${option}[aria-selected="true"]`,
      'panel.border': `${input}, ${action}`,
      'control.focus': focus(trigger, input, option, action)
    }
  }
  const inspectorTable = (prefix: string): SurfaceBindings => {
    const table = `table.${prefix}table`
    const root = `section.${prefix}root:has(${table})`
    const scroll = `.${prefix}scroller`
    const select = `select.${prefix}modeSelector`
    const pick = `button.${prefix}pickButton`
    const toolbar = `.${prefix}toolbar > button`
    const details = inspectorDetails(prefix)
    const filter = inspectorFilter(prefix)
    return {
      ...details,
      ...filter,
      ...nativeShellScroll(`:is(${scroll}, .${prefix}details > pre, .${prefix}objectDetails, .${prefix}typeFilterPanel)`),
      'diagnostic.palette': `${root}, ${filter['diagnostic.palette']}`,
      'label.secondary': `${details['label.secondary']}, ${filter['label.secondary']}`,
      'diagnostic.table.sticky': `${table} thead th, ${table} tr.${prefix}sticky`,
      'diagnostic.row.current': `${table} tr[aria-selected="true"]`,
      'diagnostic.row.sticky-current': `${table} tr.${prefix}sticky[aria-selected="true"]`,
      ...selectField(select),
      'choice.pill.active': `${filter['choice.pill.active']}, ${pick}[aria-pressed="true"]`,
      'choice.option.hover': `${filter['choice.option.hover']}, ${toolbar}:enabled:hover, ${pick}:enabled:hover`,
      'control.edge': `${filter['control.edge']}, ${toolbar}, ${select}, ${pick}`,
      'control.focus': `${details['control.focus']}, ${filter['control.focus']}, ${focus(select, toolbar, pick, `.${prefix}identityText[tabindex]`, `button:is(.${prefix}disclosure,.${prefix}record,.${prefix}preview)`)}`
    }
  }
  const trajectoryViewTable = trajectoryTable('c3-')
  const trajectoryButton = '.c1-root[role="toolbar"] button:is(.c1-action,.c1-toggle)'
  const utility = (target: string): SurfaceBindings => ({
    'control.edge': target,
    'choice.option': target,
    'choice.option.hover': `${target}:not(:disabled,[aria-disabled="true"]):is(:hover,.forceHover)`,
    'control.focus': focus(target)
  })
  const catalog = '.c0-catalog'
  const catalogSearch = `${catalog} > label.c0-search > input[type="search"]`
  const catalogButton = `button:is(.c0-groupToggle,.c0-switcher,.c0-jumpLink,.c0-cardContent)`
  const pluginTab = '.c0-tabs[role="tablist"] > button.c0-tab[role="tab"]'
  const pluginSwitch = 'button.c2-switch[role="switch"]'
  const lineageButtons = 'button:is(.c0-trigger,.c0-switcherTrigger,.c0-disclosure,.c0-sidebarButton,.c0-refresh)'
  const lineageRow = '.c0-row[role="treeitem"]'
  const lineage = {
    ...compact('button.c0-trigger'),
    ...utility(lineageButtons),
    ...nativeShellScroll('.c0-menuBody:is([role="tree"],:has([role="treeitem"]))'),
    'menu.surface': '.c0-menu',
    'panel.edge': '.c0-menu',
    'panel.border': '.c0-children::before, .c0-children > .c0-node::before, .c0-children > .c0-node > .c0-row::before',
    'shell.row-hover': `${lineageRow}:hover`,
    'shell.row-current': `${lineageRow}[aria-current="true"]`,
    'label.primary': `.c0-currentLabel, ${lineageRow} .c0-label`,
    'label.secondary': `${lineageRow} :is(.c0-summary,.c0-metrics)`,
    'status.dot': '.c1-dot[data-state]',
    'status.done': '.c1-dot[data-state="done"]',
    'status.idle': '.c1-dot[data-state="idle"]',
    'status.spinner': '.c1-spinner[data-state="ongoing"]',
    'status.spinner.track': '.c1-spinnerTrack',
    'field.error': '.c0-error',
    'control.focus': focus(lineageRow, lineageButtons)
  }
  const recorder = 'button.c0-recorder'
  const shortcutAction = 'button.c0-inlineAction'
  const jobAction = 'button:is(.c0-trigger,.c0-row,.c0-sectionToggle,.c0-sectionClear,.c0-stop)'
  const presetTrigger = 'button.c0-seat[aria-haspopup="menu"]'
  const skillChip = '[data-ref-chip="skill"].c0-refChip'
  const workflowHeader = '[data-workflow-run] :is(.c0-runHeader,.c0-phaseHeader)[role="button"]'
  const workflowMember = '[data-workflow-run] button.c0-memberButton'
  return {
    'plugins-settings-section': {
      'panel.border': '.c0-tabs',
      'settings.card.surface': '.c1-cards > .c1-card',
      'panel.edge': '.c1-cards > .c1-card',
      'label.primary': '.c0-heading, .c1-cardTitle',
      'label.secondary': '.c0-intro, .c1-cardDescription, .c1-cardMeta, .c1-cardTrailing, code.c1-cardIdentity',
      'icon.ink': 'svg.c1-chevron',
      'chat.output-inline-code': 'code.c1-cardIdentity',
      'label.tag': '.c3-tag[data-tone]',
      'navigation.tab': pluginTab,
      'navigation.tab.hover': `${pluginTab}:enabled:hover`,
      'navigation.tab.selected': `${pluginTab}[aria-selected="true"]`,
      'navigation.tab.marker': `${pluginTab}::after`,
      'navigation.tab.marker.visible': `${pluginTab}[aria-selected="true"]::after`,
      'control.focus': focus(pluginTab, pluginSwitch)
    },
    'plugin-inventory-settings-tab': {
      ...formSize('label.c0-search', 'input[type="search"]'),
      ...utility(catalogButton),
      'search.field': catalogSearch,
      'search.native-clear': catalogSearch,
      'field.focus': `${catalogSearch}:focus-visible`,
      'field.system-focus': `${catalogSearch}:focus-visible`,
      'label.primary':
        '.c0-section, .c0-cardTitle, .c0-groupTitle, .c0-switcherLabel, .c0-cardDetails > .c0-entryValue, label.c0-search input[type="search"]:enabled',
      'label.secondary':
        '.c0-cardDescription, .c0-cardMeta, .c0-cardTrailing, .c0-groupSub, .c0-hint, .c0-cardIdentity, .c0-cardDetails .c0-details :is(dt,dd), .c0-statusWithDot[role="status"]',
      'settings.card.surface': `${catalog} :is(.c0-card,.c0-cardDetails,button.c0-switcher:not(:hover)), .c0-section[aria-busy="true"] .c0-skeletonCard`,
      'chat.output-inline-code': `${catalog} .c0-cardIdentity`,
      'chat.output-link': `${catalog} .c0-hint > button.c0-jumpLink`,
      'icon.ink': `${catalog} :is(button.c0-groupToggle,button.c0-switcher) > .c0-chevron`,
      'disclosure.trigger.hover': `${catalog} .c0-card > button.c0-cardContent[aria-expanded="true"]`,
      'label.tag.info': `${catalog} button.c0-groupToggle[aria-expanded="true"] > .c0-chevron`,
      'panel.edge': `${catalog} .c0-card, .c0-section[aria-busy="true"] .c0-skeletonCard`,
      'panel.border': `${catalog} section.c0-group + section.c0-group`,
      'preview.skeleton': '.c0-section[aria-busy="true"] .c0-skeletonCard > .c0-skeletonBar',
      'label.tag': '.c1-tag[data-tone]',
      'label.tag.warning': '.c1-tag[data-tone="warning"]',
      'label.tag.danger': '.c1-tag[data-tone="danger"]',
      'field.error': '.c0-brokenNote[data-package-meta-error]',
      'field.invalid': `${catalog} .c0-card[data-failed="true"]`,
      'status.error.surface': '.c0-brokenNote[data-package-meta-error]',
      'status.spinner': ':is(.c0-catalog,.c0-statusWithDot[role="status"]) svg.c2-spinner[data-state="ongoing"]',
      'status.spinner.track': ':is(.c0-catalog,.c0-statusWithDot[role="status"]) .c2-spinnerTrack',
      'control.focus': focus(catalogButton)
    },
    'account-menu': {
      ...utility('button.c0-trigger[aria-haspopup="menu"]'),
      'label.primary': '.c0-trigger[data-signed-out="false"] .c0-label',
      'label.secondary': '.c0-trigger[data-signed-out="true"] .c0-label'
    },
    'trigger-content': utility('button.c1-trigger[aria-haspopup="dialog"]'),
    'header-content': { 'label.primary': 'nav.c1-nav > .c1-navTitle' },
    'close-label': utility('button.c1-close'),
    'desktop-update-indicator': {
      ...utility('button.indicator'),
      'label.tag': 'button.indicator',
      'label.tag.info': 'button.indicator:not(:has(.errorDot))',
      'label.tag.danger': 'button.indicator:has(.errorDot)',
      'status.spinner': 'button.indicator svg.spinner'
    },
    'desktop-update-badge': {
      ...utility('button.c1-toggle'),
      'status.done': 'button.c1-toggle .c0-badge[role="img"]',
      'settings.status.dot': 'button.c1-toggle .c0-badge[role="img"]'
    },
    'shortcut-editor': {
      ...utility(recorder),
      'panel.border': recorder,
      'shortcut.key': `${recorder} kbd.c1-key`,
      'label.primary': '.c0-row, .c0-commandLabel',
      'label.secondary': `.c0-review, ${recorder}:not(.c0-invalid)`,
      'field.select': recorder,
      'field.error': `${recorder}.c0-invalid`,
      'disclosure.trigger': shortcutAction,
      'disclosure.trigger.hover': `${shortcutAction}:enabled:hover`,
      'control.focus': focus(recorder, shortcutAction)
    },
    'shortcut-icon': {
      'icon.ink': '.rowActions > svg',
      'shortcut.key': '.binding .keyBadge',
      'label.primary': '.row .commandLabel',
      'choice.option.hover': '.row:has(> .rowButton:enabled):is(:hover,.forceActions)',
      'control.focus': focus('button.rowButton')
    },
    'skill-reference': {
      'label.tag': skillChip,
      'label.tag.info': skillChip,
      'choice.option.hover': `button${skillChip}:hover`,
      'control.focus': focus(`button${skillChip}`)
    },
    'skill-row': {
      ...utility('button.c0-inspectButton'),
      'panel.border': '.c0-instructionsHeader, button.c0-inspectButton',
      'settings.card.surface': '.c0-card[data-tool], section.c0-instructionsCard',
      'panel.edge': '.c0-card[data-tool], section.c0-instructionsCard',
      'label.primary': '.c0-row .c0-title',
      'label.secondary': '.c0-row .c0-summary',
      'field.error': '.c0-errorSummary, pre.c0-instructions[data-error="true"]',
      'shimmer.tokens': '.c0-row[data-tool], .c0-card[data-tool]',
      'disclosure.trigger.hover': '.c0-row[role="button"]:is(:hover,.forceHover)',
      'control.focus': focus('button.c0-inspectButton', '.c0-row[role="button"]')
    },
    'account-notice-stack': {
      ...utility('button.close'),
      'field.select': 'aside.card[data-front]',
      'material.elevation': 'aside.card[data-front]',
      'popover.elevation.panel': 'aside.card[data-front]',
      'panel.edge': 'aside.card[data-front]',
      'label.primary': 'aside.card .title',
      'label.secondary': 'aside.card .copy > p',
      'label.tag.info': 'aside.card .title > .icon'
    },
    'subagent-header-lineage': lineage,
    'subagent-catalog-action': lineage,
    'workflow-run-panel': {
      'settings.card.surface': 'section[data-workflow-run]',
      'panel.edge': 'section[data-workflow-run]',
      'label.primary': '[data-workflow-run] :is(.c0-runTitle,.c0-phaseTitle,.c0-memberLabel)',
      'label.secondary': '[data-workflow-run] :is(.c0-runSummary,.c0-phaseCount,.c0-phaseStatus,.c0-memberStatus)',
      'choice.option.hover': `${workflowHeader}:hover, ${workflowMember}:enabled:hover`,
      'status.dot': '[data-workflow-run] .c3-dot[data-state]',
      'status.done': '[data-workflow-run] .c3-dot[data-state="done"]',
      'status.idle': '[data-workflow-run] .c3-dot[data-state="idle"]',
      'status.spinner': '[data-workflow-run] .c3-spinner[data-state="ongoing"]',
      'status.spinner.track': '[data-workflow-run] .c3-spinnerTrack',
      'control.focus': focus(workflowHeader, workflowMember)
    },
    'job-list-action': {
      ...compact('button.c0-trigger'),
      ...utility(jobAction),
      'panel.border': `${jobAction} .c0-chevronBox, button.c0-stop[data-kill-state="idle"]:not(:focus-visible,:hover)`,
      'field.invalid': 'button.c0-stop:is([data-kill-state="armed"],:focus-visible,:hover)',
      ...nativeShellScroll('.c0-menuBody'),
      'menu.surface': '.c0-menu.c1-surface > .c1-material, .c0-menu > .c1-material',
      'menu.tokens': '.c1-surface:has(.c0-menuBody)',
      'panel.edge': '.c0-menu',
      'label.primary': '.c0-main > .c0-primary',
      'label.secondary': '.c0-secondary, .c0-kind, .c0-duration',
      'status.dot': '.c2-dot[data-state]',
      'status.done': '.c2-dot[data-state="done"]',
      'status.spinner': '.c2-spinner[data-state="ongoing"]',
      'status.spinner.track': '.c2-spinnerTrack',
      'control.danger-ink': 'button.c0-stop[data-kill-state="armed"], button.c0-stopArmed',
      'control.danger-hover': 'button.c0-stopArmed:enabled:hover'
    },
    'fixed-chat-conversation-view': { 'label.secondary': '.frame .root .scroll .column > .hint' },
    'sidebar-chat-tab': {
      'chat.frame-surface': '[data-sidebar-chat] [data-conversation-content][data-content-phase]',
      ...nativeShellScroll('[data-sidebar-chat] [data-conversation-scroll]')
    },
    'subagent-readonly-composer': {
      'settings.card.surface': '.frame[role="status"]',
      'panel.edge': '.frame[role="status"]',
      'label.primary': '.frame[role="status"] > strong',
      'label.secondary': '.frame[role="status"] > span'
    },
    'agent-preset-label': { 'label.primary': 'span.label', 'icon.ink': 'svg.icon' },
    'agent-preset-seat': {
      ...menu('.c2-surface[data-menu-material], .c2-surface[role="menu"]', 'c1'),
      ...utility(presetTrigger),
      'choice.pill.active': `${presetTrigger}[aria-expanded="true"]`,
      'label.primary': '.c0-itemName, .c0-seatLabel',
      'label.secondary': '.c0-itemDesc',
      'control.focus': focus(presetTrigger, 'button.c1-item[role="menuitem"]')
    },
    'create-plugin-menu-item': {
      ...menu('.c1-surface[data-menu-material]', 'c1'),
      'label.primary': '.c0-copy',
      'label.secondary': '.c0-description',
      'icon.ink': '.c1-itemIcon',
      'control.focus': focus('button.c1-item[role="menuitem"]')
    },
    'trajectory-cell': trajectoryRows(''),
    'trajectory-group-header': { 'label.primary': '.root > .title', 'label.secondary': '.root > .description' },
    'trajectory-turn-header': {
      'settings.card.surface': '.root:has(> .inner > .columns)',
      'label.primary': '.inner > .title',
      'label.secondary': '.columns > .column'
    },
    'trajectory-turn': {
      ...trajectoryRows('c2-'),
      'diagnostic.palette': 'section.c0-root[data-turn]',
      'settings.card.surface': '.c1-root:has(> .c1-inner > .c1-columns)',
      'label.primary': '.c1-inner > .c1-title, .c3-root > .c3-title',
      'label.secondary': '.c1-columns > .c1-column, .c3-root > .c3-description'
    },
    'trajectory-timeline': trajectoryTimeline(''),
    'trajectory-table': trajectoryTable(''),
    'trajectory-view': {
      ...trajectoryViewTable,
      'diagnostic.palette': '.c0-root[data-conversation-composer-overlay]',
      'control.edge': trajectoryButton,
      'choice.option.hover': `${trajectoryButton}:enabled:hover`,
      'choice.pill.active': `${trajectoryButton}[aria-pressed="true"]`,
      'control.focus': `${trajectoryViewTable['control.focus']}, ${focus('.c2-track[tabindex]', trajectoryButton, 'input.c1-searchInput')}`
    },
    'inspector-details': inspectorDetails(''),
    'inspector-json-tree': { ...inspectorTree(''), 'diagnostic.palette': '.objectDetails:has(> .objectTree)' },
    'inspector-object-tree': { ...inspectorTree(''), 'diagnostic.palette': '.objectDetails:has(> .objectTree)' },
    'inspector-table': inspectorTable(''),
    'type-filter': inspectorFilter('c0-'),
    'session-inspector-view': inspectorTable('c0-'),
    'inspector-resize-handle': {
      ...resize('.panel > .resize[role="separator"]'),
      'diagnostic.palette': '.panel:has(> .resize[role="separator"])'
    }
  }
})()

const remainingConversationBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const disclosure = (row: string, trigger = row): SurfaceBindings => ({
    'disclosure.trigger': row,
    'disclosure.trigger.hover': `${trigger}:is(:hover,.forceHover)`,
    'control.focus': `${trigger}:focus-visible`
  })
  const commandRoot = (prefix: string) => `.${prefix}root[data-variant="others"][data-state]`
  const disclosureRow = '[data-disclosure-row]'
  const pendingCommand = (card: string): SurfaceBindings => ({
    'chat.running-status': `${card}[data-state="running"] ${disclosureRow}`,
    'shimmer.tokens': `${card} ${disclosureRow} [data-shimmer]`
  })
  const command = (prefix: string, result: string): SurfaceBindings => {
    const card = commandRoot(prefix)
    const row = `${card} ${disclosureRow}`
    return {
      ...disclosure(row, `${row}[role="button"][data-expandable]`),
      ...pendingCommand(card),
      'chat.output-surface': result,
      'chat.monospace': result,
      'shell.notice-error': `${row} .${prefix}summary[data-error], ${result}[data-error]`
    }
  }
  const compaction = (prefix: string, commandPrefix?: string): SurfaceBindings => {
    const row = `.${prefix}compactionRow`
    const button = `${row} > button.${prefix}compactionButton`
    const enabled = `${button}:enabled`
    const body = `${row} > .${prefix}compactionBody`
    const card = commandPrefix && commandRoot(commandPrefix)
    return {
      ...disclosure(card ? `${enabled}, ${card} ${disclosureRow}` : enabled, enabled),
      ...(card && pendingCommand(card)),
      'chat.inline-code': `${body} code:not(pre *)`,
      'chat.output-muted': `${body}, ${body} > :is(.c1-markdown,.c2-markdown)`
    }
  }
  const contextBody = '[data-context-injection-body]'
  const contextText = 'pre[data-context-text]'
  const context = (muted: string, metadata?: string, title?: string): SurfaceBindings => ({
    ...nativeShellScroll(contextBody),
    'chat.output-surface': contextBody,
    'chat.output-muted': `${contextBody} ${muted}`,
    ...(metadata && { 'chat.output-metadata': `${contextBody} ${metadata}` }),
    ...(title && { 'label.primary': `${contextBody} ${title}` })
  })
  const contextPre = { 'chat.monospace': `${contextBody} ${contextText}` }
  const contextTrigger = '[data-disclosure-header] > [data-disclosure-row][role="button"][data-expandable]'
  const contextRow = {
    ...disclosure(contextTrigger),
    'chat.output-reference': '[data-context-source]',
    'label.secondary': '[data-disclosure-row] .c0-summary',
    'icon.ink': '[data-disclosure-row] .c0-chevron',
    'panel.separator': '[data-disclosure-row] span.c0-sep[aria-hidden="true"]'
  }
  const exitBadge = 'span.c0-tag.c1-badge[data-tone="neutral"]'
  const exitCode = { 'label.tag': exitBadge, 'chat.output-error-dot': `${exitBadge} > span.c1-dot[aria-hidden="true"]` }
  const bash = '[data-sample="bash"][data-variant="bash"][role="button"][data-expandable]'
  const terminal = '.c7-bodyWrap > .c5-block.c7-terminal[data-terminal]'
  const bashActions = 'button.c5-copyButton, button.c7-inspectButton'
  const details = '.root:has(> ul.list)'
  const detailsActions = `${details} :is(button.path, details.group > summary, details.unchanged > summary)`
  const unknownToggle = '.c0-contextRow button.c1-toggle'
  const unknownBody = '.c0-contextRow pre.c1-body'
  return {
    'tool-details': {
      'chat.output-surface': details,
      'chat.output-muted': `${details} :is(.subtitle,.previous,.unchanged)`,
      'chat.output-metadata': `${details} :is(.caption,.statusText,.description,.field dt)`,
      'panel.border': `${details} :is(.item + .item,details.group,details.unchanged,.status > .pending)`,
      'control.edge': `${details} .status > .pending`,
      'label.primary': `${details} .heading > .text`,
      'label.tag.info': `${details} .badge[data-tone="info"]`,
      'label.tag.success': `${details} [data-change="added"] .status`,
      'label.tag.danger': `${details} [data-change="removed"] .status`,
      'chat.output-action-hover': `${detailsActions}:hover`,
      'control.focus': `${detailsActions}:focus-visible`
    },
    'exit-code-badge': exitCode,
    'bash-row': {
      ...disclosure(bash),
      ...exitCode,
      'chat.tool-running': `${bash}[data-state="running"]`,
      'shimmer.tokens': `${bash} [data-shimmer]`,
      'chat.output-surface': `${terminal}, .c7-bodyWrap > .c7-ioCard`,
      'chat.output-banner': `${terminal} > .c5-header`,
      'panel.border': '.c5-block[data-body] > .c5-header, button.c7-inspectButton',
      'chat.output-metadata': `${terminal} .c5-cwd, .c7-ioCard .c7-ioLabel`,
      'chat.output-action': bashActions,
      'settings.card.surface': 'button.c7-inspectButton:not(:hover)',
      'chat.output-muted': '.c7-ioCard .c7-ioText:not([data-error])',
      'label.tag': `${terminal} .c2-pill.c5-status`,
      'chat.output-action-hover': 'button.c5-copyButton:enabled:hover, button.c7-inspectButton:enabled:hover',
      'control.focus': `${bash}:focus-visible, button.c5-copyButton:focus-visible, button.c7-inspectButton:focus-visible`,
      'chat.monospace': `${terminal} .c5-output, ${terminal} [data-command-text], .c7-ioCard .c7-ioText`,
      'status.dot': `${terminal} .c5-runState[data-state="error"]`,
      'status.error': `${terminal} .c5-runState[data-state="error"]`,
      'shell.notice-error': `${bash} .c7-errorSummary, ${terminal} .c5-status, .c7-ioCard .c7-ioText[data-error]`
    },
    'command-node-view': command('c1-', '.c0-callRow pre.c1-body'),
    'manual-compaction-node-view': compaction('c1-', 'c3-'),
    'compaction-command-card': compaction('c0-', 'c2-'),
    'compaction-item': { ...compaction('c0-'), 'control.disabled': '.c0-compactionRow > button.c0-compactionButton:disabled' },
    'opaque-body': { ...context(`:is(${contextText},.c0-fieldValue)`, '.c0-fieldKey'), ...contextPre, 'panel.border': 'dl.c0-fields' },
    'instructions-body': { ...context(contextText, '.c0-fileAction', '.c0-filePath'), ...contextPre },
    'catalog-body': context('.c0-entryDescription', '[data-context-catalog-update]', '.c0-entryName'),
    'snapshot-body': context('.c0-sectionText', ':is(.c0-sectionName,[data-context-snapshot-supersedes])'),
    'notice-body': { ...context(contextText), ...contextPre },
    'relay-body': { ...context(contextText, '[data-context-relay-sender]'), ...contextPre },
    'recall-body': { ...context(contextText, '.c0-recallCounts', '.c0-recallLabel'), ...contextPre },
    'context-injection-row': { ...context('.c3-entryDescription', undefined, '.c3-entryName'), ...contextRow },
    'generic-command-card': command('c0-', 'pre.c0-body'),
    'context-message-node-view': {
      ...context(`:is(${contextText},.c3-entryDescription)`, ':is(.c3-fileAction,[data-context-catalog-update])', ':is(.c3-filePath,.c3-entryName)'),
      ...contextPre,
      ...contextRow
    },
    'compaction-node-view': compaction('c0-'),
    'unknown-node-view': {
      ...disclosure(unknownToggle),
      'chat.output-surface': unknownBody,
      'chat.monospace': unknownBody
    },
    'system-prompt-node-view': {
      ...disclosure(contextTrigger),
      'icon.ink': '[data-disclosure-row] .c1-chevron',
      'chat.output-surface': '[data-system-prompt-body]',
      'chat.output-muted': '[data-system-prompt-body] pre[data-context-text]',
      'chat.monospace': '[data-system-prompt-body] pre[data-context-text]'
    }
  }
})()
const remainingPanelBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const presented = '[data-presented-files-row] > .file[data-presented-file]'
  const file = {
    'panel.artifact': presented,
    'panel.edge': presented,
    'panel.artifact.hover': `${presented}:is(:hover,:focus-within)`,
    'panel.artifact.glyph': `${presented} > .fileIcon`,
    'control.edge': `${presented} > .fileIcon`,
    'chat.output-focus-inset': `${presented} > button.cardPreview:focus-visible`,
    'label.primary': `${presented} .fileName`,
    'label.secondary': `${presented} [data-presented-description]:not([data-error]) .secondaryText:not([data-success])`,
    'chat.output-link': `${presented} .previewHint`
  }
  const changes = '[data-changed-files]'
  const changeButtons = `${changes} button:is(.header,.row,.toggle)`
  const chip = 'button.chip'
  const plan = 'button.c0-card[data-plan-card]'
  const tabTitle = (prefix: string, key: string): SurfaceBindings => {
    const strip = `.${prefix}-tabStrip[role="tablist"]`
    const tab = `.${prefix}-tab[role="tab"][data-dockkit-tab]`
    const close = `${tab}[data-dockkit-tab="${key}"] > button.${prefix}-tabClose`
    const active = `${tab}[aria-selected="true"]`
    return {
      ...shellIcon(`:is(${close})`),
      'shell.separator': strip,
      'dock.tab': tab,
      'dock.tab-hover': `${tab}:is(:hover,:focus-within)`,
      'dock.tab-active': active,
      'dock.tab-line': `${tab}:is(:hover,:focus-within,[aria-selected="true"])::after`,
      'control.focus': `${tab}:focus-visible, ${close}:focus-visible`
    }
  }
  const scheduleHover = '.c2-card.snapshotStatic[role="button"]'
  const nav = '.panelList > button.panelRow'
  const trajectory = '.root[role="toolbar"]'
  const trajectoryButton = `:is(${trajectory} .actions > button:is(.toggle,.action))`
  const trajectorySearch = `${trajectory} .search:has(> input.searchInput[type="search"])`
  const trajectorySwitch = `${trajectory} button.control[role="switch"]`
  const commandInput = '[data-command-input] .c0-bubble'
  const review = '[data-changes-review]'
  const reviewButton = `:is(${review} .c1-header button:is(.c0-selectorButton,.c0-tool))`
  const diff = `${review} .c1-body[data-review-view]`
  const add = `${diff} [data-diff-line="add"]`
  const del = `${diff} [data-diff-line="del"]`
  const toolRow = (tool: string, row: string, inspect = 'button.c0-inspect'): SurfaceBindings => {
    const action = `${tool} ${inspect}`
    return {
      'control.edge': `${row}, ${action}`,
      'control.icon-action': action,
      'control.icon-action.hover': `${action}:enabled:hover`,
      'control.focus': `${row}[role="button"]:focus-visible, ${action}:focus-visible`,
      'chat.output-surface': `${tool} pre.c0-output`,
      'chat.code-text': `${tool} pre.c0-output`
    }
  }
  const preparing = (tool: string): SurfaceBindings => ({
    'shimmer.tokens': `${tool}[data-state="preparing"] [data-shimmer]`,
    'label.primary': `${tool}[data-state="preparing"] [data-shimmer] .c0-title:not([data-shimmer-text])`,
    'icon.ink': `${tool}[data-state="preparing"] [data-disclosure-row] :is(.c0-leading,.c1-leading)`
  })
  const cordis = (tool: string, inspect?: string): SurfaceBindings => {
    const card = `${tool}.c0-card`
    return {
      ...toolRow(tool, `${card} .c0-row`, inspect),
      'panel.artifact': card,
      'panel.edge': card,
      'panel.artifact.hover': `${card}:is(:hover,.forceHover,:focus-within)`,
      'chat.output-reference': `${card}:not([data-terminal]) .c0-title:not([data-shimmer-text])`,
      'label.secondary': `${card} :is(.c0-summary,.c0-icon)`,
      'panel.separator': `${card} .c0-separator`,
      'label.tag.danger': `${card}[data-state="error"] :is(.c0-error,.c0-errorSummary,.c0-message)`
    }
  }
  const cordisAction = '[data-tool^="cordis_"]'
  const runTool = '[data-tool="cordis_run"]'
  const defineTool = '[data-tool="cordis_define"]'
  const define = `${defineTool}.c0-card`
  const defineRow = cordis(defineTool, 'button.c0-inspectButton')
  const sourceTab = `${define} .c0-sourceTabs[role="tablist"] > button.c0-sourceTab[role="tab"]`
  const codeAction = `${define} [data-code-block-banner] button.c4-action`
  const present = '[data-tool="present"]'
  const presentTrigger = `${present} [data-disclosure-header] > [data-disclosure-row]`
  const presentRow = toolRow(present, presentTrigger)
  const model = '.c0-root > button.c0-trigger[aria-haspopup="menu"]'
  const modelMenu = '.c1-surface.c0-menu:is([role="group"],[role="menu"])'
  return {
    deliverables: { ...file, 'label.secondary': `${file['label.secondary']}, .root > .hostStatus` },
    'presented-file-card': {
      ...file,
      'label.tag.success': `${presented} .secondaryText[data-success]`,
      'label.tag.danger': `${presented} [data-presented-description][data-error] .secondaryText`
    },
    'changed-files': {
      'panel.border': `${changes} ul.list`,
      'panel.artifact': changes,
      'panel.edge': changes,
      'panel.artifact.glyph': `${changes} .tile`,
      'control.edge': `${changes} .tile, ${changeButtons}`,
      'panel.artifact.header': `${changes} > button.header`,
      'panel.artifact.header.hover': `${changes} > button.header:enabled:is(:hover,:focus-visible)`,
      'disclosure.trigger.hover': `${changes} button:is(.row,.toggle):enabled:is(:hover,:focus-visible)`,
      'choice.option.selected': `${changes} > button.toggle[aria-expanded="true"]`,
      'chat.output-focus-inset': `${changeButtons}:focus-visible`,
      'label.primary': `${changes} .title`,
      'label.secondary': `${changes} :is(.path,.stat,.counts)`,
      'label.tag.success': `${changes} .added`,
      'label.tag.danger': `${changes} .deleted`,
      'chat.output-link': `${changes} .previewHint`
    },
    'plan-chip': {
      ...compact(chip),
      ...shellIcon(chip),
      'shell.icon-button-pressed': chip,
      'choice.option.hover': `${chip}:enabled:is(:hover,:focus-visible,.forceHover)`,
      'control.disabled': `${chip}:disabled`
    },
    'plan-cards': {
      'panel.artifact': plan,
      'panel.edge': plan,
      'panel.artifact.hover': `${plan}:enabled:is(:hover,:focus-visible,.forceHover)`,
      'panel.artifact.glyph': `${plan} > .c0-cardIcon`,
      'control.edge': `${plan} > .c0-cardIcon, ${plan} span.c0-cardOpen`,
      'panel.border': `${plan} span.c0-cardOpen`,
      'control.focus': `${plan}:focus-visible`,
      'label.primary': `${plan} .c0-cardTitle`,
      'label.secondary': `${plan} .c0-cardDescription`,
      'chat.output-link': `${plan} .c0-cardOpen`
    },
    'plan-review-open': {
      'disclosure.trigger': 'button.reviewLink',
      'disclosure.trigger.hover': 'button.reviewLink:enabled:is(:hover,:focus-visible,.forceHover)',
      'control.focus': 'button.reviewLink:focus-visible'
    },
    'plan-title': tabTitle('c2', 'plan'),
    'schedule-task-tab-title': {
      ...tabTitle('c1', 'schedule-task'),
      'icon.ink': '[data-dockkit-tab] svg.c0-tabTitleIcon'
    },
    'trajectory-toolbar': {
      ...shellIcon(trajectoryButton),
      'control.edge': `${trajectoryButton}, ${trajectorySearch}`,
      'shell.icon-button-pressed': `${trajectoryButton}[aria-pressed="true"]`,
      'panel.artifact.header': trajectory,
      'panel.border': trajectory,
      'search.field': trajectorySearch,
      'field.select': trajectorySearch,
      'field.copy': `${trajectorySearch} > input.searchInput`,
      'field.copy.placeholder': `${trajectorySearch} > input.searchInput::placeholder`,
      'field.focus': `${trajectorySearch}:focus-within`,
      'switch.compact.paint': `${trajectorySwitch} > .controlTrack`,
      'switch.compact.thumb.checked': `${trajectorySwitch}[aria-checked="true"] .controlThumb`,
      'control.focus': `${trajectoryButton}:focus-visible, ${trajectorySwitch}:focus-visible, ${trajectorySearch}:has(> input:focus-visible)`
    },
    'session-schedule-hover': {
      'popover.plate': scheduleHover,
      'material.elevation': scheduleHover,
      'popover.elevation.panel': scheduleHover,
      'panel.edge': scheduleHover,
      'control.focus': `${scheduleHover}:focus-visible`,
      'panel.border': '[data-session-schedule-tasks]',
      'label.primary': `${scheduleHover} :is(.c1-hoverTitle,.c0-taskName)`,
      'label.secondary': `${scheduleHover} :is(.c1-hoverTime,.c0-taskTiming,.c0-taskRelative,.c0-omitted)`,
      'icon.ink': '[data-session-schedule-task] .c0-taskIcon'
    },
    'session-schedule-mark': {
      'shell.session': session,
      'shell.row-hover': `${session}:hover`,
      'shell.row-current': `${session}[aria-selected="true"]`,
      'icon.ink': `${session} [data-session-schedule-mark]`,
      'status.warning': `${session} .c2-dot[data-state="warning"]`,
      'settings.status.dot': `${session} .c2-dot[data-state="warning"]`,
      'label.primary': `${session} .c1-title`,
      'label.secondary': `${session} .c1-time`
    },
    'animated-rows': {
      'shell.session': session,
      'shell.row-hover': `${session}:not([inert]):hover`,
      'shell.row-current': `${session}[aria-selected="true"]`,
      'label.primary': `${session} .c1-title`,
      'label.secondary': `${session} .c1-time`
    },
    'task-manager-icon': {
      'shell.navigation': nav,
      'shell.row-hover': `${nav}:enabled:hover`,
      'shell.row-current': `${nav}[aria-current="page"]`,
      'shell.row-motion': nav,
      'control.focus': `${nav}:focus-visible`
    },
    'goal-command-input-view': {
      'chat.user-bubble': commandInput,
      'chat.output-reference': `${commandInput} .c2-refChip[data-ref-chip="command"]`,
      'label.primary': `${commandInput} .c2-plainRun`
    },
    'goal-command-reference': { 'label.primary': '.plainRun', 'chat.output-reference': '.refChip[data-ref-chip="command"]' },
    'files-title': { 'icon.file.folder': 'svg.c0-titleIcon.c1-folder', 'label.primary': 'svg.c0-titleIcon.c1-folder + span' },
    'plugins-panel-icon': { 'icon.ink': 'svg[viewBox="0 0 16 16"][aria-hidden="true"]:has(+ span)', 'label.secondary': 'svg[aria-hidden="true"] + span' },
    'present-row': {
      ...presentRow,
      'shimmer.tokens': `${present}[data-state="preparing"] [data-shimmer]`,
      'disclosure.trigger.hover': `${presentTrigger}[role="button"]:is(:hover,:focus-visible)`,
      'label.primary': `${presentTrigger} .c1-title:not([data-shimmer-text])`,
      'label.secondary': `${present} :is(.c0-summary,.c0-paths)`,
      'icon.ink': `${presentTrigger} .c1-leading`,
      'label.tag.success': `${present}[data-state="ok"] .c0-summary > span:first-child`
    },
    'review-tab': {
      ...shellIcon(reviewButton),
      ...nativeShellScroll(diff),
      'shell.icon-button-pressed': `${reviewButton}:is([aria-pressed="true"],[aria-expanded="true"])`,
      'shell.notice-error': `${reviewButton}[data-error]`,
      'panel.artifact.header': `${review} > .c1-header`,
      'panel.border': `${review} > .c1-header, ${diff} .c1-column + .c1-column`,
      'chat.output-surface': diff,
      'chat.output-banner': `${diff} [data-diff-hunk-header]`,
      'chat.output-diff-add': add,
      'chat.output-diff-delete': del,
      'panel.diff.add': add,
      'panel.diff.delete': del,
      'label.primary': `${review} :is(.c0-selectorLabel,.c2-name)`,
      'label.secondary': `${review} :is(.c1-status[role="status"],.c2-directory), ${diff} [data-diff-line="context"] .c1-number`,
      'label.tag.success': `${review} .c0-added`,
      'label.tag.danger': `${review} .c0-deleted`
    },
    'cordis-action-row': { ...cordis(cordisAction), ...preparing(cordisAction) },
    'cordis-run-row': {
      ...cordis(runTool),
      'panel.border': `${runTool} .c0-business`,
      'label.tag.success': `${runTool}[data-cordis-status="running"] .c0-status`,
      'label.tag.warning': `${runTool}[data-cordis-status="awaiting-approval"] .c0-status`,
      'label.tag.danger': `${runTool}[data-state="error"] :is(.c0-status,.c0-message,.c0-error)`,
      'label.secondary': `${runTool} :is(.c0-summary,.c0-icon), ${runTool}[data-cordis-status="superseded"] :is(.c0-status,.c0-message)`
    },
    'cordis-define-row': {
      ...defineRow,
      'label.primary': `${define}:not([data-terminal]) .c0-name`,
      'label.tag.success': `${define}[data-cordis-status="running"] .c0-statusLabel`,
      'label.secondary': `${define} :is(.c0-purpose,.c0-panelHint,.c0-sectionLabel), ${define}[data-terminal] :is(.c0-title,.c0-name,.c0-statusLabel)`,
      'disclosure.trigger.hover': `${define} [data-disclosure-row][role="button"]:is(:hover,:focus-visible)`,
      'panel.border': `${define} .c0-sourceTabs, ${define} button.c0-inspectButton`,
      'control.edge': `${defineRow['control.edge']}, ${sourceTab}`,
      'navigation.tab.hover': `${sourceTab}:enabled:hover`,
      'navigation.tab.selected': `${sourceTab}[aria-selected="true"]`,
      'navigation.tab.marker': `${sourceTab}::after`,
      'navigation.tab.marker.visible': `${sourceTab}[aria-selected="true"]::after`,
      'control.disabled': `${sourceTab}:disabled`,
      'chat.output-surface': `${defineRow['chat.output-surface']}, ${define} .c0-sourceCode`,
      'chat.code-text': `${defineRow['chat.code-text']}, ${define} [data-code-block-content]`,
      'chat.output-banner': `${define} [data-code-block-banner]`,
      'chat.output-action': codeAction,
      'chat.output-action-hover': `${codeAction}:enabled:hover`,
      'chat.output-action-pressed': `${codeAction}[aria-pressed="true"]`,
      'control.focus': `${defineRow['control.focus']}, ${sourceTab}:focus-visible, ${codeAction}:focus-visible`
    },
    'cordis-preparing-row': preparing(cordisAction),
    'model-select': {
      ...compact('.c0-root', model),
      ...whaleModelSelectBindings(model, modelMenu, 'c0-', 'c1-material', 'svg:not([data-state])'),
      ...whaleScrollbarBindings(`${modelMenu} > .c0-groups.scrollable`)
    }
  }
})()
const fontNotice: SurfaceBindings = {
  'label.tag.warning': 'button.c1-tool.c0-warning[aria-haspopup="dialog"]',
  'control.edge': 'button.c1-tool.c0-warning',
  'control.icon-action': '.c0-panelHeader button.c2-button',
  'control.icon-action.hover': 'button.c1-tool.c0-warning:enabled:hover, .c0-panelHeader button.c2-button:enabled:is(:hover,:focus-visible)',
  'control.focus': 'button.c1-tool.c0-warning:focus-visible, .c0-panelHeader button.c2-button:focus-visible',
  'menu.surface': '.c0-panel',
  'material.elevation': '.c0-panel[role="dialog"]',
  'popover.elevation.panel': '.c0-panel[role="dialog"]',
  'panel.edge': '.c0-panel',
  'panel.border': '.c0-panel .c0-fonts li',
  'label.primary': '.c0-panel[role="dialog"]',
  'label.secondary': '.c0-panel :is(.c0-description,.c0-count)'
}
const onboardingStateBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const action = (control: string) => ({
    'action.button': control,
    'action.button.hover': `${control}:not(:disabled):hover`,
    'action.button.pressed': `${control}:not(:disabled):active`,
    'control.disabled': `${control}:disabled`,
    'control.focus': `${control}:focus-visible`
  })
  const page = '[data-desktop-onboarding]'
  const step = (prefix: string, primary: string, secondary: string) => ({
    ...action(primary),
    'settings.overlay.surface': `${page}.${prefix}page`,
    'label.primary': `${page} .${prefix}copy > h1`,
    'label.secondary': `${page} ${secondary}`,
    'action.button.primary': primary
  })
  const processCard = `${page}[data-desktop-onboarding="process"] .c0-processCards > button.c0-card[role="radio"][data-process]`
  const purposeCard = `${page}[data-desktop-onboarding="purpose"] .c0-purposeCards > .c0-card`
  const processSelected = `${processCard}[aria-checked="true"]`
  const checkbox = 'label.c0-cardCheckbox > input[type="checkbox"]'
  const purposeSelected = `${purposeCard}:has(${checkbox}:checked)`
  const check = `${purposeCard} ${checkbox}`
  const cardChoice = (card: string, hover: string, selected: string) => ({
    'material.elevation': card,
    'choice.card.surface': card,
    'choice.card.native-decoration': `${card}::before, ${card}::after`,
    'choice.option.hover': hover,
    'choice.option.selected': selected,
    'panel.edge': card,
    'panel.border.active': selected
  })
  const process = cardChoice(processCard, `${processCard}[aria-checked="false"]:not(:disabled,[aria-disabled="true"]):hover`, processSelected)
  const purpose = {
    ...cardChoice(purposeCard, `${purposeCard}:not(:has(${checkbox}:checked)):hover`, purposeSelected),
    'choice.indicator': `${check} + .c0-indicator`,
    'choice.indicator.checked': `${check}:checked + .c0-indicator`,
    'control.edge': `${check} + .c0-indicator`
  }
  const desktopPrimary = `${page} button.c0-action.c2-primary`
  const desktopBack = `${page} footer.c0-navigation > button`
  const processFocus = `${processCard}:focus-visible`
  const purposeFocus = `${purposeCard}:has(${checkbox}:focus-visible)`
  const desktopStep = step('c0-', desktopPrimary, ':is(.c0-subtitle,.c0-heroDescription,.c0-cardDescription)')
  const desktopOverlay = '.c1-onboardingOverlay[role="presentation"]'
  const desktop = {
    ...desktopStep,
    'settings.overlay.surface': `${desktopStep['settings.overlay.surface']}, ${desktopOverlay}`,
    'disclosure.trigger': desktopBack,
    'disclosure.trigger.hover': `${desktopBack}:enabled:hover`,
    'label.tag.info': `${page} .c0-copy > h1 > .c0-brand`
  }
  const platform = '.c0-overlay[role="dialog"][aria-modal="true"]'
  const platformBack = `${platform} .c0-controls > button.c0-back`
  const platformRetry = `${platform} .c0-status[role="status"] > button.c0-retry.c1-outline`
  const platformParts = {
    ...action(platformRetry),
    'modal.plane': platform,
    'settings.overlay.surface': platform,
    'shell.separator': `${platform} > header.c0-header`,
    'preview.viewport': `${platform} > .c0-viewport`,
    'disclosure.trigger': platformBack,
    'disclosure.trigger.hover': `${platformBack}:enabled:hover`,
    'control.focus': `${platformBack}:focus-visible, ${platformRetry}:focus-visible`,
    'field.error': `${platform} .c0-status[role="status"] > .c0-failure`,
    'status.spinner.ring': `${platform} .c0-status[role="status"] > .c0-spinner[aria-hidden="true"]::before`
  }
  const account = 'section:is(.c0-section,.c0-signedOut)'
  const accountCards = `${account} > :is(.c0-card,.c0-balanceCard)`
  const accountButtons = `${account} :is(a.c0-linkButton,button.c0-signInButton,.c0-actions > button.c2-outline)`
  const accountInfo = `${account} a.c0-accountInfo`
  const surface = '.c0-onboardingOverlay[role="presentation"]'
  const welcome = step('c1-', `${page}[data-desktop-onboarding="welcome"] button.c1-start.c2-primary`, '.c1-heroDescription')
  const retry = `${page} .c0-status[role="alert"] > button.c2-ghost`
  return {
    'onboarding-confirmation': { 'dialog.scrim': `${modalMask}::after` },
    'onboarding-credit-step': {
      'label.primary': `${page} .c0-copy > h1`,
      'label.secondary': `${page} .c0-heroDescription`,
      'onboarding.secondary.paint': '.c0-creditActions button.c0-laterAction'
    },
    'onboarding-welcome-step': {
      'label.primary': `${page} .c0-copy > h1`,
      'label.secondary': `${page} .c0-heroDescription`
    },
    'onboarding-process-step': {
      ...step('c0-', `${page} button.c0-action.c1-primary`, ':is(.c0-subtitle,.c0-cardDescription)'),
      ...process,
      'control.focus': `${processFocus}, ${page} button.c0-action.c1-primary:focus-visible`
    },
    'onboarding-purpose-step': {
      ...step('c0-', `${page} button.c0-action.c1-primary`, ':is(.c0-subtitle,.c0-cardDescription)'),
      ...purpose,
      'label.tag.info': `${page} .c0-copy > h1 > .c0-brand`,
      'control.focus': `${purposeFocus}, ${page} button.c0-action.c1-primary:focus-visible`
    },
    'onboarding-surface': {
      ...welcome,
      'settings.overlay.surface': `${surface}, ${welcome['settings.overlay.surface']}`,
      'label.secondary': `${welcome['label.secondary']}, ${surface} .c1-loading[role="status"]`,
      'label.tag.info': `${page} .c1-copy > h1 > .c1-brand`
    },
    'platform-overlay': platformParts,
    'account-platform-host': platformParts,
    'sign-in-dialog': {
      ...panelClose,
      'dialog.scrim': `${modalMask}::after`,
      'label.primary': `${confirmation} :is(h2.c1-title,p.c1-description)`
    },
    'sign-out-dialog': {
      'dialog.scrim': `${modalMask}::after`,
      'label.primary': `${confirmation} :is(h2.c1-title,p.c1-description:not([role="alert"]))`,
      'field.error': `${confirmation} p.c1-description[role="alert"]`
    },
    'account-section': {
      ...action(accountButtons),
      'settings.card.surface': accountCards,
      'panel.edge': accountCards,
      'panel.border': `${account} .c0-balanceCard > .c0-divider`,
      'preview.skeleton': `${account} .c0-avatar[data-avatar-status]`,
      'icon.ink': `${account} .c0-avatar[data-avatar-status]`,
      'label.primary': `${account}, ${account} :is(.c0-name,.c0-signedOutTitle,.c0-amount,.c0-row > span:first-child), ${accountInfo}:hover`,
      'label.secondary': `${account} :is(.c0-status,.c0-secondary,.c0-unavailable,.c0-signedOutDescription)`,
      'action.button.primary': `${account} :is(button.c0-signInButton,a.c0-linkButton.c0-primary)`,
      'disclosure.trigger': accountInfo,
      'disclosure.trigger.hover': `${accountInfo}:hover`,
      'control.focus': `${accountButtons}:focus-visible, ${accountInfo}:focus-visible`
    },
    'desktop-onboarding': {
      ...desktop,
      ...purpose,
      'material.elevation': `${purposeCard}, ${processCard}`,
      'choice.card.surface': `${purposeCard}, ${processCard}`,
      'choice.card.native-decoration': `${purpose['choice.card.native-decoration']}, ${process['choice.card.native-decoration']}`,
      'choice.option.hover': `${purpose['choice.option.hover']}, ${process['choice.option.hover']}`,
      'choice.option.selected': `${purposeSelected}, ${processSelected}`,
      'panel.edge': `${purposeCard}, ${processCard}`,
      'panel.border.active': `${purposeSelected}, ${processSelected}`,
      'control.focus': `${purposeFocus}, ${processFocus}, ${desktopPrimary}:focus-visible, ${desktopBack}:focus-visible`
    },
    'desktop-onboarding-entry': {
      ...desktop,
      ...purpose,
      'label.secondary': `${desktop['label.secondary']}, ${page}[data-desktop-onboarding="loading"] > [role="status"]`,
      'field.error': `${page} .c0-status[role="alert"]`,
      'disclosure.trigger': `${desktopBack}, ${retry}`,
      'disclosure.trigger.hover': `${desktopBack}:enabled:hover, ${retry}:enabled:hover`,
      'control.focus': `${purposeFocus}, ${desktopBack}:focus-visible, ${retry}:focus-visible`
    }
  }
})()
const uncoveredStateBindings: Readonly<Record<string, SurfaceBindings>> = {
  'account-avatar': { 'icon.ink': 'svg[aria-hidden="true"]' },
  'logout-icon': { 'icon.ink': 'span[aria-hidden="true"]' },
  'settings-form': {
    ...formSize('.footer', 'button.save'),
    'label.secondary': 'p:is(.readOnly,.unavailable)[role="status"]',
    'field.error': 'p.failed[role="status"]',
    'action.button': 'button.save',
    'action.button.hover': 'button.save:enabled:hover',
    'control.disabled': 'button.save:disabled',
    'control.focus': 'button.save:focus-visible'
  },
  'settings-document-action': { 'field.error': '.c0-error[role="alert"]' },
  'preset-guide-dialog': {
    ...modalBindings,
    ...navigationTabs('.c3-tabs[role="tablist"] > button.c3-tab[role="tab"]'),
    'dialog.scrim': `${modalMask}::after`,
    'chat.prose-callout': '.c6-guidePanel blockquote',
    'panel.edge': `${confirmation}, .c6-guidePanel blockquote`,
    'preview.viewport': '.c3-tabs[role="tablist"]',
    'label.primary': '.c6-guidePanel:not([data-guide-page="usage"]) p, .c6-guidePanel blockquote p',
    'label.secondary': '.c6-guideIntro, .c6-guidePanel[data-guide-page="usage"] p:not(blockquote *)',
    'navigation.indicator.native': '.c3-tabs > .c3-indicator',
    'control.focus': '.c3-tabs > button.c3-tab[role="tab"]:focus-visible'
  },
  'feedback-dialog': {
    'dialog.scrim': `${modalMask}::after`,
    'control.edge': 'button.c1-chip[aria-pressed]',
    'label.primary': `${confirmation} :is(h2.c0-title,textarea.c1-detail:enabled), button.c1-chip[aria-pressed="false"]`,
    'control.icon-action': `${confirmation} button.c0-close`,
    'control.icon-action.hover': `${confirmation} button.c0-close:enabled:is(:hover,:focus-visible)`,
    'panel.border': 'button.c1-chip[aria-pressed="false"]',
    'panel.border.active': 'button.c1-chip[aria-pressed="true"]',
    'choice.pill.hover': 'button.c1-chip[aria-pressed="false"]:enabled:hover',
    'choice.pill.active': 'button.c1-chip[aria-pressed="true"]',
    'control.focus': `button.c1-chip[aria-pressed]:focus-visible, ${confirmation} button.c0-close:focus-visible`
  },
  'task-detail': {
    ...modalBindings,
    'dialog.scrim': `${modalMask}::after`,
    ...navigationTabs('.c0-detailTabs[role="tablist"] > button.c0-detailTab[role="tab"]'),
    'field.select': '.c0-ruleIntervalStepper',
    'field.copy': 'input.c0-ruleIntervalInput',
    'panel.border': 'textarea.c0-instruction, .c0-detailTabsBar, .c0-ruleRows, .c0-ruleRow, .c0-ruleRowMenu, footer.c0-saveFooter',
    'control.edge': '.c0-ruleIntervalStepper, input.c0-ruleIntervalInput, button.c0-ruleIntervalArrow, textarea.c0-instruction',
    'control.focus':
      'input.c0-ruleIntervalInput:focus-visible, button.c0-ruleIntervalArrow:focus-visible, .c0-detail textarea.c0-instruction:focus-visible, button.c0-detailTab[role="tab"]:focus-visible',
    'control.icon-action': 'button.c0-ruleIntervalArrow',
    'control.icon-action.hover': 'button.c0-ruleIntervalArrow:enabled:hover',
    'settings.overlay.surface': 'aside.c0-detail, footer.c0-saveFooter',
    'label.primary': 'input.c0-ruleIntervalInput',
    'label.secondary': '.c0-detail .c0-linkedSessionLabel'
  },
  'terminal-body': {
    'label.primary': '[data-sidebar-terminal]',
    'settings.overlay.surface': '[data-sidebar-terminal] .c0-screen',
    'preview.viewport': '[data-sidebar-terminal] :is(.c0-status[role="status"],.c0-error[role="alert"])',
    'label.secondary': '[data-sidebar-terminal] .c0-emptyMessage',
    'icon.terminal.plate': '[data-sidebar-terminal] .c0-empty > svg[aria-hidden="true"] > rect[fill="#17191d"]',
    'icon.terminal.prompt': '[data-sidebar-terminal] .c0-empty > svg[aria-hidden="true"] > path[stroke="#fff"]',
    'shell.notice-error': '[data-sidebar-terminal] .c0-error[role="alert"]'
  },
  'browser-body': {
    ...shellIcon('button.c0-tool'),
    'settings.overlay.surface': '.c0-root',
    'shell.separator': '.c0-toolbar',
    'panel.border': 'input.c0-address, .c0-limit',
    'field.select': '.c0-addressBox',
    'control.edge': '.c0-addressBox, button.c0-tool',
    'field.copy': 'input.c0-address',
    'control.focus.inset': 'input.c0-address:is(:focus,.forceFocus)',
    'field.copy.placeholder': 'input.c0-address::placeholder',
    'preview.viewport': '.c0-viewport, iframe.c0-frame, .c0-addressChanged',
    'label.primary': '.c0-toolbar button.c0-tool:enabled:is(:hover,.forceHover,:focus-visible)',
    'label.secondary':
      '.c0-placeholder, .c0-start, .c0-restoreLabel, .c0-restoreUrl, .c0-sandboxWarning, .c0-limit, .c0-addressChanged, input.c0-addressUnknown:not(:focus), .c0-toolbar button.c0-tool:enabled:not(:hover,.forceHover,:focus-visible)',
    'control.disabled': '.c0-toolbar button.c0-tool:disabled'
  },
  'catalog-feedback': {
    'label.secondary': '.c0-empty',
    'label.primary': '.c0-emptyTitle',
    'status.spinner': 'svg.c1-spinner',
    'status.spinner.track': '.c1-spinnerTrack'
  },
  'schedule-create-card': {
    'chat.output-surface': '.c1-card',
    'panel.border': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'preview.viewport': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'control.focus.paint': '.c1-card > button.c1-cardOpen:focus-visible',
    'icon.ink': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'label.primary': '.c1-title',
    'label.secondary': '.c1-frequency, .c1-fallback'
  },
  'schedule-turn-card': {
    'chat.output-surface': '.c1-card[data-tool="schedule_create"]',
    'panel.border': '.c1-card[data-tool="schedule_create"], .c1-card[data-tool="schedule_create"] .c1-leading',
    'preview.viewport': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'control.focus.paint': '.c1-card > button.c1-cardOpen:focus-visible',
    'icon.ink': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'label.secondary': '.c1-card[data-tool="schedule_create"] .c1-frequency'
  },
  'delivery-history': {
    'settings.overlay.surface': 'div.c0-detail',
    'preview.viewport': '.c0-retentionRule',
    'label.primary': '.c0-deliveryHead',
    'label.secondary': '.c0-deliveryTime, .c0-retentionEnd, .c0-empty, .c0-savedPrompt, .c0-retentionRule p',
    'disclosure.trigger': 'button.c0-savedPromptToggle',
    'control.focus': 'button.c0-savedPromptToggle:focus-visible',
    ...nativeShellScroll('.c0-detailScroll')
  },
  'schedule-task-tab': {
    'preview.viewport': '.c0-tabBody',
    'label.secondary': '.c0-empty',
    'icon.ink': '.c0-empty svg.c0-emptyGlyph',
    'field.error': '.c0-emptyTitle[role="alert"]',
    'status.spinner': 'svg.c2-spinner',
    'status.spinner.track': '.c2-spinnerTrack'
  },
  'file-diff': {
    'panel.border': '.c0-column + .c0-column',
    'chat.output-surface': '.c0-body',
    'chat.output-banner': '.c0-hunkHeader',
    'chat.output-metadata': '.c0-number:not(.c0-add *, .c0-del *)',
    'panel.diff.add': ':is(.c0-line,.c0-sideLine).c0-add',
    'panel.diff.delete': ':is(.c0-line,.c0-sideLine).c0-del',
    'chat.output-diff-add': ':is(.c0-line,.c0-sideLine).c0-add',
    'chat.output-diff-delete': ':is(.c0-line,.c0-sideLine).c0-del',
    ...nativeShellScroll(':is(.c0-body,.c0-column)')
  },
  'lazy-pdf-body': {
    ...documentLoading,
    ...pdfPreview('c2-placeholder', '.c3-frame, [data-pdf-preview]'),
    ...nativeShellScroll('.c3-scrollport')
  },
  'office-body': {
    ...documentLoading,
    'preview.viewport': '.c0-body, [data-pdf-preview]',
    'preview.skeleton': '[data-pdf-preview] .c6-placeholder',
    'label.secondary': '[data-document-loading], .c1-emptyLine',
    'status.spinner.track': '.c5-spinnerTrack',
    ...nativeShellScroll('.c7-scrollport')
  },
  'pdf-body': pdfPreview('c0-placeholder'),
  'zoom-viewport': {
    ...pdfPreview('c1-placeholder', '.c0-frame, [data-pdf-preview]'),
    'panel.edge': '.c2-panel',
    ...nativeShellScroll('.c0-scrollport')
  },
  'deliverables-tail': {
    'panel.artifact': '[data-presented-file], .c1-card:has(.c1-statCounts)',
    'panel.edge': '[data-presented-file], .c1-card:has(.c1-statCounts)',
    'panel.artifact.glyph': '[data-presented-file] .c0-fileIcon, .c1-card .c1-tile',
    'label.primary': '[data-presented-file] .c0-fileName, .c1-card .c1-title',
    'label.secondary': '[data-presented-file] .c0-description, .c1-card .c1-previewHint',
    'label.tag.success': '.c1-statCounts .c1-added',
    'label.tag.danger': '.c1-statCounts .c1-deleted',
    'disclosure.trigger': 'button.c0-toggle',
    'control.focus': 'button.c0-cardPreview:focus-visible, button.c0-toggle:focus-visible'
  },
  'plugin-manager-page': {
    ...nativeShellScroll('section.c0-page[data-plugin-panel]'),
    'panel.artifact': ':is(.c0-installedPanel .c0-card,.c0-card.c0-cardLink)',
    'panel.edge': ':is(.c0-installedPanel .c0-card,.c0-card.c0-cardLink), .c0-cardLink button.c0-cardOpen::after',
    'preview.skeleton': '.c0-installedPanel .c0-skeletonFill',
    'label.primary':
      'section.c0-page[data-plugin-panel], .c0-pageTitle, .c0-cardTitle:not(.c0-skeletonText), .c0-detail :is(.c0-detailTitle,.c0-sectionTitle,.c0-row:not([data-state="off"]) .c0-rowId,.c0-facts dd)',
    'label.secondary':
      '.c0-pageIntro, .c0-cardDesc:not(.c0-skeletonText), .c0-detail :is(.c0-detailName,.c0-detailDesc,.c0-sectionCount,.c0-rowModule,.c0-row[data-state="off"] .c0-rowId,.c0-row:not([data-state="failed"]) .c0-rowState,.c0-facts dt)',
    'field.error': '.c0-detail .c0-row[data-state="failed"] .c0-rowState',
    'panel.border': '.c0-detail :is(.c0-row,.c0-facts > div,.c0-rowIcon), .c0-page span.c0-cardIcon:not(.c0-skeletonIcon)',
    'control.edge': '.c0-detail :is(.c0-rowIcon,.c0-facts code), .c0-toolbar button.c0-iconButton',
    'button.split.start': '.c0-addGroup > button.c0-addPrimary',
    'button.split.end': '.c0-addGroup button.c0-addMore',
    'control.icon-action': '.c0-toolbar button.c0-iconButton',
    'control.icon-action.hover': '.c0-toolbar button.c0-iconButton:enabled:is(:hover,:focus-visible)',
    'icon.ink': '.c0-detail :is(.c0-rowIcon,.c0-rowOpenIcon), section.c0-page[data-plugin-panel] span.c0-cardIcon:not(.c0-skeletonIcon)',
    'chat.inline-code': '.c0-detail .c0-facts code',
    'disclosure.trigger': '.c0-detail button.c0-crumb',
    'disclosure.trigger.hover': '.c0-detail button.c0-crumb:enabled:hover, .c0-cardLink:is(:hover,:has(button.c0-cardOpen:focus-visible))',
    'control.focus':
      '.c0-detail button.c0-crumb:focus-visible, .c0-detail button.c0-rowOpen:focus-visible, .c0-cardLink button.c0-cardOpen:focus-visible::after, .c0-toolbar button.c0-iconButton:focus-visible'
  },
  'workspace-picker': {
    ...menu('.c0-surface[data-menu-material]', 'c1'),
    ...modalBindings,
    'modal.panel': '.c2-dialog:has(> .c2-content)',
    'modal.plane': '.c2-dialog:has(> .c2-content)',
    'menu.surface': '.c0-surface > .c0-material',
    'panel.edge': '.c0-surface, .c0-surface > .c0-material, [role="dialog"][aria-modal="true"]',
    'panel.border': '.c1-footer',
    'label.primary': `${confirmation} h2.c2-title`,
    'label.secondary': '.c4-menuStatus[role="status"]',
    'control.edge': 'button.c1-item[role="menuitem"]',
    'control.icon-action': `${confirmation} button.c2-close`,
    'control.icon-action.hover': `${confirmation} button.c2-close:enabled:is(:hover,:focus-visible)`,
    'control.focus': `button.c1-item[role="menuitem"]:focus-visible, ${confirmation} button.c2-close:focus-visible`
  },
  'excel-body': {
    'preview.viewport': '.c0-body',
    'label.tag.warning': '.c0-notice, button[data-excel-formula-warning]',
    'control.edge': 'button[data-excel-formula-warning]',
    'feedback.warning.surface': '[data-excel-unsupported-notice], button[data-excel-formula-warning]:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button[data-excel-formula-warning]:focus-visible',
    'label.secondary': '.c0-status'
  },
  'font-notice': fontNotice,
  'office-font-action': fontNotice,
  'model-reasoning-efforts': {
    ...selectField('select.c0-selectInput'),
    'label.primary': '.c0-modelReasoning :is(select.c0-selectInput,input.c0-modelReasoningValueInput,button.c0-addModelButton):enabled',
    'label.secondary': '.c0-modelReasoning .c0-modelFieldLabel',
    'field.error': '.c0-modelReasoning p.c0-error',
    'control.edge': '.c0-modelReasoning button:is(.c0-helpButton,.c0-iconButtonDanger,.c0-addModelButton)',
    'panel.border': 'button.c0-helpButton, button.c0-addModelButton',
    'panel.border.active': 'button.c0-helpButton:focus-visible',
    'control.icon-action': 'button:is(.c0-helpButton,.c0-iconButtonDanger)',
    'control.icon-action.hover': 'button.c0-helpButton:enabled:is(:hover,:focus-visible)',
    'control.danger-hover': 'button.c0-iconButtonDanger:enabled:is(:hover,:focus-visible)',
    'label.tag.danger': 'button.c0-iconButtonDanger:enabled:is(:hover,:focus-visible)',
    'disclosure.trigger.hover': 'button.c0-addModelButton:enabled:hover',
    'control.focus': 'select.c0-selectInput:focus-visible, button:is(.c0-helpButton,.c0-iconButtonDanger,.c0-addModelButton):focus-visible'
  },
  'translation-settings': {
    ...selectField('select#cot-provider'),
    ...formSize(':is(.c0-field,.c2-field,.c1-footer)', 'select#cot-provider, .c0-toolbar > button, input.c2-input, button.c2-reset, button.c1-save'),
    'field.surface': 'input.c2-input, select#cot-provider',
    'field.text': 'input.c2-input',
    'field.focus': 'input.c2-input:focus, select#cot-provider:focus',
    'field.invalid': 'input.c2-input[aria-invalid="true"]',
    'field.disabled': 'input.c2-input:disabled, select#cot-provider:disabled',
    'field.error': '.c2-invalid',
    'label.secondary': '.c1-readOnly, .c0-notice, .c2-hint',
    'label.primary': '.c2-label, label[for="cot-provider"], :is(select#cot-provider,input.c2-input):enabled',
    'control.icon-action': 'button.c2-reset',
    'control.icon-action.hover': 'button.c2-reset:enabled:is(:hover,:focus-visible)',
    'action.button': 'button.c1-save',
    'action.button.hover': 'button.c1-save:enabled:hover',
    'control.disabled': 'button.c1-save:disabled',
    'control.focus': 'button:is(.c1-save,.c2-reset):focus-visible, input.c2-input:focus-visible, select#cot-provider:focus-visible'
  }
}
const statusMarks = (prefix: string): SurfaceBindings => {
  const dot = `span.${prefix}-dot[data-state]`
  const spinner = `svg.${prefix}-spinner[data-state="ongoing"]`
  return {
    'status.dot': dot,
    'status.done': `${dot}[data-state="done"]`,
    'status.warning': `${dot}[data-state="warning"]`,
    'status.error': `${dot}[data-state="error"]`,
    'status.idle': `${dot}[data-state="idle"]`,
    'status.spinner': spinner,
    'status.spinner.track': `${spinner} .${prefix}-spinnerTrack`
  }
}
const statusSpecimens: Readonly<Record<string, SurfaceBindings>> = {
  'connection-indicator': statusMarks('c1'),
  'session-node-item': statusMarks('c0'),
  'search-result-item': statusMarks('c0'),
  'sidebar-root': statusMarks('c2'),
  'workspace-browser': statusMarks('c0'),
  'approval-panel': statusMarks('c1'),
  'plan-review-panel': statusMarks('c2'),
  'plugin-manager-page': statusMarks('c3')
}
const nestedMenuPlates: Readonly<Record<string, string>> = {
  'terminal-guide': '.c3-material',
  'popup-select-view': '.c1-material',
  'menu-view': '.c1-material',
  'archive-session-menu-item': '.c1-material',
  'fork-session-menu-item': '.c1-material',
  'pin-session-menu-item': '.c1-material',
  'rename-session-menu-item': '.c1-material',
  'session-id-menu-item': '.c1-material',
  'workspace-pick-flow': '.c0-material',
  'zoom-controls': '.c3-material',
  'team-action': '.c0-panel::before',
  'subagent-header-lineage': '.c0-menu::before',
  'subagent-catalog-action': '.c0-menu::before'
}
const tooltipBubbles: Readonly<Record<string, string>> = {
  tooltip: '.c0-bubble[role="tooltip"]',
  'archive-session-row-button': '.c1-bubble[role="tooltip"]',
  'pin-session-row-button': '.c1-bubble[role="tooltip"]',
  'shortcuts-row': '.c1-bubble[role="tooltip"]'
}
const compositeTags: Readonly<Record<string, string>> = {
  'plugin-manager-page': '.c2-tag',
  'discover-section': '.c2-tag',
  'agent-preset-section': '.c0-tag',
  'preset-guide-dialog': '.c5-tag.c6-guideExampleTag'
}
const compositeCheckboxes: Readonly<Record<string, string>> = {
  'risk-confirmation': 'label.c0-acknowledgement > input[type="checkbox"]',
  'markdown-text': 'li.task-list-item > input[type="checkbox"]',
  'model-list-editor': 'label.c0-candidateLabel > input[type="checkbox"]',
  'subagent-model-selection-fields': 'label.c0-model > input[type="checkbox"]'
}
const compositeFields: Readonly<Record<string, string>> = {
  'task-detail': 'input.c0-editName',
  'feedback-dialog': 'textarea.c1-detail',
  'directory-browser': 'input.c1-createInput',
  'deepseek-onboarding-dialog': 'input.c1-input[type="password"]',
  'model-list-editor': 'input.c0-input',
  'model-reasoning-efforts': 'input.c0-modelReasoningValueInput',
  'onboarding-modal': 'input.c3-input[type="password"]'
}
const palettes = { 'material.palette': ':scope', 'chat.palette': ':scope', 'shell.palette': ':scope', 'control.palette': ':scope', 'shape.tokens': ':scope' }
export function whaleShadowOverlay(id: string, render: typeof renderWhaleSurfaces): string {
  const bindings = [
    basicBindings,
    outputBindings,
    settingSpecimenBindings,
    shellSpecimenBindings,
    panelSpecimenBindings,
    sessionActionBindings,
    conversationBatchBindings,
    conversationCombosBatch,
    continuedConversationBindings,
    dockBatchBindings,
    additionalDockBindings,
    additionalShellBindings,
    settingsControlsBatch,
    remainingSettingsBindings,
    remainingConversationBindings,
    remainingPanelBindings,
    onboardingStateBindings,
    uncoveredStateBindings,
    sharedBindings
  ].find((group) => Object.hasOwn(group, id))
  const surface = modalCards.includes(id) ? { ...modalBindings, ...bindings?.[id] } : bindings?.[id]
  const status = Object.hasOwn(statusSpecimens, id) ? statusSpecimens[id] : undefined
  const toastSeat = '.toast[role="alert"]'
  const toast = (id === 'toast' || id.endsWith('-toast') || id === 'toast-entry' || id === 'quota-notice-host') && {
    'toast.tokens': toastSeat,
    'toast.surface': toastSeat,
    'material.elevation': toastSeat,
    'label.tag.warning': `${toastSeat} > .icon:not(.success)`,
    'label.tag.success': `${toastSeat} > .icon.success`,
    'toast.action': `${toastSeat} button.action`,
    'toast.action.hot': `${toastSeat} button.action:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${toastSeat} button.action:focus-visible`
  }
  const bubble = Object.hasOwn(tooltipBubbles, id) ? tooltipBubbles[id] : undefined
  const tooltip = bubble && {
    'tooltip.tokens': bubble,
    'tooltip.bubble': bubble,
    'tooltip.key.edge': `${bubble} :is(.c1-joined,.c2-joined,kbd.c1-key,kbd.c2-key)`
  }
  const tag = Object.hasOwn(compositeTags, id) ? compositeTags[id] : undefined
  const tags = tag && { 'label.tag': `${tag}[data-tone]`, ...Object.fromEntries(tagTones.map((tone) => [`label.tag.${tone}`, `${tag}[data-tone="${tone}"]`])) }
  const field = Object.hasOwn(compositeFields, id) ? `:is(${compositeFields[id]})` : undefined
  const fields = field && {
    'field.surface': [surface?.['field.surface'], field].filter(Boolean).join(', '),
    'field.text': id === 'task-detail' ? `${field}, textarea.c0-instruction` : field,
    'field.copy.placeholder': `${field}::placeholder`,
    'control.focus': [surface?.['control.focus'], `${field}:focus-visible`].filter(Boolean).join(', '),
    'field.focus': [surface?.['field.focus'], `${field}:focus`].filter(Boolean).join(', '),
    'field.disabled': [surface?.['field.disabled'], `${field}:disabled`].filter(Boolean).join(', '),
    'field.invalid': [surface?.['field.invalid'], `${field}[aria-invalid="true"]`].filter(Boolean).join(', ')
  }
  const checkbox = Object.hasOwn(compositeCheckboxes, id) ? { 'choice.checkbox': compositeCheckboxes[id] } : undefined
  const plates = Object.hasOwn(nestedMenuPlates, id)
    ? { 'popover.plate': [surface?.['popover.plate'], nestedMenuPlates[id]].filter(Boolean).join(', ') }
    : undefined
  return surface || status || toast || tags || fields || checkbox || tooltip || plates
    ? render({ ...palettes, ...surface, ...status, ...tags, ...fields, ...checkbox, ...tooltip, ...toast, ...plates }, scopes)
    : ''
}
