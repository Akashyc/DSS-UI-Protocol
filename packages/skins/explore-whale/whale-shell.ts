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
import { whaleActions, whaleModalPlane, whaleProjection } from './explore-whale.ts'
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
// 顶线不占宿主拖放伪元素。会话列表只保留组边界的装饰，独立操作仍有角钉。
const row = (height: number, studs: boolean) => {
  const bar = grad('var(--dss-whale-rest-line,var(--dss-whale-line))')
  const span = studs ? '7px 0/max(0px,calc(var(--dss-whale-bar-width) - 14px))' : 'left top/var(--dss-whale-bar-width)'
  return `--dss-whale-bar-width:0%;background:${studs ? whaleStuds : 'var(--dss-whale-row-marks,none)'},${bar} ${span} ${height}px no-repeat,var(--dss-whale-row-fill,${opacityWash});border-radius:2px;`
}
const rowHover = `--dss-whale-row-fill:var(--dss-whale-control-hover);color:${ink};`
const rowActive = `--dss-whale-bar-width:100%;--dss-whale-row-fill:var(--dss-whale-control-selected);color:${ink};box-shadow:none;`
// 背景上的左右括号避开拖放箭头。上端与 3px 顶线相隔 6px，下端留 7px。
const currentRowFocus = `
  outline-color:transparent;
  --mark:${grad('var(--dss-whale-focus-ink)')};
  --dss-whale-row-marks:
    var(--mark) left 3px top 9px/2px calc(100% - 16px) no-repeat,var(--mark) right 3px top 9px/2px calc(100% - 16px) no-repeat,
    var(--mark) left 3px top 9px/6px 2px no-repeat,var(--mark) left 3px bottom 7px/6px 2px no-repeat,
    var(--mark) right 3px top 9px/6px 2px no-repeat,var(--mark) right 3px bottom 7px/6px 2px no-repeat;`
// 设置项的临时反馈只改变底色，完整顶线留给当前项。
const settingsChoice = `
  color:var(--dss-whale-host-ink,${ink});
  &:active:not(:disabled,[aria-disabled="true"]) {--dss-whale-row-fill:var(--dss-whale-control-pressed);}
  &:is(:disabled,[aria-disabled="true"]) {
    background-color:var(--dss-whale-disabled-surface);color:var(--dss-whale-disabled-text);
    box-shadow:none;opacity:1;cursor:not-allowed;
  }`
const layout = `${whaleActions.layout.durationMs}ms cubic-bezier(${whaleActions.layout.ease.join(',')})`
const shellShape = `border:0;border-radius:4px;box-shadow:${popShadow};`
const sideHinge = (transform: string, origin: string) => `@media (min-width:761px) and (forced-colors:none) and (prefers-reduced-motion:no-preference) {
  transform:${transform};transform-origin:${origin} 50%;
}`
const leftHinge = sideHinge(`skewY(var(--dss-whale-rake-l,${whaleProjection.sideRake}deg))`, '100%')
const rightHinge = sideHinge(
  `perspective(${whaleProjection.depth}px) rotateY(calc(-1 * var(--dss-whale-tilt-r,${whaleProjection.side}deg))) skewY(calc(-1 * var(--dss-whale-rake-r,${whaleProjection.sideRake}deg)))`,
  '0%'
)
const sidePaint = `${shellShape}background:${ticks},${nodes},${plate};`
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
    'row-gap:0;column-gap:8px;padding:calc(6px + var(--dss-whale-caption,0px)) var(--dss-whale-room-r,8px) 8px var(--dss-whale-room-l,8px);'
  ),
  rule('shell.caption-inset', '--dss-whale-caption:var(--dsh-windows-titlebar-height,0px);'),
  rule('shell.caption-band', `background:var(--dss-whale-main-sheet);box-shadow:inset 0 -.5px ${edge};`),
  rule('shell.instant-tracks', 'transition:none;'),
  rule('shell.track-timing', 'transition:none;'),
  rule('shell.track-timing', `transition:grid-template-columns ${layout};`, 'motion'),
  // 抽屉保留宿主的显隐与定位。关闭时等位移结束再隐藏，减少动态时同步切换。
  rule('shell.drawer', 'transition:none;'),
  rule('shell.drawer', `transition:transform ${layout};`, 'motion'),
  rule('shell.drawer-closed', `transition:transform ${layout},visibility 0s linear ${whaleActions.layout.durationMs}ms;`, 'motion'),
  rule('shell.drawer-mask', 'transition:none;'),
  rule('shell.drawer-mask', `transition:opacity ${layout};`, 'motion'),
  // 绝对定位的 grid 列末线不能用 auto（会取外框 padding 边）；右柄从右列末线扣实际面板宽。
  rule('shell.left-handle', 'grid-column:1 / 2;left:100% !important;'),
  rule('shell.right-handle', 'grid-column:3 / 4;left:calc(100% - var(--dss-whale-dock-span,100%)) !important;'),
  rule('shell.sidebar-paint', '--dsw-specific-sidebar-fill:var(--dss-whale-tile);'),
  rule('shell.left', `position:relative;${sidePaint}`),
  rule('shell.sample-width', 'width:100%;min-width:0;'),
  rule('shell.dock-sample-bounds', '--dss-whale-tilt-r:2deg;--dss-whale-rake-r:1deg;'),
  rule('shell.left-plane', leftHinge),
  rule('shell.caption-left-layer', 'isolation:isolate;'),
  rule('shell.caption-left-column', 'background:transparent;'),
  rule(
    'shell.caption-left-face',
    `content:"";position:absolute;grid-area:1/1/2/2;inset:0;z-index:-1;pointer-events:none;border-radius:4px;background:${ticks},${nodes},${plate};`
  ),
  rule('shell.left-face-plane', leftHinge),
  rule('shell.left-content-plane', leftHinge),
  rule('shell.caption-logo-fade', 'opacity:1;transition:none;'),
  rule('shell.caption-brand-fade', 'opacity:0;transition:none;'),
  rule('shell.caption-brand-fade', 'transition:opacity 150ms var(--ds-ease-in-out);', 'motion'),
  rule('shell.lite-content', 'transition:none;animation:none;', 'lite'),
  rule('shell.right-plane', rightHinge),
  rule('shell.left-inner', 'background:transparent;'),
  rule('shell.row-track', 'width:auto;margin-inline:var(--dsh-sidebar-paint-inset,3px);'),
  rule('shell.row-span', 'box-sizing:border-box;width:100%;min-width:0;margin-inline:0;border-inline:0;'),
  rule('shell.row-slot', 'flex:1 1 auto;min-width:0;'),
  rule('shell.brand-track', 'padding-inline:0;'),
  rule(
    'shell.tree-scroll-track',
    'padding-inline:calc(4px + var(--dsh-sidebar-paint-inset,3px)) 0;margin-inline-end:calc(var(--dsh-sidebar-paint-inset,3px) - var(--dss-whale-rail-size,9px));'
  ),
  rule('shell.tree-row-edge', 'border-inline:0;'),
  rule('shell.sample-tree-gutter', '--dsh-session-list-scrollbar-width:var(--dss-whale-rail-size,9px);'),
  rule('shell.row-leading', 'padding-inline-start:var(--dsh-sidebar-row-padding,12px);'),
  rule('shell.rail', 'align-items:center;padding-inline:10px;'),
  rule('shell.rail-group', 'align-self:center;align-items:center;margin-inline:0;'),
  rule('shell.rail-toggle', 'display:grid;place-items:center;position:static;flex:none;width:36px;height:36px;padding:0;'),
  rule('shell.rail-mark', 'display:grid;place-items:center;grid-area:1/1;'),
  rule('shell.rail-icon', 'display:none;grid-area:1/1;'),
  rule('shell.rail-icon-show', 'display:block;'),
  rule('shell.rail-mark-hide', 'display:none;'),
  rule('shell.center', `position:relative;${shellShape}background:var(--dss-whale-main-sheet);${noBlur}`),
  rule('shell.corner-marks', `content:"";position:absolute;inset:0;z-index:8;pointer-events:none;background:${ticks},${nodes};`),
  rule('shell.right', sidePaint),
  rule('shell.right-track', 'background:transparent;'),
  rule('shell.dock-clear', 'background:transparent;border-color:transparent;box-shadow:none;'),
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
  rule('dock.guide-placeholder', 'color:color-mix(in srgb,var(--dss-whale-host-secondary) 78%,transparent);'),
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
  rule('shell.left-edge', 'right:0;'),
  rule('shell.right-edge', 'left:0;z-index:11;background:linear-gradient(270deg,transparent,rgb(255 255 255 / .55));'),
  rule('shell.edge-lit', 'opacity:1;', 'motion'),
  rule('shell.brand-mark', 'color:var(--dss-whale-accent);flex:none;animation:none !important;'),
  rule('shell.brand-tail', 'transform-box:view-box;transform-origin:43% 86%;', 'motion'),
  rule('shell.brand-name', 'font-weight:600;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'),
  rule(
    'shell.workspace',
    `min-height:26px;border-bottom:.5px solid var(--dss-whale-edge-3);background:transparent;color:${muted};font-size:11px;letter-spacing:.08em;text-transform:uppercase;`
  ),
  rule('shell.workspace-rail', 'margin:2px;letter-spacing:.02em;text-transform:none;border-bottom:0;'),
  rule(
    'shell.session',
    `${row(3, false)}min-height:32px;--dss-whale-row-fill:var(--dss-whale-layer-2);
    &[aria-selected="true"]:focus-visible {outline:2px solid transparent;outline-offset:-2px;${currentRowFocus}}`
  ),
  rule('shell.session-title-current', 'font-weight:600;'),
  rule('shell.navigation', `${row(2, true)}min-height:30px;`),
  rule('shell.new-session', `${row(2, true)}border-radius:0;color:${ink};box-shadow:inset 0 0 0 .5px rgb(255 255 255 / .06);`),
  rule('shell.account', row(2, true)),
  rule('shell.account-anchor', 'anchor-name:--dss-whale-account-column;'),
  rule(
    'overlay.account-menu',
    `left:calc(anchor(--dss-whale-account-column right) + 8px);bottom:max(12px,calc(anchor(--dss-whale-account-column bottom) + 8px));align-self:end;border-top:.5px solid var(--dsw-alias-border-l2);border-radius:3px;padding:8px;background:${plate};box-shadow:${popShadow};`
  ),
  rule('overlay.account-marks', `content:"";position:absolute;inset:4px;pointer-events:none;background:${ticks.replaceAll('18px', '11px')};`),
  rule('shell.search', `background:rgb(255 255 255 / .05);border:.5px solid rgb(255 255 255 / .12);border-radius:2px;box-shadow:none;color:${ink};`),
  rule('shell.row-hover', rowHover),
  rule('shell.row-current', rowActive),
  rule('overlay.dock-float', `background:var(--dss-whale-menu);color:${ink};border:.5px solid var(--dss-whale-edge-3);border-radius:4px;`),
  rule('overlay.dock-float-active', 'border-color:var(--dss-whale-line);'),
  rule('settings.mask', `background:rgb(4 5 7 / .22);${noBlur}`),
  rule(
    'settings.panel',
    `background:linear-gradient(180deg,rgb(255 255 255 / .035),transparent 42%),rgb(12 14 20 / .90);backdrop-filter:blur(12px) saturate(110%);box-shadow:inset 1px 0 rgb(255 255 255 / .10),inset -1px 0 rgb(0 0 0 / .35),inset 0 1px rgb(255 255 255 / .14),0 0 0 1px rgb(255 255 255 / .14),0 10px 26px rgb(0 0 0 / .34),0 34px 72px rgb(0 0 0 / .30);`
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
  rule('settings.plane', whaleModalPlane()),
  rule('settings.clear', `background:transparent;${noBlur}`),
  rule('settings.title', 'letter-spacing:.14em;text-transform:uppercase;'),
  rule('settings.header', `box-shadow:inset 3px 0 ${line};padding-inline-start:10px;`),
  rule(
    'settings.nav',
    `${row(3, false)}--dss-whale-row-fill:rgb(255 255 255 / .07);min-height:30px;box-shadow:inset 0 0 0 .5px rgb(255 255 255 / .06);
    position:relative;${settingsChoice}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;}
    &[aria-current="true"]:focus-visible {${currentRowFocus}}`
  ),
  rule('settings.nav', '--dss-whale-row-fill:rgb(20 22 26 / .04);box-shadow:inset 0 0 0 .5px rgb(20 22 26 / .08);', 'light'),
  rule('settings.nav-label', 'letter-spacing:.05em;'),
  rule(
    'settings.cube',
    `${row(2, false)}border-color:var(--dss-whale-edge-3);
    ${settingsChoice}
    &[aria-pressed="true"] {border-color:${line};}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:2px;}`
  ),
  rule('settings.choice-hover', '&:not(:active,:disabled,[aria-disabled="true"]) {--dss-whale-row-fill:var(--dss-whale-control-hover);}'),
  rule('settings.choice-active', '--dss-whale-bar-width:100%;--dss-whale-row-fill:var(--dss-whale-control-selected);box-shadow:none;'),
  rule('shell.unblurred', noBlur),
  rule('shell.unshadowed', 'box-shadow:none;')
]
