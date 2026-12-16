import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

import { prepareGallery, type Gallery } from '../preview/prepare-gallery.ts'
import type { Frozen } from './catalog.ts'

type FrozenCard = Frozen['materials']['cards'][number]
type Manifest = Gallery['report'] & { schemaVersion: number; source: Gallery['source'] }
type PreviewCard = Manifest['cards'][number]

/** 以冻结页面和卡片锚点为准，重复记录不按出现顺序取舍。 */
function indexCards<T extends Pick<PreviewCard, 'page' | 'id'>>(rows: T[], expected: Set<string>, name: string, issues: string[]) {
  const byKey = new Map<string, T | null>()
  for (const row of rows) {
    const key = `${row?.page}#${row?.id}`
    if (!expected.has(key)) issues.push(`${name} 中的 ${key} 没有对应的冻结卡片`)
    if (byKey.has(key)) {
      issues.push(`${name} 中的 ${key} 重复`)
      byKey.set(key, null)
    } else byKey.set(key, row)
  }
  return byKey
}

/** 同一资料指针下逐个核对原始序号、名称和生成状态，避免总数相同却错配标本。 */
function matchesCard(card: FrozenCard, preview: PreviewCard) {
  const { page, reference, specimens, componentIds, members } = card
  if (!reference || preview.reference !== reference || preview.originalPage !== page || !componentIds.length || new Set(componentIds).size !== members.length) {
    return false
  }
  if (!isDeepStrictEqual(preview.componentIds, componentIds) || !isDeepStrictEqual(preview.members, members)) return false
  if (!specimens.length || specimens.length !== card.expectedSamples || preview.samples !== specimens.length || !Array.isArray(preview.specimens)) return false
  return (
    preview.specimens.length === specimens.length &&
    specimens.every(({ sample, label, reference }, index) => {
      const item = preview.specimens[index]
      return (
        reference &&
        item?.sample === sample &&
        item.originalSample === sample &&
        item.reference === reference &&
        typeof item.label === 'string' &&
        item.label.trim() === label &&
        ['rendered', 'asset', 'not-rendered'].includes(item.status)
      )
    })
  )
}

/** 常规审计在内存中核对原始标本，升级审阅读回本轮生成的候选清单。 */
export function auditGallery(frozen: Frozen, candidate?: URL) {
  const issues: string[] = []
  const originals = frozen.materials.cards
  const expected = new Set(originals.map(({ page, id }) => `${page}#${id}`))
  const samples = originals.reduce((sum, card) => sum + card.specimens.length, 0)
  let native: Manifest
  if (candidate) {
    native = JSON.parse(readFileSync(new URL('native/specimens.json', candidate), 'utf8'))
  } else {
    const { source, report } = prepareGallery()
    native = { schemaVersion: 1, source, ...report }
  }
  if (native.schemaVersion !== 1 || !isDeepStrictEqual(native.source, frozen.source)) issues.push('图鉴的清单版本或冻结来源不匹配')
  if (native.totals?.cards !== originals.length || native.totals?.samples !== samples) issues.push('卡片或标本总数与冻结记录不匹配')
  const baseline = indexCards(originals, expected, '冻结资料', issues)
  const cards = indexCards(native.cards, expected, '原生图鉴', issues)
  for (const original of originals) {
    const key = `${original.page}#${original.id}`
    const card = cards.get(key)
    const unique = baseline.get(key) && originals.filter((item) => item.reference === original.reference).length === 1
    if (!unique || !card || !matchesCard(original, card)) issues.push(`${key} 的标本缺失、重复或不匹配`)
  }
  return { issues, cards: originals.length, samples }
}
