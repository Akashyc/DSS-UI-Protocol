import type { auditParts } from './audit-parts.ts'
import { classResolver, inspectSelector } from './audit-selectors.ts'
import type { AuditSkin } from './audit-skin.ts'
import type { compareBaseline } from './report.ts'

type Comparison = ReturnType<typeof compareBaseline>
type Inventory = ReturnType<typeof auditParts>

function counts(rows: { status: string }[]) {
  const byStatus: Record<string, number> = {}
  for (const { status } of rows) byStatus[status] = (byStatus[status] ?? 0) + 1
  return { total: rows.length, byStatus }
}

/** 按实际写入范围核对。局部赋值只留在原绑定，不能推断整个窗口都受到影响。 */
function projections(skin: AuditSkin, diff: Comparison) {
  const declarations = new Map(diff.tokens.map((token) => [token.name, token]))
  const shared = new Set<string>()
  const tokens = skin.tokens.map((token) => {
    const { name, scope, mode } = token
    const host = declarations.get(name)
    const present = (scheme: 'light' | 'dark') => host?.current?.[scheme] && host.compiled?.[scheme]
    const verified = mode === 'dark' || mode === 'light' ? present(mode) : present('light') && present('dark')
    const status = !verified ? 'unknown' : scope === 'local' ? 'local' : 'shared'
    if (status === 'shared') shared.add(name)
    return { ...token, status, host: host?.status ?? 'unknown' }
  })
  return { tokens, shared }
}

/** 精确类、受条件限制的线索与共用变量分开记。绑定原文及其局部限制不交给生成器改写。 */
export function auditCoverage(skin: AuditSkin, index: Inventory, diff: Comparison) {
  const complete = diff.status !== 'incomplete' && !!diff.target.fingerprint
  const resolve = classResolver(index.parts, complete)
  const { tokens, shared } = projections(skin, diff)
  const native = new Map(index.parts.map((part) => [part.id, part]))
  const controls = new Map(index.controls.map((row) => [row.id, row]))
  const links = new Map<string, { binding: string; states: string[] }[]>()
  const hints = new Map<string, Set<string>>()
  const lost = new Map<string, Set<string>>()
  const bindings = skin.bindings.map((entry) => {
    const id = `${entry.group}/${entry.part}`
    const inspected = inspectSelector(entry.selector, resolve)
    const affected = new Set<string>()
    const cards = new Set<string>()
    const pages = new Set<string>()
    const { references, hits } = inspected
    for (const ref of references) {
      if (ref.role === 'exclude') continue
      for (const key of [...ref.parts, ...(ref.previous ?? [])]) {
        const part = native.get(key)
        if (!part) continue
        affected.add(key)
        for (const card of part.cards) cards.add(card)
        for (const page of part.pages) pages.add(page)
        if (ref.role !== 'target' || !entry.modes.length) continue
        const stale = ref.status === 'unmatched' && ref.previous?.length === 1 && ['.', '=', '~='].includes(ref.operator)
        const set = stale ? lost : hints
        if (!set.has(key)) set.set(key, new Set())
        set.get(key)!.add(id)
      }
    }
    if (entry.modes.length) {
      for (const hit of hits) {
        if (!links.has(hit.id)) links.set(hit.id, [])
        links.get(hit.id)!.push({ binding: id, states: hit.states })
      }
    }
    return {
      id,
      ...entry,
      ...inspected,
      status: entry.modes.length ? inspected.status : 'inactive',
      hits: entry.modes.length ? hits : [],
      affected: [...affected],
      cards: [...cards].sort(),
      pages: [...pages].sort()
    }
  })

  const mappings: { part: string; className: string; control: string; evidence: 'current' | 'previous'; bindings: string[] }[] = []
  const parts = index.parts.map((part) => {
    const { id, current, change, moduleChange } = part
    const matches = links.get(id) ?? []
    const stale = [...(lost.get(id) ?? [])]
    const possible = [...(hints.get(id) ?? [])].filter((key) => !matches.some((match) => match.binding === key))
    const ambiguous = part.ambiguous || (current && resolve({ role: 'target', operator: '.', value: current }).status === 'ambiguous')
    const states = part.states.map(({ tokens, ...state }) => {
      const sharedTokens = tokens.filter((name) => shared.has(name))
      const sameState = matches.filter((link) => !state.conditions.length && state.states.some((name) => link.states.includes(name)))
      const status = ambiguous
        ? 'ambiguous'
        : !current
          ? 'unknown'
          : sameState.length
            ? 'exact'
            : sharedTokens.length
              ? 'shared'
              : matches.length
                ? 'review'
                : 'unbound'
      return { ...state, status, bindings: sameState.map((row) => row.binding), sharedTokens }
    })
    function classify() {
      if (ambiguous) return 'ambiguous'
      if (change === 'removed') return 'removed'
      if (!current) return 'unknown'
      if (matches.length) return 'exact'
      if (stale.length) return 'unmatched'
      if (possible.length) return 'review'
      return states.some((row) => row.sharedTokens.length) ? 'shared' : 'unbound'
    }
    const status = classify()
    const link = part.controls.length === 1 ? part.controls[0] : undefined
    const owner = link && controls.get(link.control)
    // 仅为稳定部位提供构建内的类名数据。文件移动必须已在 U-03 确认，枚举、整表结构或状态有变均不生成。
    if (
      complete &&
      !diff.issues.frozen.length &&
      !index.issues.length &&
      !ambiguous &&
      current &&
      states.length &&
      (matches.length || stale.length) &&
      ['same-rules', 'renamed'].includes(change) &&
      ['same-rules', 'renamed'].includes(moduleChange) &&
      link?.via === 'direct' &&
      owner?.current &&
      ['matched', 'moved'].includes(owner.status) &&
      owner.clientStatus !== 'ambiguous' &&
      owner.clientStatus !== 'review'
    ) {
      mappings.push({
        part: id,
        className: current,
        control: owner.id,
        evidence: matches.length ? 'current' : 'previous',
        bindings: matches.length ? matches.map((row) => row.binding) : stale
      })
    }
    return { ...part, status, matches, possible, stale, states }
  })

  const byId = new Map(parts.map((part) => [part.id, part]))
  const components = index.controls.map(({ status: identity, ...control }) => {
    const rows = control.parts.map((key) => byId.get(key)!)
    const coverage = counts(rows)
    const status = !control.current
      ? identity
      : (['exact', 'ambiguous', 'unmatched', 'review', 'unknown', 'shared'].find((key) => coverage.byStatus[key]) ??
        (control.unresolved.length ? 'unknown' : 'unbound'))
    return { ...control, identity, status, coverage }
  })
  const pages = index.pages.map((row) => ({ ...row, coverage: counts(row.parts.flatMap((key) => byId.get(key) ?? [])) }))
  return {
    id: skin.id,
    name: skin.name,
    runtimeVerified: false,
    sampledRules: skin.sampledRules,
    totals: {
      bindings: counts(bindings),
      controls: counts(components),
      parts: counts(parts),
      states: counts(parts.flatMap((part) => part.states)),
      sharedTokens: shared.size,
      candidateMappings: mappings.length
    },
    candidate: { fingerprint: diff.target.fingerprint, applied: false, mappings },
    tokens,
    bindings,
    controls: components,
    pages,
    parts
  }
}
