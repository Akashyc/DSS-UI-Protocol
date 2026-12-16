import { readFileSync } from 'node:fs'
import { cp, mkdir, writeFile } from 'node:fs/promises'

import type { Origin } from '../baseline/catalog.ts'
import { generateCards } from './cards.ts'
import type { SkinPreview } from './gallery-types.ts'
import { renderInventory, type GalleryComponent } from './inventory.ts'
import { escapeHtml, markNativeParameters } from './markup.ts'
import { layoutPages } from './specimen-page.ts'
import { readGalleryTheme, renderTheme, upstreamTokens, type GalleryTheme } from './theme.ts'

type Inventory = {
  sourceDate: string
  components: GalleryComponent[]
  byPackage: { package: string; files: number; cssLines: number }[]
  totals: { components: number }
}

/** 刷新当前页和跨页锚点的计数。设计变量目录由当前分组生成，不保留已删除的分组。 */
function navigation(name: string, html: string, counts: Map<string, number>, theme: GalleryTheme, upstream: number) {
  const groups = Object.values(theme.groups).map(({ key, label, tokens }) => ({ key, label, count: tokens.length }))
  groups.push({ key: 'upstream', label: '外部变量', count: upstream })
  const links = groups.map(({ key, label, count }) => {
    const id = `t-${escapeHtml(key)}`
    const target = name === 'tokens.html' ? `href="#${id}" data-section="${id}"` : `href="tokens.html#${id}"`
    return `<a class="leaf" ${target}>${escapeHtml(label)}<span class="n">${count}</span></a>`
  })
  return html.replace(/<nav class="rail">[\s\S]*?<\/nav>/u, (nav) =>
    nav
      .replace(/(<a [^>]*href="([^"]+)"[^>]*>[^<]*<span class="n">)\d+/gu, (match, start: string, href: string) => {
        const value = counts.get(href.startsWith('#') ? name + href : href)
        return value === undefined ? match : start + value
      })
      .replace(/(<a [^>]*href="tokens\.html"[^>]*>.*?<\/a>\s*<div class="leaves">)[\s\S]*?<\/div>/u, (_, start: string) => `${start}${links.join('\n')}</div>`)
  )
}

/** 默认只读已采用的数据。更新时由调用方指定独立的候选清单，人工资料、模板和许可仍取原件。 */
export function prepareGallery(root = new URL('../../native/', import.meta.url), materialsRoot = root, candidate = false) {
  const read = (name: string) => readFileSync(new URL(name, root), 'utf8').replaceAll('\r\n', '\n')
  const material = (name: string) => readFileSync(new URL(name, materialsRoot), 'utf8').replaceAll('\r\n', '\n')
  const source = JSON.parse(read('source.json')) as Origin
  const inventory = JSON.parse(read('data/components.json')) as Inventory
  const theme = readGalleryTheme(read('data/tokens.json'))
  const license = material('DSH-UIUX-LICENSE')
  const { components, byPackage } = inventory
  if (!/^[a-f0-9]{40}$/u.test(source.commit) || !/^\d{4}-\d{2}-\d{2}$/u.test(source.dshSourceDate) || source.dshSourceDate !== inventory.sourceDate) {
    throw new Error('原生图鉴基线的来源提交或源码快照日期不匹配')
  }
  if (source.license !== 'DSH-UIUX-LICENSE' || !license.trim()) throw new Error('原生图鉴基线缺少许可')
  if (!components.length || components.length !== inventory.totals.components || new Set(components.map((item) => item.id)).size !== components.length) {
    throw new Error('原生图鉴的组件清单缺项或标识重复')
  }

  const names = ['index.html', ...layoutPages, 'tokens.html', 'inventory.html']
  const templates = new Map(names.map((name) => [name, material(`gallery/${name}`)]))
  const { pages, counts, report } = generateCards(materialsRoot, templates, components)
  const tokenCount = Object.values(theme.groups).reduce((sum, group) => sum + group.tokens.length, 0)
  counts.set('tokens.html', tokenCount)
  counts.set('inventory.html', components.length)
  const upstream = upstreamTokens(theme, components).size
  const build = source.host
    ? `${candidate ? '候选预览' : '已采用'} · DSH ${escapeHtml(source.host.version ?? '待核')} · ${escapeHtml(source.host.fingerprint.slice(0, 12))}<br>标本`
    : ''
  const meta = `<div class="meta">${build}源码快照 ${source.dshSourceDate}<br>${escapeHtml(source.source)} · ${source.commit.slice(0, 12)}<br>${components.length} 个组件 · ${tokenCount} 个设计变量</div>`
  for (const [name, template] of templates) {
    let html = pages.get(name) ?? template
    if (name === 'index.html' || name === 'inventory.html') {
      html = renderInventory(name, template, components, report.cards, tokenCount, byPackage)
    }
    html = renderTheme(html, theme, name === 'tokens.html', components)
    if (candidate) html = html.replaceAll('已采用的基线', '候选数据和原始标本').replaceAll('已采用的主题', '候选主题')
    html = html
      .replace(/<meta name="generator"[^>]*>/u, '<meta name="generator" content="DSS-UI-Protocol">')
      .replace(/<div class="meta">[\s\S]*?<\/div>/u, () => meta)
      .replace(/源码快照日期 \d{4}-\d{2}-\d{2}/u, `源码快照日期 ${source.dshSourceDate}`)
    pages.set(name, navigation(name, html, counts, theme, upstream))
  }
  return { pages, source, license, assets: new URL('gallery/assets/', materialsRoot), report }
}

export type Gallery = ReturnType<typeof prepareGallery>
type Supplement = { page: string; kind: string; id: string | null }

/** 升级检查要比对两份标本清单。生成皮肤图鉴时无需覆盖原生交互页。 */
export async function writeGalleryRecords(output: URL, { source, license, report }: Gallery, supplements: Supplement[] = []) {
  await mkdir(output, { recursive: true })
  const manifest = { schemaVersion: 1, source, ...report, supplements }
  await writeFile(new URL('specimens.json', output), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  await writeFile(new URL('source.json', output), `${JSON.stringify(source, null, 2)}\n`, 'utf8')
  await writeFile(new URL('DSH-UIUX-LICENSE', output), license, 'utf8')
}

/** 两种输出共用原生页和逐项记录。只在皮肤渲染完成后收集补例，不能计入原生标本总数。 */
export async function writeGallery(output: URL, gallery: Gallery, skin?: SkinPreview) {
  const { pages, assets } = gallery
  const supplements: Supplement[] = []
  await mkdir(output, { recursive: true })
  await cp(assets, new URL('assets/', output), { recursive: true })
  for (const [name, original] of pages) {
    let html = skin ? await skin.renderPage(name, original) : original
    if (skin && layoutPages.includes(name)) {
      html = markNativeParameters(original, html).replace(
        /(<\/h1>\s*<p>[^<]*)<\/p>/u,
        '$1<strong>标有「原生参数」的尺寸和圆角来自 DSH，示例显示当前皮肤的实际外观。</strong></p>'
      )
    }
    for (const [tag, kind] of html.matchAll(/<figure\b[^>]*\sdata-skin-supplement="([^"]+)"[^>]*>/gu)) {
      supplements.push({ page: name, kind, id: tag.match(/\sid="([^"]+)"/u)?.[1] ?? null })
    }
    await writeFile(new URL(name, output), html, 'utf8')
  }
  await skin?.finish?.(output)
  await writeGalleryRecords(output, gallery, supplements)
}
