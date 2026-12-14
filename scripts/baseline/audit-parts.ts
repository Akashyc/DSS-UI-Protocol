import { readSelector, type ClassEvidence } from './audit-selectors.ts'
import { moduleId, type Extraction, type HostPackage } from './catalog.ts'
import { tokenNames } from './css.ts'
import type { compareBaseline } from './report.ts'

type Comparison = ReturnType<typeof compareBaseline>
type Sheet = HostPackage['modules'][number]
type State = { selector: string; conditions: string[]; line: number; states: string[]; tokens: string[] }
type Link = { control: string; via: 'direct' | 'enum'; prop?: string }
export type AuditPart = ClassEvidence & {
  local: string
  files: { previous: string[]; current: string[] }
  change: string
  moduleChange: string
  states: State[]
  previousStates?: { selector: string; conditions: string[] }[]
  controls: Link[]
  cards: string[]
  pages: string[]
}

function unique(values: string[]) {
  return [...new Set(values)].sort()
}

/** 只将声明和变量归给规则实际修饰的局部类。保留完整原文与媒体条件，不把祖先、子项或否定分支算作目标。 */
function stateIndex(sheet: Sheet, issues: string[], file: string) {
  const result = new Map<string, State[]>()
  for (const rule of sheet.rules) {
    const { selector, atRules: conditions, line } = rule
    const tokens = tokenNames([rule])
    try {
      const states = new Map<string, Set<string>>()
      for (const branch of readSelector(selector)) {
        for (const { role, operator, value } of branch.refs) {
          if (role !== 'target' || operator !== '.') continue
          if (!states.has(value)) states.set(value, new Set())
          states.get(value)!.add([...new Set(branch.states)].sort().join(' '))
        }
      }
      for (const [local, names] of states) {
        if (!result.has(local)) result.set(local, [])
        result.get(local)!.push({ selector, conditions, line, states: [...names], tokens })
      }
    } catch {
      issues.push(`${file}:${line} 无法拆分部位的状态条件`)
    }
  }
  return result
}

/** 按包、样式表和局部名归集证据。即使同名表有冲突，也保留所有实际编译名供报告指出歧义。 */
export function auditParts(host: Extraction, diff: Comparison) {
  const issues: string[] = []
  const sheets = new Map<string, Sheet[]>()
  for (const pkg of host.packages) {
    if (!pkg.repositoryDirectory) continue
    for (const sheet of pkg.modules) {
      const id = moduleId(pkg.repositoryDirectory, sheet.file)
      if (!sheets.has(id)) sheets.set(id, [])
      sheets.get(id)!.push(sheet)
    }
  }
  const parts = new Map<string, AuditPart>()
  for (const module of diff.modules) {
    const sources = sheets.get(module.id) ?? []
    const sheet = sources.length === 1 ? sources[0] : undefined
    const states = sheet ? stateIndex(sheet, issues, module.files.current[0]) : null
    for (const item of module.parts) {
      const rows = sources.flatMap((source) => source.classes.filter((entry) => entry.local === item.local))
      const candidates = unique(rows.flatMap((row) => row.candidates.map((entry) => entry.className)))
      const aliases = diff.dss07.bindings.find((entry) => entry.id === item.id)?.refs ?? []
      const recorded = 'aliases' in item && Array.isArray(item.aliases) ? item.aliases : []
      const previous = unique([
        ...recorded,
        ...(item.previous ? [item.previous] : []),
        ...aliases.filter((ref) => ref.kind === 'exact').map((ref) => ref.value)
      ])
      const current = sheet?.compiled.length === 1 && sheet.selectors.length ? item.current : null
      const ambiguous = item.status === 'ambiguous' || rows.length > 1 || candidates.length > 1
      const before: AuditPart['previousStates'] = item.status === 'state' && 'before' in item && Array.isArray(item.before) ? item.before : undefined
      parts.set(item.id, {
        id: item.id,
        local: item.local,
        current,
        previous,
        candidates,
        ambiguous,
        files: module.files,
        change: item.status,
        moduleChange: module.status,
        states: states?.get(item.local) ?? [],
        previousStates: before?.map(({ selector, conditions }) => ({ selector, conditions })),
        controls: [],
        cards: [],
        pages: []
      })
    }
  }

  // 属性枚举只构成候选。对组件使用的整张样式表做笛卡尔积会把同文件的其他控件算进来。
  const controls = diff.components.map(({ id, package: directory, status, current, previous, reason, clientStatus, cards }) => {
    const linked = new Set<string>()
    const unresolved = new Set<string>()
    for (const { file, local, dynamic } of current?.styleReferences ?? []) {
      if (!directory || !current) continue
      const values = local ? [local] : current.props.find((prop) => prop.name === dynamic)?.values
      if (!values?.length) unresolved.add(`${file}#${dynamic ?? '?'}`)
      for (const name of values ?? []) {
        const key = `${moduleId(directory, file)}#${name}`
        const part = parts.get(key)
        if (!part || part.files.current.length !== 1 || part.files.current[0] !== `${directory}/${file}` || part.change === 'removed') {
          unresolved.add(`${file}#${name}`)
          continue
        }
        if (!linked.has(key)) part.controls.push(local ? { control: id, via: 'direct' } : { control: id, via: 'enum', prop: dynamic ?? undefined })
        linked.add(key)
        part.cards = unique([...part.cards, ...cards])
      }
    }
    return {
      id,
      status,
      reason,
      clientStatus,
      package: directory,
      cards,
      previous: previous ? { file: previous.file, line: previous.line } : null,
      current: current ? { file: current.file, line: current.line, exportName: current.exportName } : null,
      parts: [...linked],
      unresolved: [...unresolved]
    }
  })

  // 真实页面的调用点取自同一次解析。页面部位、共用控件和图鉴卡片使用不同的证据。
  const pages = diff.dss07.controls.map(({ page, label, boundary, sites, partId }) => {
    const related = new Set<string>()
    if (partId) related.add(partId)
    for (const site of sites) {
      if (site.importedFrom !== '@deepseek-ai/dsh-client-ui-primitives/client') continue
      if (site.tag !== 'Switch' && site.tag !== 'Button') continue
      const control = controls.find((row) => row.id === `client/ui-primitives/${site.tag}`)
      for (const key of control?.parts ?? []) {
        const part = parts.get(key)!
        if (['button', 'switch', 'thumb'].includes(part.local) || part.local === site.variant) related.add(key)
      }
    }
    for (const key of related) {
      const part = parts.get(key)
      if (part && sites.length) part.pages = unique([...part.pages, page])
    }
    return { page, label, boundary, sites: sites.map(({ file, line, tag, variant }) => ({ file, line, tag, variant })), parts: [...related] }
  })
  return { parts: [...parts.values()], controls, pages, issues }
}
