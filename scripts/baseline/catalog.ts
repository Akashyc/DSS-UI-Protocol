import { readFileSync } from 'node:fs'
import { posix } from 'node:path'

import { selectorClasses, type StyleRule } from './css.ts'
import type { extractHost } from './extract.ts'
import { readFrozenStyles } from './frozen-styles.ts'
import { readMaterials } from './materials.ts'

export type Extraction = ReturnType<typeof extractHost>
export type HostPackage = Extraction['packages'][number]
export type FrozenComponent = {
  id: string
  package: string
  file: string
  materialFile?: string
  structure?: string
  line: number
  name: string
  exportName: string
  kind: string
  publicExport: boolean
  cssModule: string | null
  cssClasses: string[]
  tokens: string[]
}
export type Origin = {
  source: string
  commit: string
  dshSourceDate: string
  dshVersion: string | null
  license: string
  host?: Extraction['build']
}
type Token = { name: string; light?: string; dark?: string }
export type StyleModule = {
  package: string
  file: string
  classes: { local: string; className: string | null; ambiguous?: boolean; aliases?: string[] }[]
  rules: StyleRule[] | null
  compiled: boolean
}

/** 只取已采用构建的部位与编译名。图鉴模板只证明标本来源，不能推断某个安装包的散列。 */
function adoptedModules(read: (path: string) => string, source: Origin) {
  const record = JSON.parse(read('data/host-mappings.json')) as { schemaVersion: number; fingerprint: string; modules: StyleModule[] }
  if (record.schemaVersion !== 1 || !record.fingerprint || record.fingerprint !== source.host?.fingerprint || !Array.isArray(record.modules)) {
    throw new Error('已采用的构建与部位映射不一致')
  }
  return record.modules
}

/** 保留冻结清单的控件 ID 约定。行号、目录层级和编译散列只做证据，不进入控件标识。 */
export function componentId(directory: string, name: string) {
  return `${directory.replace(/^packages\//u, '')}/${name}`
}

/** 同一包内的同名样式表保留为候选组，不用目录顺序消除歧义。 */
export function moduleId(directory: string, file: string) {
  return `${directory}#${posix.basename(file)}`
}

/** 以冻结清单为控件来源，附带的中文资料、插件记录和有原文依据的样式分别读取。 */
export function readFrozen(root = new URL('../../native/', import.meta.url)) {
  const read = (path: string) => readFileSync(new URL(path, root), 'utf8')
  const source = JSON.parse(read('source.json')) as Origin
  const inventory = JSON.parse(read('data/components.json')) as {
    sourceDate: string
    hostFingerprint?: string
    totals: { components: number }
    components: FrozenComponent[]
  }
  const { components } = inventory
  if (
    !/^[a-f0-9]{40}$/u.test(source.commit) ||
    !source.dshSourceDate ||
    source.dshSourceDate !== inventory.sourceDate ||
    source.license !== 'DSH-UIUX-LICENSE' ||
    !read('DSH-UIUX-LICENSE').trim()
  ) {
    throw new Error('无法核对冻结清单的来源、快照日期或许可')
  }
  if (!components.length || components.length !== inventory.totals.components || new Set(components.map((item) => item.id)).size !== components.length) {
    throw new Error('冻结控件清单缺项或标识重复')
  }
  if (components.some((item) => !item.id || !item.package || !item.exportName || !item.file)) throw new Error('冻结控件缺少标识、包、导出或文件名')
  const { groups, hostFingerprint } = JSON.parse(read('data/tokens.json')) as { hostFingerprint?: string; groups: Record<string, { tokens: Token[] }> }
  if (source.host?.fingerprint !== inventory.hostFingerprint || source.host?.fingerprint !== hostFingerprint) {
    throw new Error('原生来源、组件或主题记录来自不同构建')
  }
  const tokens = Object.values(groups).flatMap((group) => group.tokens)
  const materials = readMaterials(components, root)
  const styles = readFrozenStyles(root)
  const modules = new Map<string, StyleModule>()
  for (const item of components) {
    const file = item.cssModule
    if (!file) continue
    const module = modules.get(file) ?? {
      package: item.package,
      file,
      rules: styles.rules.get(file) ?? null,
      compiled: false,
      classes: [] as StyleModule['classes']
    }
    for (const local of item.cssClasses) {
      if (!module.classes.some((value) => value.local === local)) module.classes.push({ local, className: null })
    }
    modules.set(file, module)
  }
  // 部分标本还依赖其他组件共用的辅助表，不能只看主组件的 cssModule。
  for (const [file, rules] of styles.rules) {
    const directory = file.split('/src/')[0]
    if (directory === file) continue
    const sheet: StyleModule = modules.get(file) ?? { package: directory, file, rules, compiled: false, classes: [] }
    for (const local of selectorClasses(rules)) {
      if (!sheet.classes.some((item) => item.local === local)) sheet.classes.push({ local, className: null })
    }
    modules.set(file, sheet)
  }
  const current = source.host ? adoptedModules(read, source) : [...modules.values()]
  return { source, components, modules: current, tokens, materials, issues: [...materials.issues, ...styles.issues] }
}

/** 同一次提取中的源码与编译证据。缺表或不能解析时保留 null，不能把空数组当作整表删除。 */
export function hostModules(host: Extraction): StyleModule[] {
  return host.packages.flatMap((pkg) => {
    const directory = pkg.repositoryDirectory
    if (!directory) return []
    return pkg.modules.map((sheet) => ({
      package: directory,
      file: `${directory}/${sheet.file}`,
      rules: sheet.rules.length ? sheet.rules : null,
      compiled: sheet.compiled.length === 1 && sheet.selectors.length > 0,
      classes: sheet.classes.map((item) => ({ local: item.local, className: item.className, ambiguous: !item.className && item.candidates.length > 0 }))
    }))
  })
}

export type Frozen = ReturnType<typeof readFrozen>

/** 只对照来源相同的默认明暗声明。保留别名原文和客户端展开值，避免把等价颜色的序列化差别当视觉结论。 */
export function compareTokens(before: Token[], host: Extraction) {
  const actual = host.theme?.tokens ?? []
  const names = new Set([...before, ...actual].map((item) => item.name))
  return [...names].sort().map((name) => {
    const old = before.filter((row) => row.name === name)
    const next = actual.filter((row) => row.name === name)
    const previous = old.length === 1 ? { light: old[0].light ?? null, dark: old[0].dark ?? null } : null
    const token = next.length === 1 ? next[0] : null
    const current = token ? { light: token.light?.value ?? null, dark: token.dark?.value ?? null } : null
    let status = 'unknown'
    if (old.length > 1 || next.length > 1) status = 'ambiguous'
    else if (current && token?.compiled.light && token.compiled.dark && token.light?.resolved && token.dark?.resolved) {
      if (!previous) status = 'added'
      else if (previous.light && previous.dark) status = previous.light !== current.light || previous.dark !== current.dark ? 'changed' : 'same'
    }
    return { name, status, previous, current, compiled: token?.compiled ?? null }
  })
}
