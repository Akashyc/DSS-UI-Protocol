import { moduleId, type StyleModule } from './catalog.ts'
import { selectorClasses } from './css.ts'

/** 按选择器保留媒体条件、伪类及声明顺序。只移除源码位置，不排序层叠规则。 */
function indexRules(sheet: StyleModule) {
  const result = new Map<string, { selector: string; conditions: string[]; declarations: string[] }[]>()
  for (const rule of sheet.rules ?? []) {
    for (const local of selectorClasses([rule])) {
      const rows = result.get(local) ?? []
      rows.push({ selector: rule.selector, conditions: rule.atRules, declarations: rule.declarations.map((d) => `${d.property}:${d.value}`) })
      result.set(local, rows)
    }
  }
  return result
}

type Indexed = ReturnType<typeof indexRules>

/** 同一部位的状态条件和声明必须都一致，才能把两份已知编译名的差异单独归为改名。 */
function compareLocal(key: string, local: string, before: StyleModule, after: StyleModule, original: Indexed, target: Indexed) {
  const old = before.classes.find((c) => c.local === local)
  const next = after.classes.find((c) => c.local === local)
  const a = original.get(local)
  const b = target.get(local)
  const states = (items: NonNullable<typeof a>) => items.map((item) => [item.conditions, item.selector])
  const stateChange = a && b ? JSON.stringify(states(a)) !== JSON.stringify(states(b)) : null
  const styleChange = a && b ? JSON.stringify(a.map((r) => r.declarations)) !== JSON.stringify(b.map((r) => r.declarations)) : null
  const classChange = old?.className && next?.className ? old.className !== next.className : null
  /** 先核对证据完整性，再比较部位、条件、声明和编译名。 */
  function classify() {
    if (old?.ambiguous || next?.ambiguous) return 'ambiguous'
    if (!after.compiled || !after.rules) return 'unknown'
    if (!next) {
      if (!old || !a || b || !after.classes.length || !after.classes.every((item) => item.className)) return 'unknown'
      return 'removed'
    }
    if (!next.className || !b) return 'unknown'
    if (!old) return !a && before.rules?.length ? 'added' : 'unknown'
    if (!a) return 'unknown'
    if (stateChange) return 'state'
    if (styleChange) return 'style'
    if (classChange && before.compiled) return 'renamed'
    return 'same-rules'
  }
  const status = classify()
  return {
    id: `${key}#${local}`,
    local,
    status,
    previous: old?.className ?? null,
    ...(old?.aliases?.length && { aliases: old.aliases }),
    current: next?.className ?? null,
    classChange,
    stateChange,
    styleChange,
    ...(stateChange || styleChange ? { before: a, after: b } : { selectors: b?.map((item) => [...item.conditions, item.selector]) ?? null })
  }
}

/** 每张样式表只比较一次，多个控件可引用同一部位。路径移动不影响标识，同名表不会按找到的顺序配对。 */
export function compareModules(previous: StyleModule[], current: StyleModule[]) {
  const key = (row: StyleModule) => moduleId(row.package, row.file)
  const ids = new Set([...previous, ...current].map(key))
  return [...ids].sort().map((id) => {
    const left = previous.filter((sheet) => key(sheet) === id)
    const right = current.filter((sheet) => key(sheet) === id)
    const before = left.length === 1 ? left[0] : null
    const after = right.length === 1 ? right[0] : null
    const files = { previous: left.map((item) => item.file), current: right.map((item) => item.file) }
    if (!before || !after) {
      const status = left.length > 1 || right.length > 1 ? 'ambiguous' : !before && after?.compiled ? 'target-only' : 'unknown'
      const locals = new Set([...left, ...right].flatMap((sheet) => sheet.classes.map((item) => item.local)))
      const parts = [...locals].sort().map((local) => {
        const current = after?.classes.find((item) => item.local === local)
        return {
          id: `${id}#${local}`,
          local,
          status: current?.ambiguous ? 'ambiguous' : status === 'target-only' && !current?.className ? 'unknown' : status,
          previous: before?.classes.find((item) => item.local === local)?.className ?? null,
          current: current?.className ?? null
        }
      })
      return { id, files, status, parts }
    }
    const locals = new Set([...before.classes, ...after.classes].map((item) => item.local))
    const original = indexRules(before)
    const target = indexRules(after)
    const parts = [...locals].sort().map((local) => compareLocal(id, local, before, after, original, target))
    const changes = new Set(parts.map((item) => item.status))
    let status = 'same-rules'
    if (!parts.length || !after.compiled || !after.rules) status = 'unknown'
    else if (changes.has('added') || changes.has('removed') || changes.has('state')) status = 'structure'
    else if (changes.has('ambiguous')) status = 'ambiguous'
    else if (changes.has('unknown')) status = 'unknown'
    else if (changes.has('style')) status = 'style'
    else if (changes.has('renamed')) status = 'renamed'
    return { id, files, status, parts }
  })
}

export type ModuleDiff = ReturnType<typeof compareModules>[number]
