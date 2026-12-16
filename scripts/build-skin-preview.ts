import type { SkinPreviewModule } from './preview/gallery-types.ts'
import { prepareGallery, writeGallery, writeGalleryRecords, type Gallery } from './preview/prepare-gallery.ts'
import { resolveSkin } from './skin-target.ts'

/** 皮肤预览命令才编译现用皮肤，候选审阅沿用独立的编译目录。 */
export async function buildSkinPreview() {
  await import('./build-protocol.ts')
  const gallery = prepareGallery()
  const { id, directory, manifest } = await resolveSkin()
  const previewDirectory = manifest.previewDirectory ?? id
  const output = new URL(`../dist/preview/${previewDirectory}/`, import.meta.url)
  const compiledSkinDirectory = new URL(`../dist/protocol/skins/${id}/`, import.meta.url)
  await writeSkinPreview(gallery, directory, compiledSkinDirectory, output)
  await writeGalleryRecords(new URL('../native/', output), gallery)
  console.log(`已生成${manifest.name}图鉴：dist/preview/${previewDirectory}/index.html（${gallery.pages.size} 页）`)
}

/** 基线更新使用独立的编译目录和输出目录，皮肤入口仍由协议仓的登记信息决定。 */
export async function writeSkinPreview(gallery: Gallery, directory: URL, compiledSkinDirectory: URL, output: URL) {
  const { createPreview }: SkinPreviewModule = await import(new URL('preview.ts', directory).href)
  const preview = await createPreview({ compiledSkinDirectory, readNativePage: (name) => gallery.pages.get(name) })
  await writeGallery(output, gallery, preview)
}

if (import.meta.main) await buildSkinPreview()
