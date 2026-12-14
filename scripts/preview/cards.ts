import { linkEntry, readEntries, specimenLabels } from '../baseline/materials.ts'
import type { GalleryComponent } from './inventory.ts'
import { fitSpecimenPage, layoutPages } from './specimen-page.ts'
import { renderCard, renderSamples, specimenSheets } from './specimens.ts'

type Section = { page: string; group: string; heading: string; cards: string[] }
const sectionHeader =
  /<section class="section" id="g-([\w-]+)">\s*<h2>[^<]*<span class="count">\d+<\/span><\/h2>\s*<p class="lead">[^\n]*<\/p>\s*<div class="cards">/gu

/** 页壳只提供分区标题、导览顺序和样式。原有卡片按锚点追溯，缺资料和缺样例分别留在报告中。 */
function readSections(templates: ReadonlyMap<string, string>) {
  const sections: Section[] = []
  const originals = new Map<string, { page: string; order: number; remaining: Map<number, string | null> }>()
  for (const page of layoutPages) {
    const html = templates.get(page)!
    for (const [heading, group] of html.matchAll(sectionHeader)) sections.push({ page, group, heading, cards: [] })
    for (const [body, id] of html.matchAll(/<article class="card" id="([^"]+)"[\s\S]*?(?=<article class="card" id="|$)/gu)) {
      if (originals.has(id)) throw new Error(`重复的原生标本锚点 ${page}#${id}`)
      const remaining = new Map(specimenLabels(body).map((label, index) => [index + 1, label]))
      originals.set(id, { page, order: originals.size, remaining })
    }
  }
  return { sections, originals }
}

/** 组合卡片沿用人工标注的位置，单项卡片使用同一文件、同一导出的清单行号。 */
function sourceOf(source: string, ids: string[], components: Map<string, GalleryComponent>) {
  const item = ids.length === 1 && components.get(ids[0])
  return item ? `${item.file}#L${item.line}` : source
}

/** 从已采用的资料重建六页卡片。卡片、组件和标本各自计数，缺项不能靠相近导出名补齐。 */
export function generateCards(root: URL, templates: ReadonlyMap<string, string>, components: readonly GalleryComponent[]) {
  const { sections, originals } = readSections(templates)
  const sheets = specimenSheets(templates)
  const issues: string[] = []
  const componentById = new Map(components.map((item) => [item.id, item]))
  const order = (id: string) => originals.get(id)?.order ?? originals.size
  const entries = readEntries(root).sort((a, b) => order(a.entry.id) - order(b.entry.id))
  const seen = new Set<string>()
  const cards = entries.map(({ entry, reference }) => {
    const { id, group, zh } = entry
    if (!/^[\w-]+$/u.test(id) || seen.has(id)) throw new Error(`${reference} 的卡片标识无效或重复 ${id}`)
    seen.add(id)
    // 基础组件的设置原语与产品设置同名，按包区分。
    const primitive = entry.source.startsWith('packages/client/ui-primitives/')
    const section = sections.find((item) => item.group === group && (group !== 'settings' || (item.page === 'primitives.html') === primitive))
    if (!section) throw new Error(`${reference} 的分区没有页面模板 ${group}`)
    const { page } = section
    const { members, componentIds } = linkEntry(components, entry, reference, issues)
    const source = members.length === 1 ? sourceOf(entry.source, componentIds, componentById) : entry.source
    const { figures, specimens: records } = renderSamples(entry, reference, sheets)
    const original = originals.get(id)
    // 同名标本逐个消耗，避免中间删项后把最后一项误列为缺失。
    const specimens = records.map((record) => {
      const match = original && [...original.remaining].find(([, label]) => label === record.label.trim())
      const originalSample = match?.[0] ?? null
      if (originalSample !== null) original?.remaining.delete(originalSample)
      return { ...record, originalSample }
    })
    section.cards.push(renderCard(entry, figures, source))
    return { page, group, id, zh, source, reference, members, componentIds, originalPage: original?.page ?? null, samples: figures.length, specimens }
  })

  const pages = new Map<string, string>()
  const counts = new Map<string, number>()
  for (const name of layoutPages) {
    const groups = sections.filter(({ page }) => page === name)
    const count = groups.reduce((sum, group) => sum + group.cards.length, 0)
    const content = groups.map(({ heading, group, cards }) => {
      counts.set(`${name}#g-${group}`, cards.length)
      return `${heading.replace(/<span class="count">\d+<\/span>/u, `<span class="count">${cards.length}</span>`)}
${cards.join('\n')}
  </div>
</section>`
    })
    counts.set(name, count)
    const template = templates.get(name)!
    const start = template.indexOf('<section class="section" id="g-')
    const end = template.lastIndexOf('</main>')
    if (!groups.length || start < 0 || end <= start) throw new Error(`图鉴缺少组件分区 ${name}`)
    const title = groups.map(({ heading }) => heading.match(/<h2>([^<]+) /u)?.[1]).join('、')
    const intro = `本页收录 ${count} 张卡片，展示${title}。可搜索名称和设计变量，展开属性表查看参数说明。`
    const header = template.slice(0, start).replace(/(<\/h1>\s*<p>)[\s\S]*?<\/p>/u, `$1${intro}</p>`)
    const foot = `<p class="footnote">每张卡片的源文件和行号取自已采用的基线。上游主分支的内容可能已变化。</p>`
    pages.set(name, fitSpecimenPage(name, `${header}${content.join('\n')}\n${foot}\n${template.slice(end)}`))
  }

  const covered = new Set(cards.flatMap((card) => (card.samples ? card.componentIds : [])))
  const missingComponents = components.filter(({ id }) => !covered.has(id)).map(({ id }) => id)
  const missingCards = cards.filter((card) => !card.samples).map(({ id }) => id)
  const exceptions = cards.flatMap(({ page, id, specimens }) =>
    specimens.flatMap(({ sample, status }) => (status === 'rendered' ? [] : [{ page, id, sample, status }]))
  )
  const unassigned = [...originals].flatMap(([id, { page, remaining }]) => [...remaining].map(([sample, label]) => ({ page, id, sample, label })))
  const totals = {
    components: components.length,
    cards: cards.length,
    samples: cards.reduce((sum, card) => sum + card.samples, 0),
    missingComponents: missingComponents.length,
    missingCards: missingCards.length,
    missingSamples: exceptions.filter((item) => item.status === 'missing').length,
    unassigned: unassigned.length,
    assets: exceptions.filter((item) => item.status === 'asset').length,
    notRendered: exceptions.filter((item) => item.status === 'not-rendered').length
  }
  return { pages, counts, report: { totals, cards, missingComponents, missingCards, exceptions, unassigned, issues } }
}
