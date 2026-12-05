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
import { exploreWhaleColors, whaleModalPlane } from './explore-whale.ts'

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

// C6–148：亮／暗为两份独立设计值。公开主题、用户强调色与背景效果各有自己的所有者。
const palette = {
  'layer-2': [exploreWhaleColors.layer2.light, exploreWhaleColors.layer2.dark],
  'layer-3': ['rgb(234 236 239 / 48%)', 'rgb(44 46 52 / 42%)'],
  'edge-3': ['rgb(20 22 26 / 24%)', 'rgb(255 255 255 / 18%)'],
  'edge-4': ['rgb(20 22 26 / 32%)', 'rgb(255 255 255 / 24%)'],
  'input-major': ['rgb(255 255 255 / 62%)', 'rgb(31 33 38 / 55%)'],
  bubble: ['rgb(232 234 238 / 56%)', 'rgb(42 44 50 / 50%)'],
  'bubble-highlight': [tint(14), tint(20)],
  menu: ['rgb(255 255 255 / 93%)', 'rgb(20 21 25 / 90%)'],
  'menu-lite': ['#ffffff', '#141519'],
  tip: ['rgb(250 250 251 / 97%)', 'rgb(28 29 34 / 95%)'],
  selector: ['rgb(240 241 244 / 80%)', 'rgb(47 49 55 / 78%)'],
  'nav-active': [tint(12), tint(18)],
  'nav-active-accent': [tint(20), tint(26)],
  hover: ['rgb(20 22 26 / 5%)', 'rgb(255 255 255 / 6%)'],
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
  'scroll-thumb': ['color-mix(in srgb,var(--dss-whale-focus-ink) 94%,#000)', 'color-mix(in srgb,var(--dss-whale-focus-ink) 94%,#fff)'],
  'scroll-hover': ['color-mix(in srgb,var(--dss-whale-focus-ink) 88%,#000)', 'color-mix(in srgb,var(--dss-whale-focus-ink) 88%,#fff)'],
  'scroll-active': ['color-mix(in srgb,var(--dss-whale-focus-ink) 78%,#000)', 'color-mix(in srgb,var(--dss-whale-focus-ink) 78%,#fff)'],
  toast: ['rgb(255 255 255 / 97%)', 'rgb(24 25 29 / 96%)'],
  'toast-text': ['#12141a', '#e9ebef'],
  tooltip: ['rgb(24 26 30 / 92%)', 'rgb(38 40 46 / 96%)'],
  'tooltip-key': ['rgb(255 255 255 / 14%)', 'rgb(255 255 255 / 12%)'],
  'turn-trigger': ['rgb(255 255 255 / 72%)', 'rgb(28 29 34 / 72%)'],
  'turn-trigger-hover': ['rgb(255 255 255 / 86%)', 'rgb(34 36 41 / 82%)'],
  'elevation-ink': ['rgb(20 22 26 / 12%)', 'rgb(255 255 255 / 10%)'],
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

const ease = 'cubic-bezier(.22,.88,.24,1)'
const topLine = `content:""; position:absolute; pointer-events:none; top:0; left:0; right:0; height:2px;
  background:var(--dss-whale-line); opacity:0; transform-origin:left center;`
const draw = `animation:dss-whale-draw 200ms ${ease} both;`
const plate = 'background:rgb(255 255 255 / 5%); border-radius:2px;'
const studInk = 'color-mix(in srgb,var(--dss-whale-stud-ink,var(--dsw-alias-label-secondary,var(--dss-whale-host-secondary,currentColor))) 45%,transparent)'

const stud = `linear-gradient(${studInk},${studInk})`
const studCorners = ['left', 'right'].flatMap((x) => ['top', 'bottom'].map((y) => `${x} 3px ${y} 3px`))

/** 侧栏基准：3px 方钉、离边 3px；可与底漆、顶线一起绘制，不占用伪元素。 */
export const whaleStuds = studCorners.map((p) => `${stud} ${p} / 3px 3px no-repeat`).join(',')

/** 旧操作终端的基础材质与通用控件终态；部位名称可单独绑定，CSS 仅含声明。 */
export const whalePrimitiveRules: readonly SurfaceRule[] = [
  { part: 'progress.grid', css: 'block-size:4px;border-radius:0;mask-image:repeating-linear-gradient(90deg,#000 0 4px,transparent 4px 6px);' },
  { part: 'progress.breakdown', css: 'gap:0;& > * {min-inline-size:0;border-radius:0;}' },
  {
    part: 'material.palette',
    css: `--dss-whale-focus:var(--dss-whale-focus-ink); --dss-whale-button-dim:${tint(35)};
    --dss-whale-radius-panel:4px; --dss-whale-radius-xl:6px; --dss-whale-radius-lg:6px;
    --dss-whale-radius-md:4px; --dss-whale-radius-sm:3px; --dss-whale-radius-xs:2px;
    --dss-whale-stroke-size:.5px; --dss-whale-elevation-stroke:0 0 0 var(--dss-whale-stroke-size) var(--dss-whale-elevation-ink);
    --dss-whale-menu-filter:blur(14px) saturate(115%); --dss-whale-rail-size:9px;`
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
  { part: 'material.palette', when: 'dark', css: '--dss-whale-tertiary:#7c828b;' },
  { part: 'typography.prose', css: 'text-shadow:var(--dss-whale-text-shadow);' },
  { part: 'typography.monospace', css: 'text-shadow:none;' }, // C1434–1441

  // C717–738、C565–606、C2411–2459、C2593–2635。只放大内容，命中行和子菜单锚点不动。
  { part: 'menu.surface', css: 'background:var(--dss-whale-menu);' },
  { part: 'menu.surface', when: 'lite', css: 'background:var(--dss-whale-menu-lite);backdrop-filter:none;' },
  { part: 'menu.group.heading', css: 'color:var(--dss-whale-muted);' },
  { part: 'menu.group.stuck', css: 'background-color:var(--dss-whale-menu-heading);border-radius:var(--dss-whale-radius-xs);' },
  { part: 'menu.viewport', css: 'scrollbar-width:none;' },
  { part: 'menu.viewport.scrollbar', css: 'display:none; width:0; height:0;' },
  { part: 'menu.item', css: 'position:relative; padding-top:5px;' },
  { part: 'menu.item.idle', css: plate },
  { part: 'menu.item.hover', css: 'background:rgb(255 255 255 / 8%); color:var(--dss-whale-host-ink);' },
  { part: 'menu.item.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  { part: 'menu.item.icon', css: 'color:var(--dss-whale-host-secondary);' },
  { part: 'menu.item.danger', css: 'color:var(--dss-whale-host-danger);' },
  { part: 'menu.item.danger.hot', css: 'background-color:color-mix(in srgb,var(--dss-whale-host-danger) 10%,transparent);' },
  { part: 'menu.item.disabled', css: 'background-color:transparent;color:var(--dss-whale-host-secondary);' },
  { part: 'menu.item.selected.fill', css: 'background-color:var(--dss-whale-selection);box-shadow:inset 0 -1px var(--dss-whale-line);' },
  { part: 'menu.item.selected.check', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'menu.item.focus', css: 'outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;' },
  { part: 'menu.item.pointer', css: 'transform:none;' },
  { part: 'menu.item', when: 'motion', css: 'transition:color 150ms ease, background-color 150ms ease;' },
  { part: 'menu.item.content', when: 'motion', css: `transform-origin:left center; transition:transform 150ms ${ease};` },
  { part: 'menu.item.content.hover', when: 'motion', css: 'transform:scale(1.03);' },
  { part: 'menu.item.marker', css: `${topLine} height:1px;` },
  { part: 'menu.item.marker', when: 'motion', css: 'transition:opacity 120ms ease;' },
  { part: 'menu.item.marker.hover', css: 'opacity:1;' },
  { part: 'menu.item.marker.hover', when: 'motion', css: draw },

  // 不给标准路径套透明空闲态：浏览器的浮动轨道没有可测的 DOM 命中区。
  {
    part: 'scrollbar.standard',
    css: `@supports selector(::-webkit-scrollbar) { scrollbar-width:auto; scrollbar-color:auto; }
    @supports not selector(::-webkit-scrollbar) { scrollbar-color:var(--dss-whale-scroll-thumb) transparent; }`
  },
  { part: 'scrollbar.viewport', css: `--dss-whale-scroll-x:var(--dss-whale-scroll-idle,100%); --dss-whale-scroll-y:var(--dss-whale-scroll-idle,100%);` },
  { part: 'scrollbar.size', css: 'width:var(--dss-whale-rail-size); height:var(--dss-whale-rail-size);' },
  { part: 'scrollbar.rail', css: 'background:transparent;' },
  { part: 'scrollbar.track', css: 'background:transparent;' },
  { part: 'scrollbar.corner', css: 'background:transparent;' },
  { part: 'scrollbar.thumb', css: 'border-radius:0;background-color:var(--dss-whale-scroll-thumb);' },
  ...(['x', 'y'] as const).map((axis) => ({
    part: `scrollbar.thumb.${axis}`,
    css: `border-radius:0; background-color:var(--dss-whale-scroll-thumb);
    background-color:color-mix(in srgb,var(--dss-whale-scroll-thumb) var(--dss-whale-scroll-${axis}),transparent);`
  })),
  { part: 'scrollbar.thumb.hover', css: 'background-color:var(--dss-whale-scroll-hover);' },
  { part: 'scrollbar.thumb.active', css: 'background-color:var(--dss-whale-scroll-active);' },

  // C3334–3338、C3382–3398：标准确认板与非输入栏主按钮。保留可用性、焦点和禁用弱化。
  { part: 'modal.panel', css: 'background:var(--dss-whale-menu); backdrop-filter:blur(14px);' },
  { part: 'modal.plane', css: whaleModalPlane() },
  { part: 'modal.shortcut-plane', css: whaleModalPlane('translateY(30px)') },
  { part: 'modal.panel', when: 'lite', css: 'background:var(--dss-whale-menu-lite);backdrop-filter:none;' },
  {
    part: 'button.primary.outline',
    css: `background:transparent; border-color:transparent; color:var(--dss-whale-button-ink,var(--dss-whale-accent-text));
    box-shadow:inset 0 0 0 var(--dss-whale-button-width,.5px) var(--dss-whale-button-edge,var(--dss-whale-edge-3));`
  },
  { part: 'button.primary.outline.hover', css: 'background:var(--dss-whale-hover); color:var(--dss-whale-button-ink,var(--dss-whale-accent-text));' },
  { part: 'button.danger.label', css: '--dss-whale-button-ink:var(--dss-whale-host-danger); color:var(--dss-whale-button-ink);' },
  {
    part: 'button.studs',
    css: `background-image:${studCorners.map(() => stud).join(',')}; background-position:${studCorners.join(',')};
    background-size:3px 3px; background-repeat:no-repeat;`
  },
  { part: 'button.studs.focus', css: 'outline:var(--dsw-focus-ring-width,2px) solid var(--dss-whale-focus); outline-offset:2px;' },

  // C2211–2218、C3399–3417：真搜索用点与模型设置密钥输入；不改值、显隐或键盘事件。
  { part: 'search.field', css: 'background:rgb(255 255 255 / 5%); border:.5px solid rgb(255 255 255 / 12%); border-radius:2px; box-shadow:none;' },
  { part: 'search.native-clear', css: 'padding-right:8px;' },
  { part: 'credential.frame', css: 'position:relative;' },
  { part: 'credential.field', css: 'max-width:none; padding-right:40px;' },
  {
    part: 'credential.reveal',
    css: 'position:absolute; inset:1px 1px 1px auto; display:inline-flex; align-items:center; justify-content:center; height:auto;'
  },

  // C1178–1219、C2462–2592、C2713–2729：仅匹配已有结构的外层行／操作，不给子开关再画线。
  { part: 'form.action', css: 'position:relative;' },
  { part: 'form.action.marker', css: topLine },
  { part: 'form.action.marker', when: 'motion', css: 'transition:opacity 120ms ease;' },
  { part: 'form.action.marker.hover', css: 'opacity:1;' },
  { part: 'form.action.marker.hover', when: 'motion', css: draw },
  {
    part: 'form.action.lift',
    when: 'motion',
    css: `transform-origin:left center; transition:transform 150ms ${ease}, color 150ms ease, background-color 150ms ease;`
  },
  { part: 'form.action.lift.hover', when: 'motion', css: 'transform:scale(1.012);' },
  { part: 'form.action.press', when: 'motion', css: 'transform:scale(.995); transition-duration:90ms;' },
  { part: 'form.row.idle', css: plate },
  { part: 'form.row.corners', css: `content:""; position:absolute; inset:0; pointer-events:none; background:${whaleStuds};` },
  {
    part: 'page.action.hover',
    css: `background-image:linear-gradient(var(--dss-whale-line) 0 0); background-size:100% 1px;
    background-position:0 0; background-repeat:no-repeat;`
  },
  { part: 'page.action.hover', when: 'motion', css: `animation:dss-whale-page-line 200ms ${ease} both;` }
]
