import { readFileSync, readdirSync } from 'node:fs'

import { layoutPages } from '../preview/specimen-page.ts'

type Component = { id: string; package: string; file: string; materialFile?: string; exportName: string }
export type Entry = {
  id: string
  name: string
  zh: string
  exportName: string
  group: string
  source: string
  summary: string
  css: string[]
  tokens: string[]
  keywords?: string[]
  props?: { name: string; type: string; default: string; desc: string }[]
  notes?: string
  specimens: { label: string; html: string; note?: string; css?: string; bg?: string; pad?: string }[]
}
type Plugin = {
  hostModule: string
  sourcePackage: string
  loader: string
  externalField: string
  evidence: { repository: string; commit: string; file: string; loaderLines: string; kind: string }
  exports: Record<string, { usage: string; usedProps: string[]; evidenceLines: string; guarded?: boolean }>
}

/** 对照和生成共用同一套资料路径和 JSON 指针，序号从零开始。 */
export function readEntries(root: URL) {
  const parts = readdirSync(new URL('data/parts/', root))
    .filter((name) => /^\w[\w-]*\.json$/u.test(name))
    .sort()
  return ['data/primitives.json', ...parts.map((name) => `data/parts/${name}`)].flatMap((path) => {
    const { entries } = JSON.parse(readFileSync(new URL(path, root), 'utf8')) as { entries: Entry[] }
    return entries.map((entry, index) => ({ entry, reference: `${path}#/entries/${index}` }))
  })
}

/** 合并图标卡用斜线并列导出，或用一至两组花括号列出同族字形。只展开这两种明确写法。 */
function exportNames(text: string) {
  return text.split(/\s+\/\s+/u).flatMap((name) => {
    const match = /^([\w$]+)\{([\w$,]+)\}(?:\{([\w$,]+)\})?$/u.exec(name)
    if (!match) return [name]
    const suffixes = (match[3] ?? '').split(',')
    return match[2].split(',').flatMap((part) => suffixes.map((suffix) => `${match[1]}${part}${suffix}`))
  })
}

/** 每个导出只取唯一命中的冻结记录，避免重名时静默覆盖。 */
function componentIds(components: readonly Component[], names: string[], where: string, issues: string[]) {
  return names.flatMap((name) => {
    const matches = components.filter((item) => item.exportName === name)
    if (matches.length === 1) return [matches[0].id]
    issues.push(`${where} 的 ${name} ${matches.length ? '对应多个冻结组件' : '未找到冻结组件'}`)
    return []
  })
}

/** 以资料引用的源文件和导出关联清单，多成员条目逐项保留缺口。 */
export function linkEntry(components: readonly Component[], entry: Entry | undefined, where: string, issues: string[]) {
  const file = entry?.source.replace(/#L\d+(?:-L?\d+)?$/u, '')
  const candidates = components.filter((component) => (component.materialFile ?? component.file) === file)
  const members = entry ? exportNames(entry.exportName) : []
  return { members, componentIds: componentIds(candidates, members, where, issues) }
}

/** 只读取冻结页的标题纯文本，不执行标本中的脚本或加载资源。 */
function caption(html: string) {
  const label = html.match(/<figcaption>([^<]*)/u)?.[1].trim()
  return label?.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&') ?? null
}

/** 按影子根顺序读取原始标本标题，避免把示例内容里的其他 figure 当作标本。 */
export function specimenLabels(html: string) {
  const labels: (string | null)[] = []
  let start = 0
  for (const match of html.matchAll(/<template shadowrootmode="open"><style>[\s\S]*?<\/style>[\s\S]*?<\/template>/gu)) {
    labels.push(caption(html.slice(start, match.index)))
    start = match.index + match[0].length
  }
  return labels
}

/** 沿用图鉴的原生模板顺序。序号从 1 起，中文资料用 JSON 指针寻址，不复制标本正文。 */
function readSpecimens(html: string, entry: Entry | undefined, reference: string | null, where: string, issues: string[]) {
  const specimens = specimenLabels(html).map((label, index) => {
    const source = entry?.specimens[index]
    const aligned = source && label === source.label.trim()
    if (source && !aligned) issues.push(`${where} 第 ${index + 1} 个标本与中文资料的标题不一致`)
    return { sample: index + 1, label, reference: aligned ? `${reference}/specimens/${index}` : null }
  })
  if (entry && entry.specimens.length !== specimens.length) issues.push(`${where} 的原生标本数与中文资料不一致`)
  return specimens
}

/** 将冻结资料、六页原生标本和插件调用证据分别关联到组件，不推断目标构建的可用性。 */
export function readMaterials(components: readonly Component[], root = new URL('../../native/', import.meta.url)) {
  const issues: string[] = []
  const read = (path: string) => readFileSync(new URL(path, root), 'utf8')
  const materials = readEntries(root)
  const remaining = new Set(materials)
  const cards = []
  for (const page of layoutPages) {
    const html = read(`gallery/${page}`)
    for (const [body, id] of html.matchAll(/<article class="card" id="([^"]+)"[\s\S]*?(?=<article class="card" id="|$)/gu)) {
      const where = `${page}#${id}`
      const entries = materials.filter((item) => item.entry.id === id)
      const material = entries.length === 1 ? entries[0] : undefined
      const entry = material?.entry
      const reference = material?.reference ?? null
      const specimens = readSpecimens(body, entry, reference, where, issues)
      if (!specimens.length) continue
      if (!material) issues.push(`${where} ${entries.length ? '对应多份中文资料' : '未找到中文资料'}`)
      else if (!remaining.delete(material)) issues.push(`${where} 重复引用同一份中文资料`)
      const { members, componentIds: ids } = linkEntry(components, entry, where, issues)
      cards.push({
        id,
        page,
        reference,
        zh: entry?.zh ?? null,
        source: entry?.source ?? null,
        exportName: entry?.exportName ?? null,
        members,
        expectedSamples: entry?.specimens.length ?? null,
        componentIds: ids,
        specimens
      })
    }
  }
  const unlinked = [...remaining].map(({ entry, reference }) => ({ id: entry.id, reference }))
  for (const item of unlinked) issues.push(`${item.reference} 未能唯一关联到原生卡片 ${item.id}`)

  const { exports, ...evidence } = JSON.parse(read('plugin-components.json')) as Plugin
  const sourcePackage = components.filter((component) => component.package === evidence.sourcePackage)
  const plugin = Object.entries(exports).map(([exportName, access]) => ({
    ...evidence,
    ...access,
    exportName,
    guarded: access.guarded ?? false,
    componentIds: componentIds(sourcePackage, [exportName], 'plugin-components.json', issues)
  }))
  return { cards, plugin, unlinked, issues }
}
