import { outputDirectory, readInputs } from './baseline/publish.ts'
import { buildNativePreview } from './build-native-preview.ts'
import { readSkinSource, resolveSkin, type SkinTarget } from './skin-target.ts'

export async function buildSkinPreview(target?: SkinTarget) {
  const skin = target ?? (await resolveSkin())
  const { id, manifest } = skin
  const previewDirectory = manifest.previewDirectory ?? id
  const output = new URL(`dist/preview/${previewDirectory}/`, skin.root)
  outputDirectory(skin.root, `dist/preview/${previewDirectory}`, false)
  // 只核对本次要写入的目录。旧图鉴用 skin.json，新页面在 HTML 中保存归属。
  const files = readInputs(output, ['skin.json', 'index.html'])
  const record = files.get('skin.json')
  const page = files.get('index.html')?.toString('utf8', 0, 4096)
  const meta = page?.match(/<meta name="dss-skin" content="([^"]+)">/u)?.[1]
  const owner = record ? JSON.parse(record.toString('utf8')).id : meta && JSON.parse(meta.replaceAll('&quot;', '"')).id
  if (owner ? owner !== id : page !== undefined) throw new Error(`预览目录 ${previewDirectory} 已有其他内容，请更换预览目录。`)
  return buildNativePreview({ ...skin, ...(await readSkinSource(skin)) })
}

export async function previewSkin() {
  const args = process.argv.slice(2)
  if (!args.includes('--watch')) return buildSkinPreview()
  const { watchPreview } = await import('./preview/watch.ts')
  await watchPreview(args.filter((arg) => arg !== '--watch'))
}

if (import.meta.main) await previewSkin()
