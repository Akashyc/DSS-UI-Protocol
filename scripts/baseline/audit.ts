import { themeColors } from '../../packages/ui/dsh/catalog.ts'
import { modules } from '../../packages/ui/dsh/modules.ts'
import { mappingLines, ruleVersions } from './delivery.ts'
import { runReport, type Baseline } from './report.ts'
import { skinChanges } from './skin-report.ts'
import { prepareSkins, readSkinInputs } from './skins.ts'

/** 两个安装包都按当前声明计算，避免把作品自身的编辑算作宿主变化。 */
export async function auditCoverage(current: Baseline, previous?: Baseline) {
  const shared = {
    id: 'protocol',
    name: '公共协议',
    skinVersion: ruleVersions().mappingVersion,
    needs: { modules, tokens: Object.values(themeColors) }
  }
  const inputs: Awaited<ReturnType<typeof readSkinInputs>> = [shared, ...(await readSkinInputs())]
  const report = prepareSkins(current, inputs)
  const prior = previous && previous.build.fingerprint !== current.build.fingerprint ? prepareSkins(previous, inputs) : undefined
  const lines = mappingLines(inputs, report)
  const [protocol, ...skins] = report.skins.map((skin, index) => {
    const input = inputs[index]
    const pending = 'pending' in input
    const impact = previous && prior && !pending ? skinChanges(input.needs, prior.skins[index].mapping, skin.mapping, previous, current) : []
    if (impact.length) lines.push('', `### ${input.name} · 升级影响`, '', ...impact.map((note) => `- ${note}`))
    return { ...skin, name: input.name, pending, uses: input.needs.uses, impact }
  })
  const status = [protocol, ...skins].some((item) => item.pending || item.unavailable.length || item.impact.length) ? 'review' : 'ok'
  return { data: { status, protocol, skins }, lines }
}

if (import.meta.main) await runReport('audit', '公共部位与皮肤覆盖核对', (current) => auditCoverage(current))
