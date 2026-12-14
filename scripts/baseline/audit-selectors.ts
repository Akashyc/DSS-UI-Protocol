import { selectorClasses } from './css.ts'

type Role = 'target' | 'context' | 'exclude'
type Ref = { role: Role; operator: string; value: string }
type Branch = { refs: Ref[]; states: string[]; blocked?: string }
type Term = { text: string; fn?: string; body?: string }

const tokens =
  /\[(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\]"'])*\]|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\.(?!\d)(?:[\w-]|\\[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?)+|::?[\w-]+\(?|[>+~\s]+|[\w-]+|./giu
const state =
  /^(?::(?:hover|active|focus(?:-visible|-within)?|disabled|enabled|checked|indeterminate|read-only|placeholder-shown)\b|\[(?:aria-(?:checked|disabled|selected|expanded|pressed|current|busy|invalid)|data-(?:state|phase|selected|active|checked|disabled|open|highlighted))\b)/iu

/** 保留函数、引号和属性中的分隔符。只有最后一个复合选择器能给当前目标提供类名。 */
function split(input: string) {
  const rows: Term[][] = [[]]
  let depth = 0,
    start = 0,
    fn = ''
  for (const { 0: text, index } of input.matchAll(tokens)) {
    if (text.endsWith('(')) {
      if (!depth) {
        fn = text.slice(0, -1)
        start = index
      }
      depth++
    } else if (text === ')') {
      if (!depth) throw new Error('选择器的括号多余')
      depth--
      if (depth === 0) rows.at(-1)!.push({ text: input.slice(start, index + 1), fn, body: input.slice(start + fn.length + 1, index) })
    } else if (!depth) {
      if (text === ',') rows.push([])
      else rows.at(-1)!.push({ text })
    }
  }
  if (depth) throw new Error('选择器的括号未闭合')
  return rows
}

function reference(text: string, role: Role): Ref | null {
  if (text.startsWith('.') && text.length > 1) {
    const value = text.includes('\\') ? [...selectorClasses([{ selector: text, line: 0, atRules: [], declarations: [] }])][0] : text.slice(1)
    return value ? { role, operator: '.', value } : null
  }
  const match = /^\[\s*class\s*([*~^$]?=)\s*(?:"([^"]+)"|'([^']+)'|([\w-]+))\s*\]$/iu.exec(text)
  if (!match) return null
  return { role, operator: match[1], value: match[2] ?? match[3] ?? match[4] }
}

// 比较时统一简单属性值的引号。原选择器和状态条件的源码仍随报告保存。
function stateName(text: string) {
  return text.replace(
    /\[([\w-]+)\s*=\s*(?:"([\w-]+)"|'([\w-]+)'|([\w-]+))\s*\]/gu,
    (_, name, double, single, bare) => `[${name}="${double ?? single ?? bare}"]`
  )
}

function obstruction(a?: string, b?: string) {
  return ['unmatched', 'ambiguous', 'unknown', 'fragment'].find((status) => status === a || status === b)
}

/** 相同状态、同一判断结果的备选项只保留一组。失败和成功的目标分开，避免跨版本拼接父子类名。 */
function group(branches: Branch[]) {
  const groups = new Map<string, Branch>()
  for (const branch of branches) {
    const states = [...new Set(branch.states)].sort()
    const attributes = new Map<string, string>()
    let conflict = false
    for (const name of states) {
      const pair = /^\[([\w-]+)="([\w-]+)"\]$/u.exec(name)
      if (!pair) continue
      if (attributes.has(pair[1]) && attributes.get(pair[1]) !== pair[2]) conflict = true
      attributes.set(pair[1], pair[2])
    }
    if (conflict) continue
    const key = JSON.stringify([branch.blocked, !!branch.refs.length, states])
    const previous = groups.get(key)
    if (previous) previous.refs = [...new Set([...previous.refs, ...branch.refs])]
    else groups.set(key, { ...branch, states })
  }
  return [...groups.values()]
}

/** 分支内的类必须同时成立。:has 与祖先、兄弟只约束结构，:not 里的内容永不提供正向证据。 */
export function readSelector(selector: string, visit?: (ref: Ref) => string, role: Role = 'target', depth = 0): Branch[] {
  if (depth > 24) throw new Error('选择器嵌套过深')
  const result: Branch[] = []
  for (const terms of split(selector.trim())) {
    while (terms.at(-1)?.text.trim() === '') terms.pop()
    let last = 0
    for (const [i, term] of terms.entries()) if (/^[>+~\s]/u.test(term.text)) last = i + 1
    let branches: Branch[] = [{ refs: [], states: [] }]
    for (const [i, { text, fn, body }] of terms.entries()) {
      const current = i < last && role === 'target' ? 'context' : role
      if (body !== undefined && (fn === ':is' || fn === ':where' || fn === ':has' || fn === ':not')) {
        const nested = fn === ':not' || current === 'exclude' ? 'exclude' : fn === ':has' ? 'context' : current
        const choices = readSelector(body, visit, nested, depth + 1)
        if (nested === 'exclude') {
          if (current === 'target' && state.test(body.trim())) for (const branch of branches) branch.states.push(stateName(text))
          continue
        }
        branches = group(
          branches.flatMap((a) =>
            choices.map((b) => ({
              refs: [...a.refs, ...b.refs],
              states: [...a.states, ...b.states],
              blocked: obstruction(a.blocked, b.blocked)
            }))
          )
        )
        if (branches.length > 512) throw new Error('无法归并的独立状态过多')
        continue
      }
      const ref = reference(text, current)
      const outcome = ref && visit?.(ref)
      for (const branch of branches) {
        if (ref?.role === 'target') branch.refs.push(ref)
        if (outcome && current !== 'exclude') branch.blocked = obstruction(branch.blocked, outcome)
        if (current === 'target' && state.test(text)) branch.states.push(stateName(text))
      }
    }
    result.push(...branches)
  }
  return group(result)
}

export type ClassEvidence = { id: string; current: string | null; candidates: string[]; previous: string[]; ambiguous: boolean }

function matches(name: string, { operator, value }: Ref) {
  if (operator === '*=') return ` ${name} `.includes(value)
  if (operator === '^=') return `${name} `.startsWith(value)
  if (operator === '$=') return ` ${name}`.endsWith(value)
  return name === value
}

/** 只用已核实的完整编译名给出精确命中。历史别名能指出原部位，不能证明在目标构建上仍然有效。 */
export function classResolver(parts: ClassEvidence[], complete: boolean) {
  const index = new Map<string, Set<ClassEvidence>>()
  const recorded = parts.filter((part) => part.previous.length)
  for (const part of parts) {
    for (const name of [part.current, ...part.candidates]) {
      if (!name) continue
      if (!index.has(name)) index.set(name, new Set())
      index.get(name)!.add(part)
    }
  }
  const cache = new Map<string, ReturnType<typeof resolve>>()
  function resolve(ref: Ref) {
    const fragment = ['*=', '^=', '$='].includes(ref.operator)
    const found = fragment ? new Set([...index].flatMap(([name, rows]) => (matches(name, ref) ? [...rows] : []))) : index.get(ref.value)
    const rows = [...(found ?? [])]
    const previous = recorded.filter((part) => part.previous.some((name) => matches(name, ref))).map((part) => part.id)
    function classify() {
      if (!rows.length) return complete ? 'unmatched' : 'unknown'
      if (rows.length > 1 || rows[0].ambiguous) return 'ambiguous'
      if (!rows[0].current) return 'unknown'
      return fragment ? 'fragment' : 'exact'
    }
    return { ...ref, status: classify(), parts: rows.map((row) => row.id), ...(previous.length ? { previous } : {}) }
  }
  return (ref: Ref) => {
    const key = JSON.stringify(ref)
    if (!cache.has(key)) cache.set(key, resolve(ref))
    return cache.get(key)!
  }
}

type Resolver = ReturnType<typeof classResolver>

/** 所有原始条件由绑定原文保留。这里仅核对类名，不替代 DOM、焦点和运行时代码的判断。 */
export function inspectSelector(selector: string, resolve: Resolver) {
  const references = new Set<ReturnType<Resolver>>()
  const exact = new Map<string, Set<string>>()
  const outcomes = new Set<string>()
  let issue: string | undefined
  try {
    const branches = readSelector(selector, (ref) => {
      const result = resolve(ref)
      references.add(result)
      return result.status
    })
    for (const branch of branches) {
      if (branch.blocked || !branch.refs.length) {
        outcomes.add(branch.blocked ?? 'structural')
        continue
      }
      outcomes.add('exact')
      for (const ref of branch.refs) {
        const id = resolve(ref).parts[0]
        if (!exact.has(id)) exact.set(id, new Set())
        exact.get(id)!.add(branch.states.join(' '))
      }
    }
  } catch (error) {
    issue = error instanceof Error ? error.message : '无法解析选择器'
    references.clear()
    exact.clear()
    outcomes.clear()
    outcomes.add('unknown')
  }
  const status = ['exact', 'ambiguous', 'unknown', 'fragment', 'structural', 'unmatched'].find((value) => outcomes.has(value)) ?? 'unknown'
  return { status, outcomes: [...outcomes], references: [...references], hits: [...exact].map(([id, states]) => ({ id, states: [...states] })), issue }
}
