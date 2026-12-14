import type { AuditReport } from './audit.ts'

const labels: Record<string, string> = {
  exact: '精确类命中',
  fragment: '片段待核',
  structural: '仅结构条件',
  inactive: '未找到材质',
  ambiguous: '歧义',
  unknown: '来源待核',
  unmatched: '类名失配',
  shared: '仅共用变量',
  unbound: '无直接绑定',
  review: '条件待核',
  removed: '已移除',
  state: '状态或选择器变化',
  style: '声明变化',
  'same-rules': '规则一致',
  renamed: '仅编译名变化',
  'target-only': '仅有目标表',
  added: '新增'
}

function code(value: string) {
  return `\`${value
    .replaceAll('`', '&#96;')
    .replaceAll('|', '&#124;')
    .replace(/[\r\n]/gu, ' ')}\``
}

function list(values: string[]) {
  return [...new Set(values)].map(code).join('、') || '—'
}

function counts({ byStatus }: { byStatus: Record<string, number> }) {
  return (
    Object.entries(byStatus)
      .map(([key, value]) => `${labels[key] ?? key} ${value}`)
      .join('，') || '无可核对部位'
  )
}

/** 摘要按影响范围阅读，完整的选择器、状态、来源及未绑定部位可按同一 ID 回查 JSON。 */
export function auditSummary({ status, baseline, target, legacyBindings, issues, skins }: AuditReport) {
  const rows = [
    '# DSH 皮肤覆盖核对',
    '',
    `**${status}**　DSH ${code(target.version ?? '未知版本')}（${target.platform ?? '?'} / ${target.arch ?? '?'}），提交 ${code(target.commit ?? '未知')}。`,
    '',
    `- 构建指纹 ${code(target.fingerprint)}`,
    `- 冻结快照 ${code(baseline.commit)}，${baseline.dshSourceDate}，对应 DSH 发行版${baseline.dshVersion ?? '未指定'}。`,
    `- 按钮与开关的历史别名取自 ${legacyBindings.platform} ${legacyBindings.version}。各版分支分别核对。`,
    `- 来源提示共 ${issues.host.length} 条，冻结资料提示 ${issues.frozen.length} 条，选择器解析提示 ${issues.selectors.length} 条。详情见同目录的 audit.json。`,
    '',
    '精确命中要求同一分支中的完整目标类与必要的结构类都能唯一对应。祖先、兄弟、:has() 内的类只作条件，:not() 内的类只作排除。按属性、标签或片段判断的分支另列。',
    '',
    '状态按目标上的显式条件对照，比较时统一简单属性值的引号，保留原文与媒体限制。类名命中不保证状态一致。共用变量仅统计当前规则直接读取且对应明暗声明可核对的名称。',
    '',
    '本轮未启动宿主，未验证运行时挂载、实际可见性与交互。没有直接绑定的部位保留宿主行为，所有候选均未应用。'
  ]
  for (const { name, id, totals, parts, bindings, pages, candidate, gallery, controls } of skins) {
    rows.push(
      '',
      `## ${name}（${id}）`,
      '',
      `- 皮肤绑定 ${totals.bindings.total} 项。${counts(totals.bindings)}。`,
      `- 控件 ${totals.controls.total} 项。按至少一个关联部位统计，${counts(totals.controls)}。`,
      `- 部位 ${totals.parts.total} 项。${counts(totals.parts)}。`,
      `- 状态规则 ${totals.states.total} 条。${counts(totals.states)}。`,
      `- 可核对的共用变量 ${totals.sharedTokens} 个，版本候选映射 ${totals.candidateMappings} 个。`,
      `- 图鉴共 ${gallery.totals.cards} 张卡、${gallery.totals.samples} 个标本，确认注入 ${gallery.totals.injected ?? '待核'} 个。记录状态 ${gallery.status}。图鉴计数独立于部位判断。`,
      ...gallery.issues.slice(0, 4).map((message) => `- ${code(message)}`),
      '',
      '### 自动化任务和插件页',
      '',
      '| 页面 | 调用 | 关联部位 | 源码位置 | 还需确认 |',
      '| --- | --- | --- | --- | --- |'
    )
    for (const page of pages) {
      const sites = page.sites.map((site) => `${site.file}#L${site.line}`)
      rows.push(`| ${page.page} | ${page.label} | ${counts(page.coverage)} | ${list(sites)} | ${page.boundary} |`)
    }
    rows.push('', '### 共用按钮与开关', '', '| 部位 | 目标类 | 静态覆盖 | 与冻结规则对照 | 状态规则 |', '| --- | --- | --- | --- | --- |')
    for (const part of parts.filter((item) => /ui-primitives#(?:Button|Switch)\.module\.css#/u.test(item.id))) {
      const states = part.states.map((state) => `${state.states.map((item) => item || '默认').join(' / ')} · ${labels[state.status]}`)
      rows.push(
        `| ${code(part.id.split('#').slice(1).join('#'))} | ${code(part.current ?? '待核')} | ${labels[part.status]} | ${labels[part.change]} | ${list(states)} |`
      )
    }
    rows.push(
      '',
      '### 构建候选',
      '',
      '只列身份唯一、结构和状态均稳定的直接部位。候选只提供类名，原来的结构、状态、排除条件和挂载时机继续由皮肤维护。',
      '',
      '| 控件 | 部位 | 编译名 | 来源 |',
      '| --- | --- | --- | --- |',
      ...candidate.mappings.map(
        (row) => `| ${code(row.control)} | ${code(row.part)} | ${code(row.className)} | ${row.evidence === 'current' ? '当前命中' : '已登记历史类'} |`
      )
    )
    if (!candidate.mappings.length) rows.push('| — | 无可确定的候选 | — | — |')
    rows.push(
      '',
      '### 绑定明细',
      '',
      '同一绑定可以有多个分支。右列是可追到的源码页面或图鉴卡片，未能关联的条目仍保留绑定出处。各条的完整条件和歧义候选见 audit.json 的 bindings。',
      '',
      '| 绑定组与部位 | 分支证据 | 命中的目标类 | 页面或卡片 |',
      '| --- | --- | --- | --- |'
    )
    const byPart = new Map(parts.map((part) => [part.id, part]))
    for (const binding of bindings) {
      const evidence = binding.status === 'inactive' ? ['inactive'] : binding.outcomes
      const names = binding.hits.map((hit) => byPart.get(hit.id)?.current ?? hit.id)
      const affected = [...binding.pages, ...binding.cards]
      rows.push(`| ${code(binding.id)} | ${evidence.map((key) => labels[key]).join('、')} | ${list(names)} | ${list(affected)} |`)
    }
    rows.push(
      '',
      '### 需要核对的控件和图鉴页',
      '',
      '未命中控件及存在待核部位的控件按原始页面归组。无标本的控件单列，逐个部位的证据见 audit.json 的 controls 和 parts。',
      '',
      '| 页面 | 控件数 | 相关控件 |',
      '| --- | --- | --- |'
    )
    const affected = new Map<string, Set<string>>()
    for (const control of controls) {
      if (
        control.status === 'exact' &&
        !control.unresolved.length &&
        control.parts.every((key) => {
          const part = byPart.get(key)!
          return part.status === 'exact' && part.change === 'same-rules'
        })
      )
        continue
      for (const page of control.cards.length ? control.cards.map((card) => card.split('#')[0]) : ['无标本']) {
        if (!affected.has(page)) affected.set(page, new Set())
        affected.get(page)!.add(control.id)
      }
    }
    for (const [page, items] of affected) rows.push(`| ${code(page)} | ${items.size} | ${list([...items])} |`)
  }
  return `${rows.join('\n')}\n`
}
