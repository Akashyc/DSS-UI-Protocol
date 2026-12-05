import { copyFile, cp, readFile, readdir, writeFile } from 'node:fs/promises'

import type { SkinPreviewModule } from './preview/gallery-types.ts'
import { resolveSkin } from './skin-target.ts'

const { id, directory, manifest } = await resolveSkin()
const native = new URL('../native/', import.meta.url)
const gallery = new URL('gallery/', native)
const previewDirectory = manifest.previewDirectory ?? id
const output = new URL(`../dist/preview/${previewDirectory}/`, import.meta.url)
const compiledSkinDirectory = new URL(`../dist/protocol/skins/${id}/`, import.meta.url)
const { createPreview }: SkinPreviewModule = await import(new URL('preview.ts', directory).href)
const preview = await createPreview({ compiledSkinDirectory })

await cp(gallery, output, { recursive: true })
await Promise.all(['source.json', 'DSH-UIUX-LICENSE'].map((name) => copyFile(new URL(name, native), new URL(name, output))))
const pages = (await readdir(gallery, { withFileTypes: true })).filter((entry) => entry.isFile() && /^[a-z-]+\.html$/u.test(entry.name))
for (const { name } of pages) {
  const original = await readFile(new URL(name, gallery), 'utf8')
  await writeFile(new URL(name, output), await preview.renderPage(name, original), 'utf8')
}
await preview.finish?.(output)
console.log(`已生成${manifest.name}图鉴：dist/preview/${previewDirectory}/index.html（${pages.length} 页）`)
