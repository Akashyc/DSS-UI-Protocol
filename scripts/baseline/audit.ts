import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { themeColors } from '../../packages/ui/dsh/catalog.ts'
import { modules } from '../../packages/ui/dsh/modules.ts'
import { auditGallery } from './audit-gallery.ts'
import { readFrozen, type Extraction, type Frozen } from './catalog.ts'
import { mappingLines, ruleVersions } from './delivery.ts'
import { collectEvidence, type SourceEvidence } from './evidence.ts'
import { extractHost } from './extract.ts'
import { nativeBaseline } from './native.ts'
import { compareBaseline } from './report.ts'
import { prepareSkins, readSkinInputs } from './skins.ts'
import { locateHost, openHost } from './source.ts'

/** 只替换覆盖报告。缺少来源时也写出失败原因，避免误用先前构建的候选。 */
function save(report: object, markdown: string) {
  const output = new URL('../../dist/baseline/', import.meta.url)
  mkdirSync(output, { recursive: true })
  writeFileSync(new URL('audit.json', output), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  writeFileSync(new URL('audit.md', output), markdown, 'utf8')
}

/** 独立命令只读取一次安装包，覆盖核对与基线对照共用本轮提取结果。 */
async function audit() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const frozen = readFrozen()
  const source = openHost(locateHost(values.source?.[0]))
  try {
    const proofs = new Map<string, SourceEvidence>()
    const host = extractHost(source, (name) => collectEvidence(proofs, name))
    const diff = compareBaseline(frozen, host, proofs)
    return auditExtracted(frozen, host, diff)
  } finally {
    source.close()
  }
}

/** 公共部位直接核对当前的适配表。作品只读配置或与源码摘要一致的依赖记录。 */
export async function auditExtracted(frozen: Frozen, host: Extraction, diff: ReturnType<typeof compareBaseline>, previewRoot?: URL) {
  const gallery = auditGallery(frozen, previewRoot)
  const shared = {
    id: 'protocol',
    name: '公共部位',
    skinVersion: ruleVersions().mappingVersion,
    needs: { modules, tokens: Object.values(themeColors), together: [] }
  }
  const inputs: Awaited<ReturnType<typeof readSkinInputs>> = [shared, ...(await readSkinInputs())]
  const report = prepareSkins(nativeBaseline(host), inputs)
  const review = gallery.issues.length || report.skins.some((skin, index) => skin.unavailable.length || 'pending' in inputs[index])
  const status = diff.status === 'ok' && review ? 'review' : diff.status
  const markdown = [
    '# 公共部位与皮肤覆盖核对',
    '',
    `**${status}**　DSH ${diff.target.version ?? '未知版本'} · ${diff.target.fingerprint}`,
    '',
    `原生资料共 ${gallery.cards} 张卡片、${gallery.samples} 个标本。只核对静态来源，未启动宿主。`,
    ...gallery.issues.map((issue) => `- ${issue}`),
    ...mappingLines(inputs, report),
    ''
  ].join('\n')
  const [protocol, ...skins] = report.skins.map((skin, index) => {
    const input = inputs[index]
    return { ...skin, name: input.name, pending: 'pending' in input, uses: input.needs.uses }
  })
  return { markdown, data: { schemaVersion: 2, status, baseline: diff.baseline, target: diff.target, issues: diff.issues, gallery, protocol, skins } }
}

if (import.meta.main) {
  try {
    const { data: report, markdown } = await audit()
    save(report, markdown)
    console.log(`DSH ${report.target.version ?? '未知版本'} · ${report.target.fingerprint}`)
    console.log(`原生资料 ${report.gallery.cards} 张卡片 · ${report.gallery.samples} 个标本`)
    for (const { name, mapping, unavailable, pending } of [report.protocol, ...report.skins]) {
      const parts = Object.values(mapping.parts)
      console.log(
        name,
        pending
          ? 'TypeScript 依赖待单独构建'
          : `部位 ${parts.filter(Boolean).length}/${parts.length} · 变量 ${mapping.tokens.length} · 局部回退 ${unavailable.length} 项`
      )
    }
    console.log(`覆盖报告  dist/baseline/audit.md、audit.json · ${report.status} · 未应用映射，未启动宿主`)
    if (report.status === 'incomplete') process.exitCode = 1
  } catch (error) {
    const reason =
      (error as NodeJS.ErrnoException).code ??
      (error instanceof SyntaxError ? '无法解析来源或绑定' : error instanceof Error ? error.message : '无法核对皮肤覆盖')
    console.error(`核对中止。${reason}`)
    try {
      save({ schemaVersion: 2, status: 'unavailable', issues: [reason] }, `# 皮肤覆盖核对未完成\n\n${reason}\n`)
    } catch {
      console.error('报告无法写入，请勿沿用上次结果。')
    }
    process.exitCode = 1
  }
}
