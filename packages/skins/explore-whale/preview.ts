import { writeFile } from 'node:fs/promises'

import type { SkinPreviewModule } from '../../../scripts/preview/gallery-types.ts'
import type * as ExploreWhale from './index.ts'
import type { WhaleButtonVariant } from './index.ts'
import { whaleShadowOverlay } from './preview/gallery-native-specimens.ts'

export const createPreview: SkinPreviewModule['createPreview'] = async ({ compiledSkinDirectory }) => {
  const {
    createExploreWhaleSkin,
    whalePaint,
    whaleButtonProps,
    renderWhaleButtonStyles,
    whaleInputProps,
    renderWhaleInputStyles,
    whaleSwitchProps,
    renderWhaleSwitchStyles,
    renderWhaleSurfaces,
    whalePrimitiveRules,
    whaleScrollbarBindings
  } = (await import(new URL('index.js', compiledSkinDirectory).href)) as typeof ExploreWhale
  const preview = createExploreWhaleSkin()
  if (!preview.ok) throw new Error(preview.error)
  const scopes = {
    base: ':host',
    light: ':host(:not([data-ds-dark-theme]))',
    dark: ':host([data-ds-dark-theme])',
    lite: ':host([data-dss-hud-lite])'
  }
  const buttonCss = renderWhaleButtonStyles(scopes)
  const inputCss = renderWhaleInputStyles(preview.skin, scopes)
  const switchCss = renderWhaleSwitchStyles(preview.skin, scopes)

  function replaceSwitches(html: string) {
    return html.replace(
      /(<button\b[^>]*\srole=["']switch["'][^>]*>)(\s*<span\b[^>]*>)(\s*<\/span>\s*<\/button>)/gu,
      (match, button: string, thumb: string, end: string) => {
        const prefix = button.match(/\sclass=["']((?:c\d+-)?)switch["']/u)?.[1]
        const thumbClass = thumb.match(/\sclass=["']([^"']+)["']/u)?.[1]
        if (prefix === undefined || thumbClass !== `${prefix}thumb`) return match
        return `${button.slice(0, -1)} ${whaleSwitchProps.control}>${thumb.slice(0, -1)} ${whaleSwitchProps.thumb}>${end}`
      }
    )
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
  function replaceButtons(id: string, html: string, css: string) {
    const variants = ['primary', 'ghost', 'outline', 'toolbar'] as const
    const prefix = css.match(
      /\/\* packages\/client\/ui-primitives\/src\/Button\.module\.css \*\/\s*(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s*)*\.((?:c\d+-)?)button\s*\{/u
    )?.[1]
    const attrs = (variant: WhaleButtonVariant, size?: 'sm' | 'md') =>
      Object.entries(whaleButtonProps(variant, size))
        .map(([key, value]) => `${key}="${value}"`)
        .join(' ')

    if (id === 'settings-form') html = html.replaceAll("<button type='button' class='save'", `<button type='button' class='save' ${attrs('primary')}`)
    if (prefix === undefined) return html

    return html.replace(
      /(<button\b[^>]*?\sclass=(["'])([^"']+)\2[^>]*>)([\s\S]*?)<\/button>/gu,
      (match, tag: string, _quote: string, value: string, body: string) => {
        const classes = value.split(/\s+/u)
        if (!classes.includes(`${prefix}button`)) return match
        const variant = variants.find((name) => classes.includes(`${prefix}${name}`))
        if (!variant) return match
        const danger =
          (variant === 'primary' && (id === 'risk-confirmation' || id === 'sign-out-dialog')) ||
          (variant === 'outline' && id === 'session-archive-confirm-dialog' && classes.includes('c2-deleteAction')) ||
          (variant === 'ghost' && id === 'task-detail' && classes.includes('c0-deleteButton'))
        const icons = body.replace(/<span\b[^>]*?\sclass=(["'])([^"']+)\1[^>]*>/gu, (span, _iconQuote: string, names: string) =>
          names.split(/\s+/u).includes(`${prefix}icon`) ? `${span.slice(0, -1)} data-dss-whale-button-icon>` : span
        )
        return `${tag.slice(0, -1)} ${attrs(danger ? 'danger' : variant, classes.includes(`${prefix}sm`) ? 'sm' : 'md')}>${icons}</button>`
      }
    )
  }

  const { material } = preview
  const paint = (['light', 'dark'] as const)
    .map((mode) => {
      const selector = mode === 'dark' ? ':host([data-ds-dark-theme])' : ':host'
      return `${selector} {${whalePaint(material, mode)}--dss-whale-host-ink:${material.label[mode]};--dss-whale-host-secondary:${material.secondary[mode]};--dss-whale-host-danger:${material.error[mode]};--dss-whale-host-success:${material.success[mode]};--dss-whale-host-warning:${material.warning[mode]};--dss-whale-host-idle:${material.idle[mode]};}`
    })
    .join('\n')
  const galleryDark = ':root:has(body[data-ds-dark-theme])'
  const galleryScopes = { base: ':root', light: ':root', dark: galleryDark, lite: ':root[data-dss-hud-lite]' }
  const specimenScroll: Readonly<Record<string, string>> = {
    'task-manager-page': ':is(.c2-pageScroll, .c2-detailScroll, .c2-confirmContent)',
    'conversation-content': ':is(.c0-scrollBody, .c2-scroll)',
    'sidebar-root': ':is(.c0-list, .c3-navList, .c3-options)',
    'code-body': ':is(.c0-renderer .c0-code > [data-code-block-content], .c1-block pre, .c2-body)'
  }
  const nestedScroll: Readonly<Record<string, string>> = {
    'inline-editor': '.editor',
    'json-block': 'pre.body',
    'markdown-text': '.c2-tableScroll',
    'markdown-body': '.c1-tableScroll',
    'command-text': '.text[data-command-text]',
    'team-action': '.c0-body',
    'question-composer': '.c1-body',
    'review-tab': '.c1-column',
    'cordis-define-row': '.c0-sourcePanel',
    'directory-browser': '.c1-column',
    'settings-root': '.c0-options',
    'onboarding-surface': '.c1-page',
    'onboarding-welcome-step': '.c0-page',
    'shortcut-reference': '.c0-list',
    'desktop-onboarding': '.c0-page',
    'desktop-onboarding-entry': '.c0-page',
    'fixed-chat-conversation-view': '.scroll',
    'text-preview': '.c0-body',
    'pdf-body': '.c1-scrollport'
  }
  function renderNestedScroll(selector: string): string {
    return renderWhaleSurfaces({ 'material.palette': ':scope', ...whaleScrollbarBindings(selector, false) }, scopes)
  }
  const galleryScroll = [
    '@media (min-width:761px) and (forced-colors:none) and (prefers-reduced-motion:no-preference){:is(#sidebar-root,#rightbar-seat,#rightbar-root) .stage{padding-block:36px; padding-inline:32px;}}',
    `:root {${whalePaint(material, 'light')}} ${galleryDark} {${whalePaint(material, 'dark')}}`,
    renderWhaleSurfaces({ 'material.palette': ':scope', ...whaleScrollbarBindings(':scope') }, galleryScopes),
    renderWhaleSurfaces(whaleScrollbarBindings('.rail'), galleryScopes)
  ].join('\n')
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
  type SpecimenException = { sample: number; reason: 'asset' | 'not-rendered' }
  const coverage: { page: string; id: string; themed: number; samples: number; exceptions?: SpecimenException[] }[] = []

  function specimenException(id: string, body: string): SpecimenException['reason'] | undefined {
    if (id === 'onboarding-illustration' && !/<(?:button|input|select|svg)\b/iu.test(body) && /<img\b/iu.test(body)) return 'asset'
    if (id === 'account-avatar' && /<img\b/iu.test(body) && !/<svg\b/iu.test(body)) return 'asset'
    if (id === 'plan-chip' && !/<button\b/iu.test(body)) return 'not-rendered'
  }

  function renderPage(name: string, original: string) {
    const html = original
      .replace('</head>', `<style>${galleryScroll}</style>\n</head>`)
      .replace(/<title>([^<]+)<\/title>/u, '<title>$1 · 探索鲸影</title>')
      .replace(/<h1>([^<]+)<\/h1>/u, '<h1>$1 · 探索鲸影</h1>')
      .replace(/<article class="card" id="([^"]+)"[\s\S]*?(?=<article class="card" id="|$)/gu, (card, id: string) => {
        const row: (typeof coverage)[number] = { page: name, id, themed: 0, samples: 0 }
        const rendered = card.replace(
          /(<template shadowrootmode="open"><style>[\s\S]*?)(<\/style>)([\s\S]*?)<\/template>/gu,
          (specimen, css: string, end: string, body: string) => {
            row.samples++
            const exception = specimenException(id, body)
            if (exception) {
              ;(row.exceptions ??= []).push({ sample: row.samples, reason: exception })
              return specimen
            }
            const overlay = whaleShadowOverlay(id, renderWhaleSurfaces)
            // 冻结窄轨的第二枚 SVG 漏了宿主的 panelIcon 类；强制色回到原生样式时也应只显示一枚。
            const shellBody =
              id === 'sidebar-root' ? body.replace(/(class="c4-railMark"[^>]*><svg[^]*?<\/svg><\/span>)<svg /u, '$1<svg class="c4-panelIcon" ') : body
            const withButtons = replaceButtons(id, shellBody, css)
            const withInputs = replaceInputs(id, withButtons)
            const renderedBody = replaceSwitches(withInputs)
            const sheets = [
              overlay,
              Object.hasOwn(specimenScroll, id)
                ? renderWhaleSurfaces({ 'material.palette': ':scope', ...whaleScrollbarBindings(specimenScroll[id]) }, scopes)
                : '',
              Object.hasOwn(nestedScroll, id) ? renderNestedScroll(nestedScroll[id]) : '',
              withButtons !== shellBody ? buttonCss : '',
              withInputs !== withButtons ? inputCss : '',
              renderedBody !== withInputs ? switchCss : ''
            ].filter(Boolean)
            if (!sheets.length) return specimen
            row.themed++
            return `${css}\n/* DSS·探索鲸影 */\n${paint}\n${sheets.join('\n')}${end}${renderedBody}</template>`
          }
        )
        if (row.samples) coverage.push(row)
        if (id === 'trajectory-toolbar') {
          return rendered.replace(/<figure class="spec">[\s\S]*?<\/figure>/u, (figure) => {
            const button = figure.match(/<button\b[^>]*class="control"[^>]*role="switch"[^>]* hidden>[\s\S]*?<\/button>/u)?.[0]
            if (!button) return figure
            const off = button.replace(' hidden>', '>')
            const on = off.replace('aria-checked="false"', 'aria-checked="true"').replace('class="controlTrack"', 'class="controlTrack" data-on="true"')
            const supplement = figure
              .replace('<figure class="spec">', '<figure class="spec" data-skin-supplement="trajectory-switch">')
              .replace(
                /<figcaption>[\s\S]*?<\/figcaption>/u,
                '<figcaption>皮肤补充标本：紧凑开关（关／开）<span class="spec-note">静态对照；原生工具栏中此控件隐藏。不计入冻结样本。</span></figcaption>'
              )
              .replace(
                /<\/style>[\s\S]*?<\/template>/u,
                () => `</style><div class="root" role="toolbar" aria-label="紧凑开关静态对照"><div class="actions">${off}${on}</div></div></template>`
              )
            return figure + supplement
          })
        }
        return rendered
      })
    if (name === 'tokens.html') {
      return html
        .replace('</head>', `<style>${tokenPalette}</style>\n</head>`)
        .replace('</nav>', '  <a class="leaf" href="#whale-tokens">探索鲸影词元</a>\n  </nav>')
        .replace('<main>', `<main><section class="section" id="whale-tokens"><h2>探索鲸影词元</h2><div class="swatches">${tokenSwatches}</div></section>`)
    }
    return html
  }

  return {
    renderPage,
    async finish(output) {
      await writeFile(new URL('coverage.json', output), `${JSON.stringify(coverage, null, 2)}\n`, 'utf8')
    }
  }
}
