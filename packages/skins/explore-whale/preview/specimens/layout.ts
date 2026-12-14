// 代码卡和标题共用同一圈外框。正文保留原有 pre 内边距，标题仍可吸顶。
const codeCard = `
@media (forced-colors: none) {
  :host .c1-block:has(> .c1-bannerWrap) {
    --dsl-code-block-border-radius: var(--dss-whale-radius-xs);
    padding: 0;
  }
  :host .c1-bannerWrap > [data-code-block-banner] {
    background-color: var(--dss-chat-rest);
    box-shadow: inset 0 -.5px var(--dss-chat-edge);
  }
}`

// 内嵌代码和终端沿用自己的标题、正文和内边距，只用同一变量对齐各段外角。
const nestedCodeCard = `
@media (forced-colors: none) {
  :host .c3-block.c3-card:has(> .c3-bannerWrap) {
    --dsl-code-block-border-radius: var(--dss-whale-radius-xs);
  }
}`

const terminal = `
@media (forced-colors: none) {
  :host .c3-block[data-terminal] {
    --dsl-terminal-radius: var(--dss-whale-radius-xs);
  }
}`

// 预设上半区沿用外壳上角，让底部与操作行直角相接。
const preset = `
@media (forced-colors: none) {
  :host .c3-card[data-agent-preset-id] > button.c3-cardMain {
    border-start-start-radius: inherit;
    border-start-end-radius: inherit;
  }
}`

const taskDetail = `
:host button.c0-linkedSession[data-dss-whale-inline-action] {
  gap: 6px;
  padding-inline: 8px;
}`

// 独立编辑样例没有下方工具行。把间距留在滚动区内，避免换行后最后一行紧贴裁切边缘。
const editor = `
:host > div:has(> [data-composer-card]) {
  --dsh-composer-text-max-height: 336px;
  min-inline-size: 0;
  max-inline-size: 100%;
}
:host [data-composer-card] > [data-input-scroll]:last-child {
  box-sizing: border-box;
  padding-block-end: 12px;
}
:host [data-composer-chip] > .c2-chip {
  max-inline-size: min(240px, calc(100% - 8px));
}`

// 只补出队列下方输入卡的上沿。接缝由它画一次，保留队列面板自身的三条边。
const queue = `
:host [data-queue-dock] {
  min-inline-size: 0;
  max-inline-size: 100%;
  margin-block-end: 0;
}
:host [data-queue-dock] > .panel {
  border-end-start-radius: 0;
  border-end-end-radius: 0;
}
:host [data-queue-dock]::after {
  display: block;
  block-size: 20px;
  background-color: var(--dss-chat-overlay, Canvas);
  border: 1px solid var(--dss-whale-edge-3, CanvasText);
  border-block-end: 0;
  mask-image: linear-gradient(black 20%, transparent);
  content: '';
}`

// 右侧刻度和回底键共用预留空间，短会话和滚到底部时均不显示回底键。
const chat = `
:host .c0-scroll:has([data-chat-flow]) {
  padding-inline: clamp(12px, 6cqi, 56px) 56px;
}
:host .c0-toBottomSlot {
  padding-right: max(12px, calc((100% - var(--dsh-chat-content-width)) / 2 - 48px));
}
:host .c0-toBottom[hidden] {
  display: none;
}`

const band = `
:host .band[role="group"] .box[data-border][data-direction="column"] {
  gap: 2px;
  padding: 8px 12px;
  overflow-wrap: anywhere;
}`

/** 只在鲸影离线标本内补足缺失的布局上下文。 */
export const specimenLayouts: Readonly<Record<string, string>> = {
  'code-block': codeCard,
  'markdown-text': codeCard,
  'markdown-body': nestedCodeCard,
  'cordis-define-row': nestedCodeCard,
  'terminal-block': terminal,
  'agent-preset-section': preset,
  'task-detail': taskDetail,
  'queue-dock': queue,
  'chat-view': chat,
  band,
  'reference-chip-node': editor,
  'command-chip-node': editor,
  'command-chip': editor,
  'decorator-portals': editor,
  'draft-editor': editor,
  'composer-content-editable': editor
}
