import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { whaleWorkspaceSearchBindings } from '../../whale-surfaces.ts'
import { modalBindings, tagTones } from './overlays.ts'
import {
  formSize,
  session,
  modalMask,
  confirmation,
  outputActions,
  modalElevation,
  nativeShellScroll,
  panelClose,
  menu,
  processScroll,
  compact,
  composerCard,
  navigationTabs,
  markdownTable,
  inputScroll,
  toolSeparator,
  shellIcon,
  documentLoading,
  selectField
} from './selectors.ts'

// 基础控件、复合状态和跨功能共用的标本绑定。
const valueFieldSize = (prefix: string) => formSize(`.${prefix}field`, `input.${prefix}input, button.${prefix}helpButton, button.${prefix}reset`)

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

const searchResult = '.c1-searchResultRow[role="treeitem"]'

const railToggle = '.c4-collapsed .c4-logoRow > button.c4-toggle'

const workspaceRows = {
  'shell.workspace': workspace,
  'shell.session': `${session}, ${searchResult}`,
  'shell.row-hover': `:is(${workspace},${session},${searchResult}):is(:hover,.hoverRow)`,
  'shell.row-current': `:is(${session},${searchResult})[aria-selected="true"]`
}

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
  ...outputActions(fenceAction),
  'chat.code-block': '.c1-block',
  'chat.code-body': '.c1-block pre.c1-plain',
  'control.icon-action': '[data-code-block-banner] .c1-action:has(> button.c1-copyButton)',
  'chat.output-metadata': '[data-code-block-banner] :is(.c0-language,.c1-infostring), .c1-numbered pre.c1-plain code > .c1-line::before',
  'chat.output-action-pressed': `${fenceAction}:enabled[aria-pressed="true"]`
}

const terminalAction = '[data-terminal] button:is(.c3-copyButton,.c3-expand)'

export const sharedBindings: Readonly<Record<string, SurfaceBindings>> = {
  'welcome-notice': {
    'modal.content-inset': `${confirmation}.c1-dialog:has(> .c1-content)`,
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
    'icon.warning': '.c1-toast[role="alert"] > .c1-icon'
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
    'panel.edge': '.c2-root > .c2-card',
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
    'panel.edge': '[data-plan-review-key] > section.c0-card',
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
    ...whaleWorkspaceSearchBindings('.c2-search.c2-searchExpanded'),
    'label.primary': '.c2-searchExpanded input.c2-searchInput',
    'label.secondary': '.c2-sectionHeader, .c1-searchResultWorkspace, .c1-searchResultSnippet',
    'field.copy.placeholder': 'input.c2-searchInput::placeholder',
    'control.icon-action': 'button.c2-clearButton',
    'control.icon-action.hover': 'button.c2-clearButton:enabled:is(:hover,:focus-visible)'
  },
  'session-archive-confirm-dialog': {
    ...panelClose,
    'field.error': `${confirmation} .c2-renameError`,
    'modal.confirmation': confirmation,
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
  'agent-preset-section': {
    'panel.border': '.c3-cardFoot, button.c3-creatorButton, pre.c3-viewerCode',
    'panel.edge': `${confirmation}, li.c3-card[data-agent-preset-id]`,
    'control.edge': 'button.c3-creatorButton, pre.c3-viewerCode, .c3-cardBroken .c3-brokenBadge',
    'status.error.surface': '.c3-brokenBadge',
    'control.danger-ink': '.c3-brokenBadge'
  },
  'deepseek-onboarding-dialog': {
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': 'button:is(.c1-helpButton,.c1-secondaryButton)',
    'label.primary': `${confirmation} h2.c3-title`,
    'label.secondary': `${confirmation} p.c0-description`,
    'control.edge': 'button.c1-helpButton',
    'control.focus': 'button.c1-helpButton:focus-visible',
    'control.icon-action': 'button.c1-helpButton',
    'control.icon-action.hover': 'button.c1-helpButton:enabled:is(:hover,:focus-visible)'
  },
  'onboarding-modal': {
    'label.tag.success': `${confirmation} p.c3-savedNotice`,
    'field.error': `${confirmation} p.c3-error`,
    'modal.content-inset': `${confirmation}.c0-dialog:has(> .c0-content)`,
    'dialog.scrim': `${modalMask}::after`,
    'panel.border': 'button:is(.c3-helpButton,.c3-secondaryButton)',
    'label.primary': `${confirmation} h2.c0-title`,
    'label.secondary': `${confirmation} p.c2-description`,
    'control.edge': 'button.c3-helpButton',
    'control.focus': 'button.c3-helpButton:focus-visible',
    'control.icon-action': 'button.c3-helpButton',
    'control.icon-action.hover': 'button.c3-helpButton:enabled:is(:hover,:focus-visible)'
  },
  'subagent-model-selection-fields': {
    'panel.edge': 'fieldset.c0-models',
    'panel.border': 'fieldset.c0-models, .c0-modelGroup + .c0-modelGroup'
  },
  'model-list-editor': {
    'field.error': 'p.c0-error',
    'dialog.scrim': `${modalMask}::after`,
    'panel.edge': `${confirmation}, .c0-modelEntry, .c0-modelEmpty`,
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
    'label.inactive': 'button:is(.c0-resetAll,.c0-inlineAction):disabled',
    'modal.content-inset': `${confirmation}[data-shortcut-modal="shortcuts"]:has(> .c0-contents > footer.c0-footer)`,
    'dialog.scrim': `${modalMask}::after`,
    'label.primary': `${confirmation} h2.c0-title`,
    'panel.border': '.c0-searchField, footer.c0-footer, button.c0-recorder:not(.c0-invalid)',
    'control.edge': '.c0-searchField, button:is(.c0-clearSearch,.c0-close,.c0-recorder)',
    'control.icon-action': 'button:is(.c0-clearSearch,.c0-close)',
    'control.icon-action.hover': 'button:is(.c0-clearSearch,.c0-close):enabled:hover',
    'shortcut.key': '.c0-binding .c0-keyBadge, button.c0-recorder kbd.c2-key',
    'toast.tokens': '.c3-toast[role="alert"]',
    'toast.surface': '.c3-toast[role="alert"]',
    'material.elevation': `${modalElevation}, .c3-toast[role="alert"]`,
    'field.text': '.c0-searchField',
    'field.copy': 'input.c0-search[type="search"]',
    'field.copy.placeholder': 'input.c0-search[type="search"]::placeholder',
    'field.focus': '.c0-searchField:focus-within',
    'control.focus': '.c0-searchField:has(input.c0-search:focus-visible), button:is(.c0-clearSearch,.c0-close,.c0-recorder):focus-visible'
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
    'panel.edge': '.c0-card[data-market-entry], .c0-card[data-market-entry] button.c0-cardOpen::after, .c0-notice[role="note"]',
    'panel.border': '.c0-versionRow[data-market-version], .c0-facts > div, .c0-section span.c0-icon, span.c3-wrap.c0-search:not(:focus-within)',
    'panel.border.active': 'span.c3-wrap.c0-search:focus-within',
    'feedback.warning.surface': '.c0-notice[role="note"]',
    'icon.warning': '.c0-notice[role="note"] > svg',
    'chat.output-link': '.c0-facts a.c0-link[href]',
    'field.copy.placeholder': '.c0-search input.c3-input::placeholder',
    'disclosure.trigger.hover': '.c0-card[data-market-entry]:is(:hover,:focus-within)',
    'control.edge': '.c0-search, .c0-categories button[aria-pressed], .c0-section span.c0-icon',
    'choice.pill.active': '.c0-categories button[aria-pressed="true"]',
    'control.focus': '.c0-section :is(button.c0-cardOpen,button.c0-crumb,a.c0-link,input.c3-input,.c0-categories button):focus-visible'
  },
  'task-manager-page': {
    'settings.overlay.surface': 'section.c2-page[data-testid="task-manager-page"]',
    'label.primary': '.c2-pageHeading h1',
    'label.secondary': '.c2-rowSummary, .c2-endedRow .c2-rowTitle, button.c2-filterTab[aria-pressed="false"]',
    'icon.ink': '.c2-rowGlyph, .c2-searchField .c2-icon',
    'control.edge': '.c2-listRows button.c2-row, button.c2-filterTab[aria-pressed]',
    'choice.option.hover': 'button.c2-filterTab[aria-pressed="false"]:enabled:hover',
    'choice.option.selected': 'button.c2-filterTab[aria-pressed="true"]',
    'field.copy': '.c2-searchField input.c1-input',
    'field.copy.placeholder': '.c2-searchField input.c1-input::placeholder',
    'control.focus': 'button.c2-filterTab:focus-visible, .c2-searchField input.c1-input:focus-visible'
  },
  'popup-select-view': {
    'chat.suggestions': '.c1-surface.c0-card > .c1-material',
    'overlay.surface': '.c1-surface.c0-card > .c1-material',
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
    'control.edge': 'button:is(.c0-trigger,.c0-expandToggle), .c0-panel button.c0-member',
    'disclosure.trigger': 'button:is(.c0-trigger,.c0-expandToggle)',
    'disclosure.trigger.hover': 'button:is(.c0-trigger,.c0-expandToggle):enabled:hover',
    'control.focus': 'button:is(.c0-trigger,.c0-expandToggle):focus-visible',
    'panel.edge': '.c0-panel, .c0-panel::before, .c0-panel .c0-task',
    'panel.artifact': '.c0-panel .c0-task',
    'settings.card.surface': '.c0-panel button.c0-member',
    'label.primary': '.c0-panel h3, button.c0-member, .c0-memberNameText, .c0-taskTitle',
    'label.secondary': '.c0-memberText small, .c0-memberModel, .c0-count, .c0-meta, .c0-panel :is(.c0-taskState,.c0-inactiveIcon,.c0-emptyNotice)',
    'label.tag': '.c2-tag.c0-currentTag[data-tone]',
    'label.tag.info': '.c2-tag.c0-currentTag[data-tone="info"]',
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
    'label.result.tokens': '[data-tool] .c4-diffStat',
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
  menu: { ...menu('.c1-surface[data-menu-material]', 'c0'), 'menu.frame.child': '.c1-surface.c0-submenu[role="menu"]' },
  'menu-item-button': menu('.c1-surface[data-menu-material]', 'c0'),
  'zoom-controls': {
    ...menu('.c0-zoomMenu[role="menu"]', 'c2'),
    'popover.plate': '.c0-panel:has(button.c0-percent)',
    'material.elevation': '.c0-panel:has(button.c0-percent)',
    'popover.elevation.panel': '.c0-panel:has(button.c0-percent)',
    'panel.edge': '.c0-panel:has(button.c0-percent)',
    'panel.border': '.c0-panel:has(button.c0-percent)'
  },
  'menu-surface': menu('.c0-surface[data-menu-material]', 'c1'),
  'menu-group': {
    ...menu('.c1-surface[data-menu-material]', 'c2'),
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
    'label.primary': '.group > .title',
    'settings.cube': 'button.themeCube[aria-pressed]',
    'settings.choice-hover': 'button.themeCube[aria-pressed="false"]:enabled:hover',
    'settings.choice-active': 'button.themeCube[aria-pressed="true"]'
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
  'tab-menu': {
    'menu.tokens': '.c1-surface.c0-menu[data-dockkit-tab-menu][data-menu-material]',
    'panel.border': '.c0-menu[data-dockkit-tab-menu]',
    'control.edge': 'button.c0-menuItem[role="menuitem"]',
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
    'overlay.surface': '.c1-surface.c0-menu[data-trigger-menu] > .c1-material',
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
    'parameter.segment': '.control[role="tablist"] > button.tab[role="tab"]',
    'parameter.choice.hover': '.control > button.tab[role="tab"]:enabled:not(:active,[aria-selected="true"],[aria-disabled="true"]):is(:hover,.forceHover)',
    'action.button.pressed': '.control > button.tab[role="tab"]:enabled:not([aria-disabled="true"]):active',
    'parameter.choice.selected': '.control > button.tab[role="tab"][aria-selected="true"]',
    'control.focus.inset': '.control > button.tab[role="tab"]:focus-visible',
    'control.disabled': '.control > button.tab[role="tab"]:is(:disabled,[aria-disabled="true"])',
    'navigation.indicator.native': '.control > .indicator'
  },
  'segmented-tabs': {
    ...navigationTabs('.c1-tabs > button.c1-tab[role="tab"]'),
    'preview.viewport': '.c1-tabs[role="tablist"]',
    'control.edge': '.c1-tabs[role="tablist"]',
    'control.focus.inset': '.c1-tabs > button.c1-tab[role="tab"]:focus-visible',
    'navigation.indicator.native': '.c1-tabs > .c1-indicator'
  },
  'code-block': { ...fence, 'chat.code-text': '.c1-content' },
  'terminal-block': {
    'chat.code-block': '.c3-block',
    'control.edge': '[data-terminal] .c1-pill.c3-status',
    // 只给标本里引用状态变量的汇总数字换色，保留终端流本身的前景。
    'label.result.tokens': '[data-terminal] .c3-output .c3-line:has(> span[style*="--dsw-alias-state-success-primary"])',
    'field.error': '[data-terminal] .c3-header .c3-status',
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
  'translation-body': {
    'chat.inline-code': '.c1-markdown code:not(pre *)',
    'field.error': '.c0-toolbar .c0-failure[role="status"]',
    'label.inactive': '.c0-toolbar button.c0-viewToggle:disabled'
  },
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
    'label.disabled': 'button.c0-trigger:disabled, button.c0-trigger:disabled > .c0-chevron',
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
    'control.edge': 'button:is(.c1-option,.c1-iconButton), .c1-field.c1-customBlock',
    'control.icon-action': 'button.c1-iconButton',
    'control.icon-action.hover': 'button.c1-iconButton:enabled:hover',
    'control.focus': ':is(button.c1-option,button.c1-iconButton,textarea.c1-fieldInput):focus-visible',
    'chat.editor': 'textarea.c1-fieldInput',
    'chat.editor-focus': 'textarea.c1-fieldInput:focus',
    'label.primary': '.c1-card :is(.c1-title,.c1-optionLabel,.c1-option > .c1-number)',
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
    'label.primary': '.c0-panel :is(.c0-navTitle,.c2-title,.c3-title,button.c3-selector), button.c0-trigger',
    'field.select': '.c0-panel button.c3-selector',
    'control.icon-action': '.c0-panel button.c0-close',
    'control.icon-action.hover': '.c0-panel button.c0-close:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button.c0-trigger:focus-visible, .c0-panel button:is(.c0-close,.c3-selector):focus-visible',
    'panel.border': '.c2-group, .c3-row',
    'settings.panel': '.c0-panel',
    'settings.plane': '.c0-panel',
    'settings.header': '.c0-header',
    'disclosure.trigger.hover': 'button.c0-trigger:enabled:hover',
    'settings.nav': 'button.c0-navCell',
    'settings.nav-label': '.c0-navLabel',
    'settings.cube': 'button.c2-themeCube[aria-pressed]',
    'settings.choice-hover': 'button.c0-navCell:not([aria-current="true"]):hover, button.c2-themeCube[aria-pressed="false"]:hover',
    'settings.choice-active': 'button.c0-navCell[aria-current="true"], button.c2-themeCube[aria-pressed="true"]'
  },
  'general-section': {
    ...formSize('.c2-row', 'button.c2-selector, .c3-stepper, button.c3-expander'),
    'panel.border': '.c2-row, .c1-group',
    'label.primary': ':is(.c1-title,.c2-title,.c3-title,.c3-value,.c4-row), button.c2-selector',
    'label.secondary': '.c3-desc, .c3-unit',
    'field.select': 'button.c2-selector, .c3-stepper',
    'disclosure.trigger.hover': 'button.c2-selector:enabled:hover, button.c3-arrow:enabled:hover',
    'settings.cube': 'button.c1-themeCube[aria-pressed]',
    'settings.choice-hover': 'button.c1-themeCube[aria-pressed="false"]:hover',
    'settings.choice-active': 'button.c1-themeCube[aria-pressed="true"]'
  },
  'session-node-item': {
    'label.inactive': '.c1-sessionRow.c1-archived .c1-title',
    'shell.left-plane': ':scope > div:has(> .c1-sessionRow)',
    'shell.session': '.c1-sessionRow',
    'shell.row-hover': '.c1-sessionRow:is(:hover,.hoverRow)',
    'shell.row-current': '.c1-sessionRow[aria-selected="true"]',
    'label.primary': '.c1-sessionRow',
    'label.secondary': '.c1-sessionRow :is(.c1-time,.c1-slot)',
    'icon.ink': '.c1-sessionRow .c1-pinIndicator'
  },
  'search-result-item': {
    'label.inactive': '.c1-searchResultRow.c1-archived .c1-searchResultTitle',
    'shell.left-plane': ':scope > div:has(> .c1-searchResultRow)',
    'shell.session': '.c1-searchResultRow',
    'shell.row-hover': '.c1-searchResultRow:hover',
    'shell.row-current': '.c1-searchResultRow[aria-selected="true"]',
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
    'shell.build-version': '.c4-localBuildBrand > .c4-buildVersion',
    'shell.new-session': '.c4-newSession',
    'panel.border': 'button.c4-newSession',
    'shell.navigation': '.c4-panelRow',
    'shell.row-hover': `${workspaceRows['shell.row-hover']}, .c4-panelRow:hover, .c4-newSession:hover, .c4-footArea button[data-signed-out]:hover`,
    'shell.row-current': `${workspaceRows['shell.row-current']}, .c4-panelRow.c4-panelActive`,
    ...whaleWorkspaceSearchBindings('.c0-search.c0-searchExpanded'),
    'label.primary': '.c4-root :is(.c4-newSession,.c0-searchInput,.c1-sessionRow)',
    'label.secondary': '.c4-root :is(.c0-sectionHeader,.c1-time,.c1-slot)',
    'field.copy.placeholder': '.c4-root .c0-searchInput::placeholder',
    'icon.ink': '.c4-root .c1-sessionRow :is(.c1-pinIndicator,.c1-chevron)'
  }
}

const retryConnection = 'button.c0-indicator.c0-warning'
const connectionReady = '.c0-indicator.c0-success[role="status"]'

export const basicBindings: Readonly<Record<string, SurfaceBindings>> = {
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
    'label.secondary': '.keys:not(.tooltip)',
    'tooltip.bubble': '.bubbleContext',
    'tooltip.key.edge': '.keys.joined, .keys.tooltip:not(.joined) .key',
    'shortcut.key': '.keys:not(.tooltip) .key',
    'shortcut.plain': '.keys:not(.tooltip) .key',
    'tooltip.tokens': ':scope'
  },
  'connection-indicator': {
    // 断连和重连中都能立即重试。旋转图标沿用警告色，成功只读提示不画按钮框。
    'connection.paint': retryConnection,
    'control.edge': '.c0-indicator',
    'form.action.hover': `${retryConnection}:enabled:is(:hover,.forceHover):not(:active,.forceActive,[aria-disabled="true"])`,
    'form.action.press': `${retryConnection}:enabled:is(:active,.forceActive):not([aria-disabled="true"])`,
    'control.focus.inset': `${retryConnection}:focus-visible`,
    'label.primary': connectionReady,
    'label.tag.quiet': connectionReady,
    'status.warning': `${retryConnection} > .c0-icon`,
    'status.done': `${connectionReady} > .c0-icon`,
    'status.dot': '.c0-indicator > .c0-icon'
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
  checkbox: {
    'choice.checkbox': 'label.checkbox > input[type="checkbox"]',
    'label.inactive': 'label.checkbox:has(> input[type="checkbox"]:disabled)',
    'control.focus': 'label.checkbox > input:is(:focus-visible,.forceFocus)'
  },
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

const pdfPreview = (placeholder: string, viewport = '[data-pdf-preview]'): SurfaceBindings => ({
  'preview.viewport': viewport,
  'preview.skeleton': `[data-pdf-preview] .${placeholder}`,
  'overlay.surface': '[data-document-zoom-controls][role="toolbar"]',
  'material.elevation': '[data-document-zoom-controls][role="toolbar"]',
  'popover.elevation.panel': '[data-document-zoom-controls][role="toolbar"]',
  'panel.edge': '[data-document-zoom-controls][role="toolbar"]',
  'panel.border': '[data-document-zoom-controls][role="toolbar"]'
})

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

export const compositeStateBindings: Readonly<Record<string, SurfaceBindings>> = {
  'account-avatar': { 'icon.ink': 'svg[aria-hidden="true"]' },
  'logout-icon': { 'icon.ink': 'span[aria-hidden="true"]' },
  'settings-form': {
    'size.form': '.footer',
    'label.secondary': 'p:is(.readOnly,.unavailable)[role="status"]',
    'field.error': 'p.failed[role="status"]'
  },
  'settings-document-action': { 'field.error': '.c0-error[role="alert"]' },
  'preset-guide-dialog': {
    ...navigationTabs('.c3-tabs[role="tablist"] > button.c3-tab[role="tab"]'),
    'dialog.scrim': `${modalMask}::after`,
    'chat.prose-callout': '.c6-guidePanel blockquote',
    'panel.edge': `${confirmation}, .c6-guidePanel blockquote`,
    'preview.viewport': '.c3-tabs[role="tablist"]',
    'control.edge': '.c3-tabs[role="tablist"]',
    'label.primary': '.c6-guidePanel:not([data-guide-page="usage"]) p, .c6-guidePanel blockquote p',
    'label.secondary': '.c6-guideIntro, .c6-guidePanel[data-guide-page="usage"] p:not(blockquote *)',
    'navigation.indicator.native': '.c3-tabs > .c3-indicator',
    'control.focus': '.c3-tabs > button.c3-tab[role="tab"]:focus-visible'
  },
  'feedback-dialog': {
    'label.inactive': '.c1-categories button.c1-chip[aria-pressed]:disabled',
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
    'modal.confirmation': `${confirmation}.c0-confirmDialog`,
    'dialog.scrim': `${modalMask}::after`,
    ...navigationTabs('.c0-detailTabs[role="tablist"] > button.c0-detailTab[role="tab"]'),
    'field.select': '.c0-ruleIntervalStepper',
    'field.copy': 'input.c0-ruleIntervalInput',
    'panel.edge': `${confirmation}, .c0-ruleRows`,
    'panel.border': 'textarea.c0-instruction, .c0-detailTabsBar, .c0-ruleRows, .c0-ruleRow, .c0-ruleRowMenu, footer.c0-saveFooter',
    'control.edge':
      '.c0-ruleIntervalStepper, input.c0-ruleIntervalInput, button.c0-ruleIntervalArrow, textarea.c0-instruction, .c0-ruleRows .c0-ruleValueFace, button.c0-pickerTrigger',
    'control.focus':
      'input.c0-ruleIntervalInput:focus-visible, button.c0-ruleIntervalArrow:focus-visible, .c0-detail textarea.c0-instruction:focus-visible, button.c0-detailTab[role="tab"]:focus-visible',
    'control.icon-action': 'button.c0-ruleIntervalArrow',
    'control.icon-action.hover': 'button.c0-ruleIntervalArrow:enabled:hover',
    'settings.overlay.surface': 'aside.c0-detail, footer.c0-saveFooter',
    'label.primary': 'input.c0-ruleIntervalInput',
    'label.secondary': '.c0-detail :is(.c0-linkedSessionLabel,.c0-nextRun,.c0-ruleCard > h3,.c0-saveNotice)',
    'label.disabled': '.c0-detail :is(button.c0-ruleValue,button.c0-ruleInput):disabled',
    'field.error': '.c0-detail .c0-ruleHintError[role="alert"]'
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
    'label.error-on-tint': '.c0-failure[role="alert"]',
    // 沙箱关闭时保留原生警示底与图标色。
    'control.icon-action': 'button.c0-tool:not(.c0-sandboxOff)',
    'settings.overlay.surface': '.c0-root',
    'shell.separator': '.c0-toolbar',
    'panel.border': 'input.c0-address, .c0-limit',
    'field.select': '.c0-addressBox',
    'control.edge': '.c0-addressBox, button.c0-tool',
    'field.copy': 'input.c0-address',
    'control.focus.inset': 'input.c0-address:is(:focus,.forceFocus), button.c0-tool:focus-visible',
    'field.copy.placeholder': 'input.c0-address::placeholder',
    'preview.viewport': '.c0-viewport, iframe.c0-frame, .c0-addressChanged',
    'label.secondary':
      '.c0-placeholder, .c0-start, .c0-restoreLabel, .c0-restoreUrl, .c0-sandboxWarning, .c0-limit, .c0-addressChanged, input.c0-addressUnknown:not(:focus)'
  },
  'catalog-feedback': {
    'panel.edge': '.c0-notice',
    'label.secondary': '.c0-empty',
    'label.primary': '.c0-emptyTitle',
    'status.spinner': 'svg.c1-spinner',
    'status.spinner.track': '.c1-spinnerTrack'
  },
  'schedule-create-card': {
    'chat.output-surface': '.c1-card',
    'control.edge': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'panel.border': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'preview.viewport': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'control.focus.paint': '.c1-card > button.c1-cardOpen:focus-visible',
    'icon.ink': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'label.primary': '.c1-title',
    'label.secondary': '.c1-frequency, .c1-fallback'
  },
  'schedule-turn-card': {
    'chat.output-surface': '.c1-card[data-tool="schedule_create"]',
    'control.edge': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'panel.border': '.c1-card[data-tool="schedule_create"], .c1-card[data-tool="schedule_create"] .c1-leading',
    'preview.viewport': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'control.focus.paint': '.c1-card > button.c1-cardOpen:focus-visible',
    'icon.ink': '.c1-card[data-tool="schedule_create"] .c1-leading',
    'label.secondary': '.c1-card[data-tool="schedule_create"] .c1-frequency'
  },
  'delivery-history': {
    'settings.overlay.surface': 'div.c0-detail',
    'panel.edge': '.c0-retentionRule, .c0-notice',
    'preview.viewport': '.c0-retentionRule',
    'label.primary': '.c0-deliveryHead',
    'label.secondary': '.c0-deliveryTime, .c0-retentionEnd, .c0-empty, .c0-savedPrompt, .c0-retentionRule p',
    'disclosure.trigger': 'button.c0-savedPromptToggle',
    'control.focus': 'button.c0-savedPromptToggle:focus-visible',
    ...nativeShellScroll('.c0-detailScroll')
  },
  'schedule-task-tab': {
    'preview.viewport': '.c0-tabBody',
    'label.secondary': '.c0-empty, .c0-empty[role="status"] > :is(h2,h3)',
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
    'panel.diff.number': ':is(.c0-add,.c0-del) > .c0-number',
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
    'control.edge': '[data-presented-file] .c0-fileIcon, .c1-card .c1-tile',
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
    'control.edge': '.c0-detail :is(.c0-rowIcon,.c0-facts code), .c0-toolbar button.c0-iconButton, .c0-page span.c0-cardIcon',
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
    'field.error': '.c2-dialog .c4-modalError[role="alert"]',
    'modal.panel': '.c2-dialog:has(> .c2-content)',
    'modal.plane': '.c2-dialog:has(> .c2-content)',
    'modal.frame': '.c2-dialog:has(> .c2-content)',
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
    'label.inactive': '.c0-modelReasoning button.c0-addModelButton:disabled',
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
