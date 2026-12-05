/*!
 * Exterior materials adapted from DSS-Operation-UI, MIT.
 * Copyright (c) 2026 Paper Skin contributors
 * Copyright (c) 2026 Yuu (Akashyc) (DSS-Operation-UI changes)
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
 * and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
 * THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import { type SurfaceRule } from '../../ui/component-surfaces.ts'
import { whaleStuds } from './whale-primitives.ts'

const ink = 'var(--dsw-alias-label-primary)'
const muted = 'var(--dsw-alias-label-secondary)'
const plate = 'var(--dsw-specific-sidebar-fill)'
const line = 'var(--dss-whale-line)'
const edge = 'var(--dsw-alias-border-l1)'
const opacityWash = 'rgb(255 255 255 / .05)'
const popShadow = 'var(--dss-whale-elevation-panel, 0 6px 16px rgb(0 0 0 / .22))'
const grad = (color: string) => `linear-gradient(${color},${color})`
const corners = ['left', 'right'].flatMap((x) => ['top', 'bottom'].map((y) => `${x} 6px ${y} 6px`))
const ticks = corners.flatMap((p) => ['18px 1px', '1px 18px'].map((size) => `${grad('var(--dss-whale-bracket)')} ${p}/${size} no-repeat`)).join(',')
const nodes = corners.map((p) => `radial-gradient(circle,var(--dss-whale-node) 0 1.2px,transparent 1.9px) ${p}/4px 4px no-repeat`).join(',')
// 方钉在顶线之上；顶线两端留出方钉宽度和空隙，不占宿主树行的拖放伪元素。
const rowPaint = (studs: boolean, inset: number) =>
  `${grad(line)} ${studs ? `${inset}px 0/max(0px,calc(var(--dss-whale-bar-width,0%) - ${2 * inset}px))` : 'left top/var(--dss-whale-bar-width,0%)'} var(--dss-whale-bar-height,2px) no-repeat`
const rowSurface = (studs: boolean, inset = 7) =>
  `background:${studs ? `${whaleStuds},` : ''}${rowPaint(studs, inset)},var(--dss-whale-row-fill,${opacityWash});border-radius:2px;`
const row = (height: number, studs: boolean, inset?: number) => `--dss-whale-bar-width:0%;--dss-whale-bar-height:${height}px;${rowSurface(studs, inset)}`
const rowHover = `--dss-whale-bar-width:100%;--dss-whale-row-fill:rgb(255 255 255 / .13);color:${ink};`
const rowActive = `--dss-whale-bar-width:100%;--dss-whale-row-fill:rgb(255 255 255 / .10);color:${ink};box-shadow:none;`
const rowMotion = 'transition:background-size 200ms cubic-bezier(.22,.88,.24,1),background-color 150ms ease,color 150ms ease,scale 150ms ease;'
const shellShape = `border:0;border-radius:4px;box-shadow:${popShadow};`
const leftHinge = 'transform:perspective(1000px) rotateY(var(--dss-whale-tilt-l,7deg));transform-origin:var(--dss-whale-face-axis,100% 50%);'
const rightHinge = 'transform:perspective(1000px) rotateY(calc(-1 * var(--dss-whale-tilt-r,7deg)));transform-origin:var(--dss-whale-face-axis,0% 50%);'
const dockBounds = 'left:auto;right:0;width:var(--dss-whale-dock-span,100%);'
const noBlur = 'backdrop-filter:none;-webkit-backdrop-filter:none;'
const rule = (part: string, css: string, when?: SurfaceRule['when']): SurfaceRule => (when ? { part, css, when } : { part, css })

/** 鲸影外壳、列表、停靠与设置材质；几何量只读已挂载场景的实际列宽。 */
export const whaleShellRules: readonly SurfaceRule[] = [
  rule(
    'shell.palette',
    '--dss-whale-main-sheet:rgb(255 255 255 / .45);--dss-whale-bracket:rgb(20 22 26 / .22);--dss-whale-node:rgb(20 22 26 / .38);--dss-whale-scrim:radial-gradient(130% 120% at 50% 0%,rgb(255 255 255 / .06),rgb(226 229 234 / .22));',
    'light'
  ),
  rule(
    'shell.palette',
    '--dss-whale-main-sheet:rgb(16 17 20 / .50);--dss-whale-bracket:rgb(255 255 255 / .18);--dss-whale-node:rgb(255 255 255 / .30);--dss-whale-scrim:radial-gradient(130% 120% at 50% 0%,rgb(10 11 14 / .12),rgb(5 6 8 / .34));',
    'dark'
  ),
  rule('shell.frame', 'background:var(--dss-whale-scrim) transparent;box-sizing:border-box;'),
  rule(
    'shell.frame-wide',
    'row-gap:0;column-gap:8px;padding:calc(24px + var(--dss-whale-caption,0px)) var(--dss-whale-room-r,8px) 24px var(--dss-whale-room-l,8px);'
  ),
  rule('shell.caption-inset', '--dss-whale-caption:var(--dsh-windows-titlebar-height,0px);'),
  rule('shell.caption-band', 'background:transparent;'),
  rule('shell.instant-tracks', 'transition:none;'),
  // 绝对定位的 grid 列末线不能用 auto（会取外框 padding 边）；右柄从右列末线扣实际面板宽。
  rule('shell.left-handle', 'grid-column:1 / 2;left:100% !important;'),
  rule('shell.right-handle', 'grid-column:3 / 4;left:calc(100% - var(--dss-whale-dock-span,100%)) !important;'),
  rule('shell.sidebar-paint', '--dsw-specific-sidebar-fill:var(--dss-whale-tile);'),
  rule('shell.left', `position:relative;${shellShape}background:${plate};`),
  rule('shell.left-tilt', leftHinge),
  // 只为稳定展开的外列和品牌行保留绘制余量，内部滚动口仍用原裁切。
  rule('shell.left-projection-clip', '@supports (overflow:clip) and (overflow-clip-margin:24px) {overflow:clip;overflow-clip-margin:24px;}'),
  // 品牌按钮不动，只让内部图文能画出投影；长字标仍在文字盒内裁切。
  rule('shell.left-brand-clip', 'overflow:visible;'),
  rule('shell.left-brand-name-clip', 'overflow:hidden;'),
  // 第一格的独立背板先于同格的宿主列绘制；原列继续裁剪滚动内容，但不会裁掉外侧角。
  rule(
    'shell.left-sheet',
    `content:"";grid-area:1 / 1;order:-1;pointer-events:none;min-width:0;min-height:0;${shellShape}${leftHinge}background:${ticks},${nodes},${plate};`
  ),
  rule('shell.left-track', 'position:relative;background:transparent;border-right:0;'),
  rule('shell.left-inner', 'background:transparent;'),
  rule('shell.left-toggle', 'position:static;flex:none;'),
  rule('shell.center', `position:relative;${shellShape}background:var(--dss-whale-main-sheet);${noBlur}`),
  rule('shell.corner-marks', `content:"";position:absolute;inset:0;pointer-events:none;background:${ticks},${nodes};`),
  // 右框的后板与前沿分绘，实心内容不会埋掉刻线；不让任一装饰成为 fixed 浮窗的祖先。
  rule('shell.right', 'background:transparent;'),
  rule(
    'shell.right-sheet',
    `content:"";position:absolute;inset:0;${dockBounds}pointer-events:none;border-radius:4px;background:${plate};box-shadow:inset 0 1px rgb(255 255 255 / .06),0 6px 16px rgb(0 0 0 / .32);${rightHinge}`
  ),
  rule(
    'shell.right-rim',
    `content:"";position:absolute;inset:0;${dockBounds}pointer-events:none;z-index:11;border-radius:4px;background:${ticks};${rightHinge}`
  ),
  // 图文使用和背板相同的投影；铰链坐标已换算到各自的布局盒，不额外缩放正文。
  rule('shell.right-face', rightHinge),
  rule('shell.right-label', rightHinge),
  rule('shell.dock-clear', 'background:transparent;border-color:transparent;'),
  rule('shell.dock-panel', `background:${plate};border-color:transparent;box-shadow:inset 0 0 0 .5px ${edge},${popShadow};`),
  rule('shell.bottom-band', `background:var(--dss-whale-layer-2);box-shadow:inset 0 .5px ${edge};`),
  rule('shell.separator', `box-shadow:inset 0 -.5px ${edge};border-color:transparent;`),
  rule('shell.icon-button', `background-color:transparent;color:${muted};box-shadow:inset 0 0 0 .5px ${edge};`),
  rule('shell.icon-button-float', `background-color:var(--dss-whale-menu);color:${ink};box-shadow:inset 0 0 0 .5px ${edge},${popShadow};`),
  rule('shell.icon-button-hover', `background-color:var(--dss-whale-hover);color:${ink};`),
  rule('shell.icon-button-pressed', `background-color:var(--dss-whale-nav-active);color:var(--dss-whale-accent-text);box-shadow:inset 0 -2px ${line};`),
  rule('shell.notice-error', 'color:var(--dss-whale-host-danger);'),
  rule('shell.notice-panel', `background-color:var(--dss-whale-toast);color:var(--dss-whale-toast-text);border-color:${edge};box-shadow:${popShadow};`),
  rule('dock.divider', `--dsw-alias-border-l4:${edge};--dsw-alias-label-caption:${line};`),
  rule('dock.drop-scrim', 'background-color:color-mix(in srgb,var(--dss-whale-menu) 72%,transparent);'),
  rule('dock.drop-scrim', noBlur, 'lite'),
  rule('dock.drop-card', 'color:var(--dss-whale-host-secondary);border-color:var(--dss-whale-edge-3);border-radius:var(--dss-whale-radius-panel);'),
  rule('dock.drop-active', `color:var(--dss-whale-accent-text);background-color:var(--dss-whale-nav-active);border-color:${line};`),
  rule('dock.guide-watermark', 'color:var(--dss-whale-edge-3);'),
  rule('dock.inline-field', 'border-color:var(--dss-whale-edge-3);'),
  rule('panel.artifact', `background:${whaleStuds},var(--dss-whale-layer-2);border-color:var(--dss-whale-edge-3);color:var(--dss-whale-host-ink);`),
  rule('panel.artifact.hover', 'background-color:var(--dss-whale-hover);border-color:var(--dss-whale-line);'),
  rule('panel.artifact.glyph', 'background-color:var(--dss-whale-layer-3);border-color:var(--dss-whale-edge-3);color:var(--dss-whale-accent-text);'),
  rule('panel.artifact.header', 'background-color:var(--dss-whale-layer-3);'),
  rule('panel.artifact.header.hover', 'background-color:var(--dss-whale-hover);'),
  rule('panel.diff.add', '--diff-marker:var(--dss-whale-host-success);--diff-gutter-fill:color-mix(in srgb,var(--diff-marker) 18%,transparent);'),
  rule('panel.diff.delete', '--diff-marker:var(--dss-whale-host-danger);--diff-gutter-fill:color-mix(in srgb,var(--diff-marker) 18%,transparent);'),
  rule('preview.viewport', 'background-color:var(--dss-whale-layer-2);'),
  rule('preview.metadata', `background-color:var(--dss-whale-layer-2);border-color:${edge};`),
  rule('preview.line-target', `background-color:var(--dss-whale-nav-active);box-shadow:inset 2px 0 ${line};`),
  rule('preview.image-error', `background-color:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dss-whale-host-danger);border-color:currentColor;`),
  rule('preview.image-error-hover', 'background-color:color-mix(in srgb,currentColor 16%,var(--dss-whale-layer-2));'),
  rule(
    'shell.fullscreen-sheet',
    'background:rgb(15 16 19 / .90);color:rgb(248 250 255 / .98);--dsw-alias-label-primary:rgb(248 250 255 / .98);--dsw-alias-label-secondary:rgb(232 238 246 / .82);box-shadow:0 12px 34px rgb(0 0 0 / .35);backdrop-filter:blur(8px) saturate(108%);'
  ),
  rule('shell.fullscreen-sheet', noBlur, 'lite'),
  rule(
    'shell.moving-edge',
    `content:"";position:absolute;inset-block:0;width:2px;pointer-events:none;opacity:0;background:linear-gradient(90deg,transparent,rgb(255 255 255 / .55));box-shadow:0 0 26px color-mix(in srgb,var(--dss-whale-accent) 30%,transparent);`
  ),
  rule('shell.moving-edge', 'transition:opacity 200ms ease;', 'motion'),
  rule('shell.left-edge', 'right:0;'),
  rule('shell.right-edge', 'left:0;z-index:11;background:linear-gradient(270deg,transparent,rgb(255 255 255 / .55));'),
  rule('shell.edge-lit', 'opacity:1;', 'motion'),
  rule('shell.brand-mark', 'color:var(--dss-whale-accent);flex:none;animation:none !important;'),
  rule('shell.brand-tail', 'transform-box:view-box;transform-origin:43% 86%;animation:dss-whale-brand-sway 8s ease-in-out infinite;', 'motion'),
  rule('shell.brand-name', 'font-weight:600;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'),
  rule(
    'shell.workspace',
    `min-height:26px;border-bottom:.5px solid var(--dss-whale-edge-3);background:transparent;color:${muted};font-size:11px;letter-spacing:.08em;text-transform:uppercase;`
  ),
  rule('shell.workspace-rail', 'margin:2px;letter-spacing:.02em;text-transform:none;border-bottom:0;'),
  rule('shell.session', `${row(3, true, 11)}min-height:32px;--dss-whale-row-fill:rgb(255 255 255 / .06);box-shadow:inset 0 0 0 .5px rgb(255 255 255 / .05);`),
  rule('shell.navigation', `${row(2, true)}min-height:30px;`),
  rule('shell.new-session', `${row(2, true)}border-radius:0;color:${ink};box-shadow:inset 0 0 0 .5px rgb(255 255 255 / .06);`),
  rule('shell.account', row(2, true)),
  // 原生按钮保留 hover、焦点和命中；只有装饰继承状态变量并进入透视面。
  rule('shell.footer-more', 'position:relative;isolation:isolate;background:none;'),
  rule('shell.footer-more-plate', `content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;${rowSurface(true)}${leftHinge}`),
  rule('shell.footer-more-plate', rowMotion, 'motion'),
  rule('shell.footer-more-copy', `pointer-events:none;transform-box:border-box;${leftHinge}`),
  rule('shell.account-anchor', 'anchor-name:--dss-whale-account-column;'),
  rule(
    'overlay.account-menu',
    `left:calc(anchor(--dss-whale-account-column right) + 8px);bottom:max(12px,calc(anchor(--dss-whale-account-column bottom) + 8px));align-self:end;border-top:.5px solid var(--dsw-alias-border-l2);border-radius:3px;padding:8px;background:${plate};box-shadow:${popShadow};`
  ),
  rule('overlay.account-marks', `content:"";position:absolute;inset:4px;pointer-events:none;background:${ticks.replaceAll('18px', '11px')};`),
  rule('shell.search', `background:rgb(255 255 255 / .05);border:.5px solid rgb(255 255 255 / .12);border-radius:2px;box-shadow:none;color:${ink};`),
  rule('shell.row-hover', rowHover),
  rule('shell.row-current', rowActive),
  rule('shell.row-motion', rowMotion, 'motion'),
  rule('shell.session-flash', 'animation:dss-whale-session-flash 320ms ease-out;', 'motion'),
  rule('shell.brand-idle', 'animation-play-state:paused;', 'motion'),
  rule('shell.hover-lift', 'scale:1.012;transform-origin:left center;', 'motion'),
  rule('shell.row-glyph', 'scale:1.06;transition:scale 150ms ease;', 'motion'),
  rule('shell.dock-content-in', 'animation:dss-whale-content-in 200ms cubic-bezier(.22,.88,.24,1);', 'motion'),
  rule('overlay.dock-float', `background:var(--dss-whale-menu);color:${ink};border:.5px solid var(--dss-whale-edge-3);border-radius:4px;`),
  rule('overlay.dock-float-active', 'border-color:var(--dss-whale-line);'),
  rule('settings.mask', `background:rgb(4 5 7 / .22);${noBlur}`),
  rule(
    'settings.panel',
    `background:linear-gradient(180deg,rgb(255 255 255 / .035),transparent 42%),rgb(12 14 20 / .90);backdrop-filter:blur(12px) saturate(110%);transform:perspective(1000px) rotateY(-6.5deg) rotateX(1.6deg);transform-origin:50% 45%;box-shadow:inset 1px 0 rgb(255 255 255 / .10),inset -1px 0 rgb(0 0 0 / .35),inset 0 1px rgb(255 255 255 / .14),0 0 0 1px rgb(255 255 255 / .14),0 10px 26px rgb(0 0 0 / .34),0 34px 72px rgb(0 0 0 / .30);`
  ),
  rule(
    'settings.panel',
    '--dss-whale-settings-solid:#0c0e14;--dsw-alias-label-primary:rgb(248 250 255 / .98);--dsw-alias-label-secondary:rgb(232 238 246 / .82);--dsw-alias-label-tertiary:rgb(214 222 232 / .74);text-shadow:0 1px 2px rgb(0 0 0 / .65);',
    'dark'
  ),
  rule(
    'settings.panel',
    '--dss-whale-settings-solid:#f6f7fa;background:linear-gradient(180deg,rgb(255 255 255 / .5),transparent 42%),rgb(246 247 250 / .96);text-shadow:none;box-shadow:inset 0 1px rgb(255 255 255 / .90),0 0 0 1px rgb(20 22 26 / .12),0 10px 26px rgb(15 18 24 / .16),0 34px 72px rgb(15 18 24 / .14);',
    'light'
  ),
  // 无法采样后景时只把底漆做实，保留上层高光、棱边和投影，避免正文穿字。
  rule('settings.panel', 'background-color:var(--dss-whale-settings-solid);backdrop-filter:none;-webkit-backdrop-filter:none;', 'lite'),
  rule('settings.solid', 'background-color:var(--dss-whale-settings-solid);'),
  rule('settings.panel', 'transform:none;', 'compact'),
  rule('settings.drawer-panel', 'transform:none;'),
  rule('settings.clear', `background:transparent;${noBlur}`),
  rule('settings.title', 'letter-spacing:.14em;text-transform:uppercase;'),
  rule('settings.header', `box-shadow:inset 3px 0 ${line};padding-inline-start:10px;`),
  rule(
    'settings.nav',
    `${row(3, true)}--dss-whale-row-fill:rgb(255 255 255 / .07);min-height:30px;color:${ink};box-shadow:inset 0 0 0 .5px rgb(255 255 255 / .06);`
  ),
  rule('settings.nav', '--dss-whale-row-fill:rgb(20 22 26 / .04);box-shadow:inset 0 0 0 .5px rgb(20 22 26 / .08);', 'light'),
  rule('settings.nav-label', 'letter-spacing:.05em;'),
  rule(
    'settings.cube',
    `${row(2, false)}border-color:var(--dss-whale-edge-3);
    &[aria-pressed="true"] {border-color:${line};}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:2px;}`
  ),
  rule('settings.choice-hover', rowHover),
  rule('settings.choice-active', rowActive),
  rule('settings.choice-highlight', '--dss-whale-row-fill:rgb(20 22 26 / .08);', 'light'),
  rule('settings.choice-motion', rowMotion, 'motion'),
  rule('shell.unblurred', noBlur),
  rule('shell.unshadowed', 'box-shadow:none;')
]
