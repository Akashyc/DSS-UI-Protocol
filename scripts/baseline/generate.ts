import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

import { motionNotices } from '../build-motion.ts'
import { buildNativeReference } from '../build-native-reference.ts'
import { writeSkinPreview } from '../build-skin-preview.ts'
import { generateTokens } from '../generate-tokens.ts'
import { prepareGallery, writeGallery } from '../preview/prepare-gallery.ts'
import { resolveSkin } from '../skin-target.ts'
import type { candidateData } from './candidate.ts'

type Proposal = ReturnType<typeof candidateData>

/** 只为图鉴编译仓内的皮肤入口。不使用上次的组件库或安装包里的脚本，也不清空正式构建目录。 */
async function previewSkin(scratch: URL, gallery: ReturnType<typeof prepareGallery>, preview: URL) {
  const { directory, manifest, id } = await resolveSkin(['explore-whale'])
  const compiled = new URL(`protocol/skins/${id}/`, scratch)
  const motion = new URL('protocol/motion/', scratch)
  await mkdir(motion, { recursive: true })
  await writeFile(new URL('THIRD-PARTY-NOTICES.txt', motion), await motionNotices())
  await writeFile(new URL('protocol/package.json', scratch), '{"type":"module"}\n')
  await build({
    entryPoints: [fileURLToPath(new URL('index.ts', directory))],
    outfile: fileURLToPath(new URL('index.js', compiled)),
    platform: 'node',
    target: 'es2022',
    format: 'esm',
    bundle: true,
    external: ['react', 'react-dom'],
    legalComments: 'inline'
  })
  const alias = manifest.previewDirectory ?? id
  await writeSkinPreview(gallery, directory, compiled, new URL(`${alias}/`, preview))
  return alias
}

/** 一次生成整组候选。只输出由本机资料派生的数据，原始标本、中文说明、插件记录和许可仍从仓内读取。 */
export async function generateCandidate(scratch: URL, materials: URL, data: Proposal) {
  const output = new URL('files/', scratch)
  const root = new URL('native/', output)
  const preview = new URL('dist/preview/', output)
  await mkdir(new URL('data/', root), { recursive: true })
  for (const [name, body] of [
    ['source.json', data.source],
    ['data/components.json', data.inventory],
    ['data/tokens.json', data.theme]
  ] as const) {
    await writeFile(new URL(name, root), `${JSON.stringify(body, null, 2)}\n`)
  }

  const tokens = await generateTokens(root, new URL('packages/ui/foundation-tokens.ts', output))
  const reference = await buildNativeReference(root, new URL('dist/reference/dsh-native-components.json', output), materials)
  const gallery = prepareGallery(root, materials, true)
  const { totals, issues } = gallery.report
  if (tokens !== data.theme.totals.tokens || reference.components !== totals.components) throw new Error('候选清单与词元或开发索引计数不一致')
  if (totals.missingCards || totals.missingSamples || totals.unassigned || issues.length) {
    data.blockers.push({ area: '图鉴', item: 'native/specimens.json', reason: '原卡片、样例或组件关联存在缺口' })
  }
  await writeGallery(new URL('native/', preview), gallery)
  const skin = await previewSkin(scratch, gallery, preview)
  return { totals, tokens, reference, skin }
}

/** 两份候选始终标注为预览。只有核对完成且实际采用时，才把现用页面的来源说明切换为正式措辞。 */
export function adoptedFiles(files: Map<string, Buffer>) {
  const active = new Map(files)
  for (const [name, body] of active) {
    // 原生静态页和字体只留在候选目录。正式目录只接收审阅记录和许可。
    if (name.startsWith('dist/preview/native/')) {
      if (!/^dist\/preview\/native\/(?:specimens\.json|source\.json|DSH-UIUX-LICENSE)$/u.test(name)) active.delete(name)
      continue
    }
    if (!/^dist\/preview\/[^/]+\/[^/]+\.html$/u.test(name)) continue
    const html = body
      .toString('utf8')
      .replace('<div class="meta">候选预览 · DSH ', '<div class="meta">已采用 · DSH ')
      .replaceAll('候选数据和原始标本', '已采用的基线')
      .replaceAll('候选主题', '已采用的主题')
    active.set(name, Buffer.from(html))
  }
  return active
}
