import { readFile } from 'node:fs/promises'

export const specimenGallery = new URL('../../native/gallery/', import.meta.url)
export const layoutPages = ['primitives.html', 'product.html', 'product-shell.html', 'product-dock.html', 'product-panels.html', 'product-settings.html']

const windowCards =
  ':is(#onboarding-modal, #welcome-notice, #shortcut-reference, #platform-overlay, #desktop-onboarding, #desktop-onboarding-entry, #shortcuts-row, #account-notice-stack)'
const specimenLayout = `<style>
/* 限制卡片列的最小宽度，检索标本中的长行只在展示区内滚动。 */
.section > .cards { grid-template-columns: minmax(0, 1fr); }
#search-block > .specs > .spec > .stage { overflow-x: auto; }
/* 产品面板的定宽标本从起点起滚动，避免居中时左侧内容落到可滚范围之外。 */
:is(#g-panels, #g-overlays) :is(.stage, .props[open]) { overflow-x: auto; }
:is(#g-panels, #g-overlays) .stage:not([data-align="start"]) { justify-content: safe center; }
/* The frozen page has 32px outer gutters and a 248px rail with a 32px gap above 1080px. */
:is(#input-bar, #chat-view) { box-sizing: border-box; max-inline-size: calc(100vw - 2 * 32px); }
@media (width > 1080px) {
  :is(#input-bar, #chat-view) { max-inline-size: calc(100vw - 2 * 32px - 248px - 32px); }
}
:is(#input-bar, #chat-view) > .card-head .src { overflow-wrap: anywhere; }
:is(#input-bar, #chat-view) > .specs > .spec { inline-size: 100%; }
:is(#input-bar, #chat-view) > .specs > .spec > .stage { display: block; }
${windowCards} > .card-head .src { overflow-wrap: anywhere; }
#platform-overlay > .specs > .spec { flex: 1 1 420px; }
:is(#desktop-onboarding, #desktop-onboarding-entry) > .specs > .spec { inline-size: 100%; }
@media (width <= 560px) {
  #account-notice-stack > .specs > .spec { inline-size: 100%; }
  ${windowCards} { margin-inline: -16px; padding-inline: 12px; }
  ${windowCards} .stage { padding: 0; }
  #shortcuts-row .stage { padding-inline: 12px; }
}
.card > .specs figcaption {
  margin-block-end: 10px;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.card .spec-note { display: block; margin-block-start: 3px; font-weight: 400; }
.card :is(.spec-note, .src, .notes, .toklabel, .tok, .props summary, .props th, .props td code.ty) {
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.card :is(figcaption, .notes, .props td:last-child) code { color: var(--dsw-alias-label-primary); overflow-wrap: anywhere; }
</style>`

// 在图鉴的 Shadow DOM 内模拟全窗口，原生与皮肤页使用同一份尺寸规则。
const modalLayout = `
:host > div:has(> .snapshotStatic[role="presentation"]) { min-inline-size: 0; max-inline-size: 100%; }
@media (width <= 560px) { .snapshotStatic[role="presentation"] { padding-inline: 8px; } }`

// 冻结样例只给了外框 1000 × 720。让内层铺满宽度，正文、操作与导航按内容撑高，避免绝对定位相互遮挡。
const onboardingLayout = `
:host > div:has(> .c1-onboardingOverlay.snapshotStatic) {
  container-type: inline-size;
  min-inline-size: 0;
  max-inline-size: 100%;
  block-size: auto !important;
}
.c1-onboardingOverlay.snapshotStatic { inline-size: 100%; block-size: auto; }
.c0-page[data-desktop-onboarding] {
  --page-padding: clamp(20px, 5cqi, 60px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 32px;
  align-items: center;
  block-size: auto;
  min-block-size: clamp(480px, 72cqi, 720px);
  padding-block: clamp(32px, 5cqi, 56px);
}
.c0-content, .c0-welcome .c0-copy, .c0-primaryAction, .c0-navigation { position: static; transform: none; }
.c0-content { margin-block: auto; }
.c0-welcome { block-size: auto; }
.c0-welcome .c0-copy { max-inline-size: calc(100% - 2 * var(--page-padding)); margin-inline: auto; }
.c0-start { max-inline-size: 100%; }
.c0-primaryAction { margin-block-start: 0; }
@container (width < 680px) {
  .c0-purposeCards, .c0-processCards { grid-template-columns: minmax(0, 1fr); }
  .c0-purpose, .c0-process { gap: 28px; }
  .c0-brand { white-space: normal; }
}`

const windowLayouts: Readonly<Record<string, string>> = {
  // 递归分栏的两条标签轨各留 84px 给内边距、间隔与工具键。右栏占 42%，容纳 210px 页签至少需 700px 总宽。
  'dock-surface': `
:host > div:has(> [data-dockkit-surface] > [data-dockkit-split]) {
  --split-preview-width: 704px;
  overflow-x: auto;
  inline-size: var(--split-preview-width) !important;
  & > [data-dockkit-surface] { min-inline-size: var(--split-preview-width); }
}`,
  'onboarding-modal': modalLayout,
  'welcome-notice': modalLayout,
  // 快捷键面板向下平移 30px，底部多留 60px 让上下各有 54px。
  'shortcut-reference': `${modalLayout}
.snapshotStatic[role="presentation"] { height: auto !important; padding-block: 24px 84px; }`,
  // 返回栏占 48px，其余 240px 留给原生视图的加载或重试状态。
  'platform-overlay': `
:host > .c0-overlay { inline-size: 100%; block-size: 288px; }`,
  // 静态气泡在图鉴里是按钮的兄弟节点。右侧空间不足时另起一行，宿主浮层仍由宿主定位。
  'shortcuts-row': `
:host > div:has(> .c0-setting) { container-type: inline-size; min-inline-size: 0; max-inline-size: 100%; }
@container (width < 480px) {
  .c0-settingText { padding-inline-end: 0; }
  .c0-setting:has(> .c1-bubble.snapshotStatic) { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
  .c0-setting > .c1-bubble.snapshotStatic { grid-column: 1 / -1; justify-self: end; }
}`,
  'account-notice-stack': `
@media (width <= 560px) {
  :host > div:has(> .stack.snapshotStatic) { box-sizing: border-box; min-inline-size: 0; max-inline-size: 100%; padding-block: 24px 16px; }
  .stack.snapshotStatic { max-inline-size: 100%; margin-inline: auto; }
}`,
  'desktop-onboarding': onboardingLayout,
  'desktop-onboarding-entry': `${onboardingLayout}
.c0-page[data-desktop-onboarding="loading"] { justify-content: center; }
.c0-page > .c0-status[role="alert"] {
  position: static;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  align-items: center;
  justify-content: center;
  max-inline-size: calc(100% - 2 * var(--page-padding));
  text-align: center;
  transform: none;
}`
}

function fitWindowSpecimens(html: string) {
  return html.replace(/<article class="card" id="([^"]+)"[\s\S]*?<\/article>/gu, (card, id: string) => {
    if (!Object.hasOwn(windowLayouts, id)) return card
    // 箭头的 SVG 属性和 url() 都使用单引号，只编码地址内部的引号，保留原路径。
    if (id === 'desktop-onboarding' || id === 'desktop-onboarding-entry') {
      card = card.replace(
        /(class="c0-backIcon" style="mask-image:url\(')(data:image\/svg\+xml,[^"]+)('\)")/gu,
        (_, start: string, image: string, end: string) => start + image.replaceAll("'", '%27') + end
      )
    }
    return card.replaceAll('</style>', `\n${windowLayouts[id]}\n</style>`)
  })
}

// 说明里只有成对的行内代码标签需要还原。跳过标本模板，保留代码内容及其他转义文本。
function formatDescriptions(html: string) {
  return html.replace(/<template shadowrootmode="open">[\s\S]*?<\/template>|<(figcaption|td)>[\s\S]*?<\/\1>/gu, (block, tag?: string) =>
    tag ? block.replace(/&lt;code&gt;([^<]*?)&lt;\/code&gt;/gu, '<code>$1</code>') : block
  )
}

/** 冻结图鉴未附带鲸尾 APNG。只移除引用该遮罩的增强分支，沿用标本内嵌的静态 SVG。 */
function useStaticWhaleTail(html: string) {
  return html.replace(/^@supports \(mask-mode: alpha\) and \(mask-image: url\(''\)\) \{[^<]*?^\}/gmu, (block) =>
    /mask: url\('\.\/running-whale@2x\.(?:c[02]-)?png'\)/u.test(block) ? '' : block
  )
}

export async function readSpecimenPage(name: string) {
  const html = await readFile(new URL(name, specimenGallery), 'utf8')
  if (!layoutPages.includes(name)) return html
  let page = name === 'product.html' || name === 'product-settings.html' ? useStaticWhaleTail(html) : html
  if (name === 'product-settings.html' || name === 'product-dock.html') page = fitWindowSpecimens(page)
  return formatDescriptions(page).replace('</head>', `${specimenLayout}\n</head>`)
}
