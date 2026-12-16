/*!
 * Declarative adaptation of DSS-Operation-UI/src/material.css (plugin source only).
 * MIT License
 * Copyright (c) 2026 Paper Skin contributors
 * Copyright (c) 2026 Yuu (Akashyc) (DSS-Operation-UI changes)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
import type { SurfaceRule } from '../../ui/component-surfaces.ts'
import { exploreWhaleColors as colors, whaleModalFrame } from './explore-whale.ts'
import { whaleOverlayPanel, whaleOverlaySurface, whaleSolidOverlaySurface } from './whale-overlay.ts'
import { whaleStuds, whaleTextField } from './whale-primitives.ts'

const fieldChrome = 'border: 1px solid var(--dss-whale-edge-3); border-radius: 2px; color: var(--dss-whale-label);'
const studdedControl = `--dss-whale-control-decoration: ${whaleStuds}; background: var(--dss-whale-control-decoration);`

/** C1488–1624、1704–1904、3382–3397。只声明各部位如何绘制，不规定消费者必须使用哪种元素。 */
export const whaleControlRules = [
  {
    part: 'control.palette',
    css: `
    --dss-whale-label: ${colors.label.light}; --dss-whale-muted: ${colors.secondary.light};
    --dss-whale-rule: ${colors.edge2.light}; --dss-whale-layer: ${colors.layer1.light}; --dss-whale-tile: ${colors.layer2.light};
    --dss-whale-dialog: var(--dss-whale-overlay-fill); --dss-whale-error: ${colors.error.light};
    --dss-whale-panel: var(--dss-whale-overlay-fill); --dss-whale-bracket: rgb(20 22 26 / 22%);
    --dss-whale-depth: inset 0 1px rgb(255 255 255 / 90%), inset 0 -1px rgb(15 18 24 / 8%), 4px 8px 18px rgb(15 18 24 / 12%);
    --dss-whale-mark: linear-gradient(var(--dss-whale-bracket) 0 0);
    --dss-whale-row-height: 2.5rem; --dss-whale-control-height: 1.75rem; --dss-whale-control-size: .75rem;
  `
  },
  {
    part: 'control.palette',
    when: 'dark',
    css: `
    --dss-whale-label: ${colors.label.dark}; --dss-whale-muted: ${colors.secondary.dark};
    --dss-whale-rule: ${colors.edge2.dark}; --dss-whale-layer: ${colors.layer1.dark}; --dss-whale-tile: ${colors.layer2.dark};
    --dss-whale-dialog: var(--dss-whale-overlay-fill); --dss-whale-error: ${colors.error.dark};
    --dss-whale-panel: var(--dss-whale-overlay-fill); --dss-whale-bracket: rgb(255 255 255 / 18%);
    --dss-whale-depth: inset 0 1px rgb(255 255 255 / 8%), inset 0 -1px rgb(0 0 0 / 45%), 4px 8px 18px rgb(0 0 0 / 35%);
  `
  },
  { part: 'control.palette', when: 'compact', css: '--dss-whale-control-height: 2.5rem; --dss-whale-control-size: .875rem;' },

  // 切页用页签底部自中心展开的标记（C358–389）；参数才用描边、淡底与顶线。
  { part: 'settings.viewport', css: 'padding: clamp(.75rem, 2.5%, 2rem);' },
  { part: 'settings.header', css: 'gap: .5rem 1rem; padding-block-end: .625rem;' },
  { part: 'settings.title', css: 'margin-block-start: .25rem; font-size: 1.25rem; font-weight: 600; letter-spacing: .02em;' },
  { part: 'navigation.tabs', css: 'gap: .25rem; margin-block-start: .625rem;' },
  {
    part: 'navigation.tab',
    css: `
    position: relative; min-block-size: var(--dss-whale-control-height); padding: .375rem .875rem; border: 0; border-radius: 2px 2px 0 0;
    background: var(--dss-whale-tile); color: var(--dss-whale-muted); font-size: var(--dss-whale-control-size); line-height: 1.45;
  `
  },
  { part: 'navigation.tab.hover', css: 'background: var(--dss-whale-control-hover); color: var(--dss-whale-label);' },
  { part: 'navigation.tab.selected', css: 'background: var(--dss-whale-layer); color: var(--dss-whale-label); font-weight: 650;' },
  {
    part: 'navigation.tab.marker',
    css: `
    position: absolute; inset: auto 6px -1px; block-size: 2px; background: var(--dss-whale-line); content: '';
    visibility: hidden; pointer-events: none;
  `
  },
  { part: 'navigation.tab.marker.visible', css: 'visibility: visible;' },
  { part: 'settings.body', css: 'margin-block: .5rem 1.5rem;' },
  { part: 'settings.card.surface', css: 'background-color: var(--dss-whale-layer); border-color: var(--dss-whale-edge-3);' },
  { part: 'settings.group', css: 'gap: .375rem; padding: .375rem 0 .625rem; border: 0; border-block-end: 1px solid var(--dss-whale-rule); border-radius: 0;' },
  {
    part: 'settings.group.title',
    css: `
    margin: 0 0 .25rem; padding-inline: .55rem 0; border-inline-start: 3px solid var(--dss-whale-line);
    color: var(--dss-whale-label); font-size: .9375rem; font-weight: 600; letter-spacing: .02em;
  `
  },
  { part: 'settings.row.hover', css: 'background-color: var(--dss-whale-control-hover);' },
  { part: 'settings.row.label', css: 'color: var(--dss-whale-muted); font-size: var(--dss-whale-control-size); letter-spacing: .025em;' },
  {
    part: 'settings.hint',
    css: 'max-inline-size: var(--dss-whale-hint-max-inline-size, 65ch); color: var(--dss-whale-muted); font-size: .8125rem; line-height: 1.5;'
  },
  {
    part: 'field.surface',
    css: `
    box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: var(--dss-whale-control-height);
    padding: .25rem .5rem; ${fieldChrome}
    font: inherit; font-size: var(--dss-whale-control-size); line-height: 1.45;
  `
  },
  { part: 'field.text', css: whaleTextField },
  { part: 'field.copy', css: 'background: transparent; font-variant-numeric: normal;' },
  { part: 'field.copy.placeholder', css: 'color: var(--dss-whale-muted); opacity: 1;' },
  { part: 'field.select', css: 'background-color: var(--dss-whale-input-major);' },
  {
    part: 'field.select.native-chevron',
    css: `
    padding-inline-end: 2rem;
    @supports (appearance: base-select) and selector(select::picker(select)) and selector(option::checkmark) {
      padding-inline-end: .5rem; background-image: none;
    }
  `
  },
  {
    part: 'field.picker',
    when: 'lite',
    css: '--dss-whale-overlay-filter:none;--dss-whale-overlay-bg:var(--dss-whale-overlay-sheen),var(--dss-whale-overlay-solid);'
  },
  { part: 'field.focus', css: 'border-color: var(--dss-whale-focus-ink);' },
  {
    part: 'field.disabled',
    css: 'border-color:var(--dss-whale-rule,var(--dss-whale-edge-3)); background-color:var(--dss-whale-disabled-surface); color:var(--dss-whale-disabled-text); opacity:1; cursor:not-allowed;'
  },
  { part: 'field.invalid', css: '--dss-whale-field-error:var(--dss-whale-host-danger,var(--dss-whale-error)); border-color:var(--dss-whale-field-error);' },
  { part: 'field.error', css: 'color: var(--dss-whale-danger-text);' },
  {
    part: 'parameter.choice',
    css: `
    display: grid; place-items: center; box-sizing: border-box; inline-size: 100%; min-block-size: var(--dss-whale-control-height);
    padding: .25rem; border: 1px solid var(--dss-whale-edge-3); border-radius: 2px;
    ${studdedControl} color: var(--dss-whale-label); font-size: var(--dss-whale-control-size); line-height: 1.45; text-align: center;
  `
  },
  { part: 'parameter.choice.hover', css: 'background-color: var(--dss-whale-control-hover);' },
  {
    part: 'parameter.choice.selected',
    css: `
    border-color: var(--dss-whale-line); background-color: var(--dss-whale-control-selected); color: var(--dss-whale-accent-text);
    box-shadow: inset 0 2px var(--dss-whale-line); font-weight: 600;
  `
  },
  { part: 'switch.control', css: 'position: relative; display: inline-grid; justify-self: end;' },
  {
    part: 'switch.input',
    css: `
    position: absolute; z-index: 1; inset: 0; box-sizing: border-box; inline-size: 100%; block-size: 100%; margin: 0; opacity: 0; cursor: pointer;
  `
  },
  {
    part: 'switch.face',
    css: `
    --dss-whale-switch-caption: '关 · Off';
    display: inline-grid; place-items: center; box-sizing: border-box; inline-size: auto; block-size: auto;
    --dss-whale-context-min-inline: 4.875rem;
    min-inline-size: var(--dss-whale-context-min-inline); min-block-size: var(--dss-whale-control-height); padding: 0 .625rem;
    border: 1px solid var(--dss-whale-edge-3); border-radius: 2px; background: var(--dss-whale-control-decoration, transparent); color: var(--dss-whale-label);
    font-family: inherit; font-size: var(--dss-whale-control-size); line-height: 1; white-space: nowrap;
  `
  },
  { part: 'switch.face.studs', css: `--dss-whale-control-decoration: ${whaleStuds};` },
  { part: 'switch.thumb', css: 'display: none;' },
  { part: 'switch.caption', css: `content: var(--dss-whale-switch-caption); content: var(--dss-whale-switch-caption) / ''; pointer-events: none;` },
  // 按字体度量裁去行盒余量；旧浏览器仍按原行盒居中，不用像素位移补偿。
  { part: 'switch.caption.centered', css: 'text-shadow: none; text-box: trim-both cap alphabetic;' },
  { part: 'switch.face.hover', css: 'background-color: var(--dss-whale-control-hover);' },
  {
    part: 'switch.face.checked',
    css: `
    --dss-whale-switch-caption: '开 · On';
    border-color: var(--dss-whale-line); background-color: var(--dss-whale-control-selected); color: var(--dss-whale-accent-text); box-shadow: inset 0 2px var(--dss-whale-line);
  `
  },
  { part: 'switch.face.pressed', css: 'background-color: var(--dss-whale-control-pressed);' },

  { part: 'action.group', css: 'gap: .375rem;' },
  {
    part: 'action.button.hover',
    css: 'border-color: var(--dss-whale-edge-3); background-color: var(--dss-whale-button-hover, var(--dss-whale-control-hover));'
  },
  { part: 'action.button.pressed', css: 'background-color: var(--dss-whale-button-pressed, var(--dss-whale-control-pressed));' },
  {
    part: 'action.confirmation',
    css: 'padding: .5rem .75rem; border: 1px solid var(--dss-whale-bracket); border-block-start: 2px solid var(--dss-whale-error);'
  },
  { part: 'action.confirmation.title', css: 'color: var(--dss-whale-label); font-weight: 600;' },
  { part: 'dialog.scrim', css: 'background: rgb(10 12 16 / 54%);' },
  {
    part: 'dialog.surface',
    css: `
    gap: .625rem; padding: clamp(.875rem, 3%, 1.25rem); border: 1px solid var(--dss-whale-bracket); border-block-start: 2px solid var(--dss-whale-line);
    border-radius: 2px; ${whaleOverlayPanel} color: var(--dss-whale-label); box-shadow: var(--dss-whale-depth); text-shadow: none;
    ${whaleModalFrame}
  `
  },
  { part: 'dialog.surface', when: 'lite', css: `${whaleSolidOverlaySurface}box-shadow:none;` },
  { part: 'dialog.title', css: 'font-size: 1rem; line-height: 1.4;' },
  { part: 'popover.plate', css: whaleOverlaySurface },
  { part: 'popover.plate', when: 'lite', css: whaleSolidOverlaySurface },
  { part: 'popover.elevation.panel', css: 'box-shadow: var(--dss-whale-elevation-panel);' },
  { part: 'popover.elevation.compact', css: 'box-shadow: var(--dss-whale-shadow-3);' },
  { part: 'panel.border', css: 'border-color: var(--dss-whale-edge-3);' },
  { part: 'panel.border.active', css: 'border-color: var(--dss-whale-line);' },
  { part: 'panel.separator', css: 'background-color: var(--dss-whale-rule);' },
  { part: 'control.icon-action', css: 'color: var(--dss-whale-muted); background: transparent;' },
  { part: 'control.icon-action.hover', css: 'color: var(--dss-whale-label); background-color: var(--dss-whale-hover);' },
  { part: 'control.danger-ink', css: 'color: var(--dss-whale-danger-text);' },
  { part: 'control.danger-hover', css: 'background-color: var(--dss-whale-danger-hover); &:active {background-color:var(--dss-whale-danger-pressed);}' },
  { part: 'choice.option', css: 'color: var(--dss-whale-label); background-color: transparent;' },
  { part: 'choice.option.hover', css: 'background-color: var(--dss-whale-control-hover);' },
  {
    part: 'choice.option.selected',
    css: 'color: var(--dss-whale-accent-text); background-color: var(--dss-whale-control-selected); box-shadow: inset 0 -1px var(--dss-whale-line);'
  },
  {
    part: 'directory.path',
    css: `
    display: block; margin-block-start: .25rem; padding: .375rem .5rem; border: 1px solid var(--dss-whale-rule);
    background: var(--dss-whale-layer); color: var(--dss-whale-label); font: .8125rem/1.5 ui-monospace, monospace; overflow-wrap: anywhere;
  `
  },
  { part: 'control.focus', css: 'outline: 2px solid var(--dss-whale-focus-ink); outline-offset: 2px;' },
  { part: 'control.focus.inset', css: 'outline: 2px solid var(--dss-whale-focus-ink); outline-offset: -2px;' },
  { part: 'control.focus.paint', css: '--dsw-focus-ring-color: var(--dss-whale-focus-ink);' },
  {
    part: 'control.disabled',
    css: '--dss-whale-control-decoration:none; border-color:var(--dss-whale-rule); background:var(--dss-whale-disabled-surface); color:var(--dss-whale-disabled-text); opacity:1; box-shadow:none; cursor:not-allowed;'
  }
] as const satisfies readonly SurfaceRule[]

export type WhaleControlPart = (typeof whaleControlRules)[number]['part']
