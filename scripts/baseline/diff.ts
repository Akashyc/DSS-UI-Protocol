import { runReport, type Baseline } from './report.ts'

/** 以包、文件和导出名定位。忽略行列号漂移，编译类名与样式声明分开对照。 */
function inventory(source: Baseline) {
  const index = {
    packages: new Map<string, string>(),
    components: new Map<string, string>(),
    icons: new Map<string, string>(),
    exports: new Map<string, string>(),
    modules: new Map<string, string>(),
    parts: new Map<string, string>(),
    tokens: new Map<string, string>()
  }
  for (const pkg of source.packages) {
    const prefix = `${pkg.name}/`
    index.packages.set(pkg.name, JSON.stringify([pkg.version, pkg.repositoryDirectory, pkg.client]))
    for (const item of pkg.components) {
      index.components.set(`${prefix + item.file}#${item.exportName}`, JSON.stringify([item.structure, item.props, item.unresolvedProps, item.styles]))
    }
    for (const icon of pkg.icons) index.icons.set(`${prefix + icon.file}#${icon.exportName}`, JSON.stringify([icon.glyph, icon.weight]))
    for (const item of pkg.clientExports) index.exports.set(`${pkg.name}#${item.name}`, item.file)
    for (const sheet of pkg.modules) {
      const file = prefix + sheet.file
      index.modules.set(
        file,
        JSON.stringify(sheet.rules ?? sheet.compiledRules, (key, value) => (key === 'line' ? undefined : value))
      )
      for (const item of sheet.classes) index.parts.set(`${file}#${item.local}`, item.className ?? item.status)
    }
  }
  for (const { name, light, dark, compiled } of source.theme?.tokens ?? []) {
    index.tokens.set(name, JSON.stringify([light?.resolved, dark?.resolved, compiled.light, compiled.dark]))
  }
  return index
}

const labels = {
  packages: '界面包',
  components: '源码组件',
  icons: '图标',
  exports: '客户端导出',
  modules: '样式模块',
  parts: '局部类映射',
  tokens: '主题变量'
}

export function compareBaseline(current: Baseline, previous?: Baseline) {
  if (!previous) {
    const message = '尚无上次确认的安装包记录，暂不计算差异。需要跟踪升级时，核对后运行 pnpm run baseline:update 保存首份记录。'
    return { data: { status: 'uninitialized', baseline: null, changes: null }, lines: [message] }
  }
  const before = inventory(previous)
  const after = inventory(current)
  const lines = [
    `上次确认的 DSH ${previous.build.version} · ${previous.build.fingerprint}`,
    '',
    '同一包内按文件和名称核对。移动或改名会分列为移除和新增，具体名称见同名 JSON。',
    '',
    '| 项目 | 新增 | 移除 | 变化 |',
    '| --- | ---: | ---: | ---: |'
  ]
  const changes = Object.fromEntries(
    (Object.keys(labels) as (keyof typeof labels)[]).map((key) => {
      const prior = before[key]
      const next = after[key]
      const added = [...next.keys()].filter((id) => !prior.has(id))
      const removed = [...prior.keys()].filter((id) => !next.has(id))
      const changed = [...next.keys()].filter((id) => prior.has(id) && prior.get(id) !== next.get(id))
      lines.push(`| ${labels[key]} | ${added.length} | ${removed.length} | ${changed.length} |`)
      return [key, { added, removed, changed }] as const
    })
  )
  const changed = Object.values(changes).some((group) => group.added.length || group.removed.length || group.changed.length)
  const status = changed || current.build.fingerprint !== previous.build.fingerprint ? 'review' : 'unchanged'
  return { data: { status, baseline: previous.build, changes }, lines }
}

if (import.meta.main) await runReport('diff', 'DSH 安装包差异', compareBaseline)
