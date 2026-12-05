import { readFile } from 'node:fs/promises'

export const specimenGallery = new URL('../../native/gallery/', import.meta.url)

const specimenLayout = `<style>
/* The frozen page has 32px outer gutters and a 248px rail with a 32px gap above 1080px. */
:is(#input-bar, #chat-view) { box-sizing: border-box; max-inline-size: calc(100vw - 2 * 32px); }
@media (width > 1080px) {
  :is(#input-bar, #chat-view) { max-inline-size: calc(100vw - 2 * 32px - 248px - 32px); }
}
:is(#input-bar, #chat-view) > .card-head .src { overflow-wrap: anywhere; }
:is(#input-bar, #chat-view) > .specs > .spec { inline-size: 100%; }
:is(#input-bar, #chat-view) > .specs > .spec > .stage { display: block; }
</style>`

export async function readSpecimenPage(name: string) {
  const html = await readFile(new URL(name, specimenGallery), 'utf8')
  return name === 'product.html' ? html.replace('</head>', `${specimenLayout}\n</head>`) : html
}
