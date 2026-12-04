import {
  assistantWideTableParts,
  renderApprovalActions,
  renderApprovalCard,
  renderApprovalWarning,
  renderAssistantMessage,
  renderAttachmentDropOverlay,
  renderAttachmentFileCard,
  renderAttachmentRail,
  renderAttachmentRemove,
  renderAttachmentThumbnail,
  renderButton,
  renderCodeBody,
  renderCommandOption,
  renderCommandPopup,
  renderCommandSearch,
  renderCommandStatus,
  renderCommandTrigger,
  renderComposerEditor,
  renderComposerFrame,
  renderComposerPrimaryAction,
  renderContextInjectionRow,
  renderContextMeter,
  renderContextMeterDetail,
  renderConversationReferenceChip,
  renderConversationStatistic,
  renderFeedbackVote,
  renderImageLightbox,
  renderInput,
  renderInputSuggestionSurface,
  renderMarkdown,
  renderMarkdownTable,
  renderMenu,
  renderMenuItem,
  renderMessageAction,
  renderMessageFeedbackContent,
  renderMessageFlow,
  renderMessageHistory,
  renderMessageImage,
  renderMessageImageGallery,
  renderMessageTime,
  renderModal,
  renderModelPickerSearch,
  renderModelPickerTrigger,
  renderQuestionChoice,
  renderQuestionCustomAnswer,
  renderQuestionDisclosure,
  renderQuestionFooter,
  renderQuestionLongOption,
  renderQuestionPager,
  renderQuestionPanel,
  renderQuestionPrompt,
  renderQuestionReply,
  renderQuestionReview,
  renderQuestionTimer,
  renderReasoningRow,
  renderRiskConfirmation,
  renderSecretText,
  renderSwitch,
  renderToast,
  renderTooltip,
  renderTurnNavigator,
  renderTurnNotice,
  renderTurnRetry,
  renderUploadProgress,
  renderUserMessage,
  renderConversationJobOutput,
  renderConversationJobRow,
  renderConversationJobs,
  renderConversationTodo,
  renderGoalBar,
  renderPlanExitChip,
  renderPlanPreview,
  renderPlanReview,
  renderPlanReviewPreviewAction,
  renderQueueAction,
  renderQueueDock,
  renderQueueRow,
  renderTeamBoard,
  renderTeamDisableContent,
  renderTeamModeRow,
  renderTeamTask,
  renderWorkflowMember,
  renderWorkflowRun,
  renderWorkflowStage,
  renderAttachmentRejection,
  renderConversationFeedbackResult,
  renderConversationModelGroup,
  renderConversationModelMenu,
  renderConversationModelStatus,
  renderConversationPermissionSelector,
  renderConversationQuoteAction,
  renderConversationQuoteNode,
  renderConversationQuotePreview,
  renderConversationSuggestionListbox
} from '../../packages/ui/preview/preview.ts'
import type { GalleryCard, GalleryExample, GalleryMigrationMark, GalleryPack } from './gallery-types.ts'

const sectionInput = '会话与输入'
const sectionWork = '审批与协作'
const refs = (...parts: string[]) => parts.map((part) => `conversation.${part}`)
const sample = (
  title: string,
  evidence: string,
  markup: string,
  parts: string[],
  kind: GalleryExample['kind'] = 'interactive',
  migration?: readonly GalleryMigrationMark[]
): GalleryExample => ({
  title,
  evidence,
  markup: `<div class="gallery-conv">${markup}</div>`,
  kind,
  refs: parts,
  migration
})
const close = '<button type="button" data-close-dialog autofocus>关闭</button>'
const dialog = (name: string, title: string, body: string, actions = close) => `<dialog class="gallery-conv-dialog" data-dialog="${name}" aria-label="${title}">
  <h1>${title}</h1>${body}<div class="gallery-conv-actions">${actions}</div></dialog>`
const open = (name: string, label: string, cls = '') => `<button type="button"${cls ? ` class="${cls}"` : ''} data-open="${name}">${label}</button>`
const action = (label: string, result: string, extra = '') => `<button type="button" data-result-text="${result}"${extra ? ` ${extra}` : ''}>${label}</button>`
const choose = (key: string, label: string, pressed = false) => `<button type="button" data-select="${key}" aria-pressed="${pressed}">${label}</button>`
const panel = (key: string, markup: string, active = false) => `<div data-panel="${key}"${active ? '' : ' hidden'}>${markup}</div>`
const modelSelector = (id: string, label: string, model: string, effort: string | undefined, body: string) => `
  <div class="gallery-conv-model-picker">
    ${renderModelPickerTrigger({ model, effort, label, controls: id })}
    ${renderConversationModelMenu({ id, label, content: body })}
    <script>
    (function setupGalleryModelSelector() {
      const picker = document.currentScript.parentElement
      const trigger = picker.querySelector('[aria-expanded]')
      const menu = trigger.nextElementSibling
      function setExpanded(expanded) {
        trigger.setAttribute('aria-expanded', String(expanded))
        menu.hidden = !expanded
        const start = menu.querySelector('[data-panel]:not([hidden]) input:is([type="search"], :checked)') || menu
        if (expanded) start.focus()
        else trigger.focus()
      }
      trigger.addEventListener('click', () => { setExpanded(menu.hidden) })
      const search = menu.querySelector('input[data-local-filter]')
      if (search) menu.querySelector('[data-model-search-clear]')?.addEventListener('click', () => {
        search.value = ''
        search.focus()
        search.dispatchEvent(new Event('input', { bubbles: true }))
      })
      picker.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.isComposing || menu.hidden) return
        event.preventDefault()
        setExpanded(false)
      })
      menu.addEventListener('change', event => {
        const option = event.target
        if (!option.matches('input[data-model-value]:checked')) return
        const label = trigger.querySelector('[data-model-label="' + option.dataset.modelValue + '"]')
        if (label) label.textContent = option.value
      })
    })()
    </script>
  </div>`
const result = '<p class="gallery-conv-result" data-result role="status"></p>'
const nativeButton = (label: string, variant: 'outline' | 'primary' | 'ghost', attrs: string, extra = '') =>
  `<button type="button" class="dsh-button dsh-button-${variant}${extra ? ` ${extra}` : ''}" ${attrs}>${label}</button>`
const warningIcon = (size: number) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M7 2.7a1.15 1.15 0 0 1 2 0l5.4 9.4a1.15 1.15 0 0 1-1 1.7H2.6a1.15 1.15 0 0 1-1-1.7z" stroke-linejoin="round"/><path d="M8 6v3m0 2v.2" stroke-linecap="round"/></svg>`
const editIcon =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 7.5-7.5 3 3L6 13H3zm6-6 3 3"/></svg>'
const teamDisableDescription = '团队模式停用后，不再展示该团队的任务看板。'
const teamDisableSnapshot = `
  <div class="dsh-modal dsh-modal-warning dsh-modal-static"><div class="dsh-modal-content">
    <header class="dsh-modal-header"><h4 class="dsh-modal-title"><span class="dsh-modal-warning-icon">${warningIcon(16)}</span>停用团队模式？</h4>
      <span class="dsh-modal-close" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8"/></svg></span></header>
    <div class="dsh-modal-body">${renderTeamDisableContent(teamDisableDescription)}</div></div>
    <footer class="dsh-modal-footer">${renderButton({ label: '取消', variant: 'outline', disabled: true })}${renderButton({ label: '停用', variant: 'primary', disabled: true })}</footer></div>`
const approvalActions = (busy = false) =>
  renderApprovalActions({
    reject: '拒绝',
    allowOnce: '允许一次',
    rejectResult: '模拟：已拒绝此工具请求。',
    allowResult: '模拟：已允许一次；未调用工具。',
    busy
  })
const planReviewSummary = { banner: '计划待审核', title: '整理示例资料', description: '先核对术语，再给出可浏览的目录。' }
const planReviewActions = (busy = false) => `
  ${nativeButton(`${editIcon}讨论`, 'outline', busy ? 'disabled' : 'data-result-text="模拟：已选择讨论；未发起会话。"')}
  ${renderButton({ label: '批准', variant: 'primary', disabled: busy, resultText: busy ? undefined : '模拟：已批准示例计划；未执行计划。' })}`
const spinner = '<span class="gallery-conv-spinner" aria-hidden="true"></span>'
const longQuestion =
  '你想先审阅哪部分？如果先读目录，请从摘要和用点对照开始；如果先读附录，请先按状态分组核对说明，再选出要讨论的条目。也可以先看各个用点的边界，标出分组和条目说明不一致的位置，再决定下一步。'
const quoteCopy = { label: '引用用户', text: '请先指出两处边界。' }
const planBody = `<h4>整理示例资料</h4><p>先核对术语，再给出可浏览的目录。</p>
  <ol><li>标记重复条目和独立用点。</li><li>按业务范围重排目录。</li><li>整理未验证的事项。</li></ol>`
const landscape = `<svg viewBox="0 0 192 108" aria-hidden="true" focusable="false">
  <rect width="192" height="108" fill="#c4d7eb"/><circle cx="139" cy="31" r="15" fill="#faf0bc"/>
  <path fill="#7898a6" d="M0 95 47 49 89 81 126 53 192 98v10H0z"/><path fill="#436c75" d="M0 104 61 70l58 38H0z"/>
</svg>`
const landscapeTile = landscape.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ')
const tintLandscape = (image: string) => image.replace('<svg ', '<svg class="gallery-conv-tint" ')
const messageMark = (
  line: number,
  part: string,
  exported: keyof typeof import('../../packages/ui/preview/preview.ts'),
  status: 'library' | 'reuse' = 'library'
): GalleryMigrationMark => ({ ref: `版本清单会话与右栏.md#L${line}/conversation.${part}`, status, library: { export: exported } })
const flowTurns = [
  { prompt: '请整理这两项资料。', process: '◌ 已核对示例目录', response: '<p>已整理为「说明」和「样例」两组。</p>' },
  { prompt: '给我一条后续建议。', response: '<p>建议先补充用点出处。</p>' }
]
const meterDetail = {
  heading: '上下文已用',
  percent: '48%',
  total: '~48K / 100K',
  segments: [
    { kind: 'system', width: 12, label: '系统提示', value: '~12K' },
    { kind: 'tools', width: 8, label: '工具', value: '~8K' },
    { kind: 'messages', width: 28, label: '对话', value: '~28K' }
  ]
} as const
const imageLightbox = (name: string, title: string, toned = false) =>
  renderImageLightbox({
    name,
    title,
    closeLabel: '关闭',
    image: toned ? tintLandscape(landscape) : landscape
  })
const messageClose = nativeButton('关闭', 'outline', 'data-close-dialog autofocus')
const card = (id: string, title: string, keywords: string, ...examples: GalleryExample[]): GalleryCard => ({
  id: `conv-${id}`,
  title,
  section: sectionInput,
  keywords,
  examples
})
const workCard = (id: string, title: string, keywords: string, ...examples: GalleryExample[]): GalleryCard => ({
  id: `conv-${id}`,
  title,
  section: sectionWork,
  keywords,
  examples
})

const inputCards = [
  card(
    'message-flow',
    '消息流',
    'ChatView 聊天 正文 分组 回合 历史',
    sample(
      '消息分组与输入区收折',
      '随包 ChatView.tsx:231–299、ChatView.module.css:84–165、249–257。试切换输入区状态；不加载历史或模拟虚拟滚动。',
      `
      <div class="gallery-conv-actions">${choose('regular', '输入区展开', true)}${choose('compact', '输入区折叠')}</div>
      ${panel(
        'regular',
        `${renderMessageFlow({ turns: flowTurns, label: '会话消息流' })}
        <div class="gallery-conv-composer-seat">输入区 · 已展开</div>`,
        true
      )}
      ${panel(
        'compact',
        `${renderMessageFlow({ turns: flowTurns, label: '输入区折叠后的消息流', compact: true })}
        <div class="gallery-conv-composer-seat gallery-conv-compact-seat">输入区 · 已折叠</div>`
      )}
    `,
      refs('message-flow'),
      'interactive',
      [messageMark(15, 'message-flow', 'renderMessageFlow')]
    ),
    sample(
      '聊天流顶部的旧历史重试',
      '随包 ChatView.tsx:247–273、ChatView.module.css:212–216、319–353；首次打开的加载提示和红字失败，不是较早消息的同位按钮。只切换合成快照，保留较早消息的重试入口，不暗示侧轨失败会传播。',
      `
      <div class="gallery-conv-actions" data-demo-controls role="group" aria-label="消息历史演示状态">
        ${choose('older-error', '较早消息失败', true)}${choose('older-more', '还有较早消息')}${choose('older-loading', '较早消息加载')}
        ${choose('older-processing', '整理历史')}${choose('older-start', '历史起点')}${choose('opening', '初次加载')}${choose('open-error', '初次打开失败')}</div>
      ${[
        ['older-error', renderMessageHistory({ label: '重试加载较早消息', resultText: '模拟：旧历史重试入口已触发，未读取会话。' })],
        ['older-more', renderMessageHistory({ label: '加载较早消息', resultText: '演示：没有读取实际历史。' })],
        ['older-loading', renderMessageHistory({ label: '正在加载较早消息…', busy: true })],
        ['older-processing', renderMessageHistory({ label: '正在整理较早消息…' })],
        ['older-start', '<div class="dsh-conv-history"><button type="button" disabled>已到历史起点</button></div>'],
        ['opening', '<p class="gallery-conv-history-opening">正在加载会话历史…</p>'],
        ['open-error', '<p class="gallery-conv-history-open-error">无法打开会话历史：合成示例不可用。</p>']
      ]
        .map(([state, older]) =>
          panel(
            state,
            renderMessageFlow({ label: '会话历史', older, turns: state.startsWith('older-') ? [{ prompt: '以上是最近一回合。' }] : [] }),
            state === 'older-error'
          )
        )
        .join('')}${result}
    `,
      refs('message-flow'),
      'interactive',
      [messageMark(15, 'message-flow', 'renderMessageHistory')]
    )
  ),
  card(
    'user-message',
    '用户消息',
    'MessageItem UserMessageBubble 气泡 发送回显 批次',
    sample(
      '普通、待引导、本地回显与批次起始',
      '随包 MessageItem.tsx:179–234、244–356，ChatView.module.css:141–165。待引导与普通消息共用内容工厂，区别在排布和外侧状态；本地回显标记本身不可见。',
      `
      <div class="gallery-conv-message-examples">
        <span>普通</span>${renderUserMessage('请概述这份资料。')}
        <span>待发送引导</span>${renderUserMessage('再列出遗漏项。', { pending: true, actions: '◷' })}
        <span>本地提交回显</span>${renderUserMessage('补上一段摘要。', { echo: true })}
        <span>同一批次</span><div class="gallery-conv-batch">${renderUserMessage('批次起始 · 先整理正文。', { batchStart: true })}${renderUserMessage('然后归并附录。')}</div>
      </div>`,
      refs('user-message.bubble'),
      'static',
      [messageMark(16, 'user-message.bubble', 'renderUserMessage')]
    ),
    sample(
      '气泡外的操作位',
      '随包 MessageItem.tsx:179–234，MessageIconActions.module.css:43–103；气泡外操作在悬停或焦点进入时显露。',
      `
      ${renderUserMessage('这是可查看操作区的用户消息。', {
        actions: renderMessageAction({
          kind: 'copy',
          label: '复制',
          resultText: '模拟：已复制这条示例消息（未写入剪贴板）。'
        })
      })}${result}`,
      refs('user-message.actions'),
      'interactive',
      [messageMark(17, 'user-message.actions', 'renderUserMessage')]
    )
  ),
  card(
    'assistant-message',
    '助手正文与中断',
    'AssistantMarkdown Markdown 流式 宽表',
    sample(
      '流式、结束、未知内容回退',
      '随包 AssistantMarkdown.tsx:69–155、AssistantMarkdown.module.css:9–81。有内容才画；仅工具头且无可见内容不补空壳。',
      `
      <div class="gallery-conv-stack">
        ${renderAssistantMessage({ body: `<span class="gallery-conv-muted">流式</span>${renderMarkdown(`<p>第一组共收录两项${spinner}</p>`)}` })}
        ${renderAssistantMessage({ body: `<span class="gallery-conv-muted">已结束</span>${renderMarkdown('<p>正文和附录已分别归档。</p>')}` })}
        ${renderAssistantMessage({ body: `<span class="gallery-conv-muted">未知内容回退</span>${renderCodeBody('{"type":"sample","text":"未识别内容"}')}` })}
      </div>`,
      refs('assistant-message.body'),
      'static',
      [messageMark(18, 'assistant-message.body', 'renderAssistantMessage')]
    ),
    sample(
      '连续图片合并为一段',
      '随包 AssistantMarkdown.tsx:69–155；只示意正文中连续图片的合组，图片用点的变体另见消息图片卡。',
      renderAssistantMessage({
        body: `${renderMarkdown('<p>两张对照图见下：</p>')}${renderMessageImageGallery([
          renderMessageImage({ variant: 'tile', state: 'ready', label: '合成山景一', image: landscapeTile }),
          renderMessageImage({ variant: 'tile', state: 'ready', label: '合成山景二', image: tintLandscape(landscapeTile) })
        ])}${renderMarkdown('<p>两图属于同一段响应。</p>')}`
      }),
      refs('assistant-message.body'),
      'static',
      [messageMark(18, 'assistant-message.body', 'renderAssistantMessage')]
    ),
    sample(
      '中断提示独立于回合错误',
      '随包 AssistantMarkdown.tsx:69–155 与 CSS:9–81；中断徽条为内部悬停底与次文，不用红色回合错误行。',
      renderAssistantMessage({ body: renderMarkdown('<p>已核对第一个示例……</p>'), interruption: '▮ 回复已中断' }),
      refs('assistant-message.interrupted'),
      'static',
      [messageMark(19, 'assistant-message.interrupted', 'renderAssistantMessage')]
    ),
    sample(
      '宽表跨消息列与横向滚动',
      '随包 AssistantMarkdown.module.css:9–81，盘点 65–66；表头和单元格仍由共用 Markdown 承载。',
      `
      <div class="${assistantWideTableParts.transcript}">${renderAssistantMessage({
        body: renderMarkdown(`以下是各阶段对照：
        ${renderMarkdownTable(
          `<table><caption>阶段对照（示例）</caption><thead><tr><th scope="col">整理阶段</th><th scope="col">负责目录</th>
          <th scope="col">样例输入</th><th scope="col">预期交付方式</th><th scope="col">暂不处理的范围</th></tr></thead>
          <tbody><tr><th scope="row">索引整理</th><td>说明目录</td><td>示例条目</td><td>离线摘要</td><td>实时同步</td></tr></tbody></table>`,
          '助手宽表，可横向滚动',
          assistantWideTableParts.table
        )} `)
      })}</div>`,
      refs('assistant-message.table-wrap'),
      'interactive',
      [messageMark(20, 'assistant-message.table-wrap', 'assistantWideTableParts')]
    )
  ),
  card(
    'message-image',
    '消息图片',
    'MessageImage ImageLightbox 单图 画廊 缩略 反馈',
    sample(
      '单图、64px 拼图与 48px 列表缩略图',
      '随包 MessageImage.tsx、MessageImage.module.css:18–106；就绪项打开灯箱，本例图形为合成矢量图，不取本地文件。',
      `
      <div class="gallery-conv-stack"><p>单图</p>${renderMessageImage({
        variant: 'single',
        state: 'ready',
        label: '查看合成山景',
        image: landscape,
        open: 'single-image'
      })}<p>连续图片 · 64px</p>${renderMessageImageGallery([
        renderMessageImage({ variant: 'tile', state: 'ready', label: '查看合成山景一', image: landscapeTile, open: 'single-image' }),
        renderMessageImage({ variant: 'tile', state: 'ready', label: '查看合成山景二', image: tintLandscape(landscapeTile), open: 'second-image' })
      ])}<div class="gallery-conv-actions">${renderMessageImage({
        variant: 'thumbnail',
        state: 'ready',
        label: '查看列表缩略图',
        image: landscape,
        open: 'single-image'
      })}<span>列表缩略图 · 48px</span></div></div>
      ${imageLightbox('single-image', '合成山景')}${imageLightbox('second-image', '合成山景二', true)}`,
      refs('message-image.gallery'),
      'interactive',
      [messageMark(21, 'message-image.gallery', 'renderMessageImage')]
    ),
    sample(
      '加载、失败重试、就绪',
      '随包 MessageImage.tsx、CSS:18–106；缩略图用旋转／重试图标，其余可用文字。重试只切换合成分支，就绪复用灯箱。',
      `
      <div class="gallery-conv-actions">${renderMessageImage({ variant: 'thumbnail', state: 'loading', label: '缩略图正在加载' })}
        ${renderMessageImage({ variant: 'single', state: 'loading', label: '图片加载中…' })}</div>
      ${panel(
        'failed',
        `<div class="gallery-conv-actions">${renderMessageImage({ variant: 'thumbnail', state: 'failed', label: '重试加载缩略图', retry: 'ready' })}
        ${renderMessageImage({ variant: 'single', state: 'failed', label: '加载失败 · 重试', retry: 'ready' })}</div>`,
        true
      )}
      ${panel(
        'ready',
        `<div class="gallery-conv-actions">${renderMessageImage({
          variant: 'single',
          state: 'ready',
          label: '查看就绪图片',
          image: landscape,
          open: 'ready-image'
        })}${choose('failed', '重置合成失败态')}</div>`
      )}
      ${imageLightbox('ready-image', '就绪图片')}`,
      refs('message-image.feedback'),
      'interactive',
      [messageMark(22, 'message-image.feedback', 'renderMessageImage')]
    )
  ),
  card(
    'reasoning',
    '思考行',
    'ReasoningRow 摘要 运行 结束',
    sample(
      '运行／结束、展开／收起',
      '随包 ReasoningRow.tsx:49–104、CSS:1–42；收起摘要为可选显示，展开头随正文滚动区贴顶。',
      `
      <div class="gallery-conv-reason-scroll">${renderReasoningRow({
        title: '思考中',
        running: true,
        summary: '正在区分用点',
        body: '<p>先按所在区域分组。</p><p>再比较触发与反馈是否真的相同。</p><p>最后列出独立用点。</p>'
      })}</div>
      ${renderReasoningRow({ title: '思考完成', summary: '已整理两种变体', body: '<p>先记录普通消息，再记录待发状态。</p>' })}
      ${renderReasoningRow({ title: '思考完成', body: '<p>此分支收起时不显示摘要。</p>' })}`,
      refs('reasoning.row'),
      'interactive',
      [messageMark(23, 'reasoning.row', 'renderReasoningRow')]
    )
  ),
  card(
    'turn-state',
    '回合重试、错误与令牌告警',
    'MessageItem 倒计时 token warning',
    sample(
      '重试倒计时与详情',
      '随包 MessageItem.tsx:65–160、CSS:192–306；静态倒数值，打开仅查看已合成的详细信息。',
      `
      ${renderTurnRetry('3 秒后重试 · 第 2 次', [
        ['原因', '示例服务暂不可用'],
        ['状态', '等待重试']
      ])}`,
      refs('turn.retry'),
      'interactive',
      [messageMark(24, 'turn.retry', 'renderTurnRetry')]
    ),
    sample(
      '回合错误',
      '随包 MessageItem.tsx:65–160、CSS:192–306；点与提示标题为错误色，说明为次文。',
      renderTurnNotice('error', '回合失败', '示例服务未能完成本次响应。'),
      refs('turn.error'),
      'static',
      [messageMark(25, 'turn.error', 'renderTurnNotice')]
    ),
    sample(
      '令牌上限告警',
      '随包 MessageItem.tsx:65–160、CSS:192–306；这是回合警告，不是 SVG 上下文占用率。',
      renderTurnNotice('warning', '已达到本回合的令牌上限', '回复可能不完整。'),
      refs('turn.token-warning'),
      'static',
      [messageMark(26, 'turn.token-warning', 'renderTurnNotice')]
    )
  ),
  card(
    'turn-navigation',
    '回合导航侧轨',
    'TurnNavigator 当前 预览 历史载入',
    sample(
      '切换当前回合与预览摘录',
      '固定源码 TurnNavigator.tsx、CSS:91–193，见会话映射核对第 18 行。历史载入中只取忙标；不虚构侧轨错误。',
      `
      ${renderTurnNavigator(
        '示例回合侧轨',
        [
          { key: 'past', label: '回合一，历史未加载', unloaded: true },
          { key: 'current', label: '回合二，当前', current: true },
          { key: 'preview', label: '预览回合三', preview: true },
          { key: 'loading', label: '回合四，历史载入中', busy: true }
        ],
        `${panel('past', '<p>较早的回合</p><p class="dsh-conv-rail-excerpt">未加载 · 不读取真实历史</p>')}
        ${panel('current', '<p>整理附件</p><p class="dsh-conv-rail-excerpt">已归档两项示例。</p>', true)}
        ${panel('preview', '<p>检查结果</p><p class="dsh-conv-rail-excerpt">预览 · 已核对所有示例。</p>')}
        ${panel('loading', `<p>较早的回合</p><p class="dsh-conv-rail-excerpt">${spinner} 历史载入中</p>`)}`
      )}
    `,
      refs('turn.navigator'),
      'interactive',
      [messageMark(27, 'turn.navigator', 'renderTurnNavigator')]
    )
  ),
  card(
    'context-injection',
    '上下文注入行',
    'ContextInjectionRow 召回 工具变更',
    sample(
      '普通注入、召回、多项与单项工具变化',
      '随包 ContextInjectionRow.tsx:20–91、ContextBody.tsx，.TMP/dsh-final-conversation.md:14；单项工具变化直接入标题。',
      `
      ${renderContextInjectionRow({ icon: '⊕', title: '上下文注入 · 目录说明', body: '<p>追加两条合成目录规则。</p>' })}
      ${renderContextInjectionRow({ icon: '↶', title: '会话召回 · 项目摘要', body: '<p>召回条目：演示文件已归档。</p>' })}
      ${renderContextInjectionRow({ icon: '◇', title: '工具变更 · 2 项', body: '<ul><li>添加：读取示例</li><li>移除：旧索引</li></ul>' })}
      ${renderContextInjectionRow({ icon: '◇', title: '工具变更 · 已移除旧清单' })}`,
      refs('context-injection.row'),
      'interactive',
      [messageMark(29, 'context-injection.row', 'renderContextInjectionRow')]
    )
  ),
  card(
    'usage',
    '回合用量与会话统计',
    'TurnUsagePanel StatsPills 令牌 活动 Pill',
    sample(
      '回合用量明细',
      '固定源码 TurnUsagePanel.tsx:41–110 与统计对话框 CSS；只使用本回合用量合成值。',
      renderConversationStatistic('▤ 5,240 tokens', {
        title: '本回合用量',
        headline: '5,240',
        rows: [
          ['输入', '4,000'],
          ['输出', '1,240'],
          ['推理', '380']
        ]
      }),
      refs('turn.usage-panel'),
      'interactive',
      [messageMark(30, 'turn.usage-panel', 'renderConversationStatistic')]
    ),
    sample(
      '会话活动有明细／静态值',
      '随包 StatsPills.tsx:178–325、CSS:13–53；无明细的读数只是文字。',
      `
      ${renderConversationStatistic('3 回合 · 7 步', {
        title: '会话活动',
        rows: [
          ['回合', '3'],
          ['步骤', '7']
        ]
      })}
      ${renderConversationStatistic('1 步')}`,
      refs('stats.activity-pill'),
      'interactive',
      [messageMark(31, 'stats.activity-pill', 'renderConversationStatistic')]
    ),
    sample(
      '会话用量有明细／静态值',
      '随包 StatsPills.tsx:178–325 与 stat-dialog.module.css；统计对象为整段会话，不是回合用量或上下文比例。',
      `
      ${renderConversationStatistic('18.4K tokens', {
        title: '会话用量',
        rows: [
          ['累计输入', '14.2K'],
          ['累计输出', '4.2K']
        ]
      })}
      ${renderConversationStatistic('640 tokens')}`,
      refs('stats.usage-pill'),
      'interactive',
      [messageMark(32, 'stats.usage-pill', 'renderConversationStatistic')]
    )
  ),
  card(
    'context-meter',
    '上下文计量',
    'ContextMeter SVG 环 百分比 分段 用量',
    sample(
      '展开环形计量明细',
      '随包 ContextMeter.tsx:56–80、102–173、CSS:14–175；业务明细可滚动，打开时同位读数提示停用，可按 Esc 或点外部关掉。读数为合成值；不复刻原生 portal 或视口避让。',
      `
      <div class="gallery-conv-meter-demo">${renderContextMeter(meterDetail, 48)}
        ${renderTooltip({ trigger: '', content: '上下文已用 48%', above: true })}</div>
      <script>
      (function setupGalleryContextMeter() {
        const demo = document.currentScript.previousElementSibling
        const meter = demo.querySelector('details')
        const summary = meter.querySelector('summary')
        summary.setAttribute('aria-label', '上下文已用 48%')
        summary.setAttribute('aria-haspopup', 'dialog')
        document.addEventListener('pointerdown', event => {
          if (meter.open && !demo.contains(event.target)) meter.open = false
        })
        summary.addEventListener('keydown', event => {
          if (meter.open && !event.isComposing && event.key === 'Escape') {
            event.preventDefault()
            meter.open = false
          }
        })
      })()
      </script>
      `,
      refs('context-meter.ring-track', 'context-meter.ring-fill', 'context-meter.percent', 'context-meter.detail', 'context-meter.segments'),
      'interactive',
      [
        messageMark(33, 'context-meter.ring-track', 'renderContextMeter'),
        messageMark(34, 'context-meter.ring-fill', 'renderContextMeter'),
        messageMark(35, 'context-meter.percent', 'renderContextMeter'),
        messageMark(36, 'context-meter.detail', 'renderContextMeterDetail'),
        messageMark(37, 'context-meter.segments', 'renderContextMeterDetail')
      ]
    ),
    sample(
      '零占用与无细分',
      '随包 ContextMeter.tsx:82–173；有零值轨道不留填段，无细分不画横轨；不示意实际计量。',
      `
      <div class="gallery-conv-stack">${renderContextMeterDetail({ percent: '0%', total: '~0 / 100K', segments: [] })}
        ${renderContextMeterDetail({ percent: '18%', total: '~18K / 100K' })}</div>
    `,
      refs('context-meter.detail', 'context-meter.segments'),
      'static',
      [messageMark(36, 'context-meter.detail', 'renderContextMeterDetail', 'reuse'), messageMark(37, 'context-meter.segments', 'renderContextMeterDetail')]
    )
  ),
  card(
    'message-actions',
    '消息操作',
    'MessageIconActions copy timestamp branch',
    sample(
      '复制与已复制',
      '随包 MessageIconActions.tsx:46–86、CSS:43–103；操作仅在当前示例切换文本和图标，不调用剪贴板。',
      `
      ${panel('copy', renderMessageAction({ kind: 'copy', label: '复制', select: 'copied', pressed: false }), true)}
      ${panel('copied', `${renderMessageAction({ kind: 'copied', label: '已复制 · 重置示例', select: 'copy', pressed: true })}<span>已复制 · 重置示例</span>`)}
    `,
      refs('message-action.copy'),
      'interactive',
      [messageMark(39, 'message-action.copy', 'renderMessageAction')]
    ),
    sample(
      '独立时间文本',
      '随包 MessageIconActions.tsx:46–86；时间不是复制提示或不可用原因。',
      renderMessageTime('14:08', '14:08'),
      refs('message-action.timestamp'),
      'static',
      [messageMark(40, 'message-action.timestamp', 'renderMessageTime')]
    ),
    sample(
      '分支键与不可用原因',
      '随包 MessageIconActions.tsx:46–86；不可用可有原因，非复制键状态。',
      `
      <div class="gallery-conv-actions">${renderMessageAction({ kind: 'branch', label: '从此处创建分支', resultText: '模拟：分支入口已触发；未创建会话。' })}
        ${renderMessageAction({ kind: 'branch', label: '分支不可用', reasonId: 'conv-branch-reason' })}
        <span class="gallery-conv-muted" id="conv-branch-reason">正在生成的回合暂不能创建分支。</span></div>${result}
    `,
      refs('message-action.branch'),
      'interactive',
      [messageMark(41, 'message-action.branch', 'renderMessageAction')]
    )
  ),
  card(
    'message-feedback',
    '助手消息反馈',
    'MessageFeedbackActions FeedbackDialog 赞 踩 Toast',
    sample(
      '赞／踩与忙碌、错误',
      '随包 MessageFeedbackActions.tsx:34–117，.TMP/dsh-final-conversation.md:17；投票选择和反馈正文为两处用点。',
      `
      <div class="gallery-conv-actions">${renderFeedbackVote({ kind: 'up', label: '赞', select: 'up' })}${renderFeedbackVote({ kind: 'down', label: '踩', select: 'down' })}</div>
      ${panel('up', '<p>模拟：已选赞。</p>')}${panel('down', '<p>模拟：已选踩。</p>')}
      <div class="gallery-conv-actions">${renderFeedbackVote({ kind: 'busy', label: '提交中' })}${renderFeedbackVote({ kind: 'failure', label: '反馈操作失败' })}</div>
    `,
      refs('message-feedback.vote'),
      'interactive',
      [messageMark(42, 'message-feedback.vote', 'renderFeedbackVote')]
    ),
    sample(
      '反馈分类、只读文本和弹层外结果',
      '随包 FeedbackDialog.tsx:66–125、CSS:17–90；成功和普通失败走弹层外 Toast。按钮只关闭合成弹层并切换本地结果，不提交反馈，也不复刻宿主锚点和计时。',
      `
      ${open('feedback', '补充这条反馈')}
      ${renderModal({
        name: 'feedback',
        title: '回复反馈',
        body: renderMessageFeedbackContent({
          name: 'gallery-conv-feedback',
          legend: '问题分类',
          categories: ['内容错误', '缺少信息', '其他'],
          label: '消息内容（只读）',
          text: '这是合成回复，不含真实会话内容。'
        }),
        actions: `<button type="button" class="dsh-button dsh-button-outline" data-close-dialog autofocus>取消</button>
        <button type="button" class="dsh-button dsh-button-primary" disabled aria-busy="true">${spinner} 提交中</button>
        <button type="button" class="dsh-button dsh-button-primary" data-close-dialog="模拟：反馈已提交">模拟提交</button>
        <button type="button" class="dsh-button dsh-button-outline" data-close-dialog="模拟：反馈提交失败">模拟失败</button>`
      })}
      ${renderConversationFeedbackResult({ message: '模拟：反馈已提交', kind: 'success', hidden: true })}
      ${renderConversationFeedbackResult({ message: '模拟：反馈提交失败', kind: 'failure', hidden: true })}
      <span class="dsh-conv-feedback-announcement" data-result role="status"></span>
      <script>
      (function setupGalleryFeedbackResult() {
        const example = document.currentScript.parentElement
        const dialog = example.querySelector('dialog[data-dialog="feedback"]')
        const outcomes = example.querySelectorAll('[data-feedback-result]')
        dialog.addEventListener('close', () => {
          if (!dialog.returnValue) return
          for (const outcome of outcomes) outcome.hidden = !outcome.textContent.includes(dialog.returnValue)
        })
        dialog.addEventListener('cancel', () => { dialog.returnValue = '' })
      })()
      </script>`,
      refs('message-feedback.dialog-content', 'message-feedback.result-notice'),
      'interactive',
      [
        messageMark(43, 'message-feedback.dialog-content', 'renderMessageFeedbackContent'),
        messageMark(44, 'message-feedback.result-notice', 'renderConversationFeedbackResult')
      ]
    ),
    sample(
      '成功与失败的弹层外通知',
      '随包 FeedbackDialog.tsx 反馈调用、原生盘点 140；失败不套成功图标的颜色，也不补 Modal。',
      `
      <div class="gallery-conv-stack">${renderToast({ message: '已提交反馈', icon: 'success' })}${renderToast({ message: '反馈提交失败', icon: 'ordinary' })}</div>
    `,
      refs('message-feedback.result-notice'),
      'static',
      [messageMark(44, 'message-feedback.result-notice', 'renderToast', 'reuse')]
    )
  ),
  card(
    'message-quotes',
    '消息选区与引用',
    'QuoteSelection QuotePreview ReferenceChip 选区',
    sample(
      '可引用选区的动作',
      '随包 QuoteSelection.tsx:11–27，.TMP/dsh-final-conversation.md:18；预先合成合格选区，只预览动作，不读取浏览器选区或判定会话权限。',
      `
      <div class="gallery-conv-selection"><p>建议先<mark>指出两处边界</mark>，再分别解释。</p>
        ${renderConversationQuoteAction({ label: '引用选区', resultText: '模拟：已将示例选区加入草稿；未修改会话。' })}</div>${result}
    `,
      refs('quote.selection-action'),
      'interactive',
      [messageMark(45, 'quote.selection-action', 'renderConversationQuoteAction')]
    ),
    sample(
      '已发送消息引用摘要',
      '随包 QuotedUserText.tsx:1–12；发送后的 QuotePreview 没有编辑器移除键。摘要结构见留存摘录，未对到主构建独立样式。',
      `
      <div class="gallery-conv-bubble">${renderConversationQuotePreview(quoteCopy)}<p>这两条分别是数据与权限的边界。</p></div>
    `,
      refs('quote.message-preview'),
      'static',
      [messageMark(46, 'quote.message-preview', 'renderConversationQuotePreview')]
    ),
    sample(
      '普通引用标签',
      '随包 ReferenceChip.tsx:23–33、ReferenceChip.module.css:3–24；合法／无效标签与引用摘要分列。',
      `
      <div class="gallery-conv-actions">${renderConversationReferenceChip('示例说明.md')}${renderConversationReferenceChip('无效引用', true)}</div>
    `,
      refs('reference.chip'),
      'static',
      [messageMark(47, 'reference.chip', 'renderConversationReferenceChip')]
    )
  ),
  card(
    'secret',
    '脱敏文本',
    'SecretText 遮罩 外框 焦点',
    sample(
      '行内外框、遮罩与按钮',
      '随包 SecretText.module.css:5–64。只揭示合成占位词，不证明真实内容读取范围或揭示权限。',
      `
      <div class="gallery-conv-secret-line">示例标记：
        ${panel('masked', renderSecretText('••••••••', { masked: true, select: 'reveal', label: '显示示例占位词' }), true)}
        ${panel('reveal', renderSecretText('蓝色纸片', { masked: false, select: 'masked', label: '遮罩示例占位词' }))}
      </div>`,
      refs('secret.frame', 'secret.mask', 'secret.action'),
      'interactive',
      [
        messageMark(48, 'secret.frame', 'renderSecretText'),
        messageMark(49, 'secret.mask', 'renderSecretText'),
        messageMark(50, 'secret.action', 'renderSecretText')
      ]
    )
  ),
  card(
    'log-export',
    '会话日志导出',
    'SessionLogExport Dialog 准备 成功 失败',
    sample(
      '准备、成功与失败的 Modal 正文',
      '随包导出 Dialog.tsx:27–55；三种内容均为合成结果，无进度条、无下载、无真实日志。',
      `
      <div class="gallery-conv-actions">${open('export-preparing', '准备中')}${open('export-done', '成功')}${open('export-error', '失败')}</div>
      ${renderModal({ name: 'export-preparing', title: '正在准备日志', description: '正在整理本会话的示例日志。', actions: messageClose })}
      ${renderModal({ name: 'export-done', title: '日志导出完成', description: '示例归档已准备好，此处不下载文件。', actions: messageClose })}
      ${renderModal({ name: 'export-error', title: '日志导出失败', description: '无法准备示例归档。', actions: messageClose })}
    `,
      refs('log-export.dialog-content'),
      'interactive',
      [messageMark(52, 'log-export.dialog-content', 'renderModal', 'reuse')]
    )
  ),
  card(
    'composer',
    '输入区与提交',
    'InputBar ComposerContentEditable 编辑 草稿 发送 停止 重试',
    sample(
      '控制行的独立席位',
      '随包 InputBar.tsx:504–601、CSS:271–333、467–472：命令／权限／计划在前，模型／主操作在尾；窄时尾组换行仍靠尾。活动占用时只示意该席替换常规控制，不接权限、计划、模型或主操作。',
      `
      <div class="gallery-conv-actions" data-demo-controls role="group" aria-label="输入区控制行演示状态">
        ${choose('standard', '常规席位', true)}${choose('activity', '活动占用')}</div>
      ${panel(
        'standard',
        renderComposerFrame({
          draft: '<p class="gallery-conv-draft-display">请概述这份示例文件。</p>',
          controls: {
            leading: `${renderCommandTrigger('命令')}<span>◇ 默认权限 <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="gallery-conv-plan-chip">▤ 计划模式</span>`,
            trailing: `${renderModelPickerTrigger({ model: '示例模型', effort: '标准', displayOnly: true })}
            ${renderComposerPrimaryAction({ kind: 'send', label: '发送席位，仅示意', disabled: true })}`
          }
        }),
        true
      )}
      ${panel(
        'activity',
        renderComposerFrame({
          draft: '<p class="gallery-conv-draft-display">请概述这份示例文件。</p>',
          controls: `<span class="gallery-conv-composer-activity gallery-conv-muted">会话活动席 · 仅示意</span>${renderComposerPrimaryAction({
            kind: 'stop',
            label: '停止席位，仅示意',
            disabled: true
          })}`
        })
      )}
    `,
      refs('composer.control-row'),
      'interactive',
      [messageMark(58, 'composer.control-row', 'renderComposerFrame')]
    ),
    sample(
      '可写草稿与只读编辑区',
      '随包 InputBar.tsx:448–599、CSS:193–218，ComposerContentEditable.tsx:14–45；原生 textarea 代做可写和不可写，未复制 Lexical 或输入法规则。',
      `
      <div class="gallery-conv-stack">${renderComposerFrame({
        draft: renderComposerEditor({
          label: '可编辑示例草稿',
          placeholder: '输入示例草稿',
          value: '请概述这份示例文件。'
        })
      })}${renderComposerFrame({ draft: renderComposerEditor({ label: '只读示例草稿', value: '只读 · 当前不能编辑。', readOnly: true }) })}</div>
    `,
      refs('composer.editor'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L59/conversation.composer.editor', status: 'library', library: { export: 'renderComposerEditor' } }]
    ),
    sample(
      '发送、忙碌、停止、重试和锁定',
      '随包 InputBar.tsx:458–466、536–591、CSS:395–450；主操作用自己的 info 填色，不是公共 Button。只切换合成状态，不发送草稿。',
      `
      ${renderComposerFrame({
        classes: 'gallery-conv-send-example',
        draft: `
        ${renderComposerEditor({ classes: 'gallery-conv-send-draft', label: '发送样例草稿', placeholder: '输入示例草稿', value: '请概述这份示例文件。' })}
        ${panel(
          'submit',
          `<div class="gallery-conv-send-row">${renderComposerPrimaryAction({ kind: 'send', label: '模拟发送', selectKey: 'sending', classes: 'gallery-conv-send-ready' })}
          ${renderComposerPrimaryAction({ kind: 'send', label: '空草稿，不能发送', disabled: true, classes: 'gallery-conv-send-empty' })}</div>`,
          true
        )}
        ${panel(
          'sending',
          `<p class="gallery-conv-send-status" role="status">模拟发送中 · 未发送任何消息</p>
          <div class="gallery-conv-send-row">${renderComposerPrimaryAction({ kind: 'sending', label: '发送中' })}</div>`
        )}
        ${panel(
          'streaming',
          `<p class="gallery-conv-send-status">模拟回应中</p>
          <div class="gallery-conv-send-row">${renderComposerPrimaryAction({ kind: 'stop', label: '模拟停止', selectKey: 'retry' })}</div>`
        )}
        ${panel(
          'retry',
          `<p class="gallery-conv-send-status" role="status">模拟：已停止，现可重试</p>
          <div class="gallery-conv-send-row">${renderComposerPrimaryAction({ kind: 'retry', label: '模拟重试', selectKey: 'sending' })}</div>`
        )}
        ${panel(
          'locked',
          `${renderComposerEditor({ label: '锁定的示例草稿', value: '当前不能编辑。', readOnly: true })}
          <div class="gallery-conv-send-row">${renderComposerPrimaryAction({ kind: 'send', label: '锁定，不能发送', disabled: true })}</div>`
        )}
      `
      })}
      <div class="gallery-conv-actions" aria-label="发送演示状态" role="group" data-demo-controls>${choose('submit', '草稿待发', true)}
        ${choose('streaming', '模拟回应中')}${choose('locked', '输入锁定')}</div>
      <p class="gallery-conv-muted">可清空／改写草稿，再试发送；切到回应中可试停止与重试。输入不会离开本页。</p>
    `,
      refs('composer.submit', 'composer.editor'),
      'interactive',
      [
        { ref: '版本清单会话与右栏.md#L61/conversation.composer.submit', status: 'library', library: { export: 'renderComposerPrimaryAction' } },
        { ref: '版本清单会话与右栏.md#L59/conversation.composer.editor', status: 'library', library: { export: 'renderComposerEditor' } }
      ]
    ),
    sample(
      '编辑区引用节点与移除键',
      '随包 QuoteNode.tsx:25–43；引用作为整体，移除只隐藏示例节点，恢复只显示同一节点。不接 Lexical，不从摘要推定独立公开样式。',
      renderComposerFrame({
        draft: `${panel('included', renderConversationQuoteNode({ ...quoteCopy, removeLabel: '移除示例引用', removeKey: 'removed' }), true)}
        ${panel('removed', choose('included', '恢复示例引用'))}
        ${renderComposerEditor({ label: '含引用的示例草稿', value: '再给出一个例子。' })}`
      }),
      refs('composer.quote-node', 'composer.editor'),
      'interactive',
      [messageMark(59, 'composer.editor', 'renderComposerEditor'), messageMark(60, 'composer.quote-node', 'renderConversationQuoteNode')]
    )
  ),
  card(
    'queue',
    '输入队列',
    'QueueDock 队列 折叠 引导 编辑 移除 steer',
    sample(
      '单行与可折叠的多行队列',
      '固定源码 QueueDock.tsx:103–185、190–379 与 CSS:28–223；空时不挂载，本地提交中不能进行该项操作。',
      `
      <div class="gallery-conv-stack">
        ${renderQueueDock({ content: renderQueueRow({ text: '补充示例摘要', actions: '<span aria-hidden="true">⇥</span>' }) })}
        ${renderQueueDock({
          count: '队列 · 3 条',
          content: `
          <li>${renderQueueRow({ text: '补充说明' })}</li><li>${renderQueueRow({ text: '检查附录', attachment: '· outline.md' })}</li>
          <li>${renderQueueRow({ pending: '提交中 ·', text: '汇总示例' })}</li>`
        })}
      </div>`,
      refs('queue.dock'),
      'interactive',
      [messageMark(62, 'queue.dock', 'renderQueueDock')]
    ),
    sample(
      '立即发送、编辑与移除队列项',
      '固定源码 QueueDock.tsx:190–379；只有纯文本项可编辑，非运行时禁用引导。此处只操作本地示例，编辑弹层仍为预览替身。',
      `
      ${renderQueueDock({
        content: `
        ${panel(
          'queued',
          renderQueueRow({
            text: '核对示例附录',
            actions:
              renderQueueAction('立即发送', 'data-result-text="模拟：已触发该队列项的临时发送；未发送真实消息。"') +
              renderQueueAction('编辑', 'data-open="queue-edit"') +
              renderQueueAction('移除', 'data-select="removed" aria-pressed="false"')
          }),
          true
        )}
        ${panel('removed', `<p>示例项已从此预览移除。</p>${choose('queued', '恢复示例项')}`)}
        ${renderQueueRow({
          text: '带附件的条目',
          attachment: '· appendix.md',
          actions: renderQueueAction('立即发送', 'disabled') + renderQueueAction('编辑', 'disabled')
        })}`
      })}
      ${dialog(
        'queue-edit',
        '编辑队列草稿',
        '<label>示例项<textarea rows="3" autofocus>核对示例附录</textarea></label>',
        '<button type="button" data-close-dialog>取消</button><button type="button" data-close-dialog="模拟：队列编辑已确认，未写入会话。">保存</button>'
      )}${result}
    `,
      refs('queue.send-now', 'queue.edit-action', 'queue.remove-action'),
      'interactive',
      [
        messageMark(63, 'queue.send-now', 'renderQueueAction'),
        messageMark(64, 'queue.edit-action', 'renderQueueAction'),
        messageMark(65, 'queue.remove-action', 'renderQueueAction')
      ]
    )
  ),
  card(
    'todo',
    '会话待办',
    'TodoPanel 进展 已完成 待处理',
    sample(
      '展开待办进度和各任务状态',
      '随包 TodoPanel.tsx:29–102 与 CSS:16–107，空列表不绘制；状态图标与摘要独立。',
      renderConversationTodo({
        title: '☷ 待办',
        progress: '1 / 3',
        items: [
          { state: 'done', text: '核对目录', status: '已完成' },
          { state: 'ongoing', text: '整理条目', status: '进行中' },
          { state: 'idle', text: '补充附录', status: '待处理' }
        ]
      }),
      refs('todo.header', 'todo.item-state'),
      'interactive',
      [messageMark(67, 'todo.header', 'renderConversationTodo'), messageMark(68, 'todo.item-state', 'renderConversationTodo')]
    )
  ),
  card(
    'attachment-drop',
    '附件拖入遮罩',
    'DropOverlay 拖放 允许 拒绝',
    sample(
      '允许与拒绝拖入',
      '固定源码 DropOverlay.tsx:19–35，随包 CSS:3–52；内联遮罩用合成图示，拒绝分支没有允许说明。不创建宿主门户、不接受真实文件。',
      `
      <div class="gallery-conv-sides">${renderAttachmentDropOverlay({ title: '松开以上传附件', description: '可添加图片或文件' })}
        ${renderAttachmentDropOverlay({ title: '不能添加此附件', rejected: true })}</div>
    `,
      refs('attachment.drop-overlay'),
      'static',
      [{ ref: '版本清单会话与右栏.md#L69/conversation.attachment.drop-overlay', status: 'library', library: { export: 'renderAttachmentDropOverlay' } }]
    )
  ),
  card(
    'attachment-rail',
    '输入附件轨',
    'AttachmentRail 左右 按钮 缩略 附件',
    sample(
      '附件轨的左右边缘',
      '固定源码 AttachmentRail.tsx:131–164、随包 CSS:1–27、90–122；用两端按钮切换合成片段。不模拟拖拽或滚动检测。',
      `
      ${panel(
        'left',
        renderAttachmentRail({
          edge: 'end',
          label: '显示附件轨右端',
          selectKey: 'right',
          items: renderAttachmentFileCard({ name: '摘要.md' }) + renderAttachmentFileCard({ name: '清单.md' })
        }),
        true
      )}
      ${panel(
        'right',
        renderAttachmentRail({
          edge: 'start',
          label: '显示附件轨左端',
          selectKey: 'left',
          items: renderAttachmentFileCard({ name: '清单.md' }) + renderAttachmentFileCard({ name: '附录.md' })
        })
      )}
    `,
      refs('attachment.rail'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L70/conversation.attachment.rail', status: 'library', library: { export: 'renderAttachmentRail' } }]
    ),
    sample(
      '图片附件失败重试',
      '固定源码 ComposerAttachments.tsx:96–133、随包 CSS:15–52；仅演示图片的失败缩略图及重试键，重试只显示本地就绪样本。',
      `
      ${panel(
        'retry',
        `<div class="gallery-conv-actions">${renderAttachmentThumbnail({ image: landscape, label: '重试上传示例图片', state: 'retry', retryKey: 'ready' })}
        <span class="gallery-conv-error">图片上传失败 · 重试</span></div>`,
        true
      )}
      ${panel(
        'ready',
        `<div class="gallery-conv-actions">${renderAttachmentThumbnail({ image: landscape, label: '就绪的示例图片' })}
        <span>模拟：示例图片已就绪</span>${choose('retry', '重置失败样例')}</div>`
      )}
    `,
      refs('attachment.retry'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L77/conversation.attachment.retry', status: 'library', library: { export: 'renderAttachmentThumbnail' } }]
    ),
    sample(
      '已选附件的拒绝提示',
      '随包 ComposerAttachments.tsx:87–109、CSS:15–52；点按只开关合成拒绝原因，不是重试。未接原生 Tooltip 的延时、门户或宿主判定。',
      `
      <div class="gallery-conv-actions">${renderAttachmentRejection({ image: landscape, name: 'sample.raw', reason: '不支持此文件类型', reasonId: 'conv-rejected-reason' })}
        <p><strong>sample.raw</strong></p></div>
    `,
      refs('attachment.rejected'),
      'interactive',
      [messageMark(78, 'attachment.rejected', 'renderAttachmentRejection')]
    ),
    sample(
      '移除输入轨中的示例附件',
      '固定源码 ComposerAttachments.tsx:54–149、随包 FileCard.module.css:84–123；移除键在附件项内，不触及真实文件或消息。',
      `
      ${panel('with', renderAttachmentFileCard({ name: '示例文档.md', remove: renderAttachmentRemove('移除附件', 'without') }), true)}
      ${panel('without', `<div class="gallery-conv-actions"><span>示例附件已从输入轨移除</span>${choose('with', '恢复示例附件')}</div>`)}
    `,
      refs('attachment.remove'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L79/conversation.attachment.remove', status: 'library', library: { export: 'renderAttachmentRemove' } }]
    )
  ),
  card(
    'attachment-progress',
    '附件上传进度',
    'FileCard AttachmentThumbnail progress track fill spinner',
    sample(
      '文件卡 2px 进度轨与填充',
      '随包 FileCard.tsx、CSS:142–169；文件用自己的轨道位置，复用离线上传进度。读数仅为合成示例；完成和失败不留轨。',
      `
      <div class="gallery-conv-sides">
        ${renderAttachmentFileCard({ name: '报告.pdf', status: '60%', progress: renderUploadProgress({ variant: 'file', label: '报告.pdf 示例上传进度', value: 60 }) })}
        ${renderAttachmentFileCard({ name: '附录.md', status: '进度未知', progress: renderUploadProgress({ variant: 'file', label: '附录.md 示例上传进度' }) })}
        ${renderAttachmentFileCard({ name: '序言.txt', status: '已完成' })}${renderAttachmentFileCard({ name: '索引.txt', status: '上传失败', failed: true })}
      </div>`,
      refs('attachment.file-card.progress-track', 'attachment.file-card.progress-fill'),
      'static',
      [
        { ref: '版本清单会话与右栏.md#L71/conversation.attachment.file-card.progress-track', status: 'reuse', library: { export: 'renderUploadProgress' } },
        { ref: '版本清单会话与右栏.md#L72/conversation.attachment.file-card.progress-fill', status: 'reuse', library: { export: 'renderUploadProgress' } }
      ]
    ),
    sample(
      '图片缩略图底边的 2px 进度',
      '随包 ComposerAttachments.tsx:125–144、CSS:54–81；复用离线上传进度的缩略图变体，独立于文件卡落点。',
      `
      <div class="gallery-conv-actions">
        <div class="gallery-conv-upload-thumb">${renderAttachmentThumbnail({
          image: landscape,
          label: '示例缩略图',
          progress: renderUploadProgress({ variant: 'thumbnail', label: '示例图片上传进度', value: 60 })
        })}<small>60%</small></div>
        <div class="gallery-conv-upload-thumb">${renderAttachmentThumbnail({
          image: landscape,
          label: '示例缩略图',
          progress: renderUploadProgress({ variant: 'thumbnail', label: '示例图片上传进度（未知）' })
        })}<small>进度未知</small></div>
        <div class="gallery-conv-upload-thumb">${renderAttachmentThumbnail({ image: landscape, label: '示例缩略图' })}<small>已完成</small></div>
        <div class="gallery-conv-upload-thumb">${renderAttachmentThumbnail({ image: '', label: '示例图片上传失败', state: 'failed' })}
          <small class="gallery-conv-error">上传失败</small></div>
      </div>`,
      refs('attachment.thumbnail.progress-track', 'attachment.thumbnail.progress-fill'),
      'static',
      [
        { ref: '版本清单会话与右栏.md#L73/conversation.attachment.thumbnail.progress-track', status: 'reuse', library: { export: 'renderUploadProgress' } },
        { ref: '版本清单会话与右栏.md#L74/conversation.attachment.thumbnail.progress-fill', status: 'reuse', library: { export: 'renderUploadProgress' } }
      ]
    ),
    sample(
      '文件卡独立的忙碌图标',
      '随包 FileCard.tsx 与 FileCard.module.css:20–41；上传中独立转圈，不充当卡底进度轨。',
      renderAttachmentFileCard({ name: '示例清单.csv', status: '上传中…', busy: true }),
      refs('attachment.file-card.spinner'),
      'static',
      [{ ref: '版本清单会话与右栏.md#L76/conversation.attachment.file-card.spinner', status: 'library', library: { export: 'renderAttachmentFileCard' } }]
    )
  ),
  card(
    'command',
    '命令按钮与搜索浮层',
    'PopupSelectView MenuSurface 命令 快捷 搜索',
    sample(
      '命令按钮展开专用搜索列表',
      '随包 InputBar.tsx:504–519，固定 PopupSelectView.tsx:132–199 与随包 CSS:24–142。保留 MenuSurface、可搜索的合成单选、高亮和勾标；空、忙碌、失败与重试是反馈，不是命令。不执行命令。',
      `
      <div class="gallery-conv-actions" data-demo-controls role="group" aria-label="命令列表演示状态">
        ${choose('ready', '有结果', true)}${choose('empty', '空结果')}${choose('loading', '忙碌')}${choose('failed', '失败')}</div>
      <details class="dsh-command-disclosure">${renderCommandTrigger('命令', true)}
        ${renderCommandPopup(`${panel(
          'ready',
          `${renderCommandSearch({ label: '搜索命令', placeholder: '例如 /summary 或摘要', filterKey: 'conv-commands' })}
          <fieldset class="gallery-conv-choice gallery-conv-filter-group"><legend>会话命令</legend>
            ${renderCommandOption({ name: 'gallery-conv-command', label: '/summary', detail: '整理摘要 · 高亮示意', filterKey: 'conv-commands', highlighted: true })}
            ${renderCommandOption({ name: 'gallery-conv-command', label: '/outline', detail: '生成目录', filterKey: 'conv-commands', checked: true })}
            ${renderCommandOption({ name: 'gallery-conv-command', label: '/notes', detail: '整理笔记', filterKey: 'conv-commands' })}
          </fieldset><div role="status">${renderCommandStatus({ text: '没有匹配的命令', kind: 'empty', filterKey: 'conv-commands' })}</div>`,
          true
        )}
          ${panel('empty', `<div role="status">${renderCommandStatus({ text: '没有可用命令', kind: 'empty' })}</div>`)}
          ${panel('loading', `<div role="status">${renderCommandStatus({ text: '正在加载命令…', kind: 'loading' })}</div>`)}
          ${panel('failed', renderCommandStatus({ text: '无法读取命令列表', kind: 'error', retry: { label: '重试', selectKey: 'loading' } }))}`)}
      </details>
    `,
      refs('command.trigger', 'command.popup-search', 'command.option', 'command.popup-status'),
      'interactive',
      [
        messageMark(80, 'command.trigger', 'renderCommandTrigger'),
        messageMark(81, 'command.popup-search', 'renderCommandSearch'),
        messageMark(82, 'command.option', 'renderCommandOption'),
        messageMark(83, 'command.popup-status', 'renderCommandStatus')
      ]
    ),
    sample(
      '加载、无结果、读取失败与重试',
      '固定 PopupSelectView.tsx:132–199、随包 CSS:103–142；三种反馈不是命令选项，重试只切回合成加载。',
      `
      <details class="dsh-command-disclosure">${renderCommandTrigger('命令状态', true)}${renderCommandPopup(`
        <div class="gallery-conv-actions">${choose('loading', '加载', true)}${choose('empty', '空结果')}${choose('failed', '失败')}</div>
        ${panel('loading', renderCommandStatus({ text: '正在加载命令…', kind: 'loading' }), true)}
        ${panel('empty', renderCommandStatus({ text: '没有匹配的命令', kind: 'empty' }))}
        ${panel('failed', renderCommandStatus({ text: '无法读取命令列表', kind: 'error', retry: { label: '重试', selectKey: 'loading' } }))}
      `)}</details>
    `,
      refs('command.popup-status'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L83/conversation.command.popup-status', status: 'library', library: { export: 'renderCommandStatus' } }]
    )
  ),
  card(
    'input-suggestion',
    '输入触发候选',
    'MenuView listbox 补全 钻入 加载 骨架',
    sample(
      '编辑器触发、分组与钻入',
      '随包 MenuView.tsx:93–201，.TMP/dsh-final-conversation.md:41；分组、当前候选、钻入和路径来自本页固定列表。宿主输入触发、真实键位、高亮计算和溢出提示不接入。',
      `
      ${renderInput({ label: '示例触发词', value: '@' })}
      ${panel(
        'root',
        renderConversationSuggestionListbox({
          label: '输入候选',
          activeId: 'conv-suggest-folder',
          groups: [
            { label: '引用', items: [{ id: 'conv-suggest-folder', label: '示例文件夹', glyph: '▱', drill: { label: '进入文件夹', select: 'folder' } }] },
            { label: '会话', items: [{ id: 'conv-suggest-session', label: '目录整理', glyph: '↶', resultText: '模拟：已选示例会话候选，未读取会话。' }] }
          ]
        }),
        true
      )}
      ${panel(
        'folder',
        renderConversationSuggestionListbox({
          label: '文件夹候选',
          path: `${choose('root', '返回引用')}<button type="button" disabled>示例文件夹</button>`,
          groups: [{ label: '引用', items: [{ id: 'conv-suggest-file', label: '说明.md', glyph: '▤', resultText: '模拟：已选说明.md，未读取文件。' }] }]
        })
      )}${result}
    `,
      refs('input-suggestion.listbox'),
      'interactive',
      [messageMark(84, 'input-suggestion.listbox', 'renderConversationSuggestionListbox')]
    ),
    sample(
      '候选加载骨架',
      '随包 MenuView.tsx:93–201、MenuView.module.css:24–33；无缓存时的专用骨架，不是模型或命令浮层的加载文案。',
      renderInputSuggestionSurface({ loadingLabel: '正在加载输入候选' }),
      refs('input-suggestion.loading'),
      'static',
      [{ ref: '版本清单会话与右栏.md#L85/conversation.input-suggestion.loading', status: 'library', library: { export: 'renderInputSuggestionSurface' } }]
    )
  ),
  card(
    'model',
    '模型选择器',
    'ModelSelect 提供方 力度 模型 菜单',
    sample(
      '触发器、模型提供方与力度',
      '固定源码 ModelSelect.tsx:436–645、随包 ModelSelect.module.css:6–169、171–337；保留模型筛选、清空、提供方分组和力度选择，另可对照无模型、目录忙碌和目录失败。模型与结果均为本页合成数据。',
      `
      <div class="gallery-conv-actions" data-demo-controls role="group" aria-label="模型选择器演示内容">
        ${choose('models', '模型', true)}${choose('effort', '力度')}${choose('none', '无模型')}${choose('loading', '忙碌')}${choose('failed', '失败')}</div>
      ${modelSelector(
        'conv-model-options-menu',
        '选择示例模型或力度',
        '示例模型 A1',
        '标准',
        `
        ${panel(
          'models',
          `${renderModelPickerSearch({ label: '搜索模型', placeholder: '例如 A1 或提供方 B', filterKey: 'conv-models' })}
          ${renderConversationModelGroup({
            label: '示例提供方 A',
            name: 'gallery-conv-model',
            field: 'name',
            filterKey: 'conv-models',
            options: [{ label: '示例模型 A1', checked: true }, { label: '示例模型 A2' }]
          })}
          ${renderConversationModelGroup({
            label: '示例提供方 B',
            name: 'gallery-conv-model',
            field: 'name',
            filterKey: 'conv-models',
            options: [{ label: '示例模型 B1' }]
          })}
          <div role="status">${renderConversationModelStatus({ text: '没有符合搜索条件的模型', kind: 'empty', filterKey: 'conv-models' })}</div>`,
          true
        )}
        ${panel(
          'effort',
          renderConversationModelGroup({
            label: '推理力度',
            name: 'gallery-conv-effort',
            field: 'effort',
            options: [{ label: '标准', checked: true }, { label: '增强' }]
          })
        )}
        ${panel('none', renderConversationModelStatus({ kind: 'none', text: '没有可用模型' }))}
        ${panel('loading', renderConversationModelStatus({ kind: 'loading', text: '正在读取模型…' }))}
        ${panel('failed', renderConversationModelStatus({ kind: 'error', text: '读取模型目录失败', retry: { label: '重试', select: 'loading' } }))}
      `
      )}
      <div class="gallery-conv-actions">
        ${renderModelPickerTrigger({ model: '示例模型 A1', effort: '标准', disabled: true })}
        <span class="gallery-conv-muted">已锁定</span></div>
    `,
      refs('model.trigger', 'model.provider-options', 'model.menu-status'),
      'interactive',
      [
        messageMark(86, 'model.trigger', 'renderModelPickerTrigger'),
        messageMark(87, 'model.provider-options', 'renderConversationModelGroup'),
        messageMark(88, 'model.menu-status', 'renderConversationModelStatus')
      ]
    ),
    sample(
      '菜单忙碌、无模型、无匹配与失败',
      '固定源码 ModelSelect.tsx:518–645、随包 ModelSelect.module.css:92–169；无模型与无匹配分别显示，模型目录错误不等同提供方告警；重试只返回合成加载分支。',
      `
      <div class="gallery-conv-actions" data-demo-controls role="group" aria-label="模型目录演示状态">
        ${choose('loading', '忙碌', true)}${choose('none', '无模型')}${choose('empty', '无匹配')}${choose('failed', '失败')}${choose('warning', '提供方告警')}</div>
      ${modelSelector(
        'conv-model-status-menu',
        '查看示例模型目录状态',
        '选择模型',
        undefined,
        `
        ${panel('loading', renderConversationModelStatus({ kind: 'loading', text: '正在读取模型…' }), true)}
        ${panel('none', renderConversationModelStatus({ kind: 'none', text: '没有可用模型' }))}
        ${panel('empty', renderConversationModelStatus({ kind: 'empty', text: '没有符合搜索条件的模型' }))}
        ${panel('failed', renderConversationModelStatus({ kind: 'error', text: '读取模型目录失败', retry: { label: '重试', select: 'loading' } }))}
        ${panel('warning', renderConversationModelStatus({ kind: 'warning', text: '示例提供方暂不可用', retry: { label: '重试', select: 'loading' } }))}
      `
      )}
    `,
      refs('model.menu-status'),
      'interactive',
      [messageMark(88, 'model.menu-status', 'renderConversationModelStatus')]
    )
  ),
  card(
    'permission',
    '输入权限选择',
    'PermissionSelect RiskConfirmation 权限 选择 锁定 确认',
    sample(
      '专用下拉和锁定触发器',
      '固定源码 PermissionSelect.tsx:88–204、随包 CSS:1–100；专用触发器调用共享 Menu，不借设置行。即使切换选项，真实权限也不变。',
      `
      ${renderConversationPermissionSelector({ label: '权限模式（仅示意）', current: '默认权限', name: 'gallery-conv-permission', options: ['默认权限', '只读模式'] })}
      ${renderConversationPermissionSelector({ label: '默认权限，已锁定', current: '默认权限', disabled: true })}
      <span class="gallery-conv-muted">已锁定</span>
      <script>
      (function setupGalleryPermissionSelector() {
        const selector = document.currentScript.parentElement.querySelector('.dsh-conv-permission')
        selector.addEventListener('change', event => {
          if (event.target.matches('input[type="radio"]:checked')) selector.querySelector('.dsh-conv-permission-label').textContent = event.target.value
        })
      })()
      </script>
    `,
      refs('permission.selector'),
      'interactive',
      [messageMark(89, 'permission.selector', 'renderConversationPermissionSelector')]
    ),
    sample(
      '特定模式需勾选风险确认',
      '固定源码 PermissionSelect.tsx:88–204；条件性 RiskConfirmation 与普通工具审批不同。勾选只解锁模拟按钮。',
      `
      <details class="gallery-conv-popup"><summary class="gallery-conv-trigger">◇ 选择权限模式 ⌄</summary>
        ${renderMenu(`<li><p>✓ 默认权限</p></li>${renderMenuItem('选择需确认的模式…', 'data-open="permission-risk"')}`)}</details>
      ${renderRiskConfirmation({
        name: 'permission-risk',
        title: '确认选择此权限模式',
        description: '此模式可能允许更少的人工确认。此处仅预览界面，不修改实际权限。',
        acknowledgement: '我已了解风险',
        gate: true,
        autofocus: true,
        actions:
          nativeButton('取消', 'outline', 'data-close-dialog', 'dsh-risk-cancel') +
          nativeButton('确认', 'primary', 'data-close-dialog="模拟：已确认预览选项，实际权限不变。" data-confirm disabled', 'dsh-risk-confirm')
      })}${result}
    `,
      refs('permission.confirmation'),
      'interactive',
      [{ ref: 'conversation.permission.confirmation', status: 'reuse', library: { export: 'renderRiskConfirmation' } }]
    )
  ),
  card(
    'plan-mode',
    '日常计划模式',
    'PlanModeControl PlanPreview 退出 Chip 计划 Markdown',
    sample(
      '退出计划模式 Chip',
      '固定源码 PlanModeControl.tsx:32–67、CSS:9–75；显示计划图标及悬停关闭图标，锁定与退出失败分列。',
      `
      ${panel('active', renderPlanExitChip({ label: '计划模式 · 退出', select: 'exited' }), true)}
      ${panel('exited', `<div class="gallery-conv-actions"><span>模拟：已退出计划模式</span>${choose('active', '恢复示例')}</div>`)}
      <div class="gallery-conv-actions">${renderPlanExitChip({ label: '▤ 计划模式 · 退出中', disabled: true, error: '退出计划模式失败' })}</div>
    `,
      refs('plan.exit-chip'),
      'interactive',
      [messageMark(91, 'plan.exit-chip', 'renderPlanExitChip')]
    ),
    sample(
      '计划正文与无计划分支',
      '固定源码 PlanPreview.tsx:28–53、CSS:37–45；Markdown 只示意其业务包裹层，不以普通 Modal 当预览正文本身。',
      `
      <div class="gallery-conv-actions" data-demo-controls>${choose('document', '计划正文', true)}${choose('empty', '无计划')}</div>
      ${panel('document', renderPlanPreview({ title: '整理示例资料', body: planBody }), true)}${panel('empty', renderPlanPreview({ empty: '暂无计划' }))}
    `,
      refs('plan.preview-frame'),
      'interactive',
      [messageMark(92, 'plan.preview-frame', 'renderPlanPreview')]
    )
  )
]

const workCards: GalleryCard[] = [
  workCard(
    'approval',
    '普通工具审批',
    'ApprovalCard 工具审批 警示顶条 详情 允许一次 拒绝',
    sample(
      '待审批、详情槽与本地决策',
      '随包 ApprovalPanel.tsx:9–19、ApprovalCard.tsx:19–89、ApprovalPanel.module.css:1–45、155–175；在同一请求上对照提交中锁定和请求仍有效时的失败解锁。普通卡无独立失败文本；不发起审批。',
      `
      <div class="gallery-conv-approval-frame">${renderApprovalCard({
        banner: '等待审批',
        title: '读取示例目录',
        command: 'demo/docs',
        detailLabel: '示例工具审批详情',
        actions: approvalActions()
      })}</div>
      <div class="gallery-conv-actions" data-demo-controls><button type="button" data-approval-demo>模拟送交中</button></div>${result}
      <script>
      (function setupGalleryApproval() {
        const example = document.currentScript.parentElement
        const card = example.querySelector('.dsh-approval-card')
        const actions = card.querySelectorAll('.dsh-approval-actions button')
        const control = example.querySelector('[data-approval-demo]')
        const status = example.querySelector('[data-result]')
        control.addEventListener('click', () => {
          const busy = card.getAttribute('aria-busy') !== 'true'
          card.setAttribute('aria-busy', String(busy))
          for (const button of actions) button.disabled = busy
          control.textContent = busy ? '模拟失败并恢复操作' : '模拟送交中'
          status.textContent = busy ? '演示：两个操作均已锁定。' : '演示：送交失败，但请求仍有效，两个操作已恢复。'
        })
      })()
      </script>
    `,
      refs('approval.banner', 'approval.detail', 'approval.actions'),
      'interactive',
      [
        messageMark(99, 'approval.banner', 'renderApprovalCard'),
        messageMark(100, 'approval.detail', 'renderApprovalCard'),
        messageMark(101, 'approval.actions', 'renderApprovalActions')
      ]
    ),
    sample(
      '提交中点与锁定按钮',
      '随包 ApprovalCard.tsx:30–38、59–89；提交中只替换状态点并锁按钮，顶条文案不变。失败恢复见上一样例。',
      `
      <div class="gallery-conv-approval-frame">${renderApprovalCard({
        banner: '等待审批',
        title: '读取示例目录',
        detailLabel: '示例工具审批详情',
        actions: approvalActions(true),
        busy: true
      })}</div>
    `,
      refs('approval.banner', 'approval.actions'),
      'static',
      [messageMark(99, 'approval.banner', 'renderApprovalCard', 'reuse'), messageMark(101, 'approval.actions', 'renderApprovalActions', 'reuse')]
    ),
    sample(
      '审批标题旁的可选非模态警示',
      '随包 ApprovalCard.tsx:72–75、ApprovalWarning.tsx:19–95、ApprovalPanel.module.css:48–153；可选 Tag 打开非模态 MenuSurface，不是普通工具审批的固定内容，也不是勾选确认。离线用折叠演示展开，不复制宿主锚点逻辑。',
      renderApprovalWarning({
        requestTitle: '读取示例目录',
        label: '额外警示',
        title: '留意请求范围',
        description: '此处只显示静态工具说明。',
        note: '本样例不会授予权限。'
      }),
      refs('approval.warning-popover'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L103/conversation.approval.warning-popover', status: 'library', library: { export: 'renderApprovalWarning' } }]
    )
  ),
  workCard(
    'question',
    '用户提问',
    'QuestionComposer 单选 多选 推荐 最小化 翻题 提交',
    sample(
      '最小化、展开与滚动题区',
      '固定与随包 QuestionComposer.tsx:464–549、554–624，CSS:43–167、225–232、379–457。最小化留题头；已知溢出的长题干和选项分别留两行和一行，各自可展开。只切本页外观，不实现宿主关闭、溢出侦测或渐隐。',
      renderQuestionDisclosure({
        title: '◉ 用户提问 · 1 / 2',
        collapsedTitle: longQuestion,
        expanded: true,
        content: renderQuestionPrompt(
          `${renderQuestionLongOption('展开或收起长题干', longQuestion, 'title')}
          <p><strong>示例说明</strong></p>${renderQuestionLongOption(
            '展开或收起选项说明',
            '先核对摘要，再浏览完整清单。请优先检查跨分组的名称与当前页所示含义是否一致。附录会分别标记静态证据和仅由宿主决定的读数；如需更详细的对照，可以先浏览同组条目。',
            'option'
          )}`,
          { label: '示例题目正文' }
        )
      }),
      refs('question.header', 'question.prompt-scroll'),
      'interactive',
      [messageMark(105, 'question.header', 'renderQuestionDisclosure'), messageMark(106, 'question.prompt-scroll', 'renderQuestionPrompt')]
    ),
    sample(
      '单选编号、推荐徽标、上一题／下一题／跳过／提交',
      '固定与随包 QuestionComposer.tsx:554–630、685–723，CSS:174–223、584–592；离线翻题保留本页选择，翻题键仅禁用超出首尾的方向，未答不锁跳过。下一题和提交只在本页切换或回显，不提交答案。',
      `${renderQuestionPanel({
        title: '◉ 用户提问',
        content: `
        ${panel(
          'first',
          `<div class="gallery-conv-answer-step">
          ${renderQuestionPrompt(
            `
            ${renderQuestionChoice({ label: '目录整理', number: 1, name: 'gallery-conv-question-first', value: 'outline', recommended: '推荐' })}
            ${renderQuestionChoice({ label: '附录核对', number: 2, name: 'gallery-conv-question-first', value: 'appendix' })}
          `,
            { legend: '先审阅哪一部分？' }
          )}
          ${renderQuestionFooter(
            renderQuestionPager({ progress: '1 / 2', next: 'second' }),
            `
            ${nativeButton('跳过', 'outline', 'data-select="second"')}${nativeButton('下一题', 'primary', 'disabled', 'gallery-conv-needs-answer')}
            ${nativeButton('下一题', 'primary', 'data-select="second"', 'gallery-conv-has-answer')}`
          )}
          </div>`,
          true
        )}
        ${panel(
          'second',
          `<div class="gallery-conv-answer-step">
          ${renderQuestionPrompt(
            `${renderQuestionChoice({ label: '示例索引', multiple: true })}${renderQuestionChoice({ label: '变更说明', multiple: true })}`,
            { legend: '需要哪些补充材料？' }
          )}
          ${renderQuestionFooter(
            renderQuestionPager({ progress: '2 / 2', previous: 'first' }),
            `
            ${renderButton({ label: '跳过', variant: 'outline', resultText: '模拟：已跳过第二题，未提交真实答案。' })}
            ${nativeButton('提交', 'primary', 'disabled', 'gallery-conv-needs-answer')}
            ${nativeButton('提交', 'primary', 'data-result-text="模拟：已记录本页选择，未提交真实答案。"', 'gallery-conv-has-answer')}`
          )}
          </div>`
        )}
      `
      })}${result}`,
      refs('question.single-choice', 'question.multi-choice', 'question.recommendation-badge', 'question.footer'),
      'interactive',
      [
        { ref: '版本清单会话与右栏.md#L107/conversation.question.single-choice', status: 'library', library: { export: 'renderQuestionChoice' } },
        { ref: '版本清单会话与右栏.md#L108/conversation.question.multi-choice', status: 'library', library: { export: 'renderQuestionChoice' } },
        { ref: '版本清单会话与右栏.md#L109/conversation.question.recommendation-badge', status: 'library', library: { export: 'renderQuestionChoice' } },
        messageMark(111, 'question.footer', 'renderQuestionFooter')
      ]
    ),
    sample(
      '内联自定义回答与无预设选项的回答',
      '固定与随包 QuestionComposer.tsx:632–681、CSS:541–600；迁内联和块答题外观，未迁原生自增高或草稿规则。',
      `${renderQuestionPanel({
        title: '◉ 改用自己的说法',
        content: `
        ${renderQuestionPrompt(`<fieldset class="gallery-conv-choice"><legend>报告范围</legend>
          ${renderQuestionChoice({ label: '关键条目', number: 1, name: 'gallery-conv-question-custom' })}
          ${renderQuestionCustomAnswer({ label: '自定义', placeholder: '输入自己的答案', inline: true })}</fieldset>
          ${renderQuestionCustomAnswer({ label: '还有什么需要补充？', placeholder: '输入示例回答' })}`)}
        ${renderQuestionFooter('', renderButton({ label: '模拟提交', variant: 'primary', resultText: '模拟：已填答此表单；未传送答案。' }))}
      `
      })}${result}`,
      refs('question.custom-answer'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L110/conversation.question.custom-answer', status: 'library', library: { export: 'renderQuestionCustomAnswer' } }]
    ),
    sample(
      '忙碌态与不可提交态',
      '固定与随包 QuestionComposer.tsx:685–723，CSS:174–223、584–592；忙碌锁翻题、跳过与提交，未答只锁提交；只取离线状态，不送交答案或模拟提交失败。',
      `
      ${renderQuestionPanel({
        content: renderQuestionFooter(
          renderQuestionPager({ progress: '提交中 · 1 / 2' }),
          `${renderButton({ label: '跳过', variant: 'outline', disabled: true })}${nativeButton(`${spinner} 提交中`, 'primary', 'disabled')}`
        )
      })}
      ${renderQuestionPanel({
        content: renderQuestionFooter(
          '<span class="dsh-question-progress">未答 · 2 / 2</span>',
          `${renderButton({ label: '跳过', variant: 'outline', resultText: '模拟：本题跳过。' })}${renderButton({ label: '提交', variant: 'primary', disabled: true })}`
        )
      })}${result}
    `,
      refs('question.footer'),
      'interactive',
      [messageMark(111, 'question.footer', 'renderQuestionFooter')]
    ),
    sample(
      '带计时请求的等待与暂停',
      '固定与随包 QuestionComposer.tsx:480–499；只切换已证的计时提示，不计时、不改变请求生命周期。',
      renderQuestionPanel({
        title: '◉ 用户提问',
        content: '',
        headerActions: `
        ${panel('running', renderQuestionTimer('18 秒后继续', '<button type="button" class="dsh-button dsh-button-outline" data-select="paused" aria-pressed="false">需要更多时间</button>'), true)}
        ${panel('paused', renderQuestionTimer('计时暂停 · 等待回答', choose('running', '恢复到计时样例')))}
      `
      }),
      refs('question.timer'),
      'interactive',
      [{ ref: '版本清单会话与右栏.md#L112/conversation.question.timer', status: 'library', library: { export: 'renderQuestionTimer' } }]
    ),
    sample(
      '冻结的答案审阅和翻题',
      '固定与随包 QuestionComposer.tsx:499、554–581、628–723；保留冻结答案与可用翻题，边界翻题禁用，不渲染提交区。答案为预填合成数据，不锁定、读取或提交真实记录。',
      renderQuestionReview({
        title: '◉ 已答记录',
        status: '只读',
        content: `
        ${panel(
          'first',
          `${renderQuestionPrompt(`<h4>先审阅哪一部分？</h4>
          ${renderQuestionChoice({ label: '目录整理', number: 1, checked: true, disabled: true })}`)}
          ${renderQuestionFooter(renderQuestionPager({ progress: '1 / 2', next: 'second' }))}`,
          true
        )}
        ${panel(
          'second',
          `${renderQuestionPrompt(`<h4>需要哪些补充材料？</h4>
          ${renderQuestionCustomAnswer({ label: '已记录的自定义回答', value: '附上条目来源。', disabled: true })}`)}
          ${renderQuestionFooter(renderQuestionPager({ progress: '2 / 2', previous: 'first' }))}`
        )}
      `
      }),
      refs('question.review'),
      'interactive',
      [messageMark(113, 'question.review', 'renderQuestionReview')]
    ),
    sample(
      '消息流已答摘要与复制反馈',
      '固定与随包 QuestionReplyView.tsx:26–59、CSS:24–80；摘要气泡与复制／已复制图标、提示分开。按钮只切换本页示例，不操作剪贴板或读取已答记录。',
      renderQuestionReply({
        label: '已回答 · 2 题',
        time: '14:12',
        answers: [
          { question: '先审阅哪一部分？', answer: '目录整理' },
          { question: '需要哪些补充材料？', answer: '示例索引' }
        ],
        actions:
          panel('original', renderTooltip({ trigger: renderMessageAction({ kind: 'copy', label: '复制答案', select: 'copied' }), content: '复制答案' }), true) +
          panel(
            'copied',
            renderTooltip({ trigger: renderMessageAction({ kind: 'copied', label: '已复制 · 重置示例', select: 'original' }), content: '已复制 · 重置示例' })
          )
      }),
      refs('question.reply-bubble'),
      'interactive',
      [messageMark(114, 'question.reply-bubble', 'renderQuestionReply')]
    )
  ),
  workCard(
    'plan-review',
    '计划审核',
    'PlanReviewPanel 讨论 批准 审核 失败',
    sample(
      '审核顶条、纯文本摘要与模拟决策',
      '随包 PlanReviewPanel.tsx:51–70、CSS:105–109 证明摘要及顶条动作席。固定 ui-plan/src/client/index.ts:97–114、PlanCard.tsx:72–82、PlanPreview.module.css:32–36 证明「查看全文」、右栏可用时首次自动打开及手动重开。默认呈现合成全文，可关闭后重开；不挂载侧栏、不读取资源、不执行计划。',
      `
      <div class="gallery-conv-review-frame">${renderPlanReview({
        ...planReviewSummary,
        label: '示例计划审核',
        actions: planReviewActions(),
        previewAction: renderPlanReviewPreviewAction({
          label: '查看全文',
          title: '打开本地计划全文',
          select: 'plan-review-full',
          controls: 'conv-plan-review-full',
          expanded: true
        })
      })}</div>${result}
      <section id="conv-plan-review-full" data-panel="plan-review-full" aria-label="本地计划预览">
        ${renderPlanPreview({ title: planReviewSummary.title, body: planBody })}
        <div class="gallery-conv-actions" data-demo-controls>${nativeButton(
          '关闭本地预览',
          'outline',
          'data-select="plan-review-closed" data-return-select="plan-review-full"'
        )}</div>
      </section>
    `,
      refs('plan-review.banner', 'plan-review.summary', 'plan-review.actions'),
      'interactive',
      [
        messageMark(116, 'plan-review.banner', 'renderPlanReview'),
        messageMark(118, 'plan-review.actions', 'renderPlanReview'),
        messageMark(117, 'plan-review.summary', 'renderPlanReviewPreviewAction')
      ]
    ),
    sample(
      '审核中的锁定与独立失败文案',
      '固定 PlanReviewPanel.tsx:29–46、58–88；忙碌时仍显示摘要，审核失败在页脚反馈，不是普通审批状态。',
      `
      <div class="gallery-conv-review-frame">${renderPlanReview({
        ...planReviewSummary,
        label: '提交中的示例计划审核',
        busy: true,
        actions: planReviewActions(true)
      })}</div>
      <div class="gallery-conv-review-frame">${renderPlanReview({
        ...planReviewSummary,
        label: '提交失败的示例计划审核',
        error: '审核结果未能送达。',
        actions: planReviewActions()
      })}</div>${result}
    `,
      refs('plan-review.banner', 'plan-review.actions', 'plan-review.error'),
      'interactive',
      [
        messageMark(116, 'plan-review.banner', 'renderPlanReview'),
        messageMark(118, 'plan-review.actions', 'renderPlanReview'),
        messageMark(119, 'plan-review.error', 'renderPlanReview')
      ]
    )
  ),
  workCard(
    'team-mode',
    '团队模式与停用确认',
    'TeamModeToggle TeamDisableConfirmation Switch 成员 团队',
    sample(
      '团队模式行、信息与待提交／锁定',
      '随包 TeamModeToggle.tsx:38–71、CSS:1–62；共享 Switch 只作行内子部件，本地切换不用宿主命中判断。',
      `
      ${renderTeamModeRow({
        label: '团队模式',
        control: renderSwitch({ label: '团队模式', labelVisuallyHidden: true, checked: true }),
        help: '<details><summary>ⓘ 团队说明</summary><p>团队模式下，可以在成员菜单内查看任务看板。</p></details>'
      })}
      ${renderTeamModeRow({
        label: `团队模式 · ${spinner} 保存中`,
        control: renderSwitch({ label: '团队模式，保存中', labelVisuallyHidden: true, disabled: true })
      })}
      ${renderTeamModeRow({
        label: '团队模式 · 已锁定',
        control: renderSwitch({ label: '团队模式，已锁定', labelVisuallyHidden: true, checked: true, disabled: true })
      })}
    `,
      refs('team.mode-row'),
      'interactive',
      [messageMark(125, 'team.mode-row', 'renderTeamModeRow')]
    ),
    sample(
      '停用警告、保存中与失败',
      '随包 TeamDisableConfirmation.tsx:33–76、CSS:1–30；停用 Modal 不需要勾选。状态是合成的，不停用任何团队。',
      `
      <div class="gallery-conv-actions">${open('team-disable', '停用团队…')}
        <span class="gallery-conv-actions" data-demo-controls>${open('team-failed', '失败样例')}</span></div>
      ${renderModal({
        name: 'team-disable',
        title: '停用团队模式？',
        warning: true,
        body: renderTeamDisableContent(teamDisableDescription),
        actions:
          nativeButton('取消', 'outline', 'data-close-dialog autofocus') +
          nativeButton('停用', 'primary', 'data-close-dialog="模拟：已选择停用，实际团队未改变。"')
      })}
      <details data-demo-controls><summary>查看保存中 · 静态快照</summary>${teamDisableSnapshot}</details>
      ${renderModal({
        name: 'team-failed',
        title: '停用团队模式？',
        warning: true,
        body: renderTeamDisableContent(teamDisableDescription, '无法保存团队模式。'),
        actions:
          nativeButton('取消', 'outline', 'data-close-dialog autofocus') +
          nativeButton('停用', 'primary', 'data-close-dialog="模拟：已重试停用，实际团队未改变。"')
      })}${result}
    `,
      refs('team.disable-confirmation'),
      'interactive',
      [messageMark(131, 'team.disable-confirmation', 'renderTeamDisableContent')]
    )
  ),
  workCard(
    'team-board',
    '团队任务看板',
    'TeamBoard 摘要 成员 阻塞 投影失败 任务',
    sample(
      '有成员／无成员的摘要与独立任务详情',
      '随包 TeamBoard.tsx:19–111、CSS:25–161；成员由外层菜单供给，不由看板生成。开关只是比较布局。',
      `
      <div class="gallery-conv-actions" data-demo-controls>${choose('members', '有成员', true)}${choose('no-members', '无成员')}</div>
      ${panel(
        'members',
        renderTeamBoard({
          title: '☷ 任务',
          progress: '完成 1 · 进行中 1 · 待办 1',
          members: '成员：资料整理、目录检查',
          tasks:
            renderTeamTask({
              state: 'done',
              text: '核对目录',
              status: '已完成',
              detail: '<p>目录条目已核对。<br>负责人：目录检查</p>',
              group: 'gallery-conv-team-tasks'
            }) +
            renderTeamTask({
              state: 'ongoing',
              text: '汇总说明',
              status: '进行中',
              detail: '<p>正合并相似说明。<br>负责人：资料整理</p>',
              group: 'gallery-conv-team-tasks'
            }) +
            renderTeamTask({ state: 'idle', text: '列出附录', status: '待办', detail: '<p>等待领取。<br>负责人：未分配</p>', group: 'gallery-conv-team-tasks' })
        }),
        true
      )}
      ${panel(
        'no-members',
        renderTeamBoard({
          title: '☷ 任务',
          progress: '待办 1',
          tasks: renderTeamTask({ state: 'idle', text: '核对附录', status: '待办', detail: '<p>负责人：未分配</p>' })
        })
      )}
    `,
      refs('team.board-summary', 'team.board-task'),
      'interactive',
      [messageMark(127, 'team.board-summary', 'renderTeamBoard'), messageMark(128, 'team.board-task', 'renderTeamTask')]
    ),
    sample(
      '待办阻塞不是失败',
      '随包 TeamBoard.tsx:46–60；未就绪的待办改用警告点，不将任务算为失败。',
      renderTeamBoard({
        title: '☷ 任务',
        progress: '待办 1',
        tasks: renderTeamTask({ state: 'warning', text: '汇总附录', status: '阻塞', detail: '<p>依赖项尚未就绪。<br>负责人：未分配</p>' })
      }),
      refs('team.board-blocked'),
      'interactive',
      [messageMark(129, 'team.board-blocked', 'renderTeamTask')]
    ),
    sample(
      '投影失败的独立告警',
      '随包 TeamBoard.tsx:82–99；投影携带失败时可独立显示，并非无成员或阻塞变体。',
      renderTeamBoard({ error: '团队数据读取失败：示例投影不可用。' }),
      refs('team.board-warning'),
      'static',
      [messageMark(130, 'team.board-warning', 'renderTeamBoard')]
    )
  ),
  workCard(
    'goal',
    '会话目标条',
    'GoalBar 目标 暂停 继续 编辑 清除 保存',
    sample(
      '目标摘要与暂停／继续／清除',
      '随包 GoalBar.tsx:87–174、CSS:24–126；只有本地样例状态会变，清除后不渲染目标条。',
      `
      ${panel('active', renderGoalBar({ label: '◎ 目标进行中', summary: '完成示例目录', actions: choose('paused', '暂停') + choose('cleared', '清除') }), true)}
      ${panel('paused', renderGoalBar({ label: '◎ 目标已暂停', summary: '完成示例目录', actions: choose('active', '继续') + choose('cleared', '清除') }))}
      ${panel('cleared', `<p>本页示例目标已清除。</p>${choose('active', '恢复示例目标')}`)}
    `,
      refs('goal.summary', 'goal.lifecycle-actions'),
      'interactive',
      [messageMark(132, 'goal.summary', 'renderGoalBar'), messageMark(134, 'goal.lifecycle-actions', 'renderGoalBar')]
    ),
    sample(
      '目标编辑、保存／取消、空值与忙碌',
      '随包 GoalBar.tsx:89–127；编辑区用原生输入代做，保存只记本地反馈。空值禁保存，忙碌同时锁取消。',
      `
      ${panel('summary', renderGoalBar({ label: '◎ 目标', summary: '完成示例目录', actions: choose('edit', '编辑') }), true)}
      ${panel(
        'edit',
        renderGoalBar({
          editor: '<input aria-label="目标内容" type="text" placeholder="输入目标" value="完成示例目录">',
          actions: `<button type="button" class="gallery-conv-goal-can-save" data-select="saved" aria-pressed="false">保存</button>
          <button type="button" class="gallery-conv-goal-empty" disabled>保存</button>${choose('summary', '取消')}`
        })
      )}
      ${panel('saved', `<p role="status">模拟：已保存本地编辑，实际目标未变。</p>${choose('edit', '返回编辑')}`)}
      ${renderGoalBar({
        editor: '<input aria-label="保存中的目标" value="整理附录" disabled>',
        actions: `<button type="button" disabled>${spinner} 保存中</button><button type="button" disabled>取消</button>`
      })}
    `,
      refs('goal.editor'),
      'interactive',
      [messageMark(133, 'goal.editor', 'renderGoalBar')]
    ),
    sample(
      '目标操作失败',
      '随包 GoalBar.tsx:100、130–167，CSS:24–126；错误文本在目标条内，独立于目标阶段。',
      renderGoalBar({
        label: '◎ 目标进行中',
        summary: '完成示例目录',
        error: '暂停失败：示例目标暂不可用。',
        reportResult: true,
        actions: action('重试暂停', '模拟：已重试；未暂停任何真实目标。')
      }),
      refs('goal.error'),
      'interactive',
      [messageMark(135, 'goal.error', 'renderGoalBar')]
    )
  ),
  workCard(
    'jobs',
    '会话后台作业',
    'JobListAction TerminalBlock 作业 运行 停止 失败 输出',
    sample(
      '会话头触发菜单、五种作业状态',
      '随包 JobListAction.tsx:84–109、194–286、CSS:92–130、198–308；状态文字与点不是进度条。停止仅切换二次确认和合成结果。',
      `
      ${renderConversationJobs({
        label: '◷ 后台作业 · 5',
        rows:
          renderConversationJobRow({
            state: 'ongoing',
            title: '汇总示例',
            status: '运行 · 16 秒',
            actions: `
          ${panel('available', choose('armed', '■ 停止作业'), true)}
          ${panel('armed', `<div class="gallery-conv-actions"><button type="button" class="dsh-work-job-stop" data-select="stopped" aria-pressed="false">确认停止</button>${choose('available', '取消')}</div>`)}
          ${panel('stopped', `<div class="gallery-conv-actions"><span>模拟：已停止；未控制真实作业</span>${choose('available', '重置')}</div>`)}`
          }) +
          renderConversationJobRow({ state: 'warning', title: '整理草稿', status: '停止中' }) +
          renderConversationJobRow({ state: 'done', title: '收集文档', status: '完成' }) +
          renderConversationJobRow({ state: 'warning', title: '合并条目', status: '已停止' }) +
          renderConversationJobRow({ state: 'error', title: '索引说明', status: '失败' })
      })}
    `,
      refs('jobs.list-status'),
      'interactive',
      [messageMark(136, 'jobs.list-status', 'renderConversationJobRow')]
    ),
    sample(
      '作业行的只读输出展开区',
      '随包 JobListAction.tsx:290–309；复用共用终端正文，不重复显示运行点，输出区可滚动，截断及读取错误另有提示。不执行终端命令。',
      renderConversationJobs({
        rows:
          renderConversationJobOutput({
            state: 'ongoing',
            title: '汇总示例 · 运行',
            notice: '部分较早的输出不可用。',
            output: '示例汇总\n目录条目数：3\n已处理：说明、附录'
          }) + renderConversationJobOutput({ state: 'done', title: '收集文档 · 完成', error: '无法读取保留的输出。' })
      }),
      refs('jobs.output-use'),
      'interactive',
      [messageMark(137, 'jobs.output-use', 'renderConversationJobOutput')]
    )
  ),
  workCard(
    'workflow',
    '工作流运行面板',
    'WorkflowRunPanel workflow 阶段 成员 进入会话',
    sample(
      '运行摘要、无阶段与折叠详情',
      '随包 WorkflowRunPanel.tsx:218–243、443–487、CSS:1–22；摘要可折叠，无阶段文本不沿用后台作业状态。',
      `
      ${renderWorkflowRun({ label: '▦ 整理示例目录 · 2 成员', state: 'ongoing', status: '运行中', content: '<p>准备：1 成员已完成<br>编排：1 成员进行中</p>' })}
      ${renderWorkflowRun({ label: '▦ 合成空运行 · 0 成员', state: 'done', status: '已完成', empty: '没有阶段可显示。' })}
    `,
      refs('workflow.summary'),
      'interactive',
      [messageMark(138, 'workflow.summary', 'renderWorkflowRun')]
    ),
    sample(
      '阶段、成员和有条件的会话入口',
      '随包 WorkflowRunPanel.tsx:245–342、CSS:170–262；成员无入口时只是展示行。本地入口仅回显，不打开会话。',
      `
      ${renderWorkflowRun({
        label: '▦ 整理示例目录 · 4 成员',
        state: 'ongoing',
        status: '运行中',
        open: true,
        content:
          renderWorkflowStage({
            label: '准备阶段 · 2 成员',
            open: true,
            members:
              renderWorkflowMember({
                state: 'done',
                text: '资料整理 · 完成',
                entry: {
                  label: '进入资料整理会话',
                  resultText: '模拟：此成员有会话入口，未打开真实会话。'
                }
              }) + renderWorkflowMember({ state: 'ongoing', text: '边界核对 · 运行中' })
          }) +
          renderWorkflowStage({
            label: '编排阶段 · 2 成员',
            members: renderWorkflowMember({ state: 'error', text: '索引生成 · 失败' }) + renderWorkflowMember({ state: 'warning', text: '表头复核 · 已取消' })
          })
      })}${result}
    `,
      refs('workflow.stage', 'workflow.session-entry'),
      'interactive',
      [messageMark(139, 'workflow.stage', 'renderWorkflowStage'), messageMark(140, 'workflow.session-entry', 'renderWorkflowMember')]
    )
  )
]

export const conversationPack: GalleryPack = {
  files: ['版本清单会话与右栏.md'],
  cards: [...inputCards, ...workCards],
  gaps: [
    {
      refs: refs('turn.navigator-history-error'),
      status: 'unverified',
      reason:
        '固定 TurnNavigator.tsx、use-chat-navigation.ts:205–255 与随包 ChatView.tsx:233–273 分别证明侧轨结算和聊天流重试；未证二者的失败传播，也未见侧轨独立失败标记。'
    },
    {
      refs: refs('queue.failure-feedback'),
      status: 'unverified',
      reason: '固定 QueueDock.tsx:103–379 证明队列动作与待提交态，尚未定位异步失败的最终反馈落点和可见样式。'
    },
    {
      refs: refs('context-meter.values'),
      status: 'host',
      reason: '随包 ContextMeter.tsx:82–173 中，挂载、占用读数与分段比例由宿主数据决定，样例只接收合成值。'
    },
    { refs: refs('secret.policy'), status: 'host', reason: '脱敏识别的实际覆盖范围未验；保护范围、读取和揭示权限归宿主。' },
    {
      refs: refs('attachment.upload-amount'),
      status: 'host',
      reason: '随包 ComposerAttachments.tsx:87–144 的字节比例和状态依赖上传数据；本地不发起上传或模拟真实播报。'
    },
    {
      refs: refs('composer.interaction'),
      status: 'host',
      reason: '随包 InputBar.tsx:448–599 与 ComposerContentEditable.tsx:14–45 由宿主决定可写、键位、拖放闸门、发送和锁定；不替换 Lexical／IME。'
    },
    { refs: refs('approval.inline-error'), status: 'na', reason: '随包 ApprovalCard.tsx:30–38、59–89：失败时有效请求可恢复按钮，普通卡无独立卡内错误文本。' },
    {
      refs: refs('approval.takeover'),
      status: 'host',
      reason: '固定审批注册:79–108 和随包 ApprovalCard.tsx:19–51：接管、授权、请求仍有效与键位由宿主决定；示意按钮不回答真实请求。'
    },
    {
      refs: refs('question.response-state'),
      status: 'host',
      reason: '随包 QuestionComposer.tsx:464–723 的答案冻结、等待／暂停和提交资格依赖真实请求状态；本地答案不会送交。'
    },
    { refs: refs('team.mode-hit-area'), status: 'host', reason: '真实整行命中、待提交和模式锁定条件归宿主，本地只切换可见样例。' },
    { refs: refs('work.actions-policy'), status: 'host', reason: '团队、目标、作业和工作流的真实读写、控制及会话访问权限由宿主负责。' }
  ],
  styles: `
.gallery-conv {
  --gallery-conv-bubble: var(--hover, #edf0f6);
  --gallery-conv-muted: var(--secondary, #61666b);
  --gallery-conv-fg: var(--primary, #0f1115);
  --gallery-conv-edge: var(--edge-2, #d2d5da);
  --gallery-conv-warn: var(--warning, #9a5c00);
  --gallery-conv-danger: var(--error, #ac2929);
  min-inline-size: 0;
  color: var(--gallery-conv-fg);
  font: 14px/1.5 system-ui, sans-serif;
  overflow-wrap: anywhere;
}
.gallery-conv :where(p, h4, pre, ol, ul, dl) { margin-block: 0; }
.gallery-conv :where(strong, h4) { font-weight: 600; }
/* 只兜底旧标本，不能压过后用点依赖的库控件外观。 */
:where(.gallery-conv :is(button, input, textarea):not(.dsh-button, .dsh-modal-close, .dsh-model-picker-trigger, .dsh-composer-primary, .dsh-command-retry,
  .dsh-attachment-arrow, .dsh-attachment-thumbnail-face, .dsh-attachment-remove, .dsh-conv-model-retry, .dsh-conv-permission-trigger,
  .dsh-conv-quote-action, .dsh-conv-quote-remove, .dsh-conv-suggestion-option)) { font: inherit; color: inherit; }
:where(.gallery-conv button:not(.dsh-button, .dsh-modal-close, .dsh-model-picker-trigger, .dsh-composer-primary, .dsh-command-retry,
  .dsh-attachment-arrow, .dsh-attachment-thumbnail-face, .dsh-attachment-remove, .dsh-conv-model-retry, .dsh-conv-permission-trigger,
  .dsh-conv-quote-action, .dsh-conv-quote-remove, .dsh-conv-suggestion-option)) {
  min-block-size: 26px;
  padding: 2px 8px;
  border: 1px solid var(--gallery-conv-edge);
  border-radius: 7px;
  background: var(--layer-1, #fff);
  cursor: pointer;
}
.gallery-conv :where(button:hover:not(:disabled), summary:hover, [aria-pressed="true"]):not(:where(.dsh-composer-primary,
  .dsh-command-trigger, .dsh-attachment-arrow, .dsh-attachment-thumbnail-face, .dsh-attachment-remove, .dsh-conv-model-retry,
  .dsh-conv-permission-trigger, .dsh-conv-quote-action, .dsh-conv-quote-remove, .dsh-conv-attachment-rejection-face,
  .dsh-conv-suggestion-option)) { background-color: var(--hover, #edf0f6); }
.gallery-conv :where(button:disabled:not(.dsh-composer-primary), input:disabled) { opacity: .48; cursor: default; }
.gallery-conv :where(button, summary, input, textarea, [tabindex]):not(:where(
  .dsh-model-picker-trigger, .dsh-model-picker-search-field, .dsh-model-picker-search-clear, .dsh-composer-primary, .dsh-composer-editor,
  .dsh-command-trigger, .dsh-command-search > input, .dsh-command-option > input, .dsh-command-retry, .dsh-attachment-arrow,
  .dsh-attachment-thumbnail-face, .dsh-attachment-remove
)):focus-visible {
  outline: 2px solid var(--business, #4176e6);
  outline-offset: 2px;
}
.gallery-conv :where(input:not([type="radio"], [type="checkbox"]), textarea) {
  inline-size: 100%;
  min-inline-size: 0;
  padding: 5px 8px;
  border: 1px solid var(--gallery-conv-edge);
  border-radius: 7px;
  background: var(--layer-1, #fff);
  caret-color: var(--business, #4176e6);
}
.gallery-conv textarea { display: block; resize: vertical; }
.gallery-conv :where(summary:not(.dsh-command-trigger)) { padding: 3px; border-radius: 6px; }
.gallery-conv :is([data-panel], [data-filter-item], [data-filter-empty])[hidden],
.gallery-conv .gallery-conv-filter-group:not(:has([data-filter-item]:not([hidden]))) { display: none; }
.gallery-conv-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.gallery-conv-actions + :not(dialog), [data-panel] + .gallery-conv-actions { margin-block-start: 6px; }
.gallery-conv-stack { display: grid; gap: 8px; }
.gallery-conv-sides { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); gap: 8px; }
.gallery-conv-muted { color: var(--gallery-conv-muted); font-size: .88em; }
.gallery-conv-error { color: var(--gallery-conv-danger); }
.gallery-conv-warn { color: var(--gallery-conv-warn); }
.gallery-conv-history-opening, .gallery-conv-history-open-error { font-size: 13px; line-height: 18px; }
.gallery-conv-history-opening { color: var(--tertiary, GrayText); }
.gallery-conv-history-open-error { color: var(--gallery-conv-danger); }
.gallery-conv-meter-demo { position: relative; }
.gallery-conv-meter-demo > .fnd-hint { position: absolute; inset-block-start: 0; inset-inline-start: 0; pointer-events: none; }
.gallery-conv-meter-demo:has(> .dsh-conv-meter:not([open]) > summary:is(:hover, :focus-visible)) > .fnd-hint > .fnd-tip { display: block; }
.gallery-conv-result:not(:empty) { margin-block-start: 8px; color: var(--gallery-conv-muted); }
.gallery-conv-result:empty { margin: 0; padding: 0; border: 0; box-shadow: none; }
.gallery-conv-dialog {
  inline-size: min(34rem, calc(100vw - 32px));
  min-inline-size: 0;
  padding: 16px;
  border: 1px solid var(--gallery-conv-edge);
  border-radius: 12px;
  background: var(--input-major, #fff);
  color: var(--gallery-conv-fg);
  box-shadow: 0 4px 14px rgb(0 0 0 / .07);
}
.gallery-conv-dialog:modal { overscroll-behavior: contain; }
.gallery-conv-dialog::backdrop { overflow: hidden; background: var(--mask, rgb(0 0 0 / .38)); overscroll-behavior: contain; }
.gallery-conv-dialog h1 { margin: 0 0 8px; font-size: 1.1rem; }
.gallery-conv-dialog .gallery-conv-actions { justify-content: flex-end; margin-block-start: 12px; }
.gallery-conv-composer-seat {
  padding: 14px;
  border-radius: 0 0 10px 10px;
  background: var(--input-major, #fff);
  box-shadow: inset 0 0 0 1px var(--gallery-conv-edge);
  color: var(--gallery-conv-muted);
  font-size: 12px;
}
.gallery-conv-compact-seat { padding-block: 4px; }
.gallery-conv-bubble {
  inline-size: fit-content;
  max-inline-size: 85%;
  margin-inline-start: auto;
  padding: 8px 12px;
  border-radius: 16px;
  background: var(--gallery-conv-bubble);
}
.gallery-conv-message-examples { display: grid; grid-template-columns: minmax(5.5rem, auto) minmax(0, 1fr); gap: 6px; align-items: center; }
.gallery-conv-message-examples > span { color: var(--gallery-conv-muted); font-size: 12px; }
.gallery-conv-batch { display: grid; gap: 4px; }
.gallery-conv-tint { filter: hue-rotate(68deg); }
.gallery-conv-reason-scroll { max-block-size: 4.5rem; overflow: auto; }
.gallery-conv-spinner {
  display: inline-block;
  flex: none;
  inline-size: .8em;
  block-size: .8em;
  border-radius: 50%;
  vertical-align: .05em;
  border: 2px solid currentColor;
  border-inline-end-color: transparent;
  background: transparent;
  animation: gallery-conv-rotate 1s linear infinite;
}
@keyframes gallery-conv-rotate { to { rotate: 1turn; } }
.gallery-conv-selection mark { background: color-mix(in srgb, var(--business, #4176e6) 32%, transparent); color: inherit; }
.gallery-conv-plan-chip { padding: 3px 7px; border-radius: 6px; background: var(--hover, #edf0f6); }
.gallery-conv-secret-line { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }
.gallery-conv-draft-display { padding-inline: 14px; }
.gallery-conv-send-row { display: flex; justify-content: flex-end; padding-inline: 8px; }
.gallery-conv-send-status { padding-inline: 14px; color: var(--gallery-conv-muted); font-size: 12px; }
.gallery-conv-send-example:has([data-panel="locked"]:not([hidden])) > .gallery-conv-send-draft,
.gallery-conv-send-example:has(.gallery-conv-send-draft:placeholder-shown) .gallery-conv-send-ready,
.gallery-conv .gallery-conv-send-example .gallery-conv-send-empty { display: none; }
.gallery-conv .gallery-conv-send-example:has(.gallery-conv-send-draft:placeholder-shown) .gallery-conv-send-empty { display: inline-grid; }
.gallery-conv-upload-thumb { display: grid; grid-template-columns: 64px; gap: 2px; text-align: center; }
.gallery-conv-upload-thumb small:not(.gallery-conv-error) { color: var(--gallery-conv-muted); }
.gallery-conv .dsh-command-popup { margin-block-start: 4px; }
.gallery-conv > .dsh-input { inline-size: 100%; }
.gallery-conv .dsh-input-suggestion { margin-block-start: 5px; }
.gallery-conv-popup > summary, .gallery-conv-trigger {
  inline-size: fit-content;
  padding: 3px 8px;
  border-radius: 8px;
  color: var(--gallery-conv-muted);
  font-size: 12px;
}
.gallery-conv-popup[open] > summary { background: var(--hover, #edf0f6); }
.gallery-conv-popup > .fnd-menu { margin-block-start: 4px; }
.gallery-conv-popup [data-panel] { padding-block-start: 5px; }
.gallery-conv-choice { display: grid; gap: 4px; min-inline-size: 0; margin: 0; padding: 5px; border: 0; }
.gallery-conv-choice legend { color: var(--gallery-conv-muted); font-size: 12px; }
.gallery-conv .gallery-conv-plan-chip { background: color-mix(in srgb, var(--business, #4176e6) 12%, transparent); color: var(--business, #4176e6); }
.gallery-conv-approval-frame, .gallery-conv-review-frame { display: flex; justify-content: center; padding: 8px min(16px, 4%) 12px; }
.gallery-conv .dsh-approval-warning { position: relative; }
.gallery-conv .dsh-approval-warning-pop { position: absolute; z-index: 1; inset-inline-end: 0; inline-size: min(420px, 100%); }
.gallery-conv .dsh-question-panel { margin-block: 4px 7px; }
.gallery-conv .gallery-conv-has-answer, .gallery-conv-answer-step:has(input:checked) .gallery-conv-needs-answer { display: none; }
.gallery-conv-answer-step:has(input:checked) .gallery-conv-has-answer { display: inline-flex; }
.gallery-conv-review-frame { padding-block: 6px 10px; }
.gallery-conv-goal-empty, .dsh-work-goal:has(input:placeholder-shown) .gallery-conv-goal-can-save { display: none; }
.dsh-work-goal:has(input:placeholder-shown) .gallery-conv-goal-empty { display: inline-block; }
@media (prefers-reduced-motion: reduce) {
  .gallery-conv .gallery-conv-spinner { animation: none; }
}
`
}
