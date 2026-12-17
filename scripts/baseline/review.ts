import { auditCoverage } from './audit.ts'
import { compareBaseline } from './diff.ts'
import { runReport, type Baseline } from './report.ts'

/** 只生成审阅报告。正式更新由 baseline:update 单独执行。 */
async function reviewBaseline(current: Baseline, previous?: Baseline) {
  const diff = compareBaseline(current, previous)
  const audit = await auditCoverage(current, previous)
  const status = diff.data.status === 'unchanged' ? audit.data.status : diff.data.status
  return {
    data: { ...diff.data, ...audit.data, status },
    lines: [...diff.lines, ...audit.lines]
  }
}

if (import.meta.main) await runReport('update', 'DSH 升级审阅', reviewBaseline)
