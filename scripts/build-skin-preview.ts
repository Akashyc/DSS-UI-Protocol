import type { SkinPreviewModule } from './preview/gallery-types.ts'
import { prepareGallery, writeGallery } from './preview/prepare-gallery.ts'
import { resolveSkin } from './skin-target.ts'

/** 从已编译的皮肤和共用原生页生成皮肤图鉴，无需预先写出原生目录。 */
export async function buildSkinPreview(gallery = prepareGallery()) {
  const { id, directory, manifest } = await resolveSkin()
  const previewDirectory = manifest.previewDirectory ?? id
  const output = new URL(`../dist/preview/${previewDirectory}/`, import.meta.url)
  const compiledSkinDirectory = new URL(`../dist/protocol/skins/${id}/`, import.meta.url)
  const { createPreview }: SkinPreviewModule = await import(new URL('preview.ts', directory).href)
  const preview = await createPreview({ compiledSkinDirectory, readNativePage: (name) => gallery.pages.get(name) })
  await writeGallery(output, gallery, preview)
  console.log(`已生成${manifest.name}图鉴：dist/preview/${previewDirectory}/index.html（${gallery.pages.size} 页）`)
}

if (import.meta.main) await buildSkinPreview()
