/*!
 * Adapted from DSS-Operation-UI/src/material.css (MIT).
 * Copyright (c) 2026 Paper Skin contributors
 * Copyright (c) 2026 Yuu (Akashyc) (DSS-Operation-UI changes)
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
 * to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
 * and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
 * IN THE SOFTWARE.
 */
import type { SurfaceRule } from '../../ui/component-surfaces.ts'
import { controlPressed, exploreWhaleColors, whaleFloatPlane, whaleModalPlane } from './material.ts'
import { whaleOverlayPanel, whaleOverlayRules, whaleOverlaySurface, whaleSolidOverlaySurface } from './whale-overlay.ts'

const tint = (percent: number, other = 'transparent') => `color-mix(in srgb, var(--dss-whale-accent) ${percent}%, ${other})`
// 分开内影和外影，适配端可在消费元素处插入它局部重绑的发丝线，而非继承 body 上已经求值的阴影。

/** 滚动条伪元素和所属滚动口共用一个绑定，避免把滚动态接到外壳。 */
export function whaleScrollbarBindings(scroller: string, sizeRail = true) {
  const thumb = `${scroller}::-webkit-scrollbar-thumb`
  return {
    'scrollbar.standard': scroller,
    'scrollbar.viewport': scroller,
    'scrollbar.rail': `${scroller}::-webkit-scrollbar`,
    ...(sizeRail && { 'scrollbar.size': `${scroller}::-webkit-scrollbar` }),
    'scrollbar.corner': `${scroller}::-webkit-scrollbar-corner`,
    'scrollbar.track': `${scroller}::-webkit-scrollbar-track`,
    'scrollbar.thumb': thumb,
    'scrollbar.thumb.x': `${thumb}:horizontal`,
    'scrollbar.thumb.y': `${thumb}:vertical`,
    'scrollbar.thumb.hover': `${thumb}:hover`,
    'scrollbar.thumb.active': `${thumb}:active`
  }
}

// 按钮方案对照与实际控件共用危险文字的亮、暗前景。
export const whaleDangerText = ['#a62c3e', '#ff9e98'] as const
export const whaleButtonSurface = ['#ffffff', '#1b1c20'] as const
export const whaleControlHover = ['#e1e4ea', '#363941'] as const

// C6–148：亮／暗为两份独立设计值。公开主题、用户强调色与背景效果各有自己的所有者。
const palette = {
  rule: [exploreWhaleColors.edge2.light, exploreWhaleColors.edge2.dark],
  'layer-2': [exploreWhaleColors.layer2.light, exploreWhaleColors.layer2.dark],
  'layer-3': ['rgb(234 236 239 / 48%)', 'rgb(44 46 52 / 42%)'],
  'edge-3': ['rgb(20 22 26 / 24%)', 'rgb(255 255 255 / 18%)'],
  'edge-4': ['rgb(20 22 26 / 32%)', 'rgb(255 255 255 / 24%)'],
  'input-major': ['rgb(255 255 255 / 62%)', 'rgb(31 33 38 / 55%)'],
  bubble: ['rgb(232 234 238 / 56%)', 'rgb(42 44 50 / 50%)'],
  'bubble-highlight': [tint(14), tint(20)],
  'menu-lite': ['#ffffff', '#141519'],
  tip: ['rgb(250 250 251 / 97%)', 'rgb(28 29 34 / 95%)'],
  selector: ['rgb(240 241 244 / 80%)', 'rgb(47 49 55 / 78%)'],
  'nav-active': [tint(12), tint(18)],
  'nav-active-accent': [tint(20), tint(26)],
  hover: ['rgb(20 22 26 / 5%)', 'rgb(255 255 255 / 6%)'],
  'control-hover': whaleControlHover,
  'control-pressed': [controlPressed.light, controlPressed.dark],
  'button-tone': [exploreWhaleColors.label.light, exploreWhaleColors.label.dark],
  // 亮色的小图形、徽标字与淡底分别取色。正文和差异计数还会落在较深的底上，保留原有对比度。
  'mark-success': ['#00968b', 'var(--dss-whale-host-success)'],
  'mark-warning': ['#c37200', 'var(--dss-whale-host-warning)'],
  'mark-danger': ['#ea4e59', 'var(--dss-whale-host-danger)'],
  'mark-idle': ['#7287a5', 'var(--dss-whale-host-idle)'],
  'tag-success-text': ['#00776b', 'var(--dss-whale-success-text)'],
  'tag-warning-text': ['#a25400', 'var(--dss-whale-warning-text)'],
  'tag-danger-text': ['#c32d3e', 'var(--dss-whale-danger-text)'],
  'tag-success': ['rgb(0 202 178 / 10%)', 'color-mix(in srgb,var(--dss-whale-host-success) 10%,transparent)'],
  'tag-warning': ['rgb(255 167 0 / 12%)', 'color-mix(in srgb,var(--dss-whale-host-warning) 12%,transparent)'],
  'tag-danger': ['rgb(255 100 109 / 10%)', 'color-mix(in srgb,var(--dss-whale-host-danger) 10%,transparent)'],
  tertiary: ['#5c6370', '#aeb6c3'],
  'warning-text': ['#784b07', '#ffd28a'],
  'success-text': ['#075b56', '#81e0cf'],
  'error-on-tint': ['#912735', '#ffb6b0'],
  'disabled-text': ['#646c79', '#a2a9b6'],
  'disabled-surface': whaleButtonSurface,
  'danger-text': whaleDangerText,
  'danger-hover': ['#fbe6e6', '#3b252b'],
  'danger-pressed': ['#f7d7da', '#482a31'],
  active: [tint(14), tint(18)],
  'button-tint-hover': [tint(85, '#000'), tint(85, '#fff')],
  shimmer: [tint(45), tint(50)],
  selection: [tint(12), tint(16)],
  'hover-accent': [tint(10), tint(16)],
  'code-block': ['rgb(20 22 26 / 4%)', 'rgb(0 0 0 / 35%)'],
  'inline-code': ['rgb(20 22 26 / 6%)', 'rgb(255 255 255 / 8%)'],
  'menu-heading': ['rgb(255 255 255 / 94%)', 'rgb(24 25 29 / 92%)'],
  'settings-card': ['rgb(255 255 255 / 26%)', 'rgb(31 33 38 / 30%)'],
  'settings-stroke': ['rgb(20 22 26 / 14%)', 'rgb(255 255 255 / 14%)'],
  'scroll-hover': ['color-mix(in srgb,var(--dss-whale-focus-ink) 88%,#000)', 'color-mix(in srgb,var(--dss-whale-focus-ink) 88%,#fff)'],
  'scroll-active': ['color-mix(in srgb,var(--dss-whale-focus-ink) 78%,#000)', 'color-mix(in srgb,var(--dss-whale-focus-ink) 78%,#fff)'],
  toast: ['rgb(255 255 255 / 97%)', 'rgb(24 25 29 / 96%)'],
  'toast-text': ['#12141a', '#e9ebef'],
  tooltip: ['rgb(24 26 30 / 92%)', 'rgb(38 40 46 / 96%)'],
  'tooltip-key': ['rgb(255 255 255 / 14%)', 'rgb(255 255 255 / 12%)'],
  'turn-trigger': ['rgb(255 255 255 / 72%)', 'rgb(28 29 34 / 72%)'],
  'turn-trigger-hover': ['rgb(255 255 255 / 86%)', 'rgb(34 36 41 / 82%)'],
  'elevation-ink': ['rgb(20 22 26 / 12%)', 'rgb(255 255 255 / 10%)'],
  'corner-ink': ['#7f899d', '#8f9eb4'],
  'menu-outer': ['0 5px 12px rgb(14 23 40 / 11%), 0 13px 21px rgb(14 23 40 / 6%)', '0 5px 14px rgb(0 0 0 / 44%), 0 13px 24px rgb(0 0 0 / 32%)'],
  'panel-inner': [
    'inset 0 1px 0 rgb(255 255 255 / 90%), inset 0 -1px 0 rgb(15 18 24 / 6%)',
    'inset 0 1px 0 rgb(255 255 255 / 10%), inset 0 -1px 0 rgb(0 0 0 / 55%)'
  ],
  'panel-outer': ['3px 5px 10px rgb(15 18 24 / 10%), 8px 14px 28px rgb(15 18 24 / 12%)', '3px 6px 12px rgb(0 0 0 / 40%), 10px 20px 40px rgb(0 0 0 / 45%)'],
  'prominent-inner': [
    'inset 0 1px 0 rgb(255 255 255 / 95%), inset 0 -1px 0 rgb(15 18 24 / 8%)',
    'inset 0 1px 0 rgb(255 255 255 / 12%), inset 0 -1px 0 rgb(0 0 0 / 60%)'
  ],
  'prominent-outer': ['4px 8px 16px rgb(15 18 24 / 12%), 12px 22px 44px rgb(15 18 24 / 16%)', '4px 9px 18px rgb(0 0 0 / 45%), 14px 26px 52px rgb(0 0 0 / 50%)'],
  'soft-inner': [
    'inset 0 1px 0 rgb(255 255 255 / 88%), inset 0 -1px 0 rgb(15 18 24 / 5%)',
    'inset 0 1px 0 rgb(255 255 255 / 9%), inset 0 -1px 0 rgb(0 0 0 / 50%)'
  ],
  'soft-outer': ['3px 5px 10px rgb(15 18 24 / 9%), 7px 12px 26px rgb(15 18 24 / 11%)', '3px 5px 10px rgb(0 0 0 / 36%), 8px 16px 34px rgb(0 0 0 / 40%)'],
  'shadow-1': ['0 1px 2px rgb(10 12 16 / 8%)', '0 1px 2px rgb(0 0 0 / 35%)'],
  'shadow-2': ['0 3px 8px rgb(10 12 16 / 12%)', '0 3px 8px rgb(0 0 0 / 42%)'],
  'shadow-3': ['0 8px 20px rgb(10 12 16 / 16%)', '0 8px 20px rgb(0 0 0 / 50%)'],
  'text-shadow': ['0 1px 1px rgb(0 0 0 / 10%), 0 2px 2px rgb(0 0 0 / 5%)', '0 1px 1px rgb(0 0 0 / 33%), 0 3px 2px rgb(255 255 255 / 11%)']
} as const

function paletteFor(when: 'light' | 'dark'): SurfaceRule {
  const index = when === 'light' ? 0 : 1
  return {
    part: 'material.palette',
    when,
    css: Object.entries(palette)
      .map(([name, pair]) => `--dss-whale-${name}:${pair[index]};`)
      .join('\n')
  }
}

const plate = 'background:rgb(255 255 255 / 5%); border-radius:2px;'
const studInk = 'color-mix(in srgb,var(--dss-whale-stud-ink,var(--dsw-alias-label-secondary,var(--dss-whale-host-secondary,currentColor))) 45%,transparent)'

const stud = `linear-gradient(${studInk},${studInk})`
const studCorners = ['left', 'right'].flatMap((x) => ['top', 'bottom'].map((y) => `${x} 3px ${y} 3px`))

/** 侧栏基准：3px 方钉、离边 3px；可与底漆、顶线一起绘制，不占用伪元素。 */
export const whaleStuds = studCorners.map((p) => `${stud} ${p} / 3px 3px no-repeat`).join(',')

// 文本框只共享表面与内轮廓。行高、留白、滚动与清空键均由原控件决定。
export const whaleInputFrame = `border:.5px solid var(--dss-whale-edge-3);border-radius:var(--dss-whale-radius-xs);
  background:var(--dss-whale-layer-3);box-shadow:none;caret-color:var(--dss-whale-accent-text);`
export const whaleInputFocus = 'outline:2px solid var(--dss-whale-field-error,var(--dss-whale-focus-ink));outline-offset:-2px;box-shadow:none;'
export const whaleTextFocus = ':is(:focus,:has(> :is(input,textarea):focus,> span > input[type="search"]:focus))'
export const whaleTextField = `${whaleInputFrame}
  /* 原生步进框由数字格撑开，描边不能挤占数字或右侧箭头的空间。 */
  &:where(:has(> input[type="number"])) {border:0;box-shadow:inset 0 0 0 1px var(--dss-whale-edge-3);}
  &${whaleTextFocus} {border-color:var(--dss-whale-field-error,var(--dss-whale-focus-ink));${whaleInputFocus}}`

/** 左上和右下各一枚平直折角。只画在外壳的空闲装饰层，避开子菜单的指针通道和弹窗入场层。 */
function cornerMarks(width: number, height: number, inset: number) {
  const line = 'linear-gradient(var(--dss-whale-corner-ink) 0 0)'
  const marks = ['left top', 'right bottom'].flatMap((corner) => [`${width}px 1px`, `1px ${height}px`].map((size) => `${line} ${corner}/${size} no-repeat`))
  return `content:"";position:absolute;inset:${inset}px;z-index:2;pointer-events:none;background:${marks.join(',')};`
}

// 格纹固定在整条轨道上，内层进度变化时只移动颜色分界。
export const whaleProgressGrid = 'block-size:4px;border-radius:0;mask-image:repeating-linear-gradient(90deg,#000 0 4px,transparent 4px 6px);'

/** 旧操作终端的基础材质与通用控件终态；部位名称可单独绑定，CSS 仅含声明。 */
export const whalePrimitiveRules: readonly SurfaceRule[] = [
  ...whaleOverlayRules,
  { part: 'progress.grid', css: whaleProgressGrid },
  { part: 'progress.breakdown', css: 'gap:0;& > * {min-inline-size:0;border-radius:0;}' },
  {
    part: 'material.palette',
    css: `--dss-whale-focus:var(--dss-whale-focus-ink); --dss-whale-button-dim:${tint(35)};
    --dss-whale-tag-info:${tint(10)};
    --dss-whale-radius-panel:4px; --dss-whale-radius-xl:var(--dss-whale-radius-panel); --dss-whale-radius-lg:var(--dss-whale-radius-panel);
    --dss-whale-radius-xs:2px; --dss-whale-radius-sm:var(--dss-whale-radius-xs); --dss-whale-radius-md:var(--dss-whale-radius-xs);
    --dss-whale-stroke-size:.5px; --dss-whale-elevation-stroke:0 0 0 var(--dss-whale-stroke-size) var(--dss-whale-elevation-ink);
    --dss-whale-rail-size:5px; --dss-whale-scroll-thumb:var(--dss-whale-line);`
  },
  {
    part: 'material.elevation',
    css: `--dss-whale-elevation-stroke:0 0 0 var(--dss-whale-stroke-size) var(--dss-whale-local-stroke-ink,var(--dss-whale-elevation-ink));
    --dss-whale-elevation-panel:var(--dss-whale-panel-inner), var(--dss-whale-elevation-stroke), var(--dss-whale-panel-outer);
    --dss-whale-elevation-prominent:var(--dss-whale-prominent-inner), var(--dss-whale-elevation-stroke), var(--dss-whale-prominent-outer);
    --dss-whale-elevation-soft:var(--dss-whale-soft-inner), var(--dss-whale-elevation-stroke), var(--dss-whale-soft-outer);`
  },
  paletteFor('light'),
  paletteFor('dark'),
  { part: 'label.reading', css: '--dsw-alias-label-tertiary:var(--dss-whale-tertiary);' },
  { part: 'material.palette', when: 'lite', css: '--dss-whale-frame-transition:none;' },
  { part: 'typography.prose', css: 'text-shadow:none;' },
  { part: 'typography.monospace', css: 'text-shadow:none;' }, // C1434–1441

  // C717–738、C565–606、C2411–2459、C2593–2635。命中行和子菜单锚点不动。
  { part: 'menu.surface', css: whaleOverlaySurface },
  { part: 'menu.group.heading', css: 'color:var(--dss-whale-muted);' },
  {
    part: 'menu.group.stuck',
    css: `background:linear-gradient(var(--dss-whale-edge-3),var(--dss-whale-edge-3)) 8px bottom / calc(100% - 16px) 1px no-repeat,
      var(--dss-whale-overlay-solid,var(--dss-whale-menu-heading));border-radius:0;`
  },
  {
    part: 'menu.frame',
    css: `box-shadow:var(--dss-whale-panel-inner),var(--dss-whale-elevation-stroke),var(--dss-whale-menu-outer);
    &::after {${cornerMarks(11, 11, 2)}opacity:.9;}`
  },
  {
    part: 'menu.frame.child',
    css: `box-shadow:var(--dss-whale-panel-inner),var(--dss-whale-elevation-stroke),var(--dss-whale-shadow-2);
    &::after {${cornerMarks(6, 6, 2)}opacity:.66;}`
  },
  { part: 'menu.viewport', css: 'scrollbar-width:none;' },
  { part: 'menu.viewport.scrollbar', css: 'display:none; width:0; height:0;' },
  { part: 'menu.item', css: 'position:relative; padding-top:5px;' },
  { part: 'menu.item.idle', css: 'background-color:transparent;' },
  { part: 'menu.item.hover', css: 'background-color:var(--dss-whale-control-hover); color:var(--dss-whale-host-ink);' },
  { part: 'menu.item.pressed', css: 'background-color:var(--dss-whale-control-pressed);' },
  { part: 'menu.item.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  { part: 'menu.item.icon', css: 'color:var(--dss-whale-host-secondary);' },
  { part: 'menu.item.danger', css: 'color:var(--dss-whale-danger-text);' },
  { part: 'menu.item.danger.hot', css: 'background-color:var(--dss-whale-danger-hover);&:active{background-color:var(--dss-whale-danger-pressed);}' },
  { part: 'menu.item.disabled', css: 'background-color:transparent;color:var(--dss-whale-disabled-text);opacity:1;' },
  { part: 'menu.item.selected.fill', css: 'background-color:var(--dss-whale-control-selected);box-shadow:inset 0 -1px var(--dss-whale-line);' },
  { part: 'menu.item.selected.check', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'menu.item.focus', css: 'outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;' },
  { part: 'menu.item.pointer', css: 'transform:none;' },

  // 轨道保留原生命中宽度，滑块只在外沿绘制。每个滚动口重置颜色，避免嵌套区域跟随父层亮起。
  {
    part: 'scrollbar.standard',
    css: `@supports selector(::-webkit-scrollbar) { scrollbar-width:auto; scrollbar-color:auto; }
    @supports not selector(::-webkit-scrollbar) {
      scrollbar-color:var(--dss-whale-scroll-ink) transparent;
      &[data-dss-whale-rail] {scrollbar-color:var(--dss-whale-scroll-hover) transparent;}
    }`
  },
  {
    part: 'scrollbar.viewport',
    css: `--dss-whale-scroll-ink:transparent;
    --dss-whale-scroll-x:var(--dss-whale-scroll-ink); --dss-whale-scroll-y:var(--dss-whale-scroll-ink);
    &[data-dss-whale-scrolling] {--dss-whale-scroll-ink:var(--dss-whale-scroll-thumb);}
    &[data-dss-whale-rail="x"] {--dss-whale-scroll-x:var(--dss-whale-scroll-hover);}
    &[data-dss-whale-rail="y"] {--dss-whale-scroll-y:var(--dss-whale-scroll-hover);}`
  },
  { part: 'scrollbar.size', css: 'width:var(--dss-whale-rail-size); height:var(--dss-whale-rail-size);' },
  { part: 'scrollbar.rail', css: 'background:transparent;' },
  { part: 'scrollbar.track', css: 'background:transparent;' },
  { part: 'scrollbar.corner', css: 'background:transparent;' },
  { part: 'scrollbar.thumb', css: 'border:0;border-radius:0;box-shadow:none;background:transparent right bottom no-repeat;' },
  { part: 'scrollbar.thumb.x', css: 'background-image:linear-gradient(var(--dss-whale-scroll-x) 0 0);background-size:100% var(--dss-whale-rail-size);' },
  { part: 'scrollbar.thumb.y', css: 'background-image:linear-gradient(var(--dss-whale-scroll-y) 0 0);background-size:var(--dss-whale-rail-size) 100%;' },
  { part: 'scrollbar.thumb.hover', css: 'background-image:linear-gradient(var(--dss-whale-scroll-hover) 0 0);' },
  { part: 'scrollbar.thumb.active', css: 'background-image:linear-gradient(var(--dss-whale-scroll-active) 0 0);' },

  // 账户通知保留后层的投影和位移。只有前层显示正文、图标和关闭操作。
  {
    part: 'account.notice',
    css: `${whaleFloatPlane}background-color:var(--dss-whale-menu-lite);border-radius:var(--dss-whale-radius-panel);box-shadow:var(--dss-whale-elevation-panel);`
  },
  { part: 'account.notice.covered', css: 'visibility:hidden;' },
  { part: 'limits.depth-label', css: 'box-sizing:border-box;inline-size:32px;padding-inline:8px;text-align:center;' },
  { part: 'limits.depth-value', css: 'padding-inline-start:10px;' },

  // C3334–3338、C3382–3398：标准确认板与非输入栏主按钮。保留可用性、焦点和禁用弱化。
  { part: 'modal.panel', css: whaleOverlayPanel },
  // 首启、预览版说明与快捷键的内容区自带底距。取消这三类外壳的整板淡入，仅播放外框入场。
  { part: 'modal.content-inset', css: 'padding-block-end:0;animation-name:none;' },
  // 这两种确认框只撤销整板淡入，正文和底栏继续使用宿主的原始间距。
  { part: 'modal.confirmation', css: 'animation-name:none;' },
  { part: 'modal.plane', css: whaleModalPlane() },
  { part: 'modal.frame', css: `&::before {${cornerMarks(17, 16, 4)}opacity:.9;}` },
  // 在宿主给定的 30px 下移位置上旋转，避免覆盖原生定位。
  { part: 'modal.shortcut-plane', css: whaleModalPlane('translateY(30px)') },
  { part: 'modal.panel', when: 'lite', css: whaleSolidOverlaySurface },
  {
    part: 'button.primary.outline',
    css: '--dss-whale-button-ink:var(--dss-whale-accent-text);--dss-whale-button-edge:78%;--dss-whale-button-stud:100%;'
  },
  {
    part: 'button.danger.label',
    css: '--dss-whale-button-ink:var(--dss-whale-danger-text);--dss-whale-button-edge:64%;--dss-whale-button-stud:100%;'
  },
  {
    part: 'button.disabled',
    css: `opacity:1;cursor:not-allowed;color:var(--dss-whale-disabled-text);box-shadow:none;transition:none;
    border-color:color-mix(in srgb,var(--dss-whale-button-tone) 15%,transparent);
    background:color-mix(in srgb,var(--dss-whale-button-tone) 3%,var(--dss-whale-disabled-surface));`
  },
  {
    part: 'button.studs',
    css: `background-image:${studCorners.map(() => stud).join(',')}; background-position:${studCorners.join(',')};
    background-size:3px 3px; background-repeat:no-repeat;`
  },
  { part: 'button.studs.focus', css: 'outline:2px solid var(--dss-whale-focus-ink); outline-offset:-2px;' },

  // C2211–2218、C3399–3417：真搜索用点与模型设置密钥输入；不改值、显隐或键盘事件。
  { part: 'search.field', css: whaleTextField },
  { part: 'search.native-clear', css: 'padding-right:8px;' },
  { part: 'credential.frame', css: 'position:relative;' },
  { part: 'credential.field', css: 'max-width:none; padding-right:40px;' },
  {
    part: 'credential.reveal',
    css: 'position:absolute; inset:1px 1px 1px auto; display:inline-flex; align-items:center; justify-content:center; height:auto;'
  },

  // C1178–1219、C2462–2592、C2713–2729：仅匹配已有结构的外层行／操作，不给子开关再画线。
  { part: 'form.action', css: 'position:relative;' },
  { part: 'form.action.hover', css: 'background-color:var(--dss-whale-button-hover,var(--dss-whale-control-hover));' },
  { part: 'form.action.press', css: 'background-color:var(--dss-whale-button-pressed,var(--dss-whale-control-pressed));' },
  { part: 'form.row.idle', css: plate },
  { part: 'form.row.corners', css: `content:""; position:absolute; inset:0; pointer-events:none; background:${whaleStuds};` }
]
