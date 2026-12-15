import type { HostBindings, SurfaceBindings, SurfaceRule } from '../../../../ui/index.ts'
import { whaleViewportFixed } from '../viewport-layers.ts'

// 图鉴保留冻结的片段与空格。宿主只使用本次基线确认的完整局部类名。
const local = (key: string) => `:is([class*="_${key}_"], [class$="_${key}"], [class*="_${key} "])`
const flow = '[data-chat-flow]'
const user = `${flow} [data-chat-flow-kind="user"]`
// 兼容直接渲染与 0.3.0 的用户内容插槽，避免把状态线画到同一行的其他挂载点。
const pendingRow = `${flow} :is([data-pending-steering],[data-submission-echo])`
const thinking = `${flow} [data-variant="think"]`
const liveThinking = `${thinking}[data-state="running"]`
// ChatGroupSeat owns the process members; the group title, answer and Process Tree illustration are not rows.
const processGroup = '[data-step-process][data-chat-group-key]'
const groupContent = '[data-step-process-body] > [data-step-process-content]'
const processContent = `${processGroup} > ${groupContent}`
const processRow = `:is(${processContent} > [data-chat-node-key][data-chat-flow-kind], ${processContent} [data-subcalls] > [data-chat-call-id]):not([hidden], [hidden] *):has(> :not([hidden]))`
const outsideProcess = `:not(${processContent} *)`
// The opt-in is independent of the sweep. Skip retained hidden seats and empty RC5 slot anchors.
export const treeEnabled = 'data-dss-whale-process-tree'
export const treeEdge = 'data-dss-whale-tree-edge'
const treeScope = `:scope[${treeEnabled}]`
const treeVisible = ':not([hidden], [hidden] *)'
const treeContent = `${processContent}:not(.dpt-host, .dpt-host *, [data-step-process][data-chat-group-key]:has(.dpt-host) *)`
const treeRowBody = (prefix = '') => `:has(${prefix}> :not([hidden], [data-slot], [data-subcalls]), ${prefix}> [data-slot]:not([hidden]) > :not([hidden]))`
const treeDirect = `[data-chat-node-key][data-chat-flow-kind]:not([data-chat-group-part="response"])${treeVisible}${treeRowBody()}`
const subcalls = `[data-chat-call-id] > [data-subcalls]${treeVisible}`
const treeCalls = `${treeContent} > ${treeDirect} ${subcalls}`
const treeNested = `[data-chat-call-id]${treeVisible}${treeRowBody()}`
const treeJunction = `${treeCalls}${treeRowBody('> [data-chat-call-id]:not([hidden]) ')}`
const treeRows = (direct: string, nested: string) => `${treeScope} :is(${treeContent} > ${direct}, ${treeCalls} > ${nested})`
// 监听和绘制共用资格条件。每条支线只对自己的直接子行计序。
export const treeSelectors = {
  group: processGroup,
  content: `:scope > ${groupContent}`,
  eligible: treeContent,
  direct: `:scope > ${treeDirect}`,
  branches: `:scope > ${treeDirect} ${subcalls}`,
  nested: `:scope > ${treeNested}`
}
const treeRail = treeRows(treeDirect, treeNested)
export const whaleTreeEdgeBindings = {
  'chat.process-tree.rail-first': `${treeRail}[${treeEdge}~="first"]::before`,
  'chat.process-tree.rail-last': `${treeRail}[${treeEdge}~="last"]::before`,
  'chat.process-tree.junction-first': `${treeScope} ${treeJunction} > ${treeNested}[${treeEdge}~="first"]::before`
} as const satisfies SurfaceBindings
const tool = `${flow} [data-tool][data-variant]`
const header = 'header[data-window-drag]:has(> [data-conversation-header-leading])'
const tab = '[data-conversation-tabs] > button[role="tab"]'
const content = '[data-conversation-content]'
const seat = '[data-composer-seat]'
const card = '[data-composer-card]'
const composerViewportOverlay = (fixed: string) =>
  `${card}:has([data-composer-overlay] ${fixed}:not([hidden], [hidden] *, [popover], [popover] *, :modal, :modal *))`
// 离线图鉴没有宿主监听，仍按完整声明边界匹配，避开以 -position 结尾的自定义属性。
const inlineFixed = ':is([style^="position: fixed;"],[style*="; position: fixed;"],[style^="position:fixed;"],[style*=";position:fixed;"])'
export const whaleComposerViewportOverlay = composerViewportOverlay(inlineFixed)

/** 会话、工具栏和右侧导览共用一份宿主映射。缺失的候选分支在选择器组装结束后再撤下。 */
export function createWhaleConversation(host?: HostBindings) {
  const toBottomSlot = host?.part('ChatView.toBottomSlot') ?? local('toBottomSlot')
  const toBottom = host?.part('ChatView.toBottom') ?? local('toBottom')
  const userBubble = host?.part('UserMessageBubble.bubble') ?? local('bubble')
  const markdownClass = host?.part('MarkdownText.markdown') ?? local('markdown')
  const messageBody = `${host?.part('MessageItem.userStack') ?? local('userStack')} > [data-message-bubble]${userBubble}`
  const pendingBubble = `${pendingRow} > ${messageBody}, ${pendingRow} > [data-slot-factory="conversation.chat.user.content"] > ${messageBody}`
  const markdown = `${flow} ${markdownClass}`
  const fence = `${markdown} .md-code-block:not(${host?.part('CodeBlock.diffFence') ?? local('diffFence')})`
  const answerBody = `div${host?.part('AssistantMarkdown.body') ?? local('body')}`
  const liveAnswer = `${flow} div[data-streaming]:has(> ${answerBody} > ${markdownClass})`
  const main = `${content}:not(${host?.part('ConversationRoot.embeddedBody') ?? local('embeddedBody')})[data-content-phase="active"]`
  // 目标和队列的行内编辑器自行画框。问题卡片内的 textarea 与占位镜像同格，边框应归外层。
  const inlineEditor = `:is([data-goal-bar],[data-queue-dock] li,[data-slot="conversation.input.dock"] li) textarea${host?.part('InlineEditor.editor') ?? local('editor')}`
  const customRow = host?.part('QuestionComposer.customRow') ?? local('customRow')
  const customBlock = host?.part('QuestionComposer.customBlock') ?? local('customBlock')
  const fieldInput = host?.part('QuestionComposer.fieldInput') ?? local('fieldInput')
  const questionField = `[data-question-scroll] :is(${customRow},${customBlock}):has(textarea${fieldInput})`
  const editor = `:is(${inlineEditor},${questionField}):not(:where(.dss-terminal *,[data-plugin]:not([data-plugin^="@deepseek-ai/"]) *))`
  const primary = `${card} button${host?.part('InputBar.primary') ?? local('primary')}`
  const toolRow = `${card} ${host?.part('InputBar.row') ?? local('row')}`
  const leading = `${host?.part('HeaderLeadingControls.controls') ?? local('controls')}:has(button[data-sidebar-opener])`
  const modes = host?.part('InputBar.modes') ?? local('modes')
  const addButton = host?.part('InputBar.add') ?? local('add')
  const lockedPermission = `${toolRow} ${modes} button${host?.part('PermissionSelect.trigger') ?? '._86kJGG_trigger'}:disabled`
  const whaleCompactToolbarBindings: SurfaceBindings = {
    'label.disabled': `${lockedPermission}, ${lockedPermission} > ${host?.part('PermissionSelect.chevron') ?? '._86kJGG_chevron'}`,
    'size.touch': primary,
    'size.compact': `${toolRow}, ${header}, ${leading}`,
    'size.control': [
      `${toolRow} ${host?.part('InputBar.tools') ?? local('tools')} button${addButton}`,
      `${toolRow} ${modes} button${host?.part('PermissionSelect.trigger') ?? local('trigger')}:has(> ${host?.part('PermissionSelect.triggerIcon') ?? local('triggerIcon')})`,
      `${toolRow} ${modes} button${host?.part('PlanModeControl.chip') ?? local('chip')}`,
      `${toolRow} ${host?.part('ModelSelect.root') ?? '._9r0rkG_root'} > button${host?.part('ModelSelect.trigger') ?? '._9r0rkG_trigger'}`,
      `${leading} button${host?.part('HeaderLeadingControls.iconButton') ?? local('iconButton')}`,
      // 当前基线未确认顶栏菜单及任务计数按钮，保留独立的右栏和提醒入口。
      `${header} button${host?.part() ?? local('headerMenuButton')}`,
      `${header} button:is([data-sidebar-right-expand],[data-schedule-reminder-entry])`,
      `${header} ${host?.part('ConversationRoot.headerActions') ?? local('headerActions')} button${host?.part() ?? local('trigger')}:has(> :is([data-job-count],[data-subagent-count]))`
    ].join(', ')
  }
  // A stop square can occupy the primary seat while a request is interruptible, even when there is no
  // send in flight. Shape alone does not establish a running call. Use the Host's affirmative signals.
  const actualActivity = `${content}:has([data-chat-flow] :is(div[data-streaming], [data-tool][data-state="running"], [data-variant="think"][data-state="running"]))`
  const suggestions = '[data-composer-overlay] [data-menu-material]:is([role="listbox"], :has([role="listbox"]))'
  const option = '[data-composer-overlay] [role="listbox"] [role="option"]'
  const dockTab = `[data-dockkit-strip] [data-dockkit-tab][role="tab"]:not([data-dockkit-tab-quiet],${host?.part('Dockkit.tabQuiet') ?? local('tabQuiet')})`
  const dockActive = `:is([aria-selected="true"], :not([aria-selected])${host?.part('Dockkit.tabActive') ?? local('tabActive')})`
  const guideRoot = '[data-sidebar-right-guide]'
  const guideCell = `${guideRoot} > div${host?.part('GuideBody.entryCell') ?? local('entryCell')}`
  const moreAnchor = `${guideRoot} > span${host?.part('GuideBody.moreAnchor') ?? local('moreAnchor')}`
  const guide = `${guideRoot} button[data-sidebar-right-guide-entry]`
  // rc.5 TerminalGuide and GuideBody: the shell launcher is a split card; More is the menu's anchor button.
  const terminalGuide = `${guideRoot} div[data-sidebar-right-guide-entry="terminal"]`
  const expandedMenu = '[aria-haspopup="menu"][aria-expanded="true"]'
  const terminalText = host?.part('TerminalGuide.text') ?? local('text')
  const terminalTitle = host?.part('TerminalGuide.titleRow') ?? local('titleRow')
  const terminalMenu = host?.part('TerminalGuide.menu') ?? local('menu')
  const terminalTrigger = host?.part('TerminalGuide.trigger') ?? local('trigger')
  const terminalShellTrigger = `> span${terminalText} > span${terminalTitle} > span${terminalMenu} > button${terminalTrigger}${expandedMenu}`
  const guideEntry = host?.part('GuideBody.entry') ?? local('entry')
  const moreGuide = `${moreAnchor} > button${guideEntry}[aria-haspopup="menu"][aria-expanded]:not([data-sidebar-right-guide-entry])`
  // Cards in an entryCell come through renderSlot; the slot outlet is not the card box.
  const nativeGuideButton = `${guideCell} button${guideEntry}`
  const nativeTerminalGuide = `${guideCell} div${host?.part('TerminalGuide.entry') ?? local('entry')}[data-sidebar-right-guide-entry="terminal"]`
  const guideCards = [guide, terminalGuide, moreGuide]
  // Portal focus leaves the card subtree, but the owning trigger still declares its menu open.
  const activeGuideCards = [
    `${guide}:is(:hover, :focus-visible)`,
    `${terminalGuide}:is(:hover, :focus-within, :has(${terminalShellTrigger}))`,
    `${moreGuide}:is(:hover, :focus-visible, [aria-expanded="true"])`
  ]
  const guideParts = (cards: readonly string[], suffix = '') => cards.map((card) => card + suffix).join(', ')
  const file = '[data-sidebar-right-panel] [data-files-entry] > div:has(> button)'

  const whaleConversationBindings = {
    'chat.palette': ':scope',
    'chat.header': header,
    'chat.header-title': `${header} ${host?.part('ConversationRoot.titleRow') ?? local('titleRow')} nav ${host?.part('ConversationRoot.crumb') ?? local('crumb')}`,
    'chat.header-utilities': `${header} ${host?.part('ConversationRoot.headerUtilities') ?? local('headerUtilities')}`,
    'chat.tab-active': `${tab}[aria-selected="true"]`,
    'chat.tab-line': `${tab}[aria-selected="true"]::after`,
    'chat.to-bottom': `div${toBottomSlot} > button${toBottom}[type="button"][aria-label]`,

    'chat.user-turn': user,
    'chat.user-tick': `${user}::before`,
    'chat.user-bubble': `${user} ${userBubble}, ${pendingBubble}`,
    'chat.reply-bubble': `${flow} [data-question-reply] > div:first-child > div${host?.part('QuestionReplyView.bubble') ?? local('bubble')}`,
    'chat.pending-bubble': pendingBubble,
    'chat.prose': `${markdown}:not([data-tool] *, [data-variant="think"] *)`,
    'chat.streaming': liveAnswer,
    'chat.process-row': processRow,
    // Only a last top-level prose paragraph of the last MarkdownText block gets a cursor. Never append
    // to a live editor; code/image/table tails and empty/unknown content keep their native rendering.
    'chat.answer-cursor': `${liveAnswer} > ${answerBody} > ${markdownClass}:last-child > p:last-child::after`,
    'chat.reasoning': `${thinking}[data-expanded] ${host?.part('ReasoningRow.thinkBody') ?? local('thinkBody')}`,
    'chat.reasoning-active': `${liveThinking}${outsideProcess} [data-disclosure-header]`,
    'chat.tool-running': `${tool}[data-state="running"] > [data-disclosure-header], ${tool}[data-state="running"] > * > [data-disclosure-header]`,
    'chat.code-block': `${fence} pre, ${markdown} pre:not(.md-code-block *)`,
    'chat.code-text': `${fence} pre code, ${markdown} pre:not(.md-code-block *) code`,
    'chat.inline-code': `${markdown} :not(pre) > code:not(pre *, .md-code-block *)`,
    'chat.monospace': `${markdown} :is(code, pre, kbd, samp)`,

    'chat.composer-seat': `${main} ${seat}:has(${card}):not(:has([data-conversation-composer-overlay]))`,
    'chat.composer': card,
    'chat.composer-open': composerViewportOverlay(whaleViewportFixed),
    'chat.composer-picker': `${card}${host?.part('InputBar.cardWorkspaceTrigger') ?? local('cardWorkspaceTrigger')}`,
    'chat.composer-focus': `${card}:focus-within`,
    'chat.composer-active': `${actualActivity} ${card}, ${card}:has([data-sending])`,
    'chat.composer-aligned': `${main} ${seat} :is([data-testid="todo-panel"], [data-goal-bar])`,
    'chat.draft': `${card} [contenteditable="true"][role="textbox"]`,
    'chat.editor': editor,
    'chat.editor-focus': `${editor}:focus-within`,
    'chat.question-card': '[data-question-key] > section',
    'chat.question-choice': '[data-question-scroll] [data-option-row] > button[aria-checked="true"]',
    'chat.composer-add': `${card} button${addButton}`,
    'chat.send': primary,
    'chat.send-pressed': `${primary}:not(:disabled):active`,
    'chat.send-ripple': `${primary}:not(:disabled):active::after`,
    'chat.suggestions': suggestions,
    'chat.suggestion-scroll': `${suggestions} [role="listbox"], [data-composer-overlay] [role="listbox"]`,
    'chat.option': option,
    'chat.option-hover-child': `${option}:hover > :not(button, [role="button"])`,
    'chat.option-idle': `${option}[aria-selected="false"], ${option}[aria-selected="false"]:hover`,
    'chat.option-active': `${option}[aria-selected="true"]`,
    'chat.option-line': `${option}[aria-selected="true"]::after`,

    // TabPanel's quiet lone chip and its slot/insertion caret are not navigation buttons to decorate.
    'dock.tab': dockTab,
    'dock.tab-hover': `${dockTab}:hover:not(${dockActive})`,
    'dock.tab-active': `${dockTab}${dockActive}`,
    'dock.tab-title-active': `${dockTab}${dockActive} > :is([data-dockkit-tab-title],${host?.part('Dockkit.tabTitle') ?? local('tabTitle')})`,
    'dock.tab-line': `${dockTab}${dockActive}::after`,
    'dock.guide-entry': guideParts(guideCards),
    'dock.guide-corners': guideParts(guideCards, '::before'),
    'dock.guide-hover': guideParts(activeGuideCards),
    'dock.guide-hover-corners': guideParts(activeGuideCards, '::before'),
    'dock.guide-line': guideParts(activeGuideCards, '::after'),
    'dock.guide-column': `${guideCell}, ${moreAnchor}`,
    'dock.guide-box': `${nativeGuideButton}[data-sidebar-right-guide-entry], ${nativeTerminalGuide}, ${moreGuide}`,
    'dock.guide-terminal-launch': `${terminalGuide} > button${host?.part('TerminalGuide.main') ?? local('main')}`,
    'dock.file': file,
    'dock.file-hover': `${file}:is(:hover, :focus-within)`,
    'dock.file-hover-label': `${file} > button:hover > ${host?.part('FileTree.name') ?? local('name')}`,
    'dock.file-current': `${file}:has(> button[aria-current="true"])`,
    'dock.file-line': `${file}:is(:hover, :focus-within, :has(> button[aria-current="true"]))::after`,

    'chat.process-tree.row': treeRail,
    'chat.process-tree.direct': `${treeScope} ${treeContent} > ${treeDirect}`,
    'chat.process-tree.subcalls': `${treeScope} ${treeCalls}`,
    'chat.process-tree.rail': `${treeRail}::before`,
    'chat.process-tree.echo': `${treeScope} ${treeContent} > ${treeDirect}::after`,
    'chat.process-tree.branch': `${treeScope} ${treeCalls} > ${treeNested}::after`,
    'chat.process-tree.junction': `${treeScope} ${treeJunction}`,
    'chat.process-tree.junction-elbow': `${treeScope} ${treeJunction}::before`
  } as const satisfies SurfaceBindings

  return {
    whaleConversationBindings: host?.bindings(whaleConversationBindings) ?? whaleConversationBindings,
    whaleCompactToolbarBindings: host?.bindings(whaleCompactToolbarBindings) ?? whaleCompactToolbarBindings,
    whaleTreeEdgeBindings,
    dockTab: host?.selector(dockTab) ?? dockTab
  }
}

export const { whaleConversationBindings, whaleCompactToolbarBindings, dockTab } = createWhaleConversation()

// Only the adapter spells DSH's private variables. Keep button disabled opacity, sending spinner,
// diff gutters and numbered-code wrapping; Shiki's !important background reads the projected value.
export const whaleConversationProjection: readonly SurfaceRule[] = [
  { part: 'chat.process-tree.row', css: '--dss-chat-tree-font-delta:var(--dsh-content-font-delta,0px);' },
  { part: 'chat.process-tree.direct', css: '--dss-chat-tree-gap:var(--dsh-chat-flow-gap,4px);' },
  // Fold ToolCallTree's margin and border into one halved offset so layout and the elbow use the same origin.
  { part: 'chat.process-tree.subcalls', css: '--dss-chat-tree-gap:4px; --dss-chat-tree-subcall-shift:16px;' },
  { part: 'chat.composer-aligned', css: '--dsh-composer-dock-inset:var(--dss-chat-dock-inset);' },
  {
    part: 'chat.send',
    css: '--dsw-alias-button-info-fill:var(--dss-chat-send-fill);--dsw-alias-button-info-hover:var(--dss-chat-send-hover);--dsw-alias-label-on-color:var(--dss-chat-send-ink);'
  },
  { part: 'chat.code-block', css: '--dsl-code-block-background:var(--dss-chat-code-fill);' },
  { part: 'dock.guide-column', css: 'box-sizing:border-box; width:100%; max-width:380px;' },
  { part: 'dock.guide-box', css: 'box-sizing:border-box; width:100%; max-width:100%;' },
  // Only the full-card launch overlay yields its hover fill to the shell. Press and focus stay native.
  { part: 'dock.guide-terminal-launch', css: '--dsw-alias-interactive-bg-hover:transparent;' }
]
