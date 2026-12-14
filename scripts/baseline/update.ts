import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { auditSummary } from './audit-summary.ts'
import { auditExtracted, type AuditReport } from './audit.ts'
import { candidateData, candidateMappings, candidateModules, type Blocker } from './candidate.ts'
import { readFrozen } from './catalog.ts'
import { collectEvidence, type SourceEvidence } from './evidence.ts'
import { extractHost } from './extract.ts'
import { adoptedFiles, generateCandidate } from './generate.ts'
import { changes, generatedFiles, outputDirectory, publish, readInputs } from './publish.ts'
import { compareBaseline, summary } from './report.ts'
import { locateHost, openHost } from './source.ts'
import { resultText, updateReports, type UpdateReport } from './update-report.ts'

const workspace = new URL('../../', import.meta.url)
const json = (value: unknown) => Buffer.from(`${JSON.stringify(value, null, 2)}\n`)

/** 不能把缺皮肤覆盖等同于基线损坏。已有绑定遇到多义或丢失时，只有身份及状态都稳定的直接部位允许换编译名。 */
function reviewCoverage(audit: AuditReport, blockers: Blocker[]) {
  for (const reason of audit.issues.selectors) blockers.push({ area: '选择器', item: 'audit.json', reason })
  for (const skin of audit.skins) {
    const { gallery, candidate } = skin
    for (const reason of gallery.issues) blockers.push({ area: '图鉴', item: skin.id, reason })
    const mapped = new Set(candidate.mappings.map((row) => row.part))
    const renamed = new Set(skin.parts.filter((part) => part.change === 'renamed').map((part) => part.id))
    for (const binding of skin.bindings) {
      if (!binding.modes.length) continue
      for (const ref of binding.references) {
        if (!ref.previous?.length || !['.', '=', '~='].includes(ref.operator)) continue
        const prior = ref.previous[0]
        if (ref.previous.length > 1 || ref.parts.some((key) => key !== prior)) {
          blockers.push({ area: skin.name, item: binding.id, reason: `编译名 ${ref.value} 在不同部位间复用` })
        } else if (ref.role !== 'target' && renamed.has(prior) && !ref.parts.length && !mapped.has(prior)) {
          blockers.push({ area: skin.name, item: binding.id, reason: `结构或排除条件 ${ref.value} 缺少可核对的新映射` })
        }
      }
    }
    for (const part of skin.parts) {
      if (part.ambiguous || (part.stale.length && !mapped.has(part.id))) {
        blockers.push({ area: skin.name, item: part.id, reason: part.ambiguous ? '部位对应不唯一' : '已有绑定失去目标，缺少安全替换依据' })
      }
    }
  }
}

/** 一次打开、一次核对。把扫描证据和组件提取结果交给后续阶段，避免从磁盘读到另一轮的清单。 */
function collect(input: string | undefined, records: Map<string, Buffer>) {
  const target = locateHost(input)
  const source = openHost(target)
  try {
    const proofs = new Map<string, SourceEvidence>()
    const origin = { kind: target.kind, label: target.label }
    const host = extractHost(
      source,
      (name) => collectEvidence(proofs, name),
      (scan) => records.set('scan.json', json({ ...scan, source: origin }))
    )
    records.set('extract.json', json({ ...host, source: origin }))
    return { host, proofs }
  } finally {
    source.close()
  }
}

/** 将错误归到正在执行的步骤，系统错误只显示代码，避免把本机安装路径写进报告。 */
function reasonOf(error: unknown) {
  return (
    (error as NodeJS.ErrnoException)?.code ?? (error instanceof SyntaxError ? '来源或基线文件格式无效' : error instanceof Error ? error.message : '未知错误')
  )
}

/** 采用后的首次重跑会把对照起点变成目标自身。输入、候选和正式文件未变时，保留有用的跨版本报告。 */
function keepComparison(root: URL, report: UpdateReport, staged: ReturnType<typeof changes>) {
  if (report.status !== 'unchanged' || staged.some(({ name, previous }) => !previous || !/\/(?:diff|audit)\.(?:json|md)$/u.test(name))) return false
  try {
    const last = JSON.parse(readFileSync(new URL('dist/baseline/update.json', root), 'utf8')) as UpdateReport
    return last.status === 'updated' && last.target?.fingerprint === report.target?.fingerprint && !changes(root, updateReports(last)).length
  } catch {
    return false
  }
}

/** 从本机或指定的安装包准备候选。只有整组生成通过且允许采用时，才写入 root 对应协议仓的现用文件。 */
export async function updateBaseline(root: URL, input: string | undefined, dryRun: boolean): Promise<UpdateReport> {
  const base = outputDirectory(root, 'dist/baseline')
  const scratchPath = mkdtempSync(join(base, '.update-'))
  const scratch = pathToFileURL(`${scratchPath}${sep}`)
  const native = new URL('native/', root)
  const records = new Map<string, Buffer>()
  let step = '读取宿主'
  let target: UpdateReport['target'] = null
  try {
    const { host, proofs } = collect(input, records)
    target = host.build
    step = '对照现用基线'
    const inputs = dryRun ? undefined : readInputs(root)
    const frozen = readFrozen(native)
    const diff = compareBaseline(frozen, host, proofs)
    records.set('diff.json', json(diff))
    records.set('diff.md', Buffer.from(summary(diff)))
    step = '生成候选清单、索引和图鉴'
    const data = candidateData(native, frozen, host, diff)
    const { blockers } = data
    const output = await generateCandidate(scratch, native, data)
    step = '核对本轮皮肤覆盖'
    const filesRoot = new URL('files/', scratch)
    const preview = new URL('dist/preview/', filesRoot)
    const audit = await auditExtracted({ ...frozen, source: data.source }, host, diff, preview)
    reviewCoverage(audit, blockers)
    records.set('audit.json', json(audit))
    records.set('audit.md', Buffer.from(auditSummary(audit)))
    const modules = candidateModules(host, frozen)
    // 跨构建审计负责暴露风险。新增控件在本轮就按拟采用的清单核对，重复执行不能再补写映射。
    let bindings = audit
    const added = diff.components.filter((item) => item.status === 'added').map((item) => item.id)
    if (!blockers.length && (added.length || diff.modules.some((item) => item.status === 'target-only'))) {
      const next = { ...frozen, source: data.source, components: data.inventory.components, modules }
      const aligned = compareBaseline(next, host, proofs)
      bindings = await auditExtracted(next, host, aligned, preview)
      reviewCoverage(bindings, blockers)
      if (aligned.components.some((item) => item.status !== 'matched') || aligned.modules.some((item) => item.status !== 'same-rules')) {
        blockers.push({ area: '映射', item: 'host-mappings.json', reason: '拟采用的控件或部位无法唯一重现' })
      }
    }
    const mappings = candidateMappings(host, bindings, modules)
    const files = generatedFiles(filesRoot)
    files.set('native/data/host-mappings.json', json(mappings))
    const candidate = {
      ...output,
      added,
      renamed: diff.modules.flatMap((sheet) => sheet.parts.filter((part) => part.status === 'renamed').map((part) => part.id)),
      mapped: mappings.skins.reduce((sum, skin) => sum + skin.mappings.length, 0),
      coverage: audit.status
    }
    step = '写入候选和更新结果'
    const active = blockers.length || dryRun ? [] : changes(root, adoptedFiles(files), '', inputs)
    const status = host.status === 'incomplete' ? 'incomplete' : blockers.length ? 'review' : dryRun ? 'ready' : active.length ? 'updated' : 'unchanged'
    const report: UpdateReport = { schemaVersion: 1, status, dryRun, target, blockers, changed: active.map((item) => item.name), candidate }
    const staged = changes(root, new Map([...records, ...files]), 'dist/baseline/candidate/')
    if (!keepComparison(root, report, staged)) publish([...staged, ...active, ...changes(root, updateReports(report))])
    return report
  } catch (error) {
    const report: UpdateReport = {
      schemaVersion: 1,
      status: target ? 'failed' : 'unavailable',
      target,
      dryRun,
      blockers: [{ area: '中止', item: step, reason: reasonOf(error) }],
      candidate: null,
      changed: []
    }
    publish(changes(root, updateReports(report)))
    return report
  } finally {
    try {
      rmSync(scratchPath, { recursive: true, force: true, maxRetries: 3 })
    } catch (error) {
      console.warn(`临时目录清理未完成 ${scratchPath} · ${reasonOf(error)}`)
    }
  }
}

/** 命令只接受来源和演练开关，输入文件不能指定生成器、可执行模块或写入位置。 */
async function run() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true }, 'dry-run': { type: 'boolean', default: false } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const report = await updateBaseline(workspace, values.source?.[0], values['dry-run'] ?? false)
  if (report.target) console.log(`DSH ${report.target.version ?? '未知'} · ${report.target.fingerprint}`)
  console.log(`${report.status} · ${resultText[report.status]} · ${report.changed.length} 个现用文件变更`)
  if (report.status === 'unchanged') console.log('没有新差异，完整的上次采用报告会保留。')
  if (report.candidate) {
    const { totals, tokens, mapped } = report.candidate
    console.log(`${totals.components} 个组件 · ${tokens} 个主题变量 · ${totals.cards} 张卡片 · ${totals.samples} 个标本 · ${mapped} 条皮肤映射`)
  }
  for (const issue of report.blockers.slice(0, 4)) console.log(`- ${issue.area} · ${issue.item} · ${issue.reason}`)
  console.log(`${report.blockers.length} 条待核记录 · dist/baseline/update.md、update.json`)
  if (['incomplete', 'unavailable', 'failed'].includes(report.status)) process.exitCode = 1
}

if (import.meta.main) {
  try {
    await run()
  } catch (error) {
    console.error(
      `基线更新中止。${reasonOf(error)}\n请勿沿用上次的报告。用法  pnpm run baseline:update [--source <本地安装目录、app.asar 或解包目录>] [--dry-run]`
    )
    process.exitCode = 1
  }
}
