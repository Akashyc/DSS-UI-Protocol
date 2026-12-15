import { createHash } from 'node:crypto'

import { selectorClasses, type StyleRule } from './css.ts'
import type { nativeBaseline } from './native.ts'

type HostPackage = ReturnType<typeof nativeBaseline>['packages'][number]
type Sheet = HostPackage['modules'][number]

// 与 CSS 提取器相同，属性、字符串和全局选择器中的点号不表示当前模块的局部类。
const tokens =
  /\[(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\]"'])*\]|:global\((?:[^()]|\([^()]*\))*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\.(?!\d)(?:[\w-]|\\[\da-f]{1,6}(?:\r\n|[ \t\n\r\f])?)+|\\.|[^[(,)."'\\:]+|./gisu

/** 一行可能合并多个无关选择器。只在最外层逗号处分支，保留函数、前后关系和整组媒体条件。 */
function indexRule(rule: StyleRule, evidence: Map<string, Set<string>>, compiled?: Map<string, string | null>) {
  const locals = new Set<string>()
  let depth = 0
  let branch = ''
  for (const [text] of `${rule.selector},`.matchAll(tokens)) {
    if (text === '(') depth++
    if (text === ')') depth--
    if (text === ',' && depth === 0) {
      const key = JSON.stringify([compiled ? 'client' : 'source', rule.atRules, branch.trim()])
      for (const local of locals) evidence.get(local)?.add(key)
      branch = ''
      locals.clear()
      continue
    }
    if (text.startsWith('.') && text.length > 1) {
      const name = text.includes('\\') ? [...selectorClasses([{ ...rule, selector: text }])][0] : text.slice(1)
      const local = compiled ? compiled.get(name) : name
      if (local && evidence.has(local)) {
        locals.add(local)
        branch += `.${local}`
        continue
      }
    }
    branch += text
  }
}

/** 每个模块只建一次索引。只还原有唯一对应关系的完整编译名，不按前后缀推断部位。 */
export function createPartSignature(pkg: HostPackage, sheet: Sheet): (local: string) => string {
  const evidence = new Map<string, Set<string>>()
  const compiled = new Map<string, string | null>()
  for (const { local, className, candidates } of sheet.classes) {
    evidence.set(local, new Set())
    if (!className) continue
    // 只改写映射名时，选择器可能仍使用同一局部类的原始取证名。
    const names = candidates.length === 1 ? [className, candidates[0].className] : [className]
    for (const name of names) compiled.set(name, compiled.has(name) && compiled.get(name) !== local ? null : local)
  }
  for (const rule of sheet.rules ?? []) indexRule(rule, evidence)
  for (const rule of sheet.compiledRules ?? []) indexRule(rule, evidence, compiled)

  // 动态下标只采用属性明确声明的候选值。无独立组件时仍可比较样式表中已有的状态和结构。
  for (const component of pkg.components) {
    for (const ref of component.styleReferences) {
      if (ref.file !== sheet.file) continue
      const locals = ref.local ? [ref.local] : component.props.find((prop) => prop.name === ref.dynamic)?.values
      if (!locals) continue
      const owner = JSON.stringify(['component', component.exportName, component.structure, ref.dynamic])
      for (const local of locals) evidence.get(local)?.add(owner)
    }
  }

  return (local) => {
    const parts = [...(evidence.get(local) ?? [])].sort()
    return createHash('sha256').update(JSON.stringify(parts)).digest('base64url').slice(0, 22)
  }
}
