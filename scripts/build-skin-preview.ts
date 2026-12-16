import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { build } from 'esbuild'

import { motionNotices } from './build-motion.ts'
import { buildNativePreview } from './build-native-preview.ts'
import type { SkinPreviewModule } from './preview/gallery-types.ts'
import { prepareGallery, writeGallery, writeGalleryRecords, type Gallery } from './preview/prepare-gallery.ts'
import { readSkinSource, resolveSkin, skinMetadata } from './skin-target.ts'

/** 旧图鉴由 preview.ts 识别，清单中的目录别名只决定输出位置。 */
export async function buildSkinPreview(target?: Awaited<ReturnType<typeof resolveSkin>>) {
  const skin = target ?? (await resolveSkin())
  const { id, directory, manifest } = skin
  const previewDirectory = manifest.previewDirectory ?? id
  if (!existsSync(new URL('preview.ts', directory))) {
    return buildNativePreview({ ...skin, ...(await readSkinSource(skin)) })
  }
  const gallery = prepareGallery()
  const output = new URL(`dist/preview/${previewDirectory}/`, skin.root)
  const dist = new URL('dist/', skin.root)
  await mkdir(dist, { recursive: true })
  const scratch = await mkdtemp(fileURLToPath(new URL('.gallery-', dist)))
  try {
    await writeSkinPreview(gallery, directory, new URL(`protocol/skins/${id}/`, pathToFileURL(`${scratch}/`)), output)
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
  await writeFile(new URL('skin.json', output), `${JSON.stringify(skinMetadata(skin), null, 2)}\n`)
  await writeGalleryRecords(new URL('../native/', output), gallery)
  console.log(`已生成${manifest.name}图鉴：dist/preview/${previewDirectory}/index.html（${gallery.pages.size} 页）`)
}

/** 旧图鉴与升级审阅共用临时编译目录结构，均不读写正式组件库。 */
export async function writeSkinPreview(gallery: Gallery, directory: URL, compiledSkinDirectory: URL, output: URL) {
  const motion = new URL('../../motion/', compiledSkinDirectory)
  await mkdir(motion, { recursive: true })
  await writeFile(new URL('THIRD-PARTY-NOTICES.txt', motion), await motionNotices())
  await writeFile(new URL('../../package.json', compiledSkinDirectory), '{"type":"module"}\n')
  await build({
    entryPoints: [fileURLToPath(new URL('index.ts', directory))],
    outfile: fileURLToPath(new URL('index.js', compiledSkinDirectory)),
    platform: 'node',
    target: 'es2022',
    format: 'esm',
    bundle: true,
    external: ['react', 'react-dom'],
    legalComments: 'inline'
  })
  const { createPreview }: SkinPreviewModule = await import(new URL('preview.ts', directory).href)
  const preview = await createPreview({ compiledSkinDirectory, readNativePage: (name) => gallery.pages.get(name) })
  await writeGallery(output, gallery, preview)
}

export async function previewSkin() {
  const args = process.argv.slice(2)
  if (!args.includes('--watch')) return buildSkinPreview()
  const { watchPreview } = await import('./preview/watch.ts')
  await watchPreview(args.filter((arg) => arg !== '--watch'))
}

if (import.meta.main) await previewSkin()
