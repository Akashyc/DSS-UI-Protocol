import type { Blocker } from './candidate.ts'
import type { Extraction } from './catalog.ts'
import type { generateCandidate } from './generate.ts'

export type UpdateReport = {
  schemaVersion: 1
  status: 'updated' | 'unchanged' | 'ready' | 'review' | 'incomplete' | 'unavailable' | 'failed'
  dryRun: boolean
  target: Extraction['build'] | null
  blockers: Blocker[]
  changed: string[]
  candidate:
    | (Awaited<ReturnType<typeof generateCandidate>> & {
        added: string[]
        renamed: string[]
        mapped: number
        coverage: string
      })
    | null
}

export const resultText = {
  updated: '已整组更新协议仓内的基线与派生文件',
  unchanged: '现用基线与派生文件无变化',
  ready: '候选符合采用条件，本次演练未写入现用文件',
  review: '需要人工核对，保留现用基线与派生文件',
  incomplete: '安装包来源不完整，保留现用基线与派生文件',
  unavailable: '未能读取指定来源，请核对 --source',
  failed: '更新未完成，请查看中止步骤和原因'
}

/** 安装包中的路径和名称只能作为报告中的文本。 */
function cell(text: string) {
  return text
    .replace(/[\r\n]/gu, ' ')
    .replaceAll('|', '&#124;')
    .replaceAll('`', '&#96;')
    .replaceAll('<', '&lt;')
}

/** 更新入口给出是否已经写入、具体阻塞项和后续动作。逐项证据仍由同轮的对照与覆盖报告提供。 */
function markdown(report: UpdateReport) {
  const { target, status, candidate, blockers, changed } = report
  const lines = ['# DSH 原生样式基线更新', '', `**${status}**　${resultText[status]}。${report.dryRun ? '本次为只读演练。' : ''}`, '']
  if (target) {
    lines.push(
      `DSH ${target.version ?? '未知'} · ${target.platform ?? '未知'} / ${target.arch ?? '未知'} · 协议 ${target.hostProtocolVersion ?? '未知'}`,
      '',
      `- 构建提交 ${target.commit ?? '未知'}`,
      `- 构建指纹 ${target.fingerprint}`,
      ''
    )
  }
  if (candidate) {
    const { added, renamed, mapped, totals, tokens, skin, coverage } = candidate
    lines.push(
      '## 本轮候选',
      '',
      `- ${totals.components} 个控件，${tokens} 个主题变量。${added.length} 个新增导出单列在 update.json 的 candidate.added。`,
      `- ${totals.cards} 张卡片，${totals.samples} 个标本。${totals.missingComponents} 个控件缺样例，${totals.assets} 例仅图像，${totals.notRendered} 例未渲染。`,
      `- ${renamed.length} 个部位仅编译名变化，${mapped} 条直接绑定映射。皮肤覆盖核对结果为 ${coverage}，未改动皮肤选择器。`,
      '- [扫描](candidate/scan.json) · [提取](candidate/extract.json) · [差异和来源](candidate/diff.md) · [绑定与状态](candidate/audit.md)',
      `- [控件索引](candidate/dist/reference/dsh-native-components.json) · [构建映射](candidate/native/data/host-mappings.json) · [原生图鉴](candidate/dist/preview/native/index.html) · [鲸影图鉴](candidate/dist/preview/${skin}/index.html)`,
      '',
      '候选图鉴复用仓内标本和样式模板。待核项沿用能保留的原资料。图鉴注入与宿主实机生效分别验收。',
      ''
    )
  } else lines.push('本轮没有可供采用的完整候选。请勿沿用此前生成的文件判断本次结果。', '')
  if (blockers.length) {
    lines.push(`## 需要核对的记录（${blockers.length}）`, '', '| 范围 | 对象 | 原因 |', '| --- | --- | --- |')
    for (const { area, item, reason } of blockers) lines.push(`| ${cell(area)} | \`${cell(item)}\` | ${cell(reason)} |`)
    lines.push('', '按对象回查同轮证据。先补足来源、身份、状态或标本依据，再重新执行更新。')
  }
  if (changed.length) lines.push('', '## 已写入的现用文件', '', ...changed.map((name) => `- \`${cell(name)}\``))
  if (status === 'ready') lines.push('核对候选后，使用相同来源去掉 --dry-run 重新运行。')
  if (status === 'updated' || status === 'unchanged') lines.push('按需独立构建组件库、核对实际宿主效果和同步消费仓。')
  return `${lines.join('\n')}\n`
}

/** 单一入口始终对应最近一次运行，失败时不再链接上次的候选。 */
export function updateReports(report: UpdateReport) {
  return new Map([
    ['dist/baseline/update.json', Buffer.from(`${JSON.stringify(report, null, 2)}\n`)],
    ['dist/baseline/update.md', Buffer.from(markdown(report))]
  ])
}
