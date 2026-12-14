import { copyFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

import type { SkinPreviewModule } from '../../../scripts/preview/gallery-types.ts'
import { specimenException } from '../../../scripts/preview/markup.ts'
import { prepareGallery } from '../../../scripts/preview/prepare-gallery.ts'
import { staticToolTitles } from './dsh/tool-motion.ts'
import type * as ExploreWhale from './index.ts'
import type { WhaleButtonVariant } from './index.ts'
import { whaleToolBindings } from './motion/surfaces.ts'
import { renderButtonPage } from './preview/button-page.ts'
import { whaleShadowOverlay } from './preview/gallery-native-specimens.ts'
import { confirmationFigure, modelFigure } from './preview/panel-samples.ts'
import { toolFigure } from './preview/tool-feedback.ts'
import { whaleInlineActionBindings } from './whale-surfaces.ts'

export const createPreview: SkinPreviewModule['createPreview'] = async ({ compiledSkinDirectory, readNativePage }) => {
  const api = (await import(new URL('index.js', compiledSkinDirectory).href)) as typeof ExploreWhale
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
    selectionMenuGapPx,
    whalePrimitiveRules,
    whaleScrollbarBindings
  } = api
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
  const inlineCss = renderWhaleSurfaces(whaleInlineActionBindings('button[data-dss-whale-inline-action]'), scopes)
  const zoomCards = new Set(['zoom-controls', 'zoom-viewport', 'pdf-body', 'lazy-pdf-body'])

  /** 限定行内导航和工具条入口。重试、安装、保存等独立操作仍使用完整按钮。 */
  function isInlineAction(id: string, classes: string[], tag: string) {
    if (id === 'task-detail') return classes.includes('c0-linkedSession')
    if (id === 'translation-body') return classes.includes('c0-viewToggle')
    if (id === 'discover-section') return /\saria-haspopup=["']menu["']/u.test(tag)
    return zoomCards.has(id) && classes.some((name) => /^c\d+-percent$/u.test(name))
  }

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
  // 这些设置页自己实现文字按钮，未引用 ui-primitives 的 Button。仅在已知标本中补足皮肤部位。
  const modelButtons: Readonly<Record<string, WhaleButtonVariant>> = {
    primaryButton: 'primary',
    secondaryButton: 'ghost',
    dangerButton: 'danger',
    addButton: 'outline',
    addModelButton: 'outline'
  }
  const modelEditors = new Set([
    'models-section',
    'provider-editor',
    'custom-provider-card',
    'deepseek-models-editor',
    'editor-footer',
    'model-row',
    'model-list-editor',
    'deepseek-onboarding-dialog',
    'onboarding-modal'
  ])

  /** 用标本所属的按钮模块配对变体，保留原有节点、语义和状态。 */
  function replaceButtons(id: string, html: string, css: string) {
    const variants = ['primary', 'ghost', 'outline', 'toolbar'] as const
    const prefix = css.match(
      /\/\* packages\/client\/ui-primitives\/src\/Button\.module\.css \*\/\s*(?:\/\*(?:(?!\*\/)[\s\S])*\*\/\s*)*\.((?:c\d+-)?)button\s*\{/u
    )?.[1]
    const attrs = (variant: WhaleButtonVariant, size?: 'sm' | 'md') =>
      Object.entries(whaleButtonProps(variant, size))
        .map(([key, value]) => `${key}="${value}"`)
        .join(' ')

    const modelEditor = modelEditors.has(id)
    if (prefix === undefined && !modelEditor && id !== 'shortcuts-row' && id !== 'settings-form') return html

    const pluginPage = id === 'plugin-manager-page'
    const pluginSplit = pluginPage && html.includes('class="c0-addGroup"') && html.includes(' c0-addPrimary"')
    return html.replace(
      /(<button\b[^>]*?\sclass=(["'])([^"']+)\2[^>]*>)([\s\S]*?)<\/button>/gu,
      (match, tag: string, _quote: string, value: string, body: string) => {
        const classes = value.split(/\s+/u)
        if (/\srole=["']menuitem/u.test(tag)) return match
        // 只有与添加主键配对的箭头可作为按钮末段。单独的纯图标仍按原控件处理。
        const splitEnd = pluginSplit && classes.includes('c0-addMore') && classes.includes(`${prefix}primary`) && classes.includes(`${prefix}sm`)
        if (!splitEnd && !body.replace(/<svg\b[^]*?<\/svg>|<[^>]+>/gu, '').trim()) return match
        // 与宿主保持一致，整行任务和推荐卡片的高度由多行内容决定。
        if (id === 'task-manager-page' && classes.some((name) => name === 'c2-row' || name === 'c2-recommendation')) return match
        const decorate = (variant: WhaleButtonVariant, size: 'md' | 'sm', extra = '', content = body) =>
          `${tag.slice(0, -1)} ${attrs(variant, size)}${extra}>${content}</button>`
        if (id === 'shortcuts-row' && classes.includes('c0-button') && tag.includes('aria-keyshortcuts=')) {
          return decorate('outline', 'md', classes.includes('forceHover') ? ' data-dss-whale-button-hover' : '')
        }
        if (id === 'settings-form' && classes.includes('save')) return decorate('primary', 'md')
        if (modelEditor) {
          for (const name of classes) {
            const part = name.replace(/^c\d+-/u, '')
            if (!Object.hasOwn(modelButtons, part)) continue
            const compact = part === 'addModelButton' || (id === 'models-section' && (part === 'secondaryButton' || part === 'dangerButton'))
            return decorate(modelButtons[part]!, compact ? 'sm' : 'md')
          }
        }
        if (prefix === undefined || !classes.includes(`${prefix}button`)) return match
        const variant = variants.find((name) => classes.includes(`${prefix}${name}`))
        if (!variant) return match
        if (variant === 'ghost' && isInlineAction(id, classes, tag)) return `${tag.slice(0, -1)} data-dss-whale-inline-action>${body}</button>`
        const danger =
          (variant === 'primary' && (id === 'risk-confirmation' || id === 'sign-out-dialog')) ||
          (variant === 'outline' && pluginPage && classes.includes('c0-danger') && html.includes('class="c0-detailActions"')) ||
          (variant === 'outline' && id === 'modal' && body.trim() === '确认删除') ||
          (variant === 'outline' && id === 'session-archive-confirm-dialog' && classes.includes('c2-deleteAction')) ||
          (variant === 'ghost' && id === 'task-detail' && classes.includes('c0-deleteButton'))
        const icons = body.replace(/<span\b[^>]*?\sclass=(["'])([^"']+)\1[^>]*>/gu, (span, _iconQuote: string, names: string) =>
          names.split(/\s+/u).includes(`${prefix}icon`) ? `${span.slice(0, -1)} data-dss-whale-button-icon>` : span
        )
        return decorate(danger ? 'danger' : variant, classes.includes(`${prefix}sm`) ? 'sm' : 'md', '', icons)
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
  // 图鉴的整页滚动状态在根元素上，Chromium 用 body 绘制滑块。整页和目录的滑块都填满 5px 轨道。
  const galleryTrack = ':is(body,.rail)'
  const galleryThumb = `:root ${galleryTrack}::-webkit-scrollbar-thumb`
  const galleryScroll = [
    '@media (min-width:761px) and (forced-colors:none) and (prefers-reduced-motion:no-preference){:is(#sidebar-root,#rightbar-seat,#rightbar-root) .stage{padding-block:36px; padding-inline:32px;}}',
    `:root {${whalePaint(material, 'light')}} ${galleryDark} {${whalePaint(material, 'dark')}}`,
    renderWhaleSurfaces(
      {
        'material.palette': ':scope',
        ...whaleScrollbarBindings(galleryTrack),
        'scrollbar.standard': ':scope, .rail',
        'scrollbar.viewport': ':scope, .rail'
      },
      galleryScopes
    ),
    `@media (forced-colors:none) {
      ${galleryThumb} {background:var(--dss-whale-scroll-y);}
      ${galleryThumb}:horizontal {background:var(--dss-whale-scroll-x);}
      ${galleryThumb}:hover {background:var(--dss-whale-scroll-hover);}
      ${galleryThumb}:active {background:var(--dss-whale-scroll-active);}
    }`,
    '.whale-options{display:flex;align-items:center;gap:16px;margin-top:8px}.whale-options label{display:inline-flex;align-items:center;gap:5px;cursor:pointer}.whale-options input{margin:0;accent-color:var(--dss-whale-line)}.whale-options button{font:inherit;min-height:28px;padding:4px 12px;color:inherit;background:transparent;border:1px solid currentColor;border-radius:2px;cursor:pointer}.whale-options button:disabled{opacity:.65;cursor:default}',
    '.whale-samples {display:flex;flex-wrap:wrap;gap:10px;margin-block:12px 18px;} .whale-samples a {padding:7px 14px;border:1px solid var(--dss-whale-edge-3);border-radius:2px;color:var(--dss-whale-accent-text);font-size:14px;text-decoration:none;} .whale-samples a:hover {background:var(--dss-whale-hover-accent);}'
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

  // 侧栏演示从本轮原生标本取尾鳍轮廓，独立调用预览工厂时也沿用同一生成器。
  const gallery = readNativePage ? readNativePage('product.html') : prepareGallery().pages.get('product.html')
  const outline = gallery?.match(/<svg class="runningWhaleStill"[^>]*><path d="([\d., MC-]+)"/u)?.[1]
  if (!outline) console.warn('运行图标缺少尾鳍轮廓，跳过侧栏收展演示。')
  const layoutCss = renderWhaleSurfaces(
    {
      'material.palette': ':scope',
      'shell.track-timing': '.layout:not([data-drawer])',
      'shell.drawer': '.layout[data-drawer] aside',
      'shell.drawer-closed': '.layout[data-drawer] aside[inert]',
      'shell.brand-mark': '.layout svg',
      'shell.brand-tail': '.layout svg g'
    },
    { ...scopes, motion: ':host(:not([data-dss-hud-lite]))' }
  )
  const menuMotionCss = renderWhaleSurfaces(
    {
      'motion.palette': ':scope',
      'motion.plane': '.menu-plane, .model-plane',
      'motion.menu.below': '.menu-plane',
      'motion.menu.edge-x': '.menu-edge-x',
      'motion.menu.edge-y': '.menu-edge-y'
    },
    scopes
  )
  // MenuSurface 的材质层继承外壳圆角。只收窄这个模块，其他使用大圆角的窗口不变。
  const menuEdge = (prefix: string) => renderWhaleSurfaces({ 'panel.edge': `.${prefix}surface, .${prefix}backing` }, scopes)
  // 独立补例不带宿主样式表。只补标准行和单层背板的基础布局，状态、配色及阴影仍用菜单部位。
  const menuExampleCss = `
    .c0-surface{
      --dss-whale-menu-direction:-1;
      position:relative;
      isolation:isolate;
      box-sizing:border-box;
      width:min(100%,240px);
      padding:4px;
    }
    .c0-material{
      position:absolute;
      inset:0;
      z-index:-1;
      pointer-events:none;
      background:var(--dsw-menu-surface-fill,Canvas);
      border-radius:inherit;
      backdrop-filter:var(--dsw-menu-backdrop-filter,none);
    }
    .c1-item{
      box-sizing:border-box;
      display:flex;
      align-items:center;
      gap:6px;
      width:100%;
      min-height:34px;
      padding:6px 8px;
      font-family:inherit;
      font-size:13px;
      line-height:20px;
      color:var(--dss-whale-host-ink);
      text-align:start;
      cursor:pointer;
      background:transparent;
      border:0;
    }
    @media (forced-colors:active){
      .c0-surface{border:1px solid CanvasText;}
      .c0-material{background:Canvas;backdrop-filter:none;}
      .c1-item:focus-visible{outline:2px solid Highlight;outline-offset:-2px;}
    }
    ${whaleShadowOverlay('menu-surface', renderWhaleSurfaces)}
    ${menuEdge('c0-')}
    ${menuMotionCss}`

  /** 菜单和侧栏的动作演示各自带齐样式，不依赖同页静态标本的顺序。 */
  function interactionFigure(kind: 'menu' | 'sidebar') {
    const menu = kind === 'menu'
    const title = menu ? '菜单开合' : '侧栏收展'
    const content = menu
      ? `<button ${whaleButtonPropsText} data-trigger type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="options">切换菜单</button>
         <div id="options" role="menu" aria-label="示例动作" class="c0-surface c1-list snapshotStatic" data-menu-material="translucent" hidden>
           <div class="c0-material" aria-hidden="true"></div>
           <div class="menu-plane" aria-hidden="true"><span class="menu-edge-x"></span><span class="menu-edge-y"></span></div>
           <div class="c1-viewport">${['展开详情', '收起详情'].map((label) => `<button type="button" class="c1-item" tabindex="-1" role="menuitem"><span class="c1-itemLabel">${label}</span></button>`).join('')}</div>
         </div><output aria-live="polite"></output>`
      : `<button ${whaleButtonPropsText} data-trigger type="button" aria-expanded="true" aria-controls="navigation">收起侧栏</button>
         <div class="layout"><aside id="navigation" aria-label="示例侧栏">
           <strong><svg aria-hidden="true" width="24" height="24" viewBox="0 0 16 16" fill="none"><g><path d="${outline}" stroke="currentColor"/></g></svg>导航</strong>
           <div>会话列表</div>
         </aside><div>会话内容</div></div>`
    return `<figure class="spec" id="whale-${kind}-motion" data-skin-supplement="${kind}-motion"><figcaption>交互补充：${title}<span class="spec-note">${menu ? '可连续点击反向开合；方向键选择，Esc 关闭。' : '连续点击可反向收展。正常展开后，尾鳍轻摆一次。'}合成示例，不计入冻结样本。</span></figcaption><div class="stage" data-pad="md"><template shadowrootmode="open"><style>
      ${paint}\n${buttonCss}\n${menu ? menuExampleCss : layoutCss}
      .demo{position:relative;display:grid;gap:${menu ? selectionMenuGapPx : 10}px;justify-items:start;width:min(100%,420px)}.demo label{display:flex;gap:6px;align-items:center}
      [hidden]{display:none!important}
      .layout{display:grid;position:relative;grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:100%;overflow:hidden}
      .layout:not([data-drawer]):has(aside[inert]){grid-template-columns:minmax(0,0fr) minmax(0,1fr)}
      .layout>div,.layout aside{box-sizing:border-box;min-width:0;min-height:84px;overflow:hidden;white-space:nowrap;background:var(--dss-whale-layer-2);border-block:1px solid var(--dss-whale-edge-3)}
      .layout aside>*{margin:10px 14px}.layout strong{display:flex;gap:6px;align-items:center}.layout>div{padding:12px 14px;border-inline-start:1px solid var(--dss-whale-edge-3)}
      .layout[data-drawer]{display:block}.layout[data-drawer] aside{position:absolute;inset:0 auto 0 0;width:58%;background:var(--dss-whale-disabled-surface);transform:translateX(0)}
      .layout[data-drawer] aside[inert]{transform:translateX(-100%);visibility:hidden}.layout[data-drawer]>div{text-align:end}
    </style><div class="demo"><label><input type="checkbox" data-lite>轻量模式</label>${content}</div></template></div></figure>`
  }
  const whaleButtonPropsText = Object.entries(whaleButtonProps('outline', 'sm'))
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ')

  function renderPage(name: string, original: string) {
    const links = '<div class="whale-samples"><a href="./buttons.html">按钮方案对照</a></div>'
    const html = original
      .replace(/(<section class="section" id="g-controls">\s*<h2>[^\n]*<\/h2>\s*<p class="lead">[^\n]*<\/p>)/u, `$1\n${links}`)
      .replace('<nav class="rail">', '<nav class="rail"><a class="leaf" href="./buttons.html">按钮方案对照</a>')
      .replace('</head>', `<style>${galleryScroll}</style>\n</head>`)
      .replace('</body>', '<script src="./whale-interaction.js"></script></body>')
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
            const menuPrefix = css.match(/\/\* packages\/client\/ui-primitives\/src\/MenuSurface\.module\.css \*\/\s*\.(c\d+-)surface,/u)?.[1]
            const sheets = [
              overlay,
              menuPrefix && renderedBody.includes(`${menuPrefix}surface`) ? menuEdge(menuPrefix) : '',
              renderedBody.includes('data-shimmer="true"') && (renderedBody.includes('data-tool=') || id === 'bash-row') ? staticToolTitles(':host') : '',
              Object.hasOwn(specimenScroll, id)
                ? renderWhaleSurfaces({ 'material.palette': ':scope', ...whaleScrollbarBindings(specimenScroll[id]) }, scopes)
                : '',
              Object.hasOwn(nestedScroll, id) ? renderNestedScroll(nestedScroll[id]) : '',
              withButtons.includes('data-dss-whale-button=') ? buttonCss : '',
              withButtons.includes('data-dss-whale-inline-action') ? inlineCss : '',
              withInputs !== withButtons ? inputCss : '',
              renderedBody !== withInputs ? switchCss : ''
            ].filter(Boolean)
            if (!sheets.length) return specimen
            row.themed++
            const styles = sheets.some((sheet) => sheet.includes('::-webkit-scrollbar-thumb')) ? css.replace('<style>', '<style data-whale-scrollbars>') : css
            return `${styles}\n/* DSS·探索鲸影 */\n${paint}\n${sheets.join('\n')}${end}${renderedBody}</template>`
          }
        )
        coverage.push(row)
        // 缺样例时保留原生提示与可用标本，不从错位的序号拼装交互演示。
        if (!row.samples || /^<article [^>]* data-incomplete>/u.test(card)) return rendered
        if (id === 'tool-row') {
          const css = renderWhaleSurfaces({ 'material.palette': ':scope', ...whaleToolBindings }, scopes)
          return rendered
            .replace('失败 / 中断 / 运行中：颜色与扫光，版式不变', '失败、中断和运行中的工具行')
            .replace('运行态的行内扫光为静态近似（真实动画 1.5s 无限循环）', '静态标本保留运行标记。上方演示可以查看单次扫光与完成提示。')
            .replace('里（运行态扫光），示例保留该包裹层，扫光以静态近似呈现（真实动画 1.5s 无限循环）；', '里。鲸影保留标题文字，隐藏重复的扫光层。')
            .replace('<figure class="spec">', (start) => toolFigure(`${paint}\n${css}`) + start)
        }
        if (id === 'bash-row') {
          return rendered
            .replace('运行中：字形交叉淡入 + 行内扫光（描述取自流式参数）', '命令运行中，描述随参数更新')
            .replace(
              '悬停与扫光均为静态近似：真实规则是 .root:hover .iconIdle / .chevronHover，真实动画 1.5s 无限循环',
              '静态标本展示运行标记，悬停时的图标切换沿用宿主规则。'
            )
        }
        if (id === 'button') {
          return rendered
            .replace(
              /<p class="summary">.*?<\/p>/u,
              '<p class="summary">鲸影采用 A「清晰描边」。主操作用强调色，次要、描边和工具条用不同深浅的中性边框。图标随文字变色。</p>'
            )
            .replace('size=sm（28px 高，8px 圆角）', 'size=sm（28px 高，2px 圆角）')
            .replace(/<p class="notes">.*?<\/p>/u, '<p class="notes">悬停和按下时边框与底色一起变化。键盘焦点显示内框，禁用按钮保留浅边框并隐藏方钉。</p>')
            .replace('视觉族，各自对应一组 --dsw-alias-button-* 填充变量。', '主操作、次要、描边和工具条。危险操作由皮肤单独标记。')
            .replace('md = 36px 高 / 12px 圆角；sm = 28px 高 / 8px 圆角。', '常规 36px 高、14px 字，紧凑 28px 高、13px 字，圆角均为 2px。')
        }
        if (id === 'session-node-item' || id === 'dock-surface') {
          const dock = id === 'dock-surface'
          const hint = dock ? '点击或用左右键切换，Tab 可移到关闭键。加号与分栏键仅展示。' : '点击会话，或用上下键移动焦点，再按回车选择。'
          const examples = rendered.match(/<figure class="spec">[\s\S]*?<\/figure>/gu)?.slice(0, dock ? 2 : 1)
          if (!examples?.length) throw new Error(`缺少交互标本 ${id}`)
          // Tab 从行移入操作键时会先失焦。保留操作键的键盘顺序，空闲时只收起占位和鼠标命中区。
          const states = dock
            ? '[hidden]{display:none!important}'
            : `.c1-sessionRow .c1-rowActions{display:inline-flex}
               .c1-sessionRow:not(:hover,:focus-visible,:has(button:focus-visible)) .c1-rowActions{width:0;opacity:0;pointer-events:none}
               .c1-sessionRow:is(:focus-visible,:has(button:focus-visible)) :is(.c1-time,.c1-pinIndicator){display:none}`
          const kind = dock ? 'dock' : 'session'
          const supplements = examples.map((figure, i) => {
            const title = dock ? (i ? '分栏独立切换' : '停靠页签切换') : '会话切换'
            return figure
              .replace('</style>', `${states}</style>`)
              .replace(
                '<figure class="spec">',
                `<figure class="spec" id="whale-${kind}-motion${i ? '-split' : ''}" data-skin-supplement="${kind}-motion" data-whale-selection="${kind}">`
              )
              .replace(
                /<figcaption>[\s\S]*?<\/figcaption>/u,
                `<figcaption>交互补充 · ${title}<span class="spec-note">${hint}</span><span class="whale-options"><label><input type="checkbox" data-lite>轻量模式</label>${dock ? '<button type="button" data-restore disabled>还原页签</button>' : ''}</span></figcaption>`
              )
          })
          return rendered.replace('<figure class="spec">', () => `${supplements.join('')}<figure class="spec">`)
        }
        if (id === 'menu-surface') return rendered.replace('</figure>', (end) => end + interactionFigure('menu'))
        if (id === 'sidebar-root') {
          const figure = rendered.match(/<figure class="spec">[\s\S]*?<\/figure>/u)?.[0]
          if (!figure) throw new Error('侧边栏缺少展开标本')
          const dots =
            '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="13" cy="8" r="1.25"/></svg>'
          const menu = 'type="button" aria-haspopup="menu" aria-expanded="false"'
          const supplement = figure
            .replace('<figure class="spec">', '<figure class="spec" data-skin-supplement="sidebar-more">')
            .replace(
              /<figcaption>[\s\S]*?<\/figcaption>/u,
              '<figcaption>皮肤补充标本：导航与未登录账户的「更多」<span class="spec-note">对照两个不同菜单锚和普通行的边界，不计入冻结样本。</span></figcaption>'
            )
            .replace(
              '</style>',
              '.c4-panelEntryWide,.c4-moreAnchor,.accountAnchor{display:flex}.accountRoot{flex:1;min-width:0}.accountAnchor{width:100%}</style>'
            )
            .replace(/<button type="button" class="c4-panelRow[^>]*>[\s\S]*?<\/button>/gu, (button) => `<div class="c4-panelEntryWide">${button}</div>`)
            .replace(
              '</nav>',
              `<span class="c4-moreAnchor"><button ${menu} class="c4-panelRow" aria-label="更多面板"><span class="c4-panelGlyph">${dots}</span><span class="c4-panelTitle">更多</span></button></span></nav>`
            )
            .replace(
              /<button type="button" class="c3-trigger" aria-haspopup="dialog">[\s\S]*?<\/button>/u,
              `<div class="accountRoot"><span class="accountAnchor"><button ${menu} class="c3-trigger" data-signed-out="true" data-collapsed="false" aria-label="账户菜单">${dots}<span>更多</span></button></span></div>`
            )
          const end = rendered.lastIndexOf('</figure>') + '</figure>'.length
          return rendered.slice(0, end) + supplement + (outline ? interactionFigure('sidebar') : '') + rendered.slice(end)
        }
        if (id === 'session-archive-confirm-dialog' || id === 'task-detail') {
          const supplement = confirmationFigure(rendered, id === 'task-detail', whaleButtonPropsText)
          return rendered.replace('<figure class="spec">', (start) => supplement + start)
        }
        if (id === 'model-select') {
          const interactive = modelFigure(rendered, menuMotionCss)
          return rendered.replace(/<figure class="spec">[\s\S]*?<\/figure>/u, (figure) => {
            const trigger = figure.match(/<button\b[^>]*class="c0-trigger"[^>]*>[\s\S]*?<\/button>/u)?.[0]
            const check = figure.match(/<span class="c0-check">(<svg\b[\s\S]*?<\/svg>)<\/span>/u)?.[1]
            if (!trigger || !check) throw new Error('模型选择冻结标本缺少触发器或选中勾')
            const models = ['sample-chat', 'sample-code', 'sample-text', 'sample-vision', 'sample-reason']
            const label = (name: string) => `<span data-provider-id="sample" data-model-id="${name}">${name}</span>`
            const anchor = trigger
              .replace("title='deepseek-chat'", `aria-label="选择模型：${models[0]}" aria-controls="sample-menu" aria-busy="false" title="${models[0]}"`)
              .replace('>deepseek-chat</span>', `>${label(models[0])}</span>`)
            const options = models
              .map((name, i) => {
                const state = i === 0 ? ' c0-selected' : i === 1 ? ' c0-optionActive' : ''
                return `<button type="button" role="menuitemradio" aria-checked="${i === 0}" id="sample-model-${i}" tabindex="-1"${i === 1 ? ' data-highlighted=""' : ''}
                  class="c0-option c0-modelOption${state}" title="${name}"><span class="c0-optionCopy"><span class="c0-modelName">${label(name)}</span></span><span class="c0-check">${i === 0 ? check : ''}</span></button>`
              })
              .join('')
            // 冻结的两模型菜单没有输入框，补例需要单独接入鲸影输入样式。搜索行只保留外框一处焦点。
            const searchCss = `${inputCss}
              #sample-menu .c0-search {display:flex;box-sizing:border-box;}
              #sample-menu .c0-search:not(:focus-within) {border-color:var(--dss-whale-edge-3, GrayText);}
              @media (forced-colors:active) {.c0-search .c3-input {border:0;outline:none;}}`
            const supplement = figure
              .replace('<figure class="spec">', '<figure class="spec" id="whale-model-search" data-skin-supplement="model-select-search">')
              .replace(
                /<figcaption>[\s\S]*?<\/figcaption>/u,
                '<figcaption>皮肤补充标本：五个模型时显示搜索框<span class="spec-note">合成数据，静态对照。sample-chat 的勾表示已选；sample-code 仅为键盘高亮。此例不计入冻结样本。</span></figcaption>'
              )
              .replace(
                /<\/style>[\s\S]*?<\/template>/u,
                () => `${searchCss}</style><div><div class="c0-root">${anchor}</div>
                <div id="sample-menu" class="c1-surface c0-menu snapshotStatic" role="group" aria-label="选择模型" aria-busy="false"><div aria-hidden="true" class="c1-material"></div>
                <div class="c0-searchRow"><span class="c3-wrap c0-search" ${whaleInputProps.field}>
                  <input class="c3-input" ${whaleInputProps.input} type="text" role="searchbox" aria-label="搜索模型"
                    placeholder="搜索模型" aria-controls="sample-models" aria-activedescendant="sample-model-1">
                </span></div>
                <div id="sample-models" class="c0-groups scrollable" role="menu" aria-label="模型"><section class="c2-group" role="group" data-menu-group=""><span aria-hidden="true" class="c2-start" data-menu-group-start=""></span><div class="c2-heading" data-menu-group-heading="">示例供应商</div>${options}</section></div>
                </div></div></template>`
              )
            return interactive + figure + supplement
          })
        }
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
      await writeFile(new URL('buttons.html', output), renderButtonPage(api, material), 'utf8')
      await build({
        entryPoints: {
          'whale-interaction': fileURLToPath(new URL('./preview/interaction.ts', import.meta.url)),
          buttons: fileURLToPath(new URL('./preview/button-events.ts', import.meta.url))
        },
        outdir: fileURLToPath(output),
        bundle: true,
        format: 'iife',
        target: 'es2022',
        minify: true,
        legalComments: 'inline',
        banner: { js: '/*! Third-party licenses: see THIRD-PARTY-NOTICES.txt alongside this file. */' }
      })
      await copyFile(new URL('../../motion/THIRD-PARTY-NOTICES.txt', compiledSkinDirectory), new URL('THIRD-PARTY-NOTICES.txt', output))
      await writeFile(new URL('coverage.json', output), `${JSON.stringify(coverage, null, 2)}\n`, 'utf8')
    }
  }
}
