import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'

import type { Gallery } from '../preview/prepare-gallery.ts'
import type { Frozen } from './catalog.ts'

type FrozenCard = Frozen['materials']['cards'][number]
type Manifest = Gallery['report'] & { schemaVersion: number; source: Frozen['source'] }
type PreviewCard = Manifest['cards'][number]
type Coverage = Pick<PreviewCard, 'page' | 'id' | 'samples'> & {
  themed: number
  exceptions?: { sample: number; reason: 'asset' | 'not-rendered' }[]
}
type Card = Pick<Coverage, 'page' | 'id' | 'samples'> & {
  key: string
  injected: number | null
  status: 'injected' | 'partial' | 'none' | 'unknown'
}

/** 只读已有记录。缺文件或无效 JSON 时不触发图鉴生成。 */
function readRecord<T>(root: URL, path: string, issues: string[]): T | null {
  try {
    return JSON.parse(readFileSync(new URL(path, root), 'utf8')) as T
  } catch {
    issues.push(`无法读取或解析 ${path}`)
    return null
  }
}

/** 以冻结页面和卡片锚点为准，重复记录不按出现顺序取舍。 */
function indexCards<T extends Pick<Card, 'page' | 'id'>>(rows: T[], expected: Set<string>, name: string, issues: string[]) {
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

/** 仅图像与未渲染标本仍占原始序号，但不能计入注入数。 */
function matchesCoverage(card: PreviewCard, row: Coverage) {
  const exceptions = card.specimens.flatMap(({ sample, status }) => (status === 'rendered' ? [] : [{ sample, reason: status }]))
  return (
    row.samples === card.samples &&
    Number.isInteger(row.themed) &&
    row.themed >= 0 &&
    row.themed <= card.samples - exceptions.length &&
    isDeepStrictEqual(row.exceptions ?? [], exceptions)
  )
}

/** 只报告离线标本注入数量，不能据此判定宿主控件或任一部位实际命中。 */
export function auditGallery(frozen: Frozen, previewDirectory: string, root = new URL('../../dist/preview/', import.meta.url)) {
  const issues: string[] = []
  const originals = frozen.materials.cards
  const expected = new Set(originals.map(({ page, id }) => `${page}#${id}`))
  const samples = originals.reduce((sum, card) => sum + card.specimens.length, 0)
  const native = readRecord<Manifest>(root, 'native/specimens.json', issues)
  const skin = readRecord<Manifest>(root, `${previewDirectory}/specimens.json`, issues)
  const coverage = readRecord<Coverage[]>(root, `${previewDirectory}/coverage.json`, issues)
  const available = native !== null && skin !== null && Array.isArray(native.cards) && Array.isArray(skin.cards) && Array.isArray(coverage)
  if (!available && !issues.length) issues.push('图鉴缺少标本或注入记录列表')
  const aligned = [native, skin].every((data) => data?.schemaVersion === 1 && isDeepStrictEqual(data.source, frozen.source))
  if (available && !aligned) issues.push('原生或皮肤图鉴的清单版本、冻结来源不匹配')
  if (available && aligned && [native, skin].some((data) => data?.totals?.cards !== originals.length || data?.totals?.samples !== samples)) {
    issues.push('图鉴卡片或标本总数与冻结记录不匹配')
  }
  const readable = available && aligned
  const baseline = indexCards(originals, expected, '冻结资料', issues)
  const before = indexCards(readable ? native.cards : [], expected, '原生图鉴', issues)
  const after = indexCards(readable ? skin.cards : [], expected, '皮肤图鉴', issues)
  const counts = indexCards(readable ? coverage : [], expected, '注入清单', issues)
  const cards = originals.map<Card>((original) => {
    const { page, id, specimens } = original
    const key = `${page}#${id}`
    const card = { key, page, id, samples: specimens.length }
    const preview = before.get(key)
    const row = counts.get(key)
    const unique = baseline.get(key) && originals.filter((item) => item.reference === original.reference).length === 1
    if (!unique || !preview || !row || !matchesCard(original, preview) || !isDeepStrictEqual(preview, after.get(key)) || !matchesCoverage(preview, row)) {
      if (readable) issues.push(`${key} 的标本或注入记录缺失、重复或不匹配`)
      return { ...card, injected: null, status: 'unknown' }
    }
    return { ...card, injected: row.themed, status: row.themed === card.samples ? 'injected' : row.themed ? 'partial' : 'none' }
  })
  const status: 'available' | 'review' | 'unavailable' = !available ? 'unavailable' : issues.length ? 'review' : 'available'
  const injected = status === 'available' ? cards.reduce((sum, card) => sum + (card.injected ?? 0), 0) : null
  return { status, issues, totals: { cards: cards.length, samples, injected }, cards }
}
