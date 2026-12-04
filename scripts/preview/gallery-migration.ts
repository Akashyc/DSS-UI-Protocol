import { rc5Windows, resolveStyleMapping, type MappingResult } from '../../packages/appearance/dsh/style-mapping/rc5-windows.ts'
import type { CatalogRow } from './catalog.ts'
import type { GalleryCard, GalleryGap, GalleryMigration, GalleryMigrationState } from './gallery-types.ts'

type Registration = { sourcePath: string; sourceLine: number; registrationAnchor: string; part: string }
type Association = Registration & { cardAnchor: string | null; exampleAnchor: string | null }

export interface GalleryMigrationBaseline {
  readonly version: 1
  readonly cards: readonly { cardAnchor: string; exampleAnchors: readonly string[] }[]
  readonly associations: readonly Association[]
}

type ShellRecord = GalleryMigrationState & { location: string }

/** 壳层不在样例卡里；只登记模板或本地客户端中实际存在的入口。 */
export const galleryShellMigration = {
  'header.search': { status: 'reuse', library: { export: 'renderInput' }, location: 'gallery-page.ts：顶栏搜索表单' },
  'header.clear': { status: 'reuse', library: { export: 'renderButton' }, location: 'gallery-page.ts：清空搜索按钮' },
  'header.theme': { status: 'reuse', library: { export: 'renderSwitch' }, location: 'gallery-page.ts：暗色预览开关' },
  'nav.category': { status: 'library', library: { export: 'renderPreviewDisclosure' }, location: 'gallery-page.ts：侧栏分类折叠' },
  'nav.item': { status: 'library', library: { export: 'renderPreviewLink' }, location: 'gallery-page.ts：侧栏导航链接' },
  'search.result': { status: 'library', library: { export: 'previewLinkParts' }, location: 'gallery-client.ts：搜索结果入口' },
  'catalog.card': { status: 'library', library: { export: 'renderPreviewLinkCard' }, location: 'gallery-page.ts：总览卡片' },
  'catalog.status': { status: 'library', library: { export: 'renderPreviewStatus' }, location: 'gallery-page.ts：总览状态标签' },
  'detail.disclosure': { status: 'library', library: { export: 'renderPreviewDisclosure' }, location: 'gallery-page.ts：示例来源和关联清单折叠' },
  'detail.controls': { status: 'library', library: { export: 'renderPreviewLink' }, location: 'gallery-page.ts：返回组件总览链接' },
  'shell.popup': {
    status: 'na',
    location: '预览壳层',
    evidence: 'gallery-page.ts 壳模板、gallery-client.ts 本地交互',
    reason: '壳层无独立弹层；标本内部弹层属于样例。'
  }
} as const satisfies Readonly<Record<string, ShellRecord>>

type LinkedPart = {
  key: string
  links: readonly { card: GalleryCard; index: number; migration?: GalleryMigration }[]
  gaps: readonly GalleryGap[]
}
type Unit = { identity: Association; state: GalleryMigrationState; retained?: readonly GalleryMigration[] }
const pending = { status: 'pending' } as const
const exampleId = (card: GalleryCard, index: number) => `${card.id}-demo-${index + 1}`

/** 直接消费实际链接；gap 作为独立的无用点单位，不覆盖同部位已链接的样例。 */
export function buildGalleryMigration(
  entries: readonly { row: CatalogRow; id: string; ordinal: number }[],
  parts: readonly (readonly LinkedPart[])[],
  cards: readonly GalleryCard[]
) {
  const associations: Association[] = []
  const units: Unit[] = []
  for (const { row, id, ordinal } of entries) {
    for (const part of parts[ordinal]) {
      const registration: Registration = { sourcePath: row.sourcePath, sourceLine: row.sourceLine, registrationAnchor: id, part: part.key }
      for (const link of part.links) {
        const identity = { ...registration, cardAnchor: link.card.id, exampleAnchor: exampleId(link.card, link.index) }
        associations.push(identity)
        units.push({ identity, state: link.migration ?? pending })
      }
      const identity = { ...registration, cardAnchor: null, exampleAnchor: null }
      if (!part.links.length) associations.push(identity)
      if (!part.links.length || part.gaps.length) {
        const retained = part.gaps.map((gap): GalleryMigration => ({
          status: gap.status === 'unverified' ? 'gap' : gap.status,
          evidence: [row.evidence, row.mapping].filter(Boolean).join('；'),
          reason: gap.reason
        }))
        units.push({ identity, state: retained[0] ?? pending, retained: retained.slice(1) })
      }
    }
  }
  const baseline: GalleryMigrationBaseline = {
    version: 1,
    cards: cards.map((card) => ({ cardAnchor: card.id, exampleAnchors: card.examples.map((_, index) => exampleId(card, index)) })),
    associations
  }
  return { baseline, ...migrationReport(units) }
}

function migrationReport(units: readonly Unit[]) {
  const counts = { library: 0, reuse: 0, host: 0, gap: 0, na: 0, pending: 0 }
  const shellCounts = { ...counts }
  const mappings = { 'shared-public': 0, 'version-static': 0, unmapped: 0, 未判定: 0 }
  const shellMappings = { ...mappings }
  const cell = (value: string) => value.replaceAll('|', '\\|').replaceAll('\n', ' ')
  const summarize = (counts: Record<string, number>) =>
    Object.entries(counts)
      .map(([status, count]) => `${status} ${count}`)
      .join(' · ')
  const describe = (state: GalleryMigrationState): string => {
    if ('library' in state) {
      return 'part' in state.library ? `库部位：\`${state.library.part}\`` : `\`packages/ui/preview/preview.ts#${state.library.export}\``
    }
    return 'reason' in state ? `${state.reason}；依据：${state.evidence}` : '—'
  }
  const mapping = (state: GalleryMigrationState, totals: typeof mappings) => {
    const rule = 'mappingRule' in state && state.mappingRule
    const result: MappingResult | undefined = rule ? resolveStyleMapping({ rules: [rule] })[0] : undefined
    totals[result?.status ?? '未判定'] += 1
    if (!result) return '未判定'
    const { status, evidence, token, affects } = result
    return [status, token, affects?.length ? `连带：${affects.join('、')}` : undefined, evidence].filter(Boolean).join('；')
  }
  const href = 'DSH-Native-0.2.2-rc.5.html#'
  const body = units.map(({ identity, state, retained }) => {
    counts[state.status] += 1
    const { sourcePath, sourceLine, registrationAnchor, part, exampleAnchor } = identity
    const evidence = [describe(state), ...(retained ?? []).map((item) => `另有 ${item.status}：${describe(item)}`)].join('；')
    return `| ${[
      sourcePath,
      `[${sourceLine}](${href}${registrationAnchor})`,
      part,
      exampleAnchor ? `[${exampleAnchor}](${href}${exampleAnchor})` : '—',
      state.status,
      evidence,
      mapping(state, mappings)
    ]
      .map(cell)
      .join(' | ')} |`
  })
  const shell = Object.entries(galleryShellMigration).map(([key, state]) => {
    shellCounts[state.status] += 1
    return `| ${[key, state.location, state.status, describe(state), mapping(state, shellMappings)].map(cell).join(' | ')} |`
  })
  const report =
    `\n\n## 组件样式库迁移对账\n\n按分册、登记行、部位与用点计。没有用点的部位、以及有用点但仍有证据边界的部位，另记空用点。` +
    `同一空用点有多条理由时首条作为分类，其余理由照录。宿主映射按显式规则记载，基准为 Windows Desktop ${rc5Windows.version}；版本仅用于样式对照，未判定不等于 unmapped。\n\n` +
    `- 登记迁移：${summarize(counts)}\n- 登记宿主映射：${summarize(mappings)}\n\n` +
    `| 分册 | 登记行 | 部位 | 用点 | 迁移 | 库引用／依据 | 宿主映射 |\n| --- | --- | --- | --- | --- | --- | --- |\n${body.join('\n')}\n\n` +
    `### 预览壳层（独立统计）\n\n- 壳层迁移：${summarize(shellCounts)}\n- 壳层宿主映射：${summarize(shellMappings)}\n\n` +
    `| 入口 | 现有用点 | 迁移 | 库引用／依据 | 宿主映射 |\n| --- | --- | --- | --- | --- |\n${shell.join('\n')}\n`
  return { report, counts, shellCounts }
}

/** 比较锚点与实际关联的多重集，不比较样式、迁移标记或对象顺序。 */
export function assertMigrationBaseline(expected: GalleryMigrationBaseline, actual: GalleryMigrationBaseline): void {
  if (expected?.version !== actual.version || !Array.isArray(expected.cards) || !Array.isArray(expected.associations)) {
    throw new Error('迁移基线格式无效；请从版本控制恢复，不要重新捕获。')
  }
  const identities = (baseline: GalleryMigrationBaseline): string[] => [
    ...baseline.cards.flatMap(({ cardAnchor, exampleAnchors }) => [
      JSON.stringify(['card', cardAnchor]),
      ...exampleAnchors.map((anchor) => JSON.stringify(['example', cardAnchor, anchor]))
    ]),
    ...baseline.associations.map(({ sourcePath, sourceLine, registrationAnchor, part, cardAnchor, exampleAnchor }) =>
      JSON.stringify(['registration', sourcePath, sourceLine, registrationAnchor, part, cardAnchor, exampleAnchor])
    )
  ]
  const tally = new Map<string, number>()
  for (const id of identities(expected)) tally.set(id, (tally.get(id) ?? 0) - 1)
  for (const id of identities(actual)) tally.set(id, (tally.get(id) ?? 0) + 1)
  const differences = [...tally].filter(([, count]) => count !== 0)
  if (differences.length) {
    const sample = differences
      .slice(0, 12)
      .map(([id, count]) => `${count > 0 ? '+' : ''}${count} ${id}`)
      .join('\n')
    throw new Error(`迁移基线有 ${differences.length} 处身份差异；请修复原锚点或关联，不要重新捕获。\n${sample}`)
  }
}
