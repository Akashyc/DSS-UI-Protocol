import { readdir, writeFile } from 'node:fs/promises'

import type { SkinPreviewModule } from './preview/gallery-types.ts'
import { prepareGallery } from './preview/prepare-gallery.ts'
import { readSpecimenPage, specimenGallery as gallery } from './preview/specimen-page.ts'
import { resolveSkin } from './skin-target.ts'

const { id, directory, manifest } = await resolveSkin()
const previewDirectory = manifest.previewDirectory ?? id
const output = new URL(`../dist/preview/${previewDirectory}/`, import.meta.url)
const compiledSkinDirectory = new URL(`../dist/protocol/skins/${id}/`, import.meta.url)
const { createPreview }: SkinPreviewModule = await import(new URL('preview.ts', directory).href)
const preview = await createPreview({ compiledSkinDirectory })

await prepareGallery(output)
const pages = (await readdir(gallery, { withFileTypes: true })).filter((entry) => entry.isFile() && /^[a-z-]+\.html$/u.test(entry.name))
for (const { name } of pages) {
  const original = await readSpecimenPage(name)
  await writeFile(new URL(name, output), await preview.renderPage(name, original), 'utf8')
}
await preview.finish?.(output)
console.log(`已生成${manifest.name}图鉴：dist/preview/${previewDirectory}/index.html（${pages.length} 页）`)
