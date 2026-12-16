import { mkdir, writeFile } from 'node:fs/promises'

import { buildNativeReference } from '../build-native-reference.ts'
import { generateTokens } from '../generate-tokens.ts'
import { prepareGallery, writeGallery } from '../preview/prepare-gallery.ts'
import type { candidateData } from './candidate.ts'

type Proposal = ReturnType<typeof candidateData>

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
  return { totals, tokens, reference }
}

/** 原生样本和页面只留在审阅目录，不向交互预览写入任何文件。 */
export function adoptedFiles(files: Map<string, Buffer>) {
  return new Map([...files].filter(([name]) => !name.startsWith('dist/preview/')))
}
