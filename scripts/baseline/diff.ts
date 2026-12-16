import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import type { HostMapping } from '../../packages/ui/host-bindings.ts'
import { readFrozen } from './catalog.ts'
import { selectorClasses } from './css.ts'
import { collectEvidence, type SourceEvidence } from './evidence.ts'
import { extractHost } from './extract.ts'
import type { nativeBaseline } from './native.ts'
import { compareBaseline, summary } from './report.ts'
import type { readSkin } from './skins.ts'
import { locateHost, openHost } from './source.ts'

type Baseline = ReturnType<typeof nativeBaseline>

/** 只比较已绑定的部位。值的变化提醒作者看外观，不能据此判断某款皮肤需要修改。 */
function appearance(baseline: Baseline, needs: ReturnType<typeof readSkin>['needs'], mapping: HostMapping) {
  const values = new Map<string, string>()
  for (const { name, light, dark } of baseline.theme?.tokens ?? []) {
    if (mapping.tokens.includes(name)) values.set(name, JSON.stringify([light?.resolved, dark?.resolved]))
  }
  for (const [alias, ref] of Object.entries(needs.modules)) {
    const sheet = baseline.packages.find((pkg) => pkg.name === ref.package)?.modules.find((item) => item.file === ref.file)
    if (!sheet) continue
    const names = new Map(
      Object.keys(ref.parts).map((local) => {
        const id = `${alias}.${local}`
        return [mapping.parts[id], id]
      })
    )
    for (const rule of sheet.compiledRules ?? []) {
      for (const name of selectorClasses([rule])) {
        const id = names.get(name)
        if (id) values.set(id, (values.get(id) ?? '') + JSON.stringify(rule.declarations.map(({ property, value }) => [property, value])))
      }
    }
  }
  return values
}

export function skinChanges(needs: ReturnType<typeof readSkin>['needs'], prior: HostMapping, mapping: HostMapping, before: Baseline, after: Baseline) {
  const previous = appearance(before, needs, prior)
  const current = appearance(after, needs, mapping)
  const renamed: string[] = []
  const visual: string[] = []
  const defaults: string[] = []
  const restored: string[] = []
  for (const [id, value] of current) {
    if (!previous.has(id)) restored.push(id)
    else if (previous.get(id) !== value) (id.startsWith('--') ? defaults : visual).push(id)
    else if (prior.parts[id] !== mapping.parts[id]) renamed.push(id)
  }
  const notes: string[] = []
  if (renamed.length) notes.push(`仅编译类名变化，${'uses' in needs ? '运行时重新匹配' : '请核对自定义适配'} · ${renamed.join('、')}`)
  if (defaults.length) notes.push(`主题默认值变化，未覆盖的属性随 DSH 更新 · ${defaults.join('、')}`)
  if (visual.length) notes.push(`请作者对照外观，确认偏差后再调整 · ${visual.join('、')}`)
  if (restored.length) notes.push(`新增或恢复匹配 · ${restored.join('、')}`)
  return notes
}

/** 仅写独立对照目录。发生错误时用失败原因覆盖本次入口，避免沿用前一次成功报告。 */
function save(report: object, markdown: string) {
  const output = new URL('../../dist/baseline/', import.meta.url)
  mkdirSync(output, { recursive: true })
  writeFileSync(new URL('diff.json', output), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  writeFileSync(new URL('diff.md', output), markdown, 'utf8')
}

/** 每轮直接对照同一组已核对字节，不依赖 dist 中的扫描清单、图鉴或上次提取结果。 */
function diff() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const frozen = readFrozen()
  const target = locateHost(values.source?.[0])
  const source = openHost(target)
  try {
    const records = new Map<string, SourceEvidence>()
    const host = extractHost(source, (name) => collectEvidence(records, name))
    const report = compareBaseline(frozen, host, records)
    save(report, summary(report))
    const { totals, status, dss07 } = report
    console.log(`冻结快照 ${frozen.source.commit.slice(0, 12)} → DSH ${host.build.version ?? '未知版本'} · ${host.build.fingerprint}`)
    console.log(`冻结控件 ${totals.frozenComponents} 项 · ${totals.cards.total} 张卡 · ${totals.specimens} 个标本 · ${totals.plugin.total} 条插件证据`)
    console.log('控件', totals.components.byStatus, '样式模块', totals.modules.byStatus, '部位', totals.parts.byStatus)
    console.log(`DSS-07 共 ${dss07.bindings.filter((row) => row.status === 'mismatch').length} 个部位的既有类名条件失配。未启动宿主。`)
    console.log(`对照报告  dist/baseline/diff.md、diff.json · ${status} · 未更换基线`)
    if (status === 'incomplete') process.exitCode = 1
  } finally {
    source.close()
  }
}

if (import.meta.main) {
  try {
    diff()
  } catch (error) {
    const reason =
      (error as NodeJS.ErrnoException).code ??
      (error instanceof SyntaxError ? '无法解析安装包或基线数据' : error instanceof Error ? error.message : '无法对照基线')
    console.error(`对照中止。${reason}`)
    try {
      save({ schemaVersion: 1, status: 'unavailable', issues: [reason] }, `# 基线对照未完成\n\n${reason}\n`)
    } catch {
      console.error('报告无法写入，请勿沿用上次结果。')
    }
    process.exitCode = 1
  }
}
