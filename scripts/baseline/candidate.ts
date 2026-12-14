import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'

import { readGalleryTheme } from '../preview/theme.ts'
import type { AuditReport } from './audit.ts'
import { hostModules, moduleId, type Extraction, type Frozen, type FrozenComponent, type Origin } from './catalog.ts'
import type { compareBaseline } from './report.ts'

type Comparison = ReturnType<typeof compareBaseline>
type Control = Comparison['components'][number]
type Group = ReturnType<typeof readGalleryTheme>['groups'][string]
type Token = Group['tokens'][number]
type Component = FrozenComponent & { doc?: string | null; propsType?: string | null }
export type Blocker = { area: string; item: string; reason: string }

/** 文件移动不改变身份。属性、操作目标及局部样式引用的变化须与上次采用时的证据核对。 */
function structure(control: NonNullable<Control['current']>) {
  const references = control.styleReferences.map(({ file, local, dynamic }) => [posix.basename(file), local, dynamic])
  return createHash('sha256')
    .update(JSON.stringify([control.structure, control.props, references]))
    .digest('hex')
}

/** 缺失、改名或有歧义的控件保留原条目。只给确有来源的新导出增加无标本的清单行。 */
function inventoryOf(root: URL, frozen: Frozen, host: Extraction, diff: Comparison, blockers: Blocker[]) {
  const { hooks = [] } = JSON.parse(readFileSync(new URL('data/components.json', root), 'utf8')) as { hooks?: unknown[] }
  const original = new Map(frozen.components.map((component) => [component.id, component]))
  const components: Component[] = []
  const packages = new Map(host.packages.map((pkg) => [pkg.name, pkg]))
  for (const row of diff.components) {
    const old = original.get(row.id)
    const { current, status, id, clientStatus } = row
    const pkg = row.hostPackage && packages.get(row.hostPackage)
    const issue = (reason: string) => blockers.push({ area: '控件', item: id, reason })
    if (!current || !row.package || !pkg || !['matched', 'moved', 'added'].includes(status)) {
      issue(row.reason)
      if (old) components.push(old)
      continue
    }
    const signature = structure(current)
    if (old?.structure && old.structure !== signature) issue('控件渲染结构、属性或样式引用改变')
    if (old && (old.name !== current.name || (row.styles.previous ? !row.styles.current.includes(row.styles.previous) : row.styles.current.length))) {
      issue('原实现名或主样式模块改变')
    }
    if (current.unresolvedProps.length) issue('属性类型未能完整展开')
    if (clientStatus === 'ambiguous' || clientStatus === 'review') issue('客户端导出证据缺失或不唯一')
    const sheets = pkg.modules.filter((sheet) => row.styles.current.includes(moduleId(row.package!, sheet.file)))
    const primary = sheets.find((sheet) => moduleId(row.package!, sheet.file) === row.styles.previous) ?? sheets[0]
    const file = `${row.package}/${current.file}`
    const materialFile = old?.materialFile ?? old?.file
    components.push({
      ...old,
      id,
      name: current.name,
      exportName: current.exportName,
      kind: old?.kind ?? 'unclassified',
      package: row.package,
      file,
      ...(materialFile && materialFile !== file ? { materialFile } : {}),
      line: current.line,
      structure: signature,
      publicExport: clientStatus === 'export-found',
      cssModule: primary ? `${row.package}/${primary.file}` : null,
      cssClasses: primary?.classes.map((part) => part.local) ?? [],
      tokens: [...new Set(sheets.flatMap((sheet) => sheet.tokens))].sort()
    })
  }
  const byKind: Record<string, number> = {}
  const byPackage = new Map<string, Set<string>>()
  for (const item of components) {
    byKind[item.kind] = (byKind[item.kind] ?? 0) + 1
    if (!byPackage.has(item.package)) byPackage.set(item.package, new Set())
    byPackage.get(item.package)!.add(item.file)
  }
  return {
    sourceDate: frozen.source.dshSourceDate,
    hostFingerprint: host.build.fingerprint,
    totals: {
      components: components.length,
      hooks: hooks.length,
      cssModules: host.totals.modules,
      packages: byPackage.size,
      distinctTokens: new Set(components.flatMap((item) => item.tokens)).size
    },
    byKind,
    byPackage: [...byPackage].map(([name, files]) => ({
      package: name,
      files: files.size,
      components: components.filter((item) => item.package === name).length,
      cssLines: null
    })),
    components,
    hooks
  }
}

/** 完整主题清单与分组共用同一批值。明暗证据不全时只在候选图鉴保留原值，并阻止采用。 */
function themeOf(root: URL, host: Extraction, components: Component[], blockers: Blocker[]) {
  const { groups } = readGalleryTheme(readFileSync(new URL('data/tokens.json', root), 'utf8'))
  const original = new Map<string, Token>()
  const issue = (item: string, reason: string) => blockers.push({ area: '主题', item, reason })
  for (const group of Object.values(groups)) {
    for (const token of group.tokens) {
      if (original.has(token.name)) throw new Error(`主题变量重复 ${token.name}`)
      original.set(token.name, token)
    }
  }
  const found = new Set<string>()
  for (const item of host.theme?.tokens ?? []) {
    const { name, light, dark, compiled } = item
    if (found.has(name)) {
      issue(name, '同名主题变量无法唯一对应')
      continue
    }
    found.add(name)
    if (!light?.resolved || !dark?.resolved || !compiled.light || !compiled.dark) {
      issue(name, '明暗值或客户端声明待核')
      continue
    }
    if (!/^--[\w-]+$/u.test(name) || [light.value, dark.value].some((value) => /[<>{};\\]|\/\*|(?:url|image-set)\s*\(/iu.test(value))) {
      issue(name, '变量无法安全写入离线图鉴')
      continue
    }
    const old = original.get(name)
    const token: Token = old ?? { name, category: null }
    if (!old) {
      groups.uncategorized ??= { key: 'uncategorized', label: '未分类', description: '宿主已声明、尚未指定分组的变量。', tokens: [] }
      groups.uncategorized.tokens.push(token)
    }
    token.light = light.value
    token.dark = dark.value
    // 模板中其余同名声明属于平台等附加条件，不能被默认值覆盖。
    const firstLight = token.declarations?.find((row) => !row.dark)
    const firstDark = token.declarations?.find((row) => row.dark)
    if (firstLight) firstLight.value = light.value
    if (firstDark) firstDark.value = dark.value
  }
  for (const name of original.keys()) if (!found.has(name)) issue(name, '原变量缺少同名默认声明')
  const tokens = Object.values(groups).flatMap((group) => {
    const values = group.tokens.map((token) => {
      const used = components.filter((item) => item.tokens.includes(token.name))
      return {
        ...token,
        usageCount: used.length,
        usedByPackages: [...new Set(used.map((item) => item.package))].sort(),
        usedByComponents: used.map((item) => item.id).sort()
      }
    })
    Object.assign(group, { count: values.length, tokens: values })
    return values
  })
  return {
    hostFingerprint: host.build.fingerprint,
    totals: { tokens: tokens.length, categories: Object.keys(groups).length, used: tokens.filter((token) => token.usageCount).length },
    groups,
    tokens
  }
}

/** 用同一份提取结果列出采用障碍。对照报告中的新增、路径移动或纯编译名变化可以独立成立。 */
export function candidateData(root: URL, frozen: Frozen, host: Extraction, diff: Comparison) {
  const blockers: Blocker[] = []
  for (const note of frozen.issues) blockers.push({ area: '原始资料', item: 'native', reason: note })
  for (const note of host.issues) blockers.push({ area: '安装包', item: 'extract.json', reason: note })
  if (host.status !== 'ok') blockers.push({ area: '提取', item: host.build.fingerprint, reason: '存在未核实的提取项' })
  for (const sheet of diff.modules) {
    if (['same-rules', 'renamed'].includes(sheet.status)) continue
    if (sheet.status === 'target-only' && sheet.parts.length && sheet.parts.every((part) => part.status === 'target-only')) continue
    const reason =
      sheet.status === 'structure'
        ? '部位或状态条件改变'
        : sheet.status === 'style'
          ? '声明变化，需核对标本样式'
          : sheet.status === 'ambiguous'
            ? '同名样式模块或部位存在歧义'
            : '样式来源、部位或客户端证据不完整'
    blockers.push({ area: '样式', item: sheet.id, reason })
  }
  for (const card of diff.materials.cards) {
    if (card.status !== 'linked') blockers.push({ area: '标本', item: `${card.page}#${card.id}`, reason: '标本与控件未能完整关联' })
  }
  for (const row of diff.plugin) {
    if (row.status !== 'export-found') blockers.push({ area: '插件', item: row.exportName, reason: '接入记录缺少唯一的客户端入口' })
  }
  const source: Origin = { ...frozen.source, dshVersion: host.build.version, host: host.build }
  const inventory = inventoryOf(root, frozen, host, diff, blockers)
  const theme = themeOf(root, host, inventory.components, blockers)
  return { source, inventory, theme, blockers }
}

/** 按指纹保存可重放的模块证据和经覆盖核对的直接绑定。保留作者维护的选择器和排除条件。 */
export function candidateModules(host: Extraction, frozen: Frozen) {
  const modules = hostModules(host)
  const previous = new Map(frozen.modules.map((sheet) => [moduleId(sheet.package, sheet.file), sheet]))
  for (const sheet of modules) {
    const before = previous.get(moduleId(sheet.package, sheet.file))
    if (!before) continue
    for (const part of sheet.classes) {
      const original = before.classes.find((item) => item.local === part.local)
      if (!original?.className || !part.className) continue
      const aliases = new Set([...(original.aliases ?? []), original.className])
      aliases.delete(part.className)
      if (aliases.size) part.aliases = [...aliases].sort()
    }
  }
  return modules
}

/** 只保留可复现的直接关联，证据来自当前类名还是可追溯的旧名由差异报告说明。 */
export function candidateMappings(host: Extraction, audit: AuditReport, modules: Frozen['modules']) {
  const skins = audit.skins.map(({ id, candidate }) => ({
    id,
    mappings: candidate.mappings.map(({ part, control, className, bindings }) => ({ part, control, className, bindings }))
  }))
  return { schemaVersion: 1, fingerprint: host.build.fingerprint, modules, skins }
}
