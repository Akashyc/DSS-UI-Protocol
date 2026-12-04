import { copyFile, cp, readFile, readdir, writeFile } from 'node:fs/promises'

import type * as ExploreWhale from '../packages/appearance/explore-whale.ts'
import type * as WhaleButton from '../packages/appearance/whale-button.ts'
import type { WhaleButtonVariant } from '../packages/appearance/whale-button.ts'
import type * as WhaleInput from '../packages/appearance/whale-input.ts'
import type * as WhaleSurfaces from '../packages/appearance/whale-surfaces.ts'
import type * as WhaleSwitch from '../packages/appearance/whale-switch.ts'
import { renderDssTerminalSection } from './preview/gallery-dss-terminal.ts'
import { whaleShadowOverlay } from './preview/gallery-native-specimens.ts'

const root = new URL('../', import.meta.url)
const gallery = new URL('native/gallery/', root)
const output = new URL('dist/preview/whale/', root)
const builtSkin = new URL('dist/protocol/appearance/explore-whale.js', root)
const { createExploreWhaleSkin, whalePaint, exploreWhalePalette } = (await import(builtSkin.href)) as typeof ExploreWhale
const preview = createExploreWhaleSkin()
if (!preview.ok) throw new Error(preview.error)

const { whaleButtonProps, renderWhaleButtonStyles } = (await import(new URL('dist/protocol/appearance/whale-button.js', root).href)) as typeof WhaleButton
const { whaleInputProps, renderWhaleInputStyles } = (await import(new URL('dist/protocol/appearance/whale-input.js', root).href)) as typeof WhaleInput
const { whaleSwitchProps, renderWhaleSwitchStyles } = (await import(new URL('dist/protocol/appearance/whale-switch.js', root).href)) as typeof WhaleSwitch
const { renderWhaleSurfaces, whalePrimitiveRules, selectionPickerCss, sidebarSessionCardStyles } = (await import(
  new URL('dist/protocol/appearance/whale-surfaces.js', root).href
)) as typeof WhaleSurfaces
const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite])'
}
const buttonCss = renderWhaleButtonStyles(scopes)
const inputCss = renderWhaleInputStyles(preview.skin, scopes)
const switchCss = renderWhaleSwitchStyles(preview.skin, scopes)

function replaceSwitches(id: string, html: string) {
  if (id !== 'switch') return html
  return html
    .replace(/<button\b[^>]*\brole="switch"[^>]*\bclass="switch"[^>]*>/gu, (tag) => tag.replace('<button ', `<button ${whaleSwitchProps.control} `))
    .replaceAll('<span class="thumb"', `<span class="thumb" ${whaleSwitchProps.thumb}`)
}

function replaceInputs(id: string, html: string) {
  if (id === 'input') {
    return html
      .replace(/<span class="wrap( forceFocus)?"/gu, (_, focused) => `<span ${whaleInputProps.field}${focused ? ` ${whaleInputProps.focusPreview}` : ''}`)
      .replaceAll('<input class="input"', `<input ${whaleInputProps.input}`)
  }
  if (id === 'task-manager-page') {
    return html
      .replaceAll('<div class="c2-searchField"', `<div class="c2-searchField" ${whaleInputProps.field} ${whaleInputProps.group}`)
      .replaceAll('<span class="c1-wrap">', '<span>')
      .replaceAll('<input class="c1-input" type="search"', `<input ${whaleInputProps.input} type="search"`)
  }
  return html
}
const buttonCards: Readonly<Record<string, string>> = { button: '', modal: 'c1-', 'risk-confirmation': 'c2-', 'task-manager-page': 'c0-' }
function replaceButtons(id: string, html: string) {
  if (!Object.hasOwn(buttonCards, id)) return html
  const prefix = buttonCards[id]
  return html.replace(/<button\b([^>]*?)\bclass="([^"]+)"([^>]*?)>/gu, (tag, before: string, value: string, after: string) => {
    const classes = value.split(/\s+/u)
    if (!classes.includes(`${prefix}button`)) return tag
    const variant: WhaleButtonVariant | undefined = classes.includes(`${prefix}primary`)
      ? id === 'risk-confirmation'
        ? 'danger'
        : 'primary'
      : classes.includes(`${prefix}outline`)
        ? 'outline'
        : undefined
    if (!variant) return tag
    const retained = classes.filter((name) => !['button', 'primary', 'outline', 'sm', 'md'].some((part) => name === `${prefix}${part}`))
    const attrs = Object.entries(whaleButtonProps(variant, classes.includes(`${prefix}sm`) ? 'sm' : 'md'))
      .map(([key, val]) => `${key}="${val}"`)
      .join(' ')
    return `<button${before}${retained.length ? `class="${retained.join(' ')}" ` : ''}${attrs}${after}>`
  })
}

const { material } = preview
const paint = (['light', 'dark'] as const)
  .map((mode) => {
    const selector = mode === 'dark' ? ':host([data-ds-dark-theme])' : ':host'
    return `${selector} {${whalePaint(material, mode)}--dss-whale-host-ink:${material.label[mode]};--dss-whale-host-secondary:${material.secondary[mode]};--dss-whale-host-danger:${material.error[mode]};}`
  })
  .join('\n')
const tokenScope = '#whale-tokens'
const tokenPalette = whalePrimitiveRules
  .filter(({ part }) => part === 'material.palette')
  .map(
    ({ css, when }) =>
      `${when === 'dark' ? `${tokenScope} [data-ds-dark-theme]` : when === 'light' ? `${tokenScope} .chip > :first-child` : tokenScope}{${css}}`
  )
  .join('\n')
const tokenSwatches = [
  ...(['accent', 'label', 'layer1', 'layer2', 'overlay'] as const).map((key) => {
    const shades = key === 'accent' ? { light: material.accent, dark: material.accent } : material[key]
    return `<div class="swatch"><div class="chip split"><div style="background:${shades.light}"></div><div data-ds-dark-theme style="background:${shades.dark}"></div></div><div class="meta"><code>${key}</code><div class="val">${shades.light} / ${shades.dark}</div></div></div>`
  }),
  ...['xs', 'sm', 'md', 'lg', 'xl', 'panel'].map((size) => {
    const token = `--dss-whale-radius-${size}`
    return `<div class="swatch"><div class="chip" style="margin:8px;background:${material.accent};border-radius:var(${token})"></div><div class="meta"><code>${token}</code></div></div>`
  })
].join('')
const pages = (await readdir(gallery, { withFileTypes: true })).filter((entry) => entry.isFile() && /^[a-z-]+\.html$/u.test(entry.name))
const coverage: { page: string; id: string; themed: number; samples: number }[] = []

await cp(gallery, output, { recursive: true })
await Promise.all(['source.json', 'DSH-UIUX-LICENSE'].map((name) => copyFile(new URL(`native/${name}`, root), new URL(name, output))))
for (const { name } of pages) {
  const original = await readFile(new URL(name, gallery), 'utf8')
  const withTerminal = original.replace('</nav>', '  <a class="home" href="index.html#dss-terminal">DSS 终端组件</a>\n  </nav>')
  const html = withTerminal
    .replace(/<title>([^<]+)<\/title>/u, '<title>$1 · 探索鲸影</title>')
    .replace(/<h1>([^<]+)<\/h1>/u, '<h1>$1 · 探索鲸影</h1>')
    .replace(/<article class="card" id="([^"]+)"[\s\S]*?<\/article>/gu, (card, id: string) => {
      const row = { page: name, id, themed: 0, samples: 0 }
      const rendered = card.replace(
        /(<template shadowrootmode="open"><style>[\s\S]*?)(<\/style>)([\s\S]*?)<\/template>/gu,
        (specimen, css: string, end: string, body: string) => {
          row.samples++
          const overlay = whaleShadowOverlay(id, renderWhaleSurfaces)
          const withButtons = replaceButtons(id, body)
          const withInputs = replaceInputs(id, withButtons)
          const renderedBody = replaceSwitches(id, withInputs)
          const sheets = [
            overlay,
            withButtons !== body ? buttonCss : '',
            withInputs !== withButtons ? inputCss : '',
            renderedBody !== withInputs ? switchCss : ''
          ].filter(Boolean)
          if (!sheets.length) return specimen
          row.themed++
          return `${css}\n/* DSS·探索鲸影 */\n${paint}\n${sheets.join('\n')}${end}${renderedBody}</template>`
        }
      )
      if (row.samples) coverage.push(row)
      return rendered
    })
  if (name === 'index.html') {
    const overview = html.replace(
      '</main>',
      `${renderDssTerminalSection(paint, switchCss, whaleSwitchProps, renderWhaleSurfaces, selectionPickerCss, exploreWhalePalette, sidebarSessionCardStyles)}\n</main>`
    )
    await writeFile(new URL(name, output), overview, 'utf8')
    const entry = overview.replace(/href="([a-z-]+\.html)(?=["#])/gu, 'href="whale/$1')
    await writeFile(new URL('../DSS-探索鲸影-深海蓝.html', output), entry.replaceAll('\r\n', '\n'), 'utf8')
  } else if (name === 'tokens.html') {
    const tokens = html
      .replace('</head>', `<style>${tokenPalette}</style>\n</head>`)
      .replace('</nav>', '  <a class="leaf" href="#whale-tokens">探索鲸影词元</a>\n  </nav>')
      .replace('<main>', `<main><section class="section" id="whale-tokens"><h2>探索鲸影词元</h2><div class="swatches">${tokenSwatches}</div></section>`)
    await writeFile(new URL(name, output), tokens, 'utf8')
  } else {
    await writeFile(new URL(name, output), html, 'utf8')
  }
}
await writeFile(new URL('coverage.json', output), `${JSON.stringify(coverage, null, 2)}\n`, 'utf8')
const covered = coverage.reduce((count, row) => count + row.themed, 0)
console.log(`已生成探索鲸影图鉴：dist/preview/whale/index.html（${pages.length} 页，${covered} 个原生样例加载皮肤规则）`)
