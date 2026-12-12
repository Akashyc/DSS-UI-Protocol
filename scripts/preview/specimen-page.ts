import { readFile } from 'node:fs/promises'

export const specimenGallery = new URL('../../native/gallery/', import.meta.url)
export const layoutPages = ['primitives.html', 'product-settings.html', 'product.html']

const specimenLayout = `<style>
/* 限制卡片列的最小宽度，检索标本中的长行只在展示区内滚动。 */
.section > .cards { grid-template-columns: minmax(0, 1fr); }
#search-block > .specs > .spec > .stage { overflow-x: auto; }
/* The frozen page has 32px outer gutters and a 248px rail with a 32px gap above 1080px. */
:is(#input-bar, #chat-view) { box-sizing: border-box; max-inline-size: calc(100vw - 2 * 32px); }
@media (width > 1080px) {
  :is(#input-bar, #chat-view) { max-inline-size: calc(100vw - 2 * 32px - 248px - 32px); }
}
:is(#input-bar, #chat-view) > .card-head .src { overflow-wrap: anywhere; }
:is(#input-bar, #chat-view) > .specs > .spec { inline-size: 100%; }
:is(#input-bar, #chat-view) > .specs > .spec > .stage { display: block; }
:is(#onboarding-modal, #welcome-notice, #shortcut-reference) > .card-head .src { overflow-wrap: anywhere; }
@media (width <= 560px) {
  :is(#onboarding-modal, #welcome-notice, #shortcut-reference) { margin-inline: -16px; padding-inline: 12px; }
  :is(#onboarding-modal, #welcome-notice, #shortcut-reference) .stage { padding: 0; }
}
</style>`

// 只调整图鉴的模拟窗口。快捷键面板向下平移 30px，底部多留 60px 让上下各有 54px。
function fitModalSpecimens(html: string) {
  return html.replace(/<article class="card" id="(onboarding-modal|welcome-notice|shortcut-reference)"[\s\S]*?<\/article>/gu, (card, id: string) => {
    const shortcuts = id === 'shortcut-reference'
    const layout = `
:host > div:has(> .snapshotStatic[role="presentation"]) { min-inline-size: 0; max-inline-size: 100%; }
${shortcuts ? '.snapshotStatic[role="presentation"] { height: auto !important; padding-block: 24px 84px; }' : ''}
@media (width <= 560px) { .snapshotStatic[role="presentation"] { padding-inline: 8px; } }`
    return card.replaceAll('</style>', `\n${layout}\n</style>`)
  })
}

export async function readSpecimenPage(name: string) {
  const html = await readFile(new URL(name, specimenGallery), 'utf8')
  if (!layoutPages.includes(name)) return html
  const page = name === 'product-settings.html' ? fitModalSpecimens(html) : html
  return page.replace('</head>', `${specimenLayout}\n</head>`)
}
