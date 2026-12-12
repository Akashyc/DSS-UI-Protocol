import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { whaleScrollbarBindings } from '../../whale-primitives.ts'
import { whaleModelSelectBindings } from '../../whale-surfaces.ts'
import { compact, shellIcon, session, nativeShellScroll } from './selectors.ts'

// 任务、计划、交付物和工具面板的标本绑定。
export const panelSpecimenBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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

export const artifactAndTaskBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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
