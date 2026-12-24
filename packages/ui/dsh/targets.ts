import type { ButtonVariant } from '../style-contract.ts'
import type { StylePart, StyleState } from '../style-parts.ts'
import type { modules } from './modules.ts'

type States = Partial<Record<StyleState, string>>
export type Target = readonly [sheet: keyof typeof modules | 'Preview', part: StylePart, selector: string, states?: States, variant?: ButtonVariant]

const action = { hover: ':hover', pressed: ':active', focus: ':focus-visible', disabled: ':is(:disabled,[aria-disabled="true"])' }
const selectable = { ...action, selected: '[aria-selected="true"]' }
const trigger = { ...action, expanded: '[aria-expanded="true"]' }
const field = { focus: ':focus', disabled: ':disabled', readonly: '[readonly]', invalid: '[aria-invalid="true"]' }
const wrapped = {
  focus: ':focus-within',
  disabled: ':has(> input:disabled)',
  readonly: ':has(> input[readonly])',
  invalid: ':has(> input[aria-invalid="true"])'
}
const message = { pending: ':is([data-submission-echo] *)' }
const activeTab = { ...action, selected: '.tabActive' }

// 表内的类名均为本模块的源码局部名。宿主与预览分别解析，缺任一结构或排除条件就跳过该目标。
export const targets: readonly Target[] = [
  // 输入卡仅在最外层绘制，DraftEditor 保留原生光标、占位与输入法。
  ['InputBar', 'composer.surface', '.card[data-composer-card]:not(.cardWorkspaceTrigger)', { focus: ':focus-within' }],
  ['InputBar', 'composer.tools', '.card[data-composer-card] .row'],
  ['InputBar', 'composer.action', '.card[data-composer-card] button.primary', { ...action, busy: ':is([aria-busy="true"],[data-sending])' }],
  ['InputBar', 'icon.button', '.card[data-composer-card] button.add', action],
  ['InputBar', 'select.trigger', '.card[data-composer-card] select.select', trigger],
  ['PermissionSelect', 'select.trigger', 'button.trigger', { ...action, expanded: ':has(.chevronOpen)' }],
  ['PermissionSelect', 'permission.icon', '.trigger .triggerIcon'],
  ['AgentPresetComposerSeat', 'select.trigger', 'button.seat', trigger],
  ['ModelSelect', 'select.trigger', 'button.trigger[aria-haspopup="menu"]', trigger],
  ['ModelSelect', 'model.name', '.trigger .triggerLabel'],
  ['ModelSelect', 'model.effort', '.trigger .triggerCaption'],
  ['ModelSelect', 'model.pane', '[data-model-menu] .cellValue'],
  ['ModelSelect', 'menu.item', '[data-model-menu] button.cell[role="menuitem"]', action],
  [
    'ModelSelect',
    'menu.item',
    '[data-model-menu] button.option[role="menuitemradio"]',
    { ...action, hover: ':is(.optionActive,[data-highlighted],:hover:not(.modelOption))', selected: '[aria-checked="true"]' }
  ],
  ['ModelSelect', 'menu.check', '.option[aria-checked="true"] .check'],
  ['ModelSelect', 'icon.button', '.searchRow button.searchClear', action],
  ['AttachmentRail', 'attachment.rail', '.root > .rail'],
  ['AttachmentRail', 'icon.button', '.root button.arrow', action],
  ['FileCard', 'card.surface', '.card:not(.failed)', action],
  ['FileCard', 'progress.track', '.card:not(.failed) .progressTrack'],
  ['FileCard', 'progress.fill', '.progressTrack > .progressBar'],
  ['FileCard', 'icon.button', '.card button.remove:not(.removeFailed)', action],
  ['ComposerAttachments', 'attachment.thumbnail', '.imageItem .thumbnail:not(.thumbnailFailed,.thumbnailRefused)'],
  ['ComposerAttachments', 'progress.track', '.imageItem .progressTrack'],
  ['ComposerAttachments', 'progress.fill', '.progressTrack > .progressBar'],
  ['ComposerAttachments', 'icon.button', '.imageItem:not(:has(.thumbnailFailed,.thumbnailRefused)) button.remove', action],
  ['QueueDock', 'queue.surface', '[data-queue-dock] > .panel', { expanded: ':has(> .header[aria-expanded="true"])' }],
  ['QueueDock', 'queue.row', '[data-queue-dock] .list > .row', { pending: '[data-submission-echo]' }],
  ['QueueDock', 'icon.button', '.actions button.action', action],
  ['ContextMeter', 'context.ring', '.trigger circle.fill'],
  ['ContextMeter', 'context.track', '.trigger circle.track'],
  ['ContextMeter', 'context.system', '.panel .colorSystem'],
  ['ContextMeter', 'context.tools', '.panel .colorTools'],
  ['ContextMeter', 'context.messages', '.panel .colorMessages'],
  ['ContextMeter', 'hover.surface', '.panel'],

  // 操作。菜单触发器、可选标签、开关和危险操作不走普通按钮配色。
  ['PluginManagerPage', 'button.surface', '.addGroup[role="group"] button:is(.addPrimary,.addMore)', action, 'primary'],
  ['Button', 'button.surface', 'button.button.primary', action, 'primary'],
  ['Button', 'button.surface', 'button.button.ghost:not([aria-label]:has(> svg:only-child))', action, 'ghost'],
  ['Button', 'button.surface', 'button.button.outline', action, 'outline'],
  ['Button', 'button.surface', 'button.button.toolbar:not(:has(> svg:only-child))', action, 'toolbar'],
  ['Button', 'button.icon', 'button.button > .icon'],
  ['Button', 'icon.button', 'button.button.toolbar:has(> svg:only-child)', action],
  ['Button', 'icon.button', 'button.button.ghost[aria-label]:has(> svg:only-child)', action],
  // 插件详情的「更多」和自动化新建的下拉键打开操作菜单。悬停与展开时都由按钮绘制。
  [
    'Button',
    'select.trigger',
    'button.button[aria-haspopup="menu"]:not(:where(:is([data-plugin-detail] > [data-has-preview],[data-testid="task-manager-page"] [role="group"] > button:first-child + span) button[aria-label]:has(> svg:only-child)))',
    trigger
  ],
  ['ModelsSection', 'button.surface', '.editorActions > button.primaryButton', action, 'primary'],
  ['ModelsSection', 'button.surface', '.editorActions > button.secondaryButton:not(.dangerButton)', action, 'outline'],
  ['ModelsSection', 'button.surface', 'button.addButton:not(.dangerButton)', action, 'outline'],
  ['ModelsSection', 'icon.button', 'button.iconButton:not(.iconButtonDanger)', action],
  ['ModelsSection', 'icon.button', '.keyInput button.keyToggle', action],
  ['ModelsSection', 'disclosure.row', 'button.foldToggle[aria-expanded]', trigger],
  ['ModelsSection', 'select.trigger', 'select.input', trigger],
  ['ModelsSection', 'input.surface', 'input.input', field],
  ['ModelsSection', 'input.text', 'input.input', field],
  ['ModelsSection', 'input.placeholder', 'input.input::placeholder'],
  ['ModelsSection', 'field.error', '.error'],
  ['SettingsForm', 'button.surface', '.footer > button.save', action, 'primary'],
  ['InspectButton', 'icon.button', 'button.button', action],
  ['CodeCard', 'icon.button', '.actions button.action', action],
  ['MarkdownText', 'link.text', '.markdown a[href]', action],
  ['WebBlock', 'link.text', '.block .sourceLink', action],

  // 输入与选择。带图标的 Input 把外框画在 wrap，原生 input 只接收文字样式。
  ['Input', 'input.surface', '.wrap:has(> input.input)', wrapped],
  ['Input', 'input.text', '.wrap > input.input', field],
  ['Input', 'input.placeholder', '.wrap > input.input::placeholder'],
  ['Input', 'input.icon', '.wrap > .icon'],
  ['SearchField', 'input.surface', '.field[data-search-field]', wrapped],
  ['SearchField', 'input.text', '.field > input.input', field],
  ['SearchField', 'input.placeholder', '.field > input.input::placeholder'],
  ['SearchField', 'input.icon', '.field .leading'],
  ['SearchField', 'icon.button', 'button.clear', action],
  ['InlineEditor', 'input.surface', 'textarea.editor:not([data-composer-card] *)', field],
  ['fields', 'input.surface', '.field > input.input', field],
  ['fields', 'input.text', '.field > input.input', field],
  ['fields', 'input.placeholder', '.field > input.input::placeholder'],
  ['fields', 'icon.button', '.head button.helpButton', action],
  [
    'Checkbox',
    'checkbox.control',
    '.checkbox .control > input[type="checkbox"]',
    { ...action, checked: ':checked:not(:indeterminate)', mixed: ':indeterminate' }
  ],
  ['Checkbox', 'checkbox.mark', '.control > input:checked:not(:indeterminate) + .mark'],
  ['Checkbox', 'checkbox.mark', '.control > input:indeterminate ~ .dash'],
  ['Switch', 'switch.track', 'button.switch[role="switch"]', { ...action, checked: '[aria-checked="true"]' }],
  ['Switch', 'switch.thumb', '.switch[role="switch"] .thumb', { checked: ':is([aria-checked="true"] *)', disabled: ':is(button:disabled *)' }],
  ['SegmentedControl', 'segment.surface', '.control[role="tablist"]'],
  ['SegmentedControl', 'segment.indicator', '.control > .indicator'],
  ['SegmentedControl', 'segment.option', '.control .tab[role="tab"]', selectable],
  ['AppearanceRow', 'choice.card', 'button.themeCube[aria-pressed]', { ...action, selected: '[aria-pressed="true"]' }],
  ['Pill', 'choice.tag', 'button.pill.interactive', { ...action, selected: '.active' }],
  ['FeedbackDialog', 'choice.tag', '.categories button.chip[aria-pressed]', { ...action, selected: '[aria-pressed="true"]' }],

  // 导航、容器与浮层。菜单底色只写入 material，避免覆盖 macOS 的独立 backing。
  ['SegmentedTabs', 'tabs.surface', '.tabs[role="tablist"]'],
  ['SegmentedTabs', 'tabs.indicator', '.tabs .indicator'],
  ['SegmentedTabs', 'tabs.item', '.tabs [role="tab"].tab', selectable],
  ['SettingsRoot', 'dialog.surface', '.overlay .panel[role="dialog"][data-shortcut-modal="settings"]'],
  ['SettingsRoot', 'dialog.mask', '.overlay .mask[aria-hidden="true"]'],
  ['SettingsRoot', 'icon.button', '.panel button.close', action],
  ['SettingsRoot', 'navigation.item', '.navList button.navCell', { ...action, selected: '[aria-current="true"]' }],
  ['AccountMenu', 'select.trigger', '.root button.trigger[aria-haspopup="menu"]', trigger],
  ['SidebarRoot', 'button.surface', '.newSessionRow button.newSession', action, 'ghost'],
  ['SidebarRoot', 'navigation.item', '.panelEntry:has(button.panelRow)', { ...action, focus: ':has(:focus-visible)', selected: '.panelEntryActive' }],
  [
    'FileTree',
    'tree.item',
    '[data-files-entry] > .row:not(.inactive)',
    { hover: ':hover', focus: ':focus-within', selected: '.current', expanded: ':has(> [aria-expanded="true"])' }
  ],
  [
    'DisclosureRow',
    'disclosure.row',
    '.header .row[data-disclosure-row]',
    { hover: ':hover', focus: ':focus-visible', expanded: ':is([aria-expanded="true"],[data-open] > [data-disclosure-header] > *)' }
  ],
  ['AppFrame', 'panel.surface', '.frame .mainPanel'],
  ['PluginManagerPage', 'card.surface', '.card', action],
  ['PluginManagerPage', 'list.row', '.rows .row:not(.rowFailure)', action],
  ['PluginManagerPage', 'toolbar.surface', '.toolbar'],
  ['ZoomControls', 'toolbar.surface', '.panel[role="toolbar"]'],
  ['SettingsForm', 'form.group', '.form'],
  ['fields', 'form.field', '.field'],
  ['DropZone', 'drop.surface', '.zone .card'],
  ['MenuSurface', 'menu.surface', '.surface[data-menu-material]:has(> .material[aria-hidden="true"])'],
  ['Menu', 'menu.item', 'button.item:not(.danger)', { ...action, selected: ':is(.selected,.selectedFill,[aria-checked="true"])' }],
  ['MenuView', 'menu.item', '[data-trigger-menu] .viewport[role="listbox"] .item[role="option"]', { selected: '[aria-selected="true"]' }],
  ['MenuView', 'menu.group', '[data-trigger-menu] :is(.groupTitle,.sectionTitle)[role="presentation"]'],
  ['MenuView', 'navigation.item', '[data-trigger-menu] button.crumb', { ...action, selected: '[aria-current="location"]' }],
  ['MenuView', 'loading.skeleton', '[data-trigger-menu] .skeletonBar'],
  ['MenuView', 'scroll.thumb', '[data-trigger-menu] .viewport', { hover: ':hover' }],
  ['MenuView', 'scroll.track', '[data-trigger-menu] .viewport'],
  ['PopupSelectView', 'menu.item', '.viewport[role="listbox"] .row[role="option"]', selectable],
  ['PopupSelectView', 'menu.check', '.row[role="option"] .check'],
  ['PopupSelectView', 'input.surface', 'input.search', field],
  ['PopupSelectView', 'input.text', 'input.search', field],
  ['PopupSelectView', 'input.placeholder', 'input.search::placeholder'],
  ['Menu', 'menu.check', '.item:not(.danger) .check'],
  ['Menu', 'menu.separator', '.separator'],
  ['MenuGroup', 'menu.group', '.group .heading:not([data-model-menu] *)', { stuck: '[data-stuck]' }],
  ['HoverCard', 'hover.surface', '.card.surfaceTheme'],
  ['Tooltip', 'tooltip.surface', '.bubble'],
  ['Modal', 'dialog.surface', '.root .dialog'],
  ['MenuGroup', 'model.provider', '[data-model-menu] .group .heading', { stuck: '[data-stuck]' }],
  ['Modal', 'dialog.mask', '.root > .mask::after'],
  ['Modal', 'dialog.actions', '.dialog .footer'],
  ['Modal', 'icon.button', '.header button.close', action],
  ['ImageLightbox', 'lightbox.mask', '.mask'],
  ['ImageLightbox', 'icon.button', 'button.close', action],

  // 反馈与标识。状态点和标签不把普通强调色套到成功、警告与危险状态上。
  ['Toast', 'toast.surface', '.toast'],
  ['InputBar', 'notice.surface', '.notice[role="status"]'],
  ['fields', 'field.error', '.field .invalid'],
  ['SettingsForm', 'field.error', '.form .failed'],
  ['LoadingIndicator', 'loading.indicator', '.loading'],
  ['TextShimmer', 'loading.indicator', '.sweep'],
  ['PluginManagerPage', 'loading.skeleton', '.skeletonFill'],
  [
    'Tag',
    'tag.surface',
    '.tag[data-tone]',
    { info: '[data-tone="info"]', success: '[data-tone="success"]', warning: '[data-tone="warning"]', danger: '[data-tone="danger"]' }
  ],
  [
    'StateDot',
    'status.dot',
    ':is(.dot,.spinner,.step)[data-state]',
    {
      idle: '[data-state="idle"]',
      running: '[data-state="ongoing"]',
      success: '[data-state="done"]',
      warning: '[data-state="warning"]',
      danger: '[data-state="error"]'
    }
  ],
  ['ConnectionIndicator', 'connection.indicator', '.indicator'],
  ['AccountAvatar', 'avatar.image', 'img.image'],
  ['FileTypeIcon', 'file.icon', '.icon'],
  ['PathLabel', 'path.text', '.path .name'],
  ['ShortcutKeys', 'shortcut.key', '.key'],

  // 内容与滚动。正文、代码卡和终端仅处理自己的容器，不重写语法或终端内部的颜色。
  ['MarkdownText', 'content.text', '.markdown'],
  ['MarkdownText', 'content.heading', '.markdown :is(h1,h2,h3,h4,h5,h6)'],
  ['MarkdownText', 'content.quote', '.markdown blockquote'],
  ['MarkdownText', 'content.table', '.markdown table th'],
  ['MarkdownText', 'content.inlineCode', '.markdown :not(pre) > code:not(pre *)'],
  ['QuotePreview', 'content.quote', '.quote'],
  ['CodeCard', 'code.surface', '.card'],
  ['CodeCard', 'code.header', '.card .header'],
  ['CommandText', 'command.text', '.text'],
  ['TerminalBlock', 'terminal.surface', '.block'],
  ['JsonTree', 'json.tree', '.root'],
  ['ImagePreview', 'image.frame', '.frame'],
  ['Marquee', 'scroll.text', '.text', { hover: ':hover' }],
  ['Menu', 'scroll.thumb', '.viewport', { hover: ':hover' }],
  ['Menu', 'scroll.track', '.viewport'],
  ['ModelSelect', 'scroll.thumb', '[data-model-menu] .groups', { hover: ':hover' }],
  ['ModelSelect', 'scroll.track', '[data-model-menu] .groups'],
  ['InputBar', 'scroll.thumb', '[data-composer-card] .scroll', { hover: ':hover' }],
  ['InputBar', 'scroll.track', '[data-composer-card] .scroll'],
  ['MarkdownText', 'scroll.thumb', '.tableScroll', { hover: ':hover' }],
  ['MarkdownText', 'scroll.track', '.tableScroll'],

  // 应用外壳。只为手柄加色，不修改宽度、坐标或拖动命中范围。
  ['AppFrame', 'frame.divider', '.handle[data-side]', { hover: ':hover', dragging: '[data-dragging]' }],
  ['AppFrame', 'frame.drawer', '.drawerMask[data-sidebar-mask]'],
  ['SidebarRoot', 'sidebar.surface', '.root:has(> .logoRow)', { collapsed: '.collapsed' }],
  ['Rows', 'sidebar.session', '.sessionRow[role="treeitem"][data-row-key]', { selected: '[aria-selected="true"]' }],
  ['Rows', 'tree.item', '.projectRow[role="treeitem"]', { hover: ':hover', expanded: '[aria-expanded="true"]', focus: ':focus-visible' }],
  ['Rows', 'input.surface', 'input.renameInput', field],
  ['Rows', 'icon.button', 'button.iconButton', action],
  ['SessionPanel', 'session.panel', '.panel[data-session-panel]'],
  ['SessionPanel', 'list.row', '[data-session-panel-section] .head', action],
  ['dockkit', 'dock.pane', '.pane[data-dockkit-pane]', { active: ':focus-within' }],
  ['dockkit', 'dock.strip', '.tabStrip[data-dockkit-strip]'],
  ['dockkit', 'dock.title', '.floatHeader .floatTitle'],
  ['dockkit', 'dock.drop', '.dockHint[data-dockkit-drop-active] .dockHintCard'],
  ['dockkit', 'tabs.item', '.tab[data-dockkit-tab]', activeTab],
  ['dockkit', 'icon.button', 'button.iconButton', action],

  // 对话与执行。沿用原始状态标记，不根据消息内容、按钮文案或语言判断。
  ['UserMessageBubble', 'message.bubble', '.bubble', message],
  ['MessageItem', 'message.boundary', '.userRow'],
  ['TurnNavigator', 'turn.marker', 'button.mark[data-index]:not(:focus-visible)::before', { active: '[aria-current="true"]', running: '[aria-busy="true"]' }],
  [
    'ReasoningRow',
    'reasoning.title',
    '.root[data-variant="think"] .title',
    { expanded: ':is([data-variant="think"][data-expanded] *)', running: ':is([data-variant="think"][data-state="running"] *)' }
  ],
  ['TurnProcessNodeView', 'process.guide', '.root[data-turn-process]'],
  ['ToolCallTree', 'tool.branch', '.nested'],
  ['ToolRow', 'tool.result', '.root[data-tool][data-state] .title', { running: ':is([data-tool][data-state="running"] *)' }],
  ['QuestionComposer', 'question.progress', '.frame[data-question-key] .progress'],
  ['QuestionComposer', 'question.answer', '.optionRow.optionSelected .optionLabel'],
  ['QuestionReplyView', 'question.answer', 'dd.answer'],
  [
    'QuestionComposer',
    'radio.control',
    '[data-option-row] .option[role="radio"] .number',
    { checked: ':is([aria-checked="true"] *)', focus: ':is(button:focus-visible *)', disabled: ':is(button:disabled *)' }
  ],
  [
    'QuestionComposer',
    'checkbox.control',
    ':is(.option[role="checkbox"],.customRow) .checkbox::before',
    { checked: '.checkboxChecked', disabled: ':is(button:disabled *)' }
  ],
  ['QuestionComposer', 'checkbox.mark', '.checkbox.checkboxChecked > svg'],
  [
    'QuestionComposer',
    'input.surface',
    '.customBlock:has(> .fieldInput)',
    { focus: ':focus-within', disabled: ':has(textarea:disabled)', readonly: ':has(textarea[readonly])', invalid: ':has([aria-invalid="true"])' }
  ],
  ['ApprovalPanel', 'approval.subject', '[data-approval-key] .subject'],
  ['ApprovalPanel', 'approval.command', '[data-approval-key] .command'],
  ['TrajectoryTable', 'trajectory.turn', '.turnLabel', { active: '.turnLabelActive' }],
  ['TrajectoryTable', 'trajectory.selection', 'tr:not([data-error="true"]) .selectionRail'],
  ['TrajectoryTimeline', 'trajectory.selection', '.selection'],
  ['TrajectoryToolbar', 'toolbar.surface', '.root:has(.actions)'],

  // 文件与交付。差异两侧按各自的类区分增删和占位，保留行号、语法色及选区。
  ['FileTree', 'file.guide', '[data-files-entry="directory"] > .level'],
  ['FileTree', 'file.current', '.current > .action[aria-current="true"] .name'],
  ['DiffBlock', 'diff.add', '.line.add'],
  ['DiffBlock', 'diff.remove', '.line.del'],
  ['FileDiff', 'diff.add', '.add:not(.empty)'],
  ['FileDiff', 'diff.remove', '.del:not(.empty)'],
  ['FileDiff', 'diff.gutter', '.context > .number'],
  ['TextPreview', 'preview.frame', '.preview > .header'],
  ['ZoomViewport', 'preview.frame', '.frame'],
  ['Browser', 'browser.address', '.addressBox', { focus: ':focus-within' }],
  ['Browser', 'toolbar.surface', '.toolbar'],
  ['Browser', 'icon.button', '.toolbar button.tool', action],
  ['terminal', 'terminal.status', '.root .status'],

  // 专用控件。遮罩只允许调整标记的颜色，显示权限和文本始终由原控件决定。
  ['DatePicker', 'calendar.day', '.calendar .cell[role="gridcell"]', { ...selectable, today: '[aria-current="date"]' }],
  ['DatePicker', 'icon.button', '.calendar button.nav', action],
  ['ClockPicker', 'clock.time', '.column .option[role="option"]', selectable],
  ['SecretText', 'secret.mask', '.secret[data-secret] .mask'],
  ['SecretText', 'icon.button', '.secret[data-secret] button.toggle', action],
  ['VoiceInput', 'voice.wave', '[data-voice-activity="recording"] .waveform'],
  ['VoiceInput', 'voice.status', '[data-voice-activity] .activityMessage[role="status"]'],

  // 仅给目录里由普通 HTML 补足的样例绑定。宿主中绝不使用预览页的类名。
  ['Preview', 'input.surface', 'textarea.text-area', field],
  ['Preview', 'input.placeholder', 'textarea.text-area::placeholder'],
  ['Preview', 'radio.control', 'input[type="radio"][name="location"]', { ...action, checked: ':checked' }],
  ['Preview', 'panel.surface', '.panel.stack'],
  ['Preview', 'card.surface', '.panel.line:not([role])', action],
  ['Preview', 'list.row', '.list .line', action],
  ['Preview', 'notice.surface', '.panel[role="status"]'],
  ['Preview', 'loading.skeleton', '.skeleton'],
  ['Preview', 'field.error', '.examples span.danger'],
  ['Preview', 'image.frame', 'button.picture'],
  ['Preview', 'progress.fill', 'progress[value]'],
  ['Preview', 'scroll.thumb', '.scroll-window', { hover: ':hover' }],
  ['Preview', 'scroll.track', '.scroll-window']
]
