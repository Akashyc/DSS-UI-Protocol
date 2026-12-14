import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { auditCoverage } from './audit-coverage.ts'
import { auditGallery } from './audit-gallery.ts'
import { auditParts } from './audit-parts.ts'
import { auditSummary } from './audit-summary.ts'
import { readFrozen } from './catalog.ts'
import { collectEvidence, type SourceEvidence } from './evidence.ts'
import { extractHost } from './extract.ts'
import { compareBaseline } from './report.ts'
import { locateHost, openHost } from './source.ts'

/** 只替换覆盖报告。缺少来源时也写出失败原因，避免误用先前构建的候选。 */
function save(report: object, markdown: string) {
  const output = new URL('../../dist/baseline/', import.meta.url)
  mkdirSync(output, { recursive: true })
  writeFileSync(new URL('audit.json', output), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  writeFileSync(new URL('audit.md', output), markdown, 'utf8')
}

/** 皮肤取自仓内登记的绑定，DSH 仅作为字节来源。图鉴记录单独核对，不作为类名映射依据。 */
async function audit() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const { auditSkins } = await import('./audit-skin.ts')
  const skins = await auditSkins()
  const frozen = readFrozen()
  const source = openHost(locateHost(values.source?.[0]))
  try {
    const proofs = new Map<string, SourceEvidence>()
    const host = extractHost(source, (name) => collectEvidence(proofs, name))
    const diff = compareBaseline(frozen, host, proofs)
    const index = auditParts(host, diff)
    const reports = skins.map((skin) => ({
      ...auditCoverage(skin, index, diff),
      gallery: auditGallery(frozen, skin.previewDirectory)
    }))
    const selectors = [
      ...index.issues,
      ...reports.flatMap(({ id, bindings }) => bindings.flatMap((binding) => (binding.issue ? [`${id}/${binding.id} · ${binding.issue}`] : [])))
    ]
    const review =
      selectors.length ||
      reports.some(
        (row) =>
          row.gallery.status !== 'available' ||
          row.bindings.some((binding) => binding.status !== 'exact') ||
          row.parts.some((part) => part.status !== 'exact') ||
          row.controls.some((control) => control.status !== 'exact')
      )
    return {
      schemaVersion: 1,
      status: diff.status === 'ok' && review ? 'review' : diff.status,
      baseline: diff.baseline,
      target: diff.target,
      legacyBindings: diff.dss07.bindingSource,
      issues: { ...diff.issues, selectors },
      skins: reports
    }
  } finally {
    source.close()
  }
}

export type AuditReport = Awaited<ReturnType<typeof audit>>

if (import.meta.main) {
  try {
    const report = await audit()
    save(report, auditSummary(report))
    console.log(`冻结快照 ${report.baseline.commit.slice(0, 12)} → DSH ${report.target.version ?? '未知版本'} · ${report.target.fingerprint}`)
    for (const { name, totals, gallery } of report.skins) {
      console.log(name, '绑定', totals.bindings, '部位', totals.parts, '状态', totals.states)
      console.log(
        `共用变量 ${totals.sharedTokens} 项 · 候选映射 ${totals.candidateMappings} 项 · 图鉴注入 ${gallery.totals.injected ?? '待核'} / ${gallery.totals.samples}`
      )
      for (const issue of gallery.issues.slice(0, 3)) console.log(`- ${issue}`)
    }
    console.log(`覆盖报告  dist/baseline/audit.md、audit.json · ${report.status} · 未应用映射，未启动宿主`)
    if (report.status === 'incomplete') process.exitCode = 1
  } catch (error) {
    const reason =
      (error as NodeJS.ErrnoException).code ??
      (error instanceof SyntaxError ? '无法解析来源或绑定' : error instanceof Error ? error.message : '无法核对皮肤覆盖')
    console.error(`核对中止。${reason}`)
    try {
      save({ schemaVersion: 1, status: 'unavailable', issues: [reason] }, `# 皮肤覆盖核对未完成\n\n${reason}\n`)
    } catch {
      console.error('报告无法写入，请勿沿用上次结果。')
    }
    process.exitCode = 1
  }
}
