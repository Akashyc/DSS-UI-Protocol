export const layoutPages = ['primitives.html', 'product.html', 'product-shell.html', 'product-dock.html', 'product-panels.html', 'product-settings.html']

/** 两栏从本页取同一份内联样式和脚本，避免把字体和组件在文件里存三遍。 */
export function comparisonDocument(document: Document) {
  const style = document.getElementById('preview-style')!
  const script = document.getElementById('preview-script')!
  return `<!doctype html>
<html lang="zh-CN" data-platform="win32" data-preview-pane>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${style.outerHTML}</head>
<body><div id="root"></div>${script.outerHTML}</body>
</html>`
}

const windowCards =
  ':is(#onboarding-modal, #welcome-notice, #shortcut-reference, #platform-overlay, #desktop-onboarding, #desktop-onboarding-entry, #shortcuts-row, #account-notice-stack)'
const specimenLayout = `<style>
/* 窄窗内文案可折行，定宽标本从左侧起滚动，保留标本本身的尺寸。 */
.section > .cards { grid-template-columns: minmax(0, 1fr); }
.card-title { flex-wrap: wrap; }
.card :is(.summary, .var), .section > .lead, .masthead { overflow-wrap: anywhere; }
.masthead .meta { white-space: normal; }
.masthead :is(p, .meta), .rail h2, .rail .leaf, .rail a .n, .section > .lead, .count, .footnote {
  color: var(--dsw-alias-label-secondary);
}
.card .native-parameter { margin-inline-end: 6px; color: var(--dsw-alias-label-primary); font-weight: 600; }
.spec > .stage:not([data-align="start"]) { justify-content: safe center; }
.spec > .stage[data-overflow-x], .props[open] { overflow-x: auto; }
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

// 只让实际超宽的展示区裁切和滚动，避免普通菜单、浮层的外阴影被展示区截断。
const specimenOverflow = `<script>
{
  const observer = new ResizeObserver((entries) => {
    const widths = entries.map(({ target }) => [target, target.scrollWidth > target.clientWidth])
    for (const [stage, overflow] of widths) stage.toggleAttribute('data-overflow-x', overflow)
  })
  document.querySelectorAll('.spec > .stage').forEach((stage) => observer.observe(stage))
}
</script>`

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
  // 提示以卡片标题区为定位基准，最大宽度包含两侧内边距，长路径仍按原样式换行。
  'agent-preset-section': `
.c3-cardBroken .c3-brokenTip { box-sizing: border-box; }`,
  // 递归分栏的两条标签轨各留 84px 给内边距、间隔与工具键。右栏占 42%，容纳 210px 页签至少需 700px 总宽。
  'dock-surface': `
:host > div:has(> [data-dockkit-surface] > [data-dockkit-split]) {
  --split-preview-width: 704px;
  overflow-x: auto;
  inline-size: var(--split-preview-width) !important;
  & > [data-dockkit-surface] { min-inline-size: var(--split-preview-width); }
}`,
  // 上方落点只占内容区的 40%。给展示窗格留足高度，避免图标挤掉「上分栏」的文字。
  'pane-drop-hints': `
:host > div:has(> [data-dockkit-drop-zones="edges"] [data-dockkit-dock-zone="top"]) { min-block-size: 280px; }`,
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

/** 冻结图鉴未附带鲸尾 APNG。只移除引用该遮罩的增强分支，沿用标本内嵌的静态 SVG。 */
function useStaticWhaleTail(html: string) {
  return html.replace(/^@supports \(mask-mode: alpha\) and \(mask-image: url\(''\)\) \{[^<]*?^\}/gmu, (block) =>
    /mask: url\('\.\/running-whale@2x\.(?:c[02]-)?png'\)/u.test(block) ? '' : block
  )
}

/** 只处理已组装的组件分区，两个图鉴共用同一份展示空间与离线素材适配。 */
export function fitSpecimenPage(name: string, html: string) {
  let page = name === 'product.html' || name === 'product-settings.html' ? useStaticWhaleTail(html) : html
  if (name === 'product-settings.html' || name === 'product-dock.html') page = fitWindowSpecimens(page)
  return page.replace('</head>', `${specimenLayout}\n</head>`).replace('</body>', `${specimenOverflow}\n</body>`)
}
