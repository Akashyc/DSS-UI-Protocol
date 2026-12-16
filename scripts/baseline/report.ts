import type { skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import { skinMetadata, type SkinTarget } from '../skin-target.ts'
import { compareTokens, hostModules, type Extraction, type Frozen } from './catalog.ts'
import { compatibility } from './compatibility.ts'
import { compareControls } from './controls.ts'
import type { SourceEvidence } from './evidence.ts'
import { compareModules } from './parts.ts'
import { changes, publish } from './publish.ts'
import type { prepareSkins } from './skins.ts'

/** 每条记录只计入一个主状态。样式细节可同时含多项变化，不与控件和标本混计。 */
function counts(rows: readonly { status: string }[]) {
  const byStatus: Record<string, number> = {}
  for (const row of rows) byStatus[row.status] = (byStatus[row.status] ?? 0) + 1
  return { total: rows.length, byStatus }
}

/** 汇总当前采用的冻结资料与本轮安装包。报告不写回原生清单、插件索引或皮肤。 */
export function compareBaseline(frozen: Frozen, host: Extraction, proofs: Map<string, SourceEvidence>) {
  const modules = compareModules(frozen.modules, hostModules(host))
  const components = compareControls(frozen, host, proofs, modules)
  const byId = new Map(components.map((item) => [item.id, item]))
  const tokens = compareTokens(frozen.tokens, host)
  const cards = frozen.materials.cards.map((card) => {
    const links = card.componentIds.map((id) => byId.get(id))
    const linked =
      links.length > 0 &&
      new Set(card.componentIds).size === card.members.length &&
      links.every((row) => row?.current) &&
      frozen.materials.cards.filter((other) => other.reference === card.reference).length === 1 &&
      card.specimens.length === card.expectedSamples &&
      card.specimens.every((sample) => sample.reference)
    return { ...card, status: linked ? 'linked' : 'review' }
  })
  const plugin = frozen.materials.plugin.map((entry) => {
    const item = entry.componentIds.length === 1 ? byId.get(entry.componentIds[0]) : undefined
    const current = item?.hostPackage === entry.hostModule ? item.clientExports.filter((exp) => exp.name === entry.exportName) : []
    return { ...entry, clientExports: current, status: current.length === 1 ? 'export-found' : 'review', runtimeVerified: false }
  })
  const dss07 = compatibility(host, modules, proofs)
  const parts = modules.flatMap<{ status: string }>((row) => row.parts)
  const issues = { frozen: frozen.issues, host: host.issues }
  const review =
    host.status !== 'ok' ||
    issues.frozen.length > 0 ||
    components.some((item) => item.status !== 'matched' || item.clientStatus === 'review' || item.clientStatus === 'ambiguous') ||
    modules.some((item) => item.status !== 'same-rules') ||
    tokens.some((item) => item.status !== 'same') ||
    cards.some((item) => item.status === 'review') ||
    plugin.some((item) => item.status === 'review') ||
    dss07.bindings.some((item) => item.status === 'mismatch' || item.status === 'unknown')
  return {
    schemaVersion: 1,
    status: host.status === 'incomplete' ? 'incomplete' : review ? 'review' : 'ok',
    baseline: frozen.source,
    target: { ...host.build, extraction: host.status, totals: host.totals },
    totals: {
      frozenComponents: frozen.components.length,
      components: counts(components.filter((row) => row.previous)),
      candidates: counts(components.filter((row) => !row.previous)),
      clientReview: components.filter((item) => item.previous?.publicExport && item.clientStatus !== 'export-found').length,
      modules: counts(modules),
      parts: counts(parts),
      tokens: counts(tokens),
      cards: counts(cards),
      specimens: cards.reduce((sum, row) => sum + row.specimens.length, 0),
      plugin: counts(plugin)
    },
    issues,
    dss07,
    components,
    modules,
    tokens,
    materials: { cards, unlinked: frozen.materials.unlinked },
    plugin
  }
}

type Report = ReturnType<typeof compareBaseline>

/** 报告展示指定来源的标识和受影响部位。源码引用和客户端入口的存在不能代替宿主交互验收。 */
export function summary(report: Report) {
  const { baseline, target, totals, dss07 } = report
  const ids = totals.components.byStatus
  const bound = dss07.bindings.filter((row) => row.status === 'mismatch').length
  const format = (values: string[]) => [...new Set(values)].join('、') || '—'
  const code = (value: string) =>
    `\`${value
      .replaceAll('`', '&#96;')
      .replaceAll('|', '&#124;')
      .replace(/[\r\n]/gu, ' ')}\``
  const status: Record<string, string> = {
    matches: '类名符合',
    mismatch: '类名失配',
    unbound: '无直接约束',
    unknown: '待核',
    style: '声明变化',
    state: '选择器或条件变化',
    renamed: '仅类名变化',
    'target-only': '仅有目标样式表',
    'same-rules': '规则一致',
    ambiguous: '有歧义',
    removed: '已移除',
    added: '清单新增'
  }
  const rows = [
    '# DSH 原生样式基线对照',
    '',
    `**${report.status}**　目标 DSH ${target.version ?? '未知版本'}（${target.platform ?? '?'} / ${target.arch ?? '?'}），提交 ${target.commit?.slice(0, 12) ?? '未知'}。仅作静态对照，未切换基线。`,
    '',
    `- 构建指纹 ${target.fingerprint}`,
    `- 冻结图鉴 ${baseline.source} @ ${baseline.commit}，快照 ${baseline.dshSourceDate}，DSH 发行版${baseline.dshVersion ?? '未指定'}。`,
    `- 鲸影按钮与开关单独对照 Windows ${dss07.bindingSource.version} 的绑定。图鉴规则与皮肤类名分开取证。`,
    '',
    '## DSS-07 按钮与开关',
    '',
    `下列 ${dss07.bindings.length} 个部位中，${bound} 个已有类名条件与目标构建不符。仅判断指定规则，未验证运行时命中。`,
    '',
    '| 控件及部位 | 鲸影现用类名或片段 | 本机类名 | 类名条件 | 与冻结图鉴对照 |',
    '| --- | --- | --- | --- | --- |',
    ...dss07.bindings.map(
      (row) =>
        `| ${row.name} / ${row.local} | ${format(row.refs.map((ref) => code(ref.value)))} | ${row.current ? code(row.current) : '待核'} | ${status[row.status]} | ${status[row.rules] ?? row.rules} |`
    ),
    '',
    '主操作和下拉键分别核对。保留一般纯图标键、导航和插件自有区域的排除规则。源码列只表示静态候选，不能证明最终渲染结构。',
    '',
    '| 页面控件 | 页面部位类名 | 源码候选 | 需要核对 |',
    '| --- | --- | --- | --- |',
    ...dss07.controls.map(
      (row) =>
        `| ${row.label} | ${row.current ? code(row.current) : '—'} | ${format(row.sites.map((site) => code(`${site.file}#L${site.line} ${site.tag} ${site.variant ?? ''}`.trim())))} | ${row.boundary} |`
    ),
    '',
    '## 清单与资料',
    '',
    `- 冻结控件 ${totals.frozenComponents} 项。原位 ${ids.matched ?? 0}，移动 ${ids.moved ?? 0}，导出改名 ${ids.renamed ?? 0}，移除 ${ids.removed ?? 0}，待核 ${ids.unknown ?? 0}，同名歧义 ${ids.ambiguous ?? 0}。`,
    `- 清单外候选 ${totals.candidates.total} 项，其中新增 ${totals.candidates.byStatus.added ?? 0} 项。`,
    `- 已对账 ${totals.cards.total} 张原生卡和 ${totals.specimens} 个标本，其中 ${totals.cards.byStatus.linked ?? 0} 张卡可关联目标控件。`,
    `- ${totals.clientReview} 个原公开导出未在目标入口取得唯一证据。独立保留 ${totals.plugin.total} 条插件接入记录，其中 ${totals.plugin.byStatus['export-found'] ?? 0} 条有对应的直接导出。`,
    `- 目标 ${target.totals.localClasses} 个局部类中，${target.totals.mappedClasses} 个具有唯一编译映射。规则一致只表示对应部位的选择器和声明相同。`,
    `- ${totals.modules.total} 张样式表中，${totals.modules.byStatus.structure ?? 0} 张有部位或选择器变化，${totals.modules.byStatus['target-only'] ?? 0} 张只有目标侧证据，${totals.modules.byStatus.unknown ?? 0} 张待核。`,
    `- 默认主题声明改变 ${totals.tokens.byStatus.changed ?? 0} 项。变量的引用关系、运行时取值和视觉结果需分别确认。`,
    '',
    '## 需要复核的冻结控件',
    '',
    '| 控件 | 原文件 | 结论与依据 |',
    '| --- | --- | --- |',
    ...report.components
      .filter((row) => row.previous && !['matched', 'moved'].includes(row.status))
      .map((row) => `| ${code(row.id)} | ${code(row.previous?.file ?? '')} | ${row.reason} |`),
    '',
    '同目录 diff.json 保留逐项状态、原始来源、卡片与标本引用、插件调用证据和缺口。新增只表示冻结清单未收录。'
  ]
  return `${rows.join('\n')}\n`
}

type Check = {
  dsh: Pick<Extraction['build'], 'version' | 'commit' | 'fingerprint'>
  result: ReturnType<typeof prepareSkins>['skins'][number]
  needs: ReturnType<typeof skinRequirements>
  index?: object
  notes: string[]
}

/** 作者报告只写入选中作品的开发目录。失败时替换旧结论，保留上一次可用的交付物。 */
export function authorReport(skin: SkinTarget, check: Check | { error: string }) {
  const { id, version, protocolVersion, dsh } = skinMetadata(skin)
  const target = 'error' in check ? dsh : check.dsh
  const lines = [
    `# ${id} · 适配报告`,
    '',
    `皮肤 ${version} · UI 协议 ${protocolVersion} · 目标 DSH ${target.version}（${target.commit?.slice(0, 12)}）`,
    '',
    `构建指纹 ${target.fingerprint}`,
    ...(target.fingerprint === dsh.fingerprint
      ? []
      : ['', `预览和组件库使用工具锁定的 DSH ${dsh.version}（${dsh.commit.slice(0, 12)}）。插件已按上述安装包核对。`]),
    ''
  ]
  const files = new Map<string, Buffer>()
  if ('error' in check) {
    lines.push('**请修正配置后重新构建。** 本次未生成插件，也未核对安装包。', '', ...check.error.split('\n').map((line) => `    ${line}`))
  } else {
    const { mapping, unavailable } = check.result
    const parts = Object.values(mapping.parts)
    const counts = []
    if (parts.length) counts.push(`${parts.filter(Boolean).length}/${parts.length} 个部位`)
    if (check.needs.tokens.length) counts.push(`${mapping.tokens.length}/${check.needs.tokens.length} 个主题变量`)
    lines.push(`**可以发布。** ${counts.length ? `已匹配 ${counts.join('、')}` : '未声明需要核对的宿主部位或变量'}。`)
    if (check.notes.length) lines.push('', ...check.notes.map((note) => `- ${note}`))
    if (unavailable.length) {
      lines.push('', '| 皮肤规则 | 宿主部位或变量 | 原因 | 回退外观 |', '| --- | --- | --- | --- |')
      for (const { part, reason } of unavailable) {
        const fallback = part.startsWith('--') ? '该变量沿用原生值' : '该部位沿用原生外观，保留公共配色'
        lines.push(`| ${check.needs.uses[part]?.join('、') ?? part} | ${part} | ${reason} | ${fallback} |`)
      }
      lines.push('', '公共适配层负责修正识别规则。修正后只重建用到这些部位或变量的皮肤。')
    }
    lines.push('', '以上结果来自安装包。请在宿主中核对实际外观，已识别部位的边框、材质或动效若有偏差，由作者调整该款皮肤。')
    if (check.index) files.set(`${id}.json`, Buffer.from(`${JSON.stringify(check.index)}\n`))
  }
  files.set(`${id}.md`, Buffer.from(`${lines.join('\n')}\n`))
  publish(changes(skin.root, files, 'dist/reports/'))
  console.log(`作者报告 dist/reports/${id}.md`)
}
