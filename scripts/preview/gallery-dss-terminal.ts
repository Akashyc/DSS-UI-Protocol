const select = 'select.dss-appearance-select'
const choices = '.dss-choice-strip'
const row = `:is(.dss-terminal-appearance-toggle, ${choices}, .dss-select-row)`

const controlLayout = `
.dss-terminal-demo { inline-size: min(100%, 34rem); text-align: start; }
${row} { position: relative; }
${row}:not(:last-child) { border-block-end: 1px solid var(--dss-rule, GrayText); }
.dss-terminal-appearance-toggle, .dss-choice-layout, .dss-select-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: .25rem .75rem;
  min-block-size: 2.5rem;
  padding: .375rem .5rem;
}
.dss-choice-layout, .dss-select-row { grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.375rem), 1fr)); }
.dss-terminal-appearance-toggle { cursor: pointer; }
.dss-terminal-switch-copy { display: grid; gap: .25rem; overflow-wrap: anywhere; }
.dss-terminal-switch-hint { font-size: .8125rem; }
${choices} { min-inline-size: 0; margin: 0; padding: 0; border: 0; }
${choices} > legend, ${choices} input {
  position: absolute; inline-size: 1px; block-size: 1px; margin: 0; padding: 0;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
.dss-choice-options { display: flex; flex-wrap: wrap; gap: .25rem; }
.dss-choice-options > label { position: relative; cursor: pointer; }
.dss-choice-face { display: inline-block; padding: .25rem; border: 1px solid GrayText; text-align: center; }
input:focus-visible + .dss-choice-face { outline: 2px solid Highlight; outline-offset: 2px; }
@media (forced-colors: active) {
  input:checked + .dss-choice-face { border-color: Highlight; border-block-start-width: 3px; }
}
${select} { min-inline-size: 0; inline-size: 100%; font: inherit; }
`

const nativeFields = `
  :is(${select}, .dss-terminal-color-fields input) {
    box-sizing: border-box; padding: 6px 12px; border: .5px solid var(--dsw-alias-border-l4);
    border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);
  }
`

const nativeControls = `
  .dss-terminal-switch-hint { color: var(--dsw-alias-label-secondary); }
  .dss-terminal-switch { inline-size: 1.25rem; block-size: 1.25rem; accent-color: var(--dsw-alias-brand-primary); }
  .dss-choice-options { padding: 4px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-interactive-bg-hover); }
  .dss-choice-face { padding-inline: .5rem; border-color: transparent; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-secondary); }
  input:checked + .dss-choice-face {
    background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-soft);
  }
  @media (forced-colors: active) {
    input:checked + .dss-choice-face { border-color: Highlight; }
  }
  ${nativeFields}
`

const paletteLayout = `
.dss-terminal-demo { inline-size: min(100%, 34rem); text-align: start; }
.dss-whale-swatches { display: flex; flex-wrap: wrap; gap: .625rem; margin-block: .375rem; padding: 0; }
.dss-whale-swatch { display: grid; justify-items: center; gap: 5px; min-inline-size: 2.75rem; font-size: .75rem; }
.dss-terminal-appearance-swatch { forced-color-adjust: none; }
.dss-terminal-color-editor { display: flex; flex-wrap: wrap; align-items: start; gap: .65rem; margin-block-start: .5rem; }
.dss-terminal-color-picker { display: grid; gap: .75rem; inline-size: min(100%, 15rem); }
.dss-terminal-color-plane, .dss-terminal-color-hue { position: relative; forced-color-adjust: none; }
.dss-terminal-color-plane { aspect-ratio: 3 / 2; background-image: linear-gradient(transparent, #000), linear-gradient(90deg, #fff, transparent); }
.dss-terminal-color-hue { block-size: 1rem; background: linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
:is(.dss-terminal-color-plane, .dss-terminal-color-hue) > span {
  position: absolute; box-sizing: border-box; border: 2px solid white; box-shadow: 0 0 0 1px rgb(0 0 0 / 40%); pointer-events: none;
}
.dss-terminal-color-plane > span { inline-size: 14px; block-size: 14px; transform: translate(-50%, -50%) rotate(45deg); }
.dss-terminal-color-hue > span { inset-block: -3px; inline-size: 6px; background: white; transform: translateX(-50%); }
.dss-terminal-color-fields { display: grid; gap: .65rem; font-size: .8125rem; }
.dss-terminal-color-rgb { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
.dss-terminal-color-fields input { min-inline-size: 0; font: inherit; }
.dss-terminal-appearance-swatch { display: block; inline-size: 34px; block-size: 34px; border: 1px solid GrayText; }
`

const hudLayout = `
.dss-sidebar-session-cards { inline-size: min(100% - 12px, 260px); }
.dss-sidebar-session-cards dd > span { grid-column: 1 / -1; }
`

const nativeHudStyles = `
  .dss-sidebar-session-cards .dss-sc-card { position: relative; padding: .625rem; border: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); }
  .dss-sidebar-session-cards .dss-sc-controls, .dss-sidebar-session-cards dl { display: flex; flex-wrap: wrap; gap: .5rem; }
  .dss-sidebar-session-cards dd { margin: 0; font-variant-numeric: tabular-nums; }
  .dss-sidebar-session-cards .dss-sc-sr-only { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
  .dss-sidebar-session-cards .dss-sc-bar { display: flex; block-size: 4px; background: var(--dsw-alias-bg-layer-3); }
  .dss-sidebar-session-cards .dss-sc-bar > span { background: var(--dsw-alias-brand-primary); }
.dss-sidebar-session-cards .dss-sc-card { border-radius: var(--dsw-radius-md); }
.dss-sidebar-session-cards .dss-sc-card::before, .dss-sidebar-session-cards .dss-sc-card::after { content: none; }
.dss-sidebar-session-cards .dss-sc-bar { border-radius: var(--dsw-radius-sm); mask-image: none; }
`

const hud = `<div class="dss-sidebar-session-cards">
  <section class="dss-sc-card dss-sc-summary" aria-label="合成会话数据">
    <div class="dss-sc-controls"><button type="button" disabled>CNY</button><button type="button" class="dss-sc-fold" disabled>详细</button></div>
    <dl class="dss-sc-costs">
      <div class="dss-sc-amount"><dt>本轮 · 峰<span class="dss-sc-status" data-state="idle"></span></dt><dd><span>¥0.1842</span></dd></div>
      <div class="dss-sc-amount"><dt>会话</dt><dd><span>¥12.4605</span></dd></div>
    </dl>
    <dl class="dss-sc-metrics">
      <div class="dss-sc-metric" data-metric="turns"><dt class="dss-sc-sr-only">轮次</dt><dd><span>14 <span class="dss-sc-unit">轮</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="turns"><dt class="dss-sc-sr-only">步数</dt><dd><span>68 <span class="dss-sc-unit">步</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="speed"><dt class="dss-sc-sr-only">速度</dt><dd><span>84.2 <span class="dss-sc-unit">tok/s</span></span></dd></div>
      <div class="dss-sc-metric" data-metric="tokens"><dt class="dss-sc-sr-only">令牌数</dt><dd><span>1.8M <span class="dss-sc-unit">tok</span></span></dd></div>
    </dl>
    <dl>
      <div class="dss-sc-cache">
        <dt>缓存命中</dt><dd><span>75.3%</span></dd>
        <dd class="dss-sc-row-bar" aria-hidden="true"><div class="dss-sc-bar"><span data-tone="cache" style="inline-size:75.3%"></span></div></dd>
      </div>
      <div class="dss-sc-context">
        <dt>上下文</dt><dd><span>62%</span></dd>
        <dd class="dss-sc-row-bar" aria-hidden="true"><div class="dss-sc-bar"><span data-tone="system" style="inline-size:8%"></span><span data-tone="tools" style="inline-size:14%"></span><span data-tone="messages" style="inline-size:28%"></span><span data-tone="used" style="inline-size:12%"></span></div></dd>
      </div>
    </dl>
  </section>
</div>`

const settingsSwitch = (parts?: TerminalPreview['switchParts']) => `<label class="dss-terminal-appearance-toggle">
  <span class="dss-terminal-switch-copy"><span id="dss-lite-label">轻量模式</span><span id="dss-lite-hint" class="dss-terminal-switch-hint">减少 HUD 动效。</span></span>
  <span class="dss-terminal-switch-control"${parts ? ` ${parts.frame}` : ''}>
    <input class="dss-terminal-switch"${parts ? ` ${parts.control}` : ''} type="checkbox" role="switch" aria-labelledby="dss-lite-label" aria-describedby="dss-lite-hint" checked>
    <span class="dss-terminal-switch-face"${parts ? ` ${parts.face}` : ''} aria-hidden="true"></span>
  </span>
</label>`

const frameRate = `<fieldset class="dss-choice-strip">
  <legend>动画帧率</legend>
  <div class="dss-choice-layout">
    <span class="dss-choice-title" aria-hidden="true">动画帧率</span>
    <div class="dss-choice-options">
      <label><input type="radio" name="dss-demo-fps" value="30"><span class="dss-choice-face">省电 · 30</span></label>
      <label><input type="radio" name="dss-demo-fps" value="60" checked><span class="dss-choice-face">标准 · 60</span></label>
      <label><input type="radio" name="dss-demo-fps" value="120"><span class="dss-choice-face">跟随显示器</span></label>
    </div>
  </div>
</fieldset>`

const backgroundChoice = `<label class="dss-select-row" for="dss-demo-background">
  <span>选择背景</span>
  <select class="dss-appearance-select" id="dss-demo-background" name="dss-demo-background">
    <option value="default">静态底色</option>
    <option value="sample">示例背景</option>
  </select>
</label>`

const palette = (swatches: TerminalPreview['swatches']) => `<div class="dss-terminal-demo">
  <ul class="dss-whale-swatches" aria-label="预设强调色">
    ${swatches.map((item) => `<li class="dss-whale-swatch"><span aria-hidden="true" class="dss-terminal-appearance-swatch" style="background-color:${item.accent}"></span>${item.name}</li>`).join('')}
  </ul>
  <div class="dss-terminal-color-editor">
    <div class="dss-terminal-color-picker" role="img" aria-label="静态色域与色相带：色相 210 度，饱和度 60%，明度 80%">
      <div class="dss-terminal-color-plane" style="background-color:hsl(210 100% 50%)"><span style="left:60%;top:20%"></span></div>
      <div class="dss-terminal-color-hue"><span style="left:58.5%"></span></div>
    </div>
    <div class="dss-terminal-color-fields">
      <label>自定义强调色（HEX）<input type="text" value="#528fcc" readonly></label>
      <div class="dss-terminal-color-rgb" role="group" aria-label="RGB 通道">
        <label>R<input type="text" value="82" readonly></label>
        <label>G<input type="text" value="143" readonly></label>
        <label>B<input type="text" value="204" readonly></label>
      </div>
    </div>
  </div>
</div>`

function specimen(caption: string, css: string, markup: string, id?: string) {
  return `<figure class="spec"${id ? ` id="${id}"` : ''}>
    <figcaption>${caption}</figcaption>
    <div class="stage" data-bg="layer1" data-pad="md">
      <template shadowrootmode="open"><style>
        :host { color-scheme: light; }
        :host([data-ds-dark-theme]) { color-scheme: dark; }
        ${css.trim()}
      </style>${markup}</template>
    </div>
  </figure>`
}

function card(id: string, title: string, name: string, caption: string, css: string, markup: string) {
  return `<article class="card" id="${id}" data-search="${title} ${name} ${caption}">
  <header class="card-head"><div class="card-title"><h3>${title}</h3><code class="var">${name}</code></div></header>
  <div class="specs">${specimen(caption, css, markup)}</div>
</article>`
}

type TerminalPreview = {
  swatches: readonly { name: string; accent: string }[]
  paint: string
  switchCss: string
  switchParts: { frame: string; control: string; face: string }
  controlCss: string
  paletteCss: string
  hudCss: string
  selectionPickerCss: string
  sidebarSessionCardStyles: string
}

const nativeSwatches = [
  { name: '深海蓝', accent: '#4c6afc' },
  { name: '封锁橙', accent: '#ff7a1a' },
  { name: '信号青', accent: '#2ec4b6' },
  { name: '星云紫', accent: '#8b5cf6' },
  { name: '樱粉', accent: '#f05a8c' },
  { name: '皇冠金', accent: '#e3b341' },
  { name: '极光绿', accent: '#3dba7e' }
]

export function augmentDssTerminalGallery(page: string, html: string, theme?: TerminalPreview): string {
  const withNavigation = html.replace('</nav>', '  <a class="home" href="index.html#dss-terminal">DSS 自有组件</a>\n  </nav>')
  const paint = theme?.paint ?? ''
  if (page === 'index.html') {
    const hudCss = theme ? `${theme.sidebarSessionCardStyles}\n${theme.hudCss}` : nativeHudStyles
    const paletteCss = theme?.paletteCss ?? nativeFields
    const section = `<section class="section" id="dss-terminal"><h2>DSS 自有组件</h2>
${card('dss-sidebar-session-cards', '左栏会话数据卡', 'SidebarSessionCards', '静态合成摘要：费用、速度、缓存命中与上下文', `${paint}\n${hudLayout}\n${hudCss}`, hud)}
${card('dss-whale-palette', '探索鲸影主题色板', 'ExploreWhalePalette', '静态选色样例：预设强调色、色域、色相与通道值', `${paint}\n${paletteLayout}\n${paletteCss}`, palette(theme?.swatches ?? nativeSwatches))}
</section>`
    return withNavigation.replace('</main>', () => `${section}\n</main>`)
  }
  if (page !== 'primitives.html') return withNavigation

  const controlCss = `${paint}\n${controlLayout}\n${theme?.controlCss ?? nativeControls}`
  const useCases = {
    switch: ['dss-terminal-switch', 'DSS 终端：轻量模式', 'TerminalSwitch', theme?.switchCss ?? '', settingsSwitch(theme?.switchParts)],
    'segmented-control': ['dss-terminal-frame-rate', 'DSS 终端：动画帧率', 'ChoiceStrip', '', frameRate],
    'config-field': ['dss-terminal-background', 'DSS 终端：选择背景', 'AppearanceSelect', theme?.selectionPickerCss ?? '', backgroundChoice]
  } as const
  return withNavigation.replace(
    /<article class="card" id="(switch|segmented-control|config-field)"[\s\S]*?<\/article>/gu,
    (article, key: keyof typeof useCases) => {
      const [id, caption, name, css, markup] = useCases[key]
      const figure = specimen(`${caption}（可试用，仅改变样例状态）`, `${controlCss}\n${css}`, `<div class="dss-terminal-demo">${markup}</div>`, id)
      return article
        .replace(/(<article[^>]*data-search="[^"]*)"/u, `$1 ${caption} ${name}"`)
        .replace(/<\/figure>(?![\s\S]*<\/figure>)/u, () => `</figure>\n${figure}`)
    }
  )
}
