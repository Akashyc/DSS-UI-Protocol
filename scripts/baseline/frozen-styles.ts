import { readFileSync } from 'node:fs'

import { layoutPages } from '../preview/specimen-page.ts'
import { parseCss, selectorClasses, type StyleRule } from './css.ts'

/** 多表标本按 css 数组位置给局部类加 cN-。只还原能独立确认的选择器，绝不改写声明或属性值。 */
function originalRules(text: string, prefix: string) {
  const rules = parseCss(text)
  if (!rules.length) return
  const names = selectorClasses(rules)
  if (!prefix) return [...names].some((name) => /^c\d+-/u.test(name)) ? undefined : rules
  if (!names.size || [...names].some((name) => !name.startsWith(prefix))) return

  for (const rule of rules) {
    if (rule.atRules.some((at) => /\.c\d+-/u.test(at)) || rule.declarations.some(({ value }) => /\.c\d+-/u.test(value))) return
    if (/\[[^\]]*\.c\d+-|:global\([^)]*\.c\d+-/u.test(rule.selector)) return
    rule.selector = rule.selector.replaceAll(`.${prefix}`, '.')
    if (/\.c\d+-/u.test(rule.selector)) return
  }
  return rules
}

/** 只读取冻结图鉴在 shadow 模板首张 style 内注明来源的模块。跳过字体重置与状态演示附加样式。 */
export function readFrozenStyles(root = new URL('../../native/', import.meta.url)) {
  const rules = new Map<string, StyleRule[]>()
  const issues: string[] = []
  const signatures = new Map<string, string>()
  const single = new Set<string>()

  for (const page of layoutPages) {
    let html: string
    try {
      html = readFileSync(new URL(`gallery/${page}`, root), 'utf8')
    } catch {
      issues.push(`无法读取冻结标本 gallery/${page}`)
      continue
    }
    for (const [, style] of html.matchAll(/<template shadowrootmode="open"><style>([\s\S]*?)<\/style>/gu)) {
      const [source] = style.split(/\/\*\s*状态演示附加样式\s*\*\//u, 1)
      const parts = source.split(/^\/\* (packages\/[^\r\n]*?) \*\/\r?\n/mu)
      if (parts[0].trim() !== 'button, input, select, textarea { font-family: inherit; }') continue
      for (let i = 1; i < parts.length; i += 2) {
        const file = parts[i]
        if (!/^packages\/(?:[\w-]+\/)+[\w.-]+\.module\.css$/u.test(file)) continue
        const prefix = parts.length === 3 ? '' : `c${(i - 1) / 2}-`
        let candidate: StyleRule[] | undefined
        try {
          candidate = originalRules(parts[i + 1], prefix)
        } catch {
          continue
        }
        if (!candidate) continue
        // 多份标本须能复原相同规则。仅忽略行号变化，优先保留单表标本的原始定位。
        const signature = JSON.stringify(candidate, (key, value) => (key === 'line' ? undefined : value))
        const prior = signatures.get(file)
        if (prior !== undefined && prior !== signature) {
          if (rules.delete(file)) issues.push(`${file} 在冻结标本中存在多份不同的样式，暂不比较`)
          continue
        }
        if (prior === undefined || (!prefix && rules.has(file) && !single.has(file))) {
          signatures.set(file, signature)
          rules.set(file, candidate)
          if (!prefix) single.add(file)
        }
      }
    }
  }
  return { rules, issues }
}
