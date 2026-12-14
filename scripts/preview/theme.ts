import type { GalleryComponent } from './inventory.ts'
import { escapeHtml } from './markup.ts'

type Token = {
  name: string
  category?: string | null
  light?: string | null
  dark?: string | null
  declarations?: { value: string; dark: boolean }[]
}
type Group = { key: string; label: string; description: string; tokens: Token[] }
export type GalleryTheme = { groups: Record<string, Group> }

/** 保留人工分组，只从完整清单补回无分类且尚未收录的变量。分组仅用于本轮图鉴。 */
export function readGalleryTheme(raw: string): GalleryTheme {
  const { groups, tokens = [] } = JSON.parse(raw) as GalleryTheme & { tokens?: Token[] }
  const assigned = new Set(Object.values(groups).flatMap((group) => group.tokens.map((token) => token.name)))
  const extra = tokens.filter((token) => !token.category && !assigned.has(token.name))
  if (extra.length) {
    const key = 'uncategorized'
    groups[key] ??= { key, label: '未分类', description: '主题中已有声明，原始资料尚未指定分组的变量。', tokens: [] }
    groups[key].tokens.push(...extra)
  }
  return { groups }
}

/** 引用关系跟随组件清单，不沿用主题快照里缓存的计数。 */
function references(components: readonly GalleryComponent[]) {
  const users = new Map<string, GalleryComponent[]>()
  for (const component of components) {
    for (const name of new Set(component.tokens)) {
      const list = users.get(name) ?? []
      list.push(component)
      users.set(name, list)
    }
  }
  return users
}

/** 组件用到但本地主题未声明的变量仍列出引用方，不补猜测值。 */
export function upstreamTokens(theme: GalleryTheme, components: readonly GalleryComponent[]) {
  const users = references(components)
  for (const group of Object.values(theme.groups)) {
    for (const { name } of group.tokens) users.delete(name)
  }
  return users
}

/** 只允许离线的单个变量值，不能闭合声明、样式块或请求外部素材。 */
function declaration(name: string, value?: string | null) {
  if (!value) return ''
  if (/[<>{};]|\/\*|(?:url|image-set)\s*\(/iu.test(value)) throw new Error(`主题变量值无法内联 ${name}`)
  return `${name}: ${value};`
}

/** 明暗对照按变量用途识别，兼容仍在「未分类」里的思考渐变和配色。 */
function pairedToken({ name }: Token) {
  return /^--(?:dsw-(?:static-|alias-|specific-|menu-|linear-|gradient-|elevation-stroke-color$)|dsh-scrollbar-thumb(?:-hover)?$|shiki-token-)/u.test(name)
}

/** 以模板保留原有作用域和条件。按模式将第一条声明替换为资料里的明暗值，后续平台、字体等覆盖各取自身声明。 */
function renderSheet(css: string, tokens: Token[], tokenPage: boolean) {
  const slots = new Map<string, { token: Token; index: number; modes: Set<string> }>()
  for (const token of tokens) {
    if (!/^--[\w-]+$/u.test(token.name) || slots.has(token.name)) throw new Error(`主题变量无效或重复 ${token.name}`)
    slots.set(token.name, { token, index: 0, modes: new Set() })
  }

  // 冻结主题的变量独占一行或跨多行。滚动条仅有 dark 记录，原声明所在的 body 仍对两种模式生效。
  const sheet = css.replace(/\/\*[\s\S]*?\*\/|^[ \t]*(--[\w-]+)\s*:[^;{}]+;/gmu, (line, name?: string) => {
    if (!name) return line
    const slot = slots.get(name)
    if (!slot) return ''
    const index = slot.index++
    const original = slot.token.declarations?.[index]
    const mode = (original?.dark ?? index > 0) ? 'dark' : 'light'
    if (slot.modes.has(mode)) return original ? declaration(name, original.value) : line
    slot.modes.add(mode)
    return declaration(name, slot.token[mode])
  })
  let rules = sheet
  for (const mode of ['light', 'dark'] as const) {
    const missing = tokens
      .filter(({ name }) => !slots.get(name)?.modes.has(mode))
      // 提取结果包含从普通作用域继承的深色值。重复写到深色 body 会压过图鉴字体和平台覆盖。
      .filter((token) => mode !== 'dark' || token.dark !== token.light)
      .map((token) => declaration(token.name, token[mode]))
      .join('')
    const scope = mode === 'dark' ? '[data-ds-dark-theme]' : ''
    if (missing) rules += `\nbody${scope} {${missing}}`
    // 对照色块在各自元素上重新计算别名，避免两半都继承已在 body 上求值的同一个颜色。
    if (tokenPage) {
      const colors = tokens.filter(pairedToken).map((token) => {
        // 滚动条的共享声明仍要在浅色半边重新解析其别名。深色半边同时匹配浅色规则，再按暗色声明覆盖。
        const value = token[mode] ?? (token.name.startsWith('--dsh-scrollbar-') ? token.dark : null)
        return declaration(token.name, value)
      })
      rules += `\n[id^="t-"] .chip.split > div${scope} {${colors.join('')}}`
    }
  }
  return rules
}

/** 半透明配色分别叠在明暗底上。滤镜以条纹为衬底，保留一部分原图作对照。 */
function pairedChip(name: string) {
  const variable = `var(${name})`
  const filter = name === '--dsw-menu-backdrop-filter'
  const background = filter
    ? 'repeating-linear-gradient(120deg,var(--dsw-alias-bg-base) 0 12px,var(--dsw-alias-state-business-primary) 12px 24px)'
    : name.endsWith('-stops')
      ? `linear-gradient(90deg,${variable})`
      : variable
  const layer = filter
    ? `<span style="display:grid;place-items:center;height:100%;margin-inline:12px;backdrop-filter:${variable};background:var(--dsw-menu-surface-fill);color:var(--dsw-alias-label-primary)">磨砂</span>`
    : ''
  return `<div class="chip split" style="background:linear-gradient(to right,var(--dsw-static-neutral-bluish-00) 50%,var(--dsw-static-neutral-bluish-950) 50%)">
    <div title="浅色" style="background:${background}">${layer}</div>
    <div title="深色" data-ds-dark-theme style="background:${background}">${layer}</div></div>`
}

/** 非颜色值使用实际字体、描边、尺寸或静态说明，避免无效的背景声明留下空白。 */
function propertyChip({ name, light, dark }: Token) {
  const variable = `var(${name})`
  const value = light ?? dark
  const example = (text: string, style = '') =>
    `<div class="chip" style="display:grid;place-items:center;background:var(--dsw-alias-bg-module-platform)"><span style="${style}">${escapeHtml(text)}</span></div>`
  if (!value) return example('未解析')
  if (value === 'none') return example('无效果')
  if (value === 'transparent') return example('透明')
  if (name === '--dsw-focus-ring-width') return example('键盘焦点', `padding:2px 8px;outline:${variable} solid var(--dsw-alias-state-business-primary)`)
  if (name.includes('-font-family-')) return example('文字 Aa 0123', `font-family:${variable}`)
  if (name === '--dsh-content-font-size-secondary') return example('次要文字 Aa 0123', `font-size:${variable}`)
  if (name.includes('-font-delta')) {
    const base = name.endsWith('-secondary') ? 13 : name === '--dsh-code-font-delta' ? 11 : 14
    return example('字号偏移 Aa 0123', `font-size:calc(${base}px + ${variable})`)
  }
  if (name.startsWith('--ds-transition-duration')) return example(`过渡时长 · ${value}`)
  if (name === '--ds-ease-in-out') return example('缓入缓出')
  if (name.startsWith('--dsh-scrollbar-')) {
    const label = name.endsWith('-border') ? '滑块边宽' : name.endsWith('-margin') ? '轨道边距' : '滚动条宽度'
    return example(`${label} · ${value}`, `padding-inline-start:8px;border-inline-start:${variable} solid var(--dsw-alias-label-secondary)`)
  }
  return example('仅展示声明')
}

/** 沿用词元页的颜色、圆角、投影和排印演示，替换输入中的实际取值与引用数。 */
function renderToken(token: Token, group: string, count: number) {
  const { name, light, dark } = token
  const value = escapeHtml([light, dark !== light ? dark : null].filter(Boolean).join(' / '))
  const search = `data-search="${escapeHtml(`${name} ${light ?? ''} ${dark ?? ''}`.toLowerCase())}"`
  const variable = `var(${name})`
  if (group === 'typography') {
    const property = name.match(/-(font-(?:family|size|weight|style)|line-height)(?:-brand)?$/u)?.[1] ?? 'font'
    return `<div class="typerow" ${search}><div style="${property}:${variable};color:var(--dsw-alias-label-primary)">深度思考 DeepSeek Harness · Aa 0123</div>
      <code>${name}</code> <span class="val">${value}</span></div>`
  }
  const usage = count ? `被 ${count} 个组件引用` : '未被组件直接引用'
  let chip: string
  if (!light && !dark) {
    chip = propertyChip(token)
  } else if (pairedToken(token)) {
    chip = pairedChip(name)
  } else if (group === 'radius' || group === 'shape') {
    const corner = group === 'shape' ? `border-radius:var(--dsw-radius-md);corner-shape:${variable}` : `border-radius:${variable}`
    chip = `<div class="chip" style="background:var(--dsw-alias-bg-module-platform);display:grid;place-items:center">
      <div style="width:64px;height:34px;background:var(--dsw-alias-bg-layer-1);border:0.5px solid var(--dsw-alias-border-l3);${corner}"></div></div>`
  } else if (group === 'elevation' || group === 'shadow') {
    chip = `<div class="chip" style="margin:16px;background:var(--dsw-alias-bg-layer-1);border-radius:var(--dsw-radius-md);box-shadow:${variable}"></div>`
  } else chip = propertyChip(token)
  return `<div class="swatch" ${search}>${chip}<div class="meta"><code>${name}</code><div class="val">${value}</div><div class="use">${usage}</div></div></div>`
}

/** 复用已有目录锚点，按当前组件引用量排序，同量时保留资料顺序。 */
function renderGroup(group: Group, users: Map<string, GalleryComponent[]>) {
  const { tokens, key } = group
  const count = (token: Token) => users.get(token.name)?.length ?? 0
  const ordered = key === 'typography' ? tokens : [...tokens].sort((a, b) => count(b) - count(a))
  const items = ordered.map((token) => renderToken(token, key, count(token))).join('\n')
  const body = key === 'typography' ? items : `<div class="swatches">${items}</div>`
  return `<section class="section" id="t-${escapeHtml(key)}"><h2>${escapeHtml(group.label)} <span class="count">${tokens.length}</span></h2>
    <p class="lead">${escapeHtml(group.description)}</p>${body}</section>`
}

/** 仅重建主题表和词元目录，保留页面资源、主题切换、检索脚本与标本的局部样式。 */
export function renderTheme(html: string, theme: GalleryTheme, tokenPage: boolean, components: readonly GalleryComponent[]) {
  const groups = Object.values(theme.groups)
  const tokens = groups.flatMap((group) => group.tokens)
  const style = /<style>(\/\* packages\/client\/ui-theme\/[\s\S]*?)<\/style>/u
  if (!tokens.length || !style.test(html)) throw new Error('原生图鉴缺少主题变量或主题样式模板')
  const page = html.replace(style, (_, css: string) => `<style>${renderSheet(css, tokens, tokenPage)}</style>`)
  if (!tokenPage) return page

  const users = references(components)
  const usage = tokens.filter(({ name }) => users.has(name)).length
  const upstream = upstreamTokens(theme, components)
  const sections = groups.map((group) => renderGroup(group, users)).join('\n')
  const rows = [...upstream].map(([name, entries]) => {
    const names = entries.map((item) => item.exportName).join('、')
    const packages = [...new Set(entries.map((item) => item.package.replace(/^packages\//u, '')))].join(' ')
    const search = escapeHtml(`${name} ${names} ${packages}`.toLowerCase())
    return `<tr data-search="${search}"><td class="mono">${escapeHtml(name)}</td><td>${escapeHtml(names)}</td><td class="dim mono">${escapeHtml(packages)}</td></tr>`
  })
  const intro = `已采用的主题包含 ${tokens.length} 个 CSS 自定义属性。色块左右分别显示浅色和深色取值，输入名称或取值可过滤条目。`
  return page
    .replace(/(<h1>[^<]*<\/h1>\s*<p>)[\s\S]*?<\/p>/u, `$1${intro}</p>`)
    .replace(/<section class="section" id="t-[\s\S]*?(?=<section class="section" id="t-upstream">)/u, () => sections)
    .replace(/(<section class="section" id="t-upstream">[\s\S]*?<span class="count">)\d+/u, (_, head: string) => `${head}${upstream.size}`)
    .replace(/<tbody>[\s\S]*?<\/tbody>/u, () => `<tbody>${rows.join('\n')}</tbody>`)
    .replace(/<p class="footnote">[\s\S]*?<\/p>/u, `<p class="footnote">共 ${tokens.length} 个变量，其中 ${usage} 个被组件 CSS 直接引用。</p>`)
}
