import { escapeHtml } from './markup.ts'

export type GalleryComponent = {
  id: string
  name: string
  exportName: string
  kind: string
  package: string
  file: string
  line: number
  propsType: string | null
  doc: string | null
  cssClasses: string[]
  tokens: string[]
  publicExport: boolean
}

type Card = { id: string; page: string; zh: string; componentIds: string[]; samples: number }
type PackageStats = { package: string; files: number; cssLines: number }

/** 清单每个导出占一行。合并卡的所有成员都可跳转，缺样例的组件仍能按中文名或源码位置检索。 */
function componentRow(item: GalleryComponent, cards: readonly Card[]) {
  const examples = cards.filter((card) => card.samples > 0)
  const names = cards.map((card) => card.zh)
  const classes = item.cssClasses.join(' ')
  const description = item.doc?.split(/\r?\n/u, 1)[0]
  const search = [item.id, item.name, item.exportName, item.package, item.file, item.kind, item.propsType, classes, ...item.tokens, ...names]
  if (!examples.length) search.push('缺样例')
  const label = escapeHtml(item.exportName)
  const links = examples.map((card) => {
    const href = `${encodeURIComponent(card.page)}#${encodeURIComponent(card.id)}`
    return `<a href="${href}" title="在图鉴中查看外观示例">${label}</a> <span class="zh">${escapeHtml(card.zh)}</span>`
  })
  const missing = `<code>${label}</code> <span class="zh">${escapeHtml(names.join(' · '))} 缺样例</span>`
  const source = `https://github.com/deepseek-ai/deepseek-harness/blob/master/${item.file.split('/').map(encodeURIComponent).join('/')}#L${item.line}`
  const file = item.file.replace(/^packages\/(?:client\/)?/u, '')
  const kind = escapeHtml(item.kind)
  return `<tr data-search="${escapeHtml(search.join(' ').toLowerCase())}" data-kind="${kind}" data-pkg="${escapeHtml(item.package)}">
  <td>${links.join(' · ') || missing}</td>
  <td class="dim"><span class="clamp">${escapeHtml(description || '—')}</span></td>
  <td><span class="pill k-${kind}">${kind}</span></td>
  <td class="mono"><a href="${source}" target="_blank" rel="noreferrer">${escapeHtml(file)}:${item.line}</a></td>
  <td class="mono dim">${escapeHtml(item.propsType || '—')}</td>
  <td class="mono dim">${escapeHtml(classes || '—')}</td>
  <td class="dim" title="${escapeHtml(item.tokens.join(' '))}">${item.tokens.length || '—'}</td>
  <td>${item.publicExport ? '<span class="pill">公开</span>' : ''}</td>
</tr>`
}

/** 从本次组件清单和已采用的标本重建两张辅助页，保留本地页壳的导航、筛选脚本和界面约定。 */
export function renderInventory(
  name: 'index.html' | 'inventory.html',
  html: string,
  components: readonly GalleryComponent[],
  cards: readonly Card[],
  tokenCount: number,
  byPackage: readonly PackageStats[]
) {
  const members = new Map<string, Card[]>()
  for (const card of cards) {
    for (const id of card.componentIds) members.set(id, [...(members.get(id) ?? []), card])
  }
  const packages = new Map(byPackage.map((pkg) => [pkg.package, pkg]))
  const counts = new Map<string, number>()
  const kinds = new Map<string, number>()
  for (const item of components) {
    counts.set(item.package, (counts.get(item.package) ?? 0) + 1)
    kinds.set(item.kind, (kinds.get(item.kind) ?? 0) + 1)
  }
  const layers = [...kinds].sort((a, b) => b[1] - a[1])
  const shortName = (path: string) => escapeHtml(path.replace(/^packages\//u, ''))
  const intro = /(<\/h1>\s*<p>)[^<]*(<\/p>)/u
  const body = /<tbody>[\s\S]*?<\/tbody>/u
  if (name === 'inventory.html') {
    const choices = layers.map(([kind, count]) => `<option value="${escapeHtml(kind)}">${escapeHtml(kind)} (${count})</option>`)
    const options = [...counts.keys()].sort().map((path) => `<option value="${escapeHtml(path)}">${shortName(path)}</option>`)
    const rows = components.map((item) => componentRow(item, members.get(item.id) ?? []))
    const summary = `基线收录 ${components.length} 个组件。点击组件名查看标本，输入「缺样例」可筛出没有标本的条目。支持按中文名、包、类型、类名或设计变量查找。`
    return html
      .replace(intro, `$1${summary}$2`)
      .replace(/<select data-kind>[\s\S]*?<\/select>/u, () => `<select data-kind><option value="">全部类型</option>${choices.join('')}</select>`)
      .replace(/<select data-pkg>[\s\S]*?<\/select>/u, () => `<select data-pkg><option value="">全部包</option>${options.join('')}</select>`)
      .replace(body, () => `<tbody>\n${rows.join('\n')}\n</tbody>`)
      .replace('点击来源路径可直接打开对应源码行。', '来源链接按基线行号打开上游主分支，实际内容可能有变化。')
  }

  // 包统计还包含没有组件导出的包。源文件数和 CSS 行数由清单提供，缺失时不推算。
  const paths = [...new Set([...packages.keys(), ...counts.keys()])].sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0))
  const rows = paths.map((path) => {
    const pkg = packages.get(path)
    return `<tr data-search="${escapeHtml(path.toLowerCase())}"><td class="mono">${shortName(path)}</td><td>${counts.get(path) ?? 0}</td>
      <td>${pkg?.files ?? '—'}</td><td class="dim">${pkg?.cssLines ?? '—'}</td></tr>`
  })
  const samples = cards.reduce((sum, card) => sum + card.samples, 0)
  const covered = components.filter((item) => members.get(item.id)?.some((card) => card.samples > 0)).length
  const tokens = new Set(components.flatMap((item) => item.tokens))
  const stat = (count: number, label: string) => `<div class="stat"><b>${count}</b><span>${escapeHtml(label)}</span></div>`
  const stats = [
    stat(components.length, 'React 组件'),
    stat(paths.length, '客户端包'),
    stat(tokens.size, '被组件消费的设计变量'),
    stat(tokenCount, '主题层设计变量'),
    stat(cards.length, '原生卡片'),
    stat(samples, '原生标本')
  ]
  const labels = new Map([
    ['primitive', '共享原子'],
    ['icon', '图标与字形'],
    ['product', '功能包组件'],
    ['artwork', '品牌与插件美术'],
    ['experimental', '实验组件'],
    ['extension', '扩展组件']
  ])
  const distribution = layers.map(([kind, count]) => stat(count, labels.has(kind) ? `${kind} · ${labels.get(kind)}` : kind))
  const overview = `<p class="lead">基线记录组件的导出变量、所属包、源码位置、CSS Module 类名与设计变量。功能包通过插槽（Slot）把组件注册进界面。</p>
  <div class="stats">${stats.join('\n')}</div>
  <div class="callout"><b>外观示例。</b>标本把样式表放进声明式 Shadow DOM（<code>&lt;template shadowrootmode&gt;</code>），并继承 <code>--dsw-*</code> 变量。
    同一标本引用多张样式表时，类名按文件加上 <code>c&lt;下标&gt;-</code> 前缀，避免同名样式互相覆盖。
    右上角可切换明暗主题，选择保存在本地。悬停、菜单展开和弹窗定位等状态按标本说明展示。</div>
  <div class="callout"><b>覆盖范围。</b>有 ${covered} 个组件关联了标本，${components.length - covered} 个缺样例。
    图标与美术按族合并为卡片，<a href="inventory.html">全量清单</a>仍逐个列出导出。图鉴不证明目标宿主已加载这些组件。</div>`
  const reproduce = 'pnpm run preview:native    # 仅生成原生图鉴\npnpm run preview           # 生成原生与皮肤图鉴'
  return html
    .replace(intro, '$1按名称、导出变量、外观与代码来源查阅 DeepSeek Harness 的界面组件。原生与皮肤图鉴共用同一份离线标本。$2')
    .replace(/(id="what">\s*<h2>[^<]*<\/h2>)[\s\S]*?<\/section>/u, (_, start: string) => `${start}\n  ${overview}\n</section>`)
    .replace(/(id="layers">[\s\S]*?<div class="stats">)[\s\S]*?<\/section>/u, (_, start: string) => `${start}${distribution.join('\n')}</div>\n</section>`)
    .replace(/五条查阅路径[^<]*/u, '可按基础组件、产品组件、设计变量或全量清单查阅。')
    .replace(/全部 \d+ 个组件的可检索表格/u, `全部 ${components.length} 个组件的可检索表格`)
    .replace(/按组件数量排序的全部 \d+ 个客户端包/u, `按组件数量排序的全部 ${paths.length} 个客户端包`)
    .replace(body, () => `<tbody>\n${rows.join('\n')}\n</tbody>`)
    .replace(/(<pre [^>]*>)[\s\S]*?<\/pre>/u, `$1${reproduce}</pre>`)
    .replace('目录由仓库源码生成，不手工维护数字。', '在 DSS-UI-Protocol 仓库根目录运行以下任一命令，使用仓内已采用的基线。')
    .replace('即生成这份目录时的上游版本。', '实际内容可能与基线行号不同。')
}
