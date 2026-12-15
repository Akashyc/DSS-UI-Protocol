import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { formSize, nativeShellScroll, navigationTabs, selectField, compact, menu, modalMask, panelClose, confirmation } from './selectors.ts'

// 设置、模型与插件管理、诊断和引导流程的标本绑定。
const generalSwitchSize = formSize('.c0-row', 'button.c1-switch[role="switch"]')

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
  'field.focus': `span.${prefix}wrap.forceFocus`,
  'control.focus.inset': `span.${prefix}wrap.forceFocus`
})

export const appearanceSettingsBindings: Readonly<Record<string, SurfaceBindings>> = {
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
    'field.invalid': 'input.input[aria-invalid="true"]',
    'field.disabled': 'input.input:disabled',
    'disclosure.trigger': 'button.keyToggle',
    'disclosure.trigger.hover': 'button.keyToggle:enabled:hover',
    'control.focus': 'button.keyToggle:focus-visible'
  },
  'secret-text': {
    'label.secondary': '[data-secret] .mask',
    'disclosure.trigger': '[data-secret] button.toggle',
    'disclosure.trigger.hover': '[data-secret] button.toggle:enabled:hover',
    'control.focus': '[data-secret] button.toggle:focus-visible'
  },
  'model-input-types': {
    'choice.checkbox': 'label.c1-checkbox > input[type="checkbox"]',
    'label.inactive': 'label.c1-checkbox:has(> input[type="checkbox"]:disabled)',
    'control.focus': 'label.c1-checkbox > input:focus-visible'
  },
  'shortcuts-row': {
    'panel.border': '.c0-setting',
    'tooltip.tokens': ':scope'
  }
}

export const modelSettingsBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const action = (button: string) => ({
    'action.button': button,
    'action.button.hover': `${button}:enabled:hover`,
    'action.button.pressed': `${button}:enabled:active`,
    'control.disabled': `${button}:disabled`,
    'control.focus': `${button}:focus-visible`
  })
  const field = (input: string) => ({
    'field.surface': input,
    'field.disabled': `${input}:disabled`,
    'field.invalid': `${input}[aria-invalid="true"]`,
    'field.copy.placeholder': `${input}::placeholder`
  })
  const provider = (prefix: string, checkbox = false, reasoningSwitch?: string) => {
    const input = `:is(input,select).${prefix}input`
    const select = `select.${prefix}selectInput`
    const icon = `button:is(.${prefix}iconButton,.${prefix}keyToggle,.${prefix}helpButton,.${prefix}linkButton)`
    const summary = `details.${prefix}customized > summary.${prefix}customizedSummary`
    const check = 'label.c1-checkbox > input[type="checkbox"]'
    const toggle = `button.${reasoningSwitch}switch[role="switch"]`
    const focus = [select, icon, summary, ...(checkbox ? [check] : []), ...(reasoningSwitch ? [toggle] : [])]
    return {
      ...field(input),
      ...formSize(
        `:is(.${prefix}field,.${prefix}modelRow,.${prefix}modelField,.${prefix}modelReasoningRow,.${prefix}modelReasoningHead,.${prefix}editorActions,.${prefix}rowActions)`,
        `input.${prefix}input[type="text"]:not([autocomplete="new-password"]),${select}:not([multiple],[size])${reasoningSwitch ? `,${toggle}` : ''}`
      ),
      'field.text': `input.${prefix}input`,
      'field.select': select,
      'field.focus': `${select}:focus`,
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
      'control.edge': icon,
      'control.icon-action': icon,
      'control.icon-action.hover': `${icon}:enabled:hover, ${icon}[aria-expanded="true"]`,
      'control.danger-ink': `button.${prefix}iconButton.${prefix}iconButtonDanger`,
      'control.danger-hover': `button.${prefix}iconButton.${prefix}iconButtonDanger:enabled:hover`,
      'disclosure.trigger': summary,
      'disclosure.trigger.hover': `${summary}:hover`,
      'control.focus': focus.map((target) => `${target}:focus-visible`).join(', '),
      'control.disabled': `${icon}:disabled${reasoningSwitch ? `, ${toggle}:disabled` : ''}`,
      ...(checkbox && { 'choice.checkbox': check, 'label.inactive': 'label.c1-checkbox:has(> input[type="checkbox"]:disabled)' })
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
        `${input},${save},button.${fieldPrefix}reset${switchPrefix ? `,${toggle}` : ''}`
      ),
      'size.touch': `button.${fieldPrefix}helpButton`,
      'field.text': input,
      'field.error': `.${fieldPrefix}invalid, .${formPrefix}failed[role="status"]`,
      'panel.border': `.${fieldPrefix}field + .${fieldPrefix}field`,
      'label.primary': `.${fieldPrefix}label`,
      'label.secondary': `.${fieldPrefix}hint, .${fieldPrefix}help, .${formPrefix}readOnly[role="status"]`,
      'label.tag': `.${tagPrefix}tag[data-tone="neutral"]`,
      'action.button.primary': save,
      'disclosure.trigger': utility,
      'disclosure.trigger.hover': `${utility}:enabled:hover, ${utility}[aria-expanded="true"]`,
      'control.focus': `${save}:focus-visible, ${utility}:focus-visible${switchPrefix ? `, ${toggle}:focus-visible` : ''}`,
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
    'editor-footer': { 'size.form': '.editorActions' },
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
      'limits.depth-label': 'table.c0-depthTable th[scope="row"]',
      'limits.depth-value': 'table.c0-depthTable th[scope="row"] + td',
      'panel.border': `${limits['panel.border']}, table.c0-depthTable, table.c0-depthTable tr + tr`,
      'label.primary': `${limits['label.primary']}, table.c0-depthTable th`
    },
    'current-version-row': {
      ...action('button.c1-button.c1-outline'),
      'label.primary': '.c0-row'
    }
  }
})()

export const pluginAndInspectorBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const focus = (...targets: string[]) => targets.map((target) => `${target}:focus-visible`).join(', ')
  const resize = (target: string): SurfaceBindings => ({
    'diagnostic.separator.tokens': target,
    'diagnostic.separator.active': `${target}:is(:hover,:active,:focus-visible)`,
    'control.focus': focus(target)
  })
  const trajectoryRows = (prefix: string): SurfaceBindings => ({
    'diagnostic.palette': `.${prefix}root[data-kind]`,
    'diagnostic.row.current': `.${prefix}root[data-kind][data-selected="true"]`,
    'diagnostic.tag.message': `.${prefix}tag.${prefix}tagMessage`,
    'diagnostic.tag.context': `.${prefix}tag.${prefix}tagContext`,
    'label.tag.success': `.${prefix}tag.${prefix}tagUser`,
    'label.tag.warning': `.${prefix}tag.${prefix}tagTool`,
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
    const tag = `.${prefix}kindTag`
    const message = `${tag}.${prefix}assistantVioletBright`
    const turn = `.${prefix}event > .${prefix}turnLabel`
    const boundary = `button.${prefix}requestBoundaryControl[data-request-run-index]`
    const tab = `button.${prefix}detailTab[role="tab"]`
    const close = `.${prefix}detailsHeader > button.${prefix}close`
    const handle = `.${prefix}detailsResizeHandle[role="separator"]`
    return {
      ...nativeShellScroll(`:is(${pane}, .${prefix}summaryScrollRegion)`),
      'diagnostic.separator.vertical': `${handle}:is(:hover,:active,:focus-visible)`,
      'diagnostic.palette': `.${prefix}split:has(> ${pane})`,
      'diagnostic.row.current': `${event}[data-selected="true"]`,
      'diagnostic.tag.compact': tag,
      'diagnostic.tag.message': `${message} > .${prefix}kindTagLabel, .${prefix}detailsTitle > ${message}`,
      'label.tag.warning': `${tag}.${prefix}toolAmber > .${prefix}kindTagLabel`,
      'diagnostic.turn': turn,
      'diagnostic.turn.between': `${turn}:not(:has(> .${prefix}turnLabelFull))`,
      'shell.notice-error': `${event} .${prefix}inlineResult.${prefix}error > .${prefix}inlineResultText`,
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
      'field.error': `${panel} [role="alert"]`,
      'label.secondary': `${panel} .${prefix}typeFilterHelp, ${panel} [role="status"]`,
      'control.edge': `${action}, ${trigger}, ${input}, ${option}`,
      'control.icon-action': trigger,
      'control.icon-action.hover': `${trigger}:hover`,
      'choice.pill.active': `${trigger}[aria-pressed="true"]`,
      'choice.option.hover': `${action}:enabled:hover, ${option}:enabled:hover`,
      'choice.option.selected': `${option}[aria-selected="true"]`,
      'panel.border': `${input}, ${action}`,
      'control.focus': focus(trigger, option, action)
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
    'overlay.plane': '.c0-menu',
    ...compact('button.c0-trigger'),
    ...utility(lineageButtons),
    ...nativeShellScroll('.c0-menuBody:is([role="tree"],:has([role="treeitem"]))'),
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
  const invalidRecorder = `${recorder}.c0-invalid`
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
      'shell.search': catalogSearch,
      'search.native-clear': catalogSearch,
      'field.focus': `${catalogSearch}:focus-visible`,
      'control.focus.inset': `${catalogSearch}:focus-visible`,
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
      'field.invalid': invalidRecorder,
      'field.error': invalidRecorder,
      'label.inactive': `${shortcutAction}:disabled`,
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
      'label.secondary': '.c0-row .c0-summary, .c0-instructionsCard > .c0-instructionsHeader',
      'field.error': '.c0-errorSummary, pre.c0-instructions[data-error="true"]',
      'shimmer.tokens': '.c0-row[data-tool], .c0-card[data-tool]',
      'disclosure.trigger.hover': '.c0-row[role="button"]:is(:hover,.forceHover)',
      'control.focus': focus('button.c0-inspectButton', '.c0-row[role="button"]')
    },
    'account-notice-stack': {
      ...utility('aside.card[data-front="true"] > button.close'),
      'material.elevation': 'aside.card[data-front]',
      'account.notice': '.stack > aside.card[data-front]',
      'account.notice.covered': '.stack > aside.card[data-front="false"][aria-hidden="true"] > :is(.copy,button.close)',
      'label.primary': 'aside.card[data-front="true"] .title',
      'label.secondary': 'aside.card[data-front="true"] .copy > p',
      'label.tag.info': 'aside.card[data-front="true"] .title > .icon'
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
      'status.error': '[data-workflow-run] .c3-dot[data-state="error"]',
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
      'field.text': '.c1-root[role="toolbar"] .c1-search:has(> input.c1-searchInput)',
      'field.copy': 'input.c1-searchInput',
      'field.copy.placeholder': 'input.c1-searchInput::placeholder',
      'control.focus': `${trajectoryViewTable['control.focus']}, ${focus('.c2-track[tabindex]', trajectoryButton)}`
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

export const onboardingStateBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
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
    'onboarding-confirmation': {
      'dialog.scrim': `${modalMask}::after`,
      'control.edge': 'button.c1-confirmationClose',
      'control.icon-action': 'button.c1-confirmationClose',
      'control.icon-action.hover': 'button.c1-confirmationClose:enabled:hover',
      'control.focus': 'button.c1-confirmationClose:focus-visible'
    },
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
