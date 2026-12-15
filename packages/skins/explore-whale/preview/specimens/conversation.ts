import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import {
  nativeShellScroll,
  outputToolbar,
  modalMask,
  confirmation,
  processScroll,
  composerCard,
  shellIcon,
  inputScroll,
  formSize,
  menu,
  selectField
} from './selectors.ts'

// 会话消息、工具输出、上下文与输入栏的标本绑定。
const conversationScroll = nativeShellScroll('[data-conversation-scroll]')

const searchAction = '[data-search] button:is(.copyButton,.fileHeader[aria-expanded],.expand)'

export const outputBindings: Readonly<Record<string, SurfaceBindings>> = {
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
    'chat.output-reference': 'span.c0-refChip[data-ref-chip="file"]',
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

export const messageBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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
      'chat.pending-bubble': '[data-pending-steering] > .c0-userStack > .c0-bubble',
      ...messageActions('c1-')
    },
    'pending-submission-bubble': {
      ...bubble('.c0-userRow > .c0-userStack > .c0-bubble'),
      'chat.pending-bubble': '[data-submission-echo] > .c0-userStack > .c0-bubble',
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
  'menu.frame': '.c1-surface.c0-list[role="menu"]',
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

export const sessionActionBindings: Readonly<Record<string, SurfaceBindings>> = {
  'archive-session-menu-item': sessionMenu,
  'fork-session-menu-item': sessionMenu,
  'pin-session-menu-item': sessionMenu,
  'rename-session-menu-item': sessionMenu,
  'session-id-menu-item': sessionMenu,
  'archive-session-row-button': { ...sessionActions, 'label.inactive': '.c0-sessionRow.c0-archived .c0-title' },
  'pin-session-row-button': sessionActions
}

export const conversationLayoutBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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
      'control.edge': `button.c0-trigger[aria-haspopup="dialog"], ${usageAction}`
    },
    'turn-navigator': {
      'overlay.plane': '.preview[role="tooltip"]',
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
      'overlay.plane': contextPanel,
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
      'chat.to-bottom': 'button.c0-toBottom[aria-label]',
      'shell.icon-button-float': 'button.c0-toBottom[aria-label]',
      'shell.icon-button-hover': 'button.c0-toBottom[aria-label]:hover',
      'control.focus': 'button.c0-toBottom:focus-visible',
      'control.focus.inset': '.c0-scroll:focus-visible'
    },
    'draft-editor': {
      ...inputScroll,
      ...composerCard,
      'chat.composer-focus': `${draftCard}:focus-within:has([data-composer-input]:not([aria-disabled="true"]))`,
      'chat.draft': `${draft}:not([aria-disabled="true"])`,
      'label.disabled': `${draftCard}:has([data-composer-input][aria-disabled="true"]) [data-composer-placeholder]`,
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

export const composerAndPreferenceBindings: Readonly<Record<string, SurfaceBindings>> = {
  'running-whale-tail': { 'chat.running-status': '.running' },
  'microphone-picker': voiceDevice(''),
  'preparation-card': {
    ...selectField('section.c0-preparation select[aria-label]'),
    ...formSize('.c0-sourceChoice', 'label > select:not([multiple],[size])'),
    'status.step': '.c0-preparation .c3-step[data-state]',
    'status.done': '.c0-preparation .c3-step[data-state="done"]',
    'status.idle': '.c0-preparation .c3-step[data-state="idle"]',
    'status.error': '.c0-preparation .c3-step[data-state="error"]',
    'panel.edge': 'section.c0-preparation, section.c0-preparation .c0-setupEstimate',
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
    'label.tag.warning': '.band :is(.box,.text)[data-color="yellow"]',
    'label.inactive': '.band button.button:disabled',
    'shell.notice-error': '.band[role="group"] > .notice[role="status"]',
    'panel.edge': '.band[role="group"], .band[role="group"] .box[data-border]',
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
    'panel.edge': 'section.c0-root[data-turn-trigger]',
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

export const contextAndToolBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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
      'label.secondary': `${details} details.group > summary`,
      'label.dot-badge': `${details} .badge:is([data-tone="info"],[data-tone="success"],[data-tone="warning"],[data-tone="error"])`,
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
      'label.tag': `${exitBadge}, ${terminal} .c2-pill.c5-status`,
      'label.tag.danger': `${terminal} .c5-header:has(.c5-runState[data-state="error"]) > .c2-pill.c5-status`,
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
