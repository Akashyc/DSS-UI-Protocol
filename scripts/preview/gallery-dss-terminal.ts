import { exploreWhalePalette } from '../../packages/appearance/explore-whale.ts'
import { selectionPickerCss } from '../../packages/appearance/selection-menu.ts'
import { whaleControlRules } from '../../packages/appearance/whale-controls.ts'
import { whalePrimitiveRules } from '../../packages/appearance/whale-primitives.ts'
import { renderSurfaceRules } from '../../packages/ui/component-surfaces.ts'
import { sidebarSessionCardStyles } from './sidebar-session-card-styles.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}
const material = { 'material.palette': ':scope', 'control.palette': ':scope', 'terminal.surface': ':scope' }
const select = 'select.dss-appearance-select'
const toggle = '.dss-terminal-switch-control'
const face = '.dss-terminal-switch-face'
const choices = '.dss-choice-strip'
const row = `:is(.dss-terminal-appearance-toggle, ${choices}, .dss-select-row)`

const controlStyles = `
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
${toggle} { display: inline-grid; justify-self: end; }
${face} { display: none; }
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
${selectionPickerCss}
${renderSurfaceRules(
  [...whalePrimitiveRules, ...whaleControlRules],
  {
    ...material,
    'form.action': row,
    'form.row.idle': `${row}:not(:hover)`,
    'form.row.corners': `${row}::before`,
    'settings.row.hover': `${row}:hover`,
    'settings.row.label': ':is(.dss-terminal-switch-copy, .dss-choice-title, .dss-select-row)',
    'settings.hint': '.dss-terminal-switch-hint',
    'field.surface': select,
    'field.select': select,
    'field.focus': `${select}:focus`,
    'switch.control': toggle,
    'switch.input': `${toggle} > input`,
    'switch.face': face,
    'switch.face.studs': face,
    'switch.caption': `${face}::before`,
    'switch.caption.centered': `${face}::before`,
    'switch.face.hover': `.dss-terminal-appearance-toggle:hover input:enabled:not(:checked) + ${face}`,
    'switch.face.checked': `input:checked + ${face}`,
    'parameter.options': '.dss-choice-options',
    'parameter.choice': '.dss-choice-face',
    'parameter.choice.hover': 'label:hover input:enabled:not(:checked) + .dss-choice-face',
    'parameter.choice.selected': 'input:checked + .dss-choice-face',
    'control.focus': `:is(input:focus-visible + :is(${face}, .dss-choice-face), ${select}:focus-visible)`,
    'control.disabled': `input:disabled + :is(${face}, .dss-choice-face), ${select}:disabled`
  },
  scopes
)}
`

const paletteStyles = `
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
${renderSurfaceRules(
  [...whalePrimitiveRules, ...whaleControlRules],
  {
    ...material,
    'palette.swatch': '.dss-terminal-appearance-swatch',
    'palette.editor': '.dss-terminal-color-editor',
    'palette.picker': '.dss-terminal-color-picker',
    'palette.plane': '.dss-terminal-color-plane',
    'palette.hue': '.dss-terminal-color-hue',
    'palette.hue.thumb': '.dss-terminal-color-hue > span',
    'palette.fields': '.dss-terminal-color-fields',
    'palette.value': '.dss-terminal-color-fields input',
    'palette.channels': '.dss-terminal-color-rgb',
    'field.surface': '.dss-terminal-color-fields input',
    'field.text': '.dss-terminal-color-fields input'
  },
  scopes
)}
.dss-terminal-color-hue { cursor: default; }
`

const hudStyles = `
${sidebarSessionCardStyles}
${renderSurfaceRules([...whalePrimitiveRules, ...whaleControlRules], material, scopes)}
.dss-sidebar-session-cards { inline-size: min(100% - 12px, 260px); }
.dss-sidebar-session-cards dd > span { grid-column: 1 / -1; }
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

const controls = `<div class="dss-terminal-demo">
  <label class="dss-terminal-appearance-toggle">
    <span class="dss-terminal-switch-copy"><span id="dss-lite-label">轻量模式</span><span id="dss-lite-hint" class="dss-terminal-switch-hint">减弱模糊与持续动效，保留清晰层次。</span></span>
    <span class="dss-terminal-switch-control">
      <input class="dss-terminal-switch" type="checkbox" role="switch" aria-labelledby="dss-lite-label" aria-describedby="dss-lite-hint" checked>
      <span class="dss-terminal-switch-face" aria-hidden="true"></span>
    </span>
  </label>
  <fieldset class="dss-choice-strip">
    <legend>显示筛选</legend>
    <div class="dss-choice-layout">
      <span class="dss-choice-title" aria-hidden="true">显示筛选</span>
      <div class="dss-choice-options">
        <label><input type="radio" name="dss-filter" value="all" checked><span class="dss-choice-face">全部</span></label>
        <label><input type="radio" name="dss-filter" value="visible"><span class="dss-choice-face">显示</span></label>
        <label><input type="radio" name="dss-filter" value="hidden"><span class="dss-choice-face">隐藏</span></label>
      </div>
    </div>
  </fieldset>
  <label class="dss-select-row">
    <span>演示材质</span>
    <select class="dss-appearance-select" name="dss-demo-material">
      <option value="blue" selected>深海蓝</option>
      <option value="violet">星云紫</option>
      <option value="green">极光绿</option>
      <option value="unavailable" disabled>不可用示例</option>
    </select>
  </label>
</div>`

const palette = `<div class="dss-terminal-demo">
  <ul class="dss-whale-swatches" aria-label="预设强调色">
    ${exploreWhalePalette.map((item) => `<li class="dss-whale-swatch"><span aria-hidden="true" class="dss-terminal-appearance-swatch" style="background-color:${item.accent}"></span>${item.name}</li>`).join('')}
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

function card(id: string, title: string, name: string, caption: string, paint: string, css: string, markup: string) {
  return `<article class="card" id="${id}" data-search="${title} ${name} ${caption}">
  <header class="card-head"><div class="card-title"><h3>${title}</h3><code class="var">${name}</code></div></header>
  <div class="specs"><figure class="spec">
    <figcaption>${caption}</figcaption>
    <div class="stage" data-bg="layer1" data-pad="md">
      <template shadowrootmode="open"><style>
        :host { color-scheme: light; }
        :host([data-ds-dark-theme]) { color-scheme: dark; }
        ${paint}
        ${css.trim()}
      </style>${markup}</template>
    </div>
  </figure></div>
</article>`
}

export function renderDssTerminalSection(paint: string): string {
  return `<section class="section" id="dss-terminal"><h2>DSS 终端组件</h2>
${card('dss-sidebar-session-cards', '左栏会话数据卡', 'SidebarSessionCards', '静态合成摘要：费用、速度、缓存命中与上下文', paint, hudStyles, hud)}
${card('dss-terminal-controls', '终端开关、分段与下拉', 'TerminalSwitch / ChoiceStrip / AppearanceSelect', '可试用：勾选、方向键单选和真实下拉，仅改变样例状态', paint, controlStyles, controls)}
${card('dss-whale-palette', '探索鲸影主题色板', 'ExploreWhalePalette', '静态选色样例：预设强调色、色域、色相与通道值', paint, paletteStyles, palette)}
</section>`
}
