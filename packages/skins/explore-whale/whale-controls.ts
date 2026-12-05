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
import { exploreWhaleColors as colors } from './explore-whale.ts'
import { whaleStuds } from './whale-primitives.ts'

const studdedControl = `--dss-whale-control-decoration: ${whaleStuds}; background: var(--dss-whale-control-decoration);`

/** C1488–1624、1704–1904、3382–3397。只声明各部位如何绘制，不规定消费者必须使用哪种元素。 */
export const whaleControlRules = [
  {
    part: 'control.palette',
    css: `
    --dss-whale-label: ${colors.label.light}; --dss-whale-muted: ${colors.secondary.light};
    --dss-whale-rule: ${colors.edge2.light}; --dss-whale-layer: ${colors.layer1.light}; --dss-whale-tile: ${colors.layer2.light};
    --dss-whale-dialog: ${colors.overlay.light}; --dss-whale-error: ${colors.error.light};
    --dss-whale-panel: rgb(255 255 255 / 68%); --dss-whale-bracket: rgb(20 22 26 / 22%);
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
    --dss-whale-dialog: ${colors.overlay.dark}; --dss-whale-error: ${colors.error.dark};
    --dss-whale-panel: rgb(16 17 20 / 62%); --dss-whale-bracket: rgb(255 255 255 / 18%);
    --dss-whale-depth: inset 0 1px rgb(255 255 255 / 8%), inset 0 -1px rgb(0 0 0 / 45%), 4px 8px 18px rgb(0 0 0 / 35%);
  `
  },
  { part: 'control.palette', when: 'compact', css: '--dss-whale-control-height: 2.5rem; --dss-whale-control-size: .875rem;' },
  {
    part: 'terminal.surface',
    css: `
    --dss-rule: var(--dss-whale-rule); --dss-paper: var(--dss-whale-layer); --dss-ink-muted: var(--dss-whale-muted);
    --dss-route-color: var(--dss-whale-line); --dss-whale-host-secondary: var(--dss-whale-muted); --dss-whale-stud-ink: var(--dss-whale-muted);
    color: var(--dss-whale-label);
  `
  },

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
  { part: 'navigation.tab.hover', css: 'background: var(--dss-whale-hover); color: var(--dss-whale-label);' },
  { part: 'navigation.tab.selected', css: 'background: var(--dss-whale-layer); color: var(--dss-whale-label); font-weight: 650;' },
  {
    part: 'navigation.tab.marker',
    css: `
    position: absolute; inset: auto 6px -1px; block-size: 2px; background: var(--dss-whale-line); content: '';
    transform: scaleX(0); transform-origin: center; pointer-events: none;
  `
  },
  { part: 'navigation.tab.marker', when: 'motion', css: 'transition: transform 160ms cubic-bezier(.22,.88,.24,1);' },
  { part: 'navigation.tab.marker.visible', css: 'transform: scaleX(1);' },
  { part: 'settings.body', css: 'margin-block: .5rem 1.5rem;' },

  {
    part: 'settings.panel',
    css: `
    position: relative; box-sizing: border-box; gap: .25rem; padding: clamp(.875rem, 2.5%, 1.25rem);
    border: 1px solid var(--dss-whale-bracket); border-radius: 2px; background: var(--dss-whale-panel);
    color: var(--dss-whale-label); box-shadow: var(--dss-whale-depth); backdrop-filter: blur(8px);
  `
  },
  {
    part: 'settings.panel.marks',
    css: `
    position: absolute; inset: 6px; content: ''; pointer-events: none;
    background: var(--dss-whale-mark) 0 6px / 13px 1px no-repeat, var(--dss-whale-mark) 6px 0 / 1px 13px no-repeat,
      var(--dss-whale-mark) 100% 6px / 13px 1px no-repeat, var(--dss-whale-mark) calc(100% - 6px) 0 / 1px 13px no-repeat,
      var(--dss-whale-mark) 0 calc(100% - 6px) / 13px 1px no-repeat, var(--dss-whale-mark) 6px 100% / 1px 13px no-repeat,
      var(--dss-whale-mark) 100% calc(100% - 6px) / 13px 1px no-repeat, var(--dss-whale-mark) calc(100% - 6px) 100% / 1px 13px no-repeat;
  `
  },
  {
    part: 'settings.panel.ruler',
    css: `
    position: absolute; inset-block-start: 8px; inset-inline-end: 14px; inline-size: 60px; block-size: 3px;
    background: repeating-linear-gradient(90deg, var(--dss-whale-bracket) 0 1px, transparent 1px 5px); content: ''; pointer-events: none;
  `
  },
  { part: 'settings.panel', when: 'lite', css: 'background: var(--dss-terminal-base, Canvas); backdrop-filter: none; box-shadow: none;' },
  { part: 'settings.card.surface', css: 'background-color: var(--dss-whale-layer); border-color: var(--dss-whale-edge-3);' },
  { part: 'settings.overlay.surface', css: 'background-color: var(--dss-whale-layer); color: var(--dss-whale-label);' },
  {
    part: 'choice.card.surface',
    css: `
    border: 1px solid var(--dss-whale-edge-3); ${studdedControl}
    background-color: var(--dss-whale-layer); box-shadow: var(--dss-whale-elevation-panel); backdrop-filter: none;
  `
  },
  { part: 'choice.card.native-decoration', css: 'content: none;' },
  { part: 'choice.indicator', css: 'border-color: var(--dss-whale-edge-3); background-color: var(--dss-whale-input-major);' },
  {
    part: 'choice.indicator.checked',
    css: 'border-color: var(--dss-whale-accent); background-color: var(--dss-whale-accent); color: var(--dss-whale-on-accent);'
  },
  {
    part: 'status.spinner.ring',
    css: `
    inset: 0; width: auto; height: auto; border: 2px solid var(--dss-whale-edge-3); border-block-start-color: var(--dss-whale-focus-ink);
    border-radius: 50%; background: none;
  `
  },
  { part: 'settings.status.dot', css: 'background-color: var(--dss-whale-status-ink);' },
  { part: 'settings.group', css: 'gap: .375rem; padding: .375rem 0 .625rem; border: 0; border-block-end: 1px solid var(--dss-whale-rule); border-radius: 0;' },
  { part: 'settings.group.nested', css: 'border-block-end: 0; padding-block-end: 0;' },
  {
    part: 'settings.group.title',
    css: `
    margin: 0 0 .25rem; padding-inline: .55rem 0; border-inline-start: 3px solid var(--dss-whale-line);
    color: var(--dss-whale-label); font-size: .9375rem; font-weight: 600; letter-spacing: .02em;
  `
  },
  {
    part: 'settings.row',
    css: `
    display: grid; grid-template-columns: minmax(0, min(36%, 9.375rem)) minmax(0, 1fr); align-items: center;
    gap: .25rem .75rem; box-sizing: border-box; min-block-size: var(--dss-whale-row-height);
    padding: .25rem .5rem; border-block-end: 1px solid var(--dss-whale-rule);
  `
  },
  { part: 'settings.row', when: 'compact', css: 'grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.375rem), 1fr));' },
  { part: 'settings.row.copy', css: 'grid-template-columns: var(--dss-terminal-copy-columns);' },
  { part: 'settings.row.hover', css: 'background: rgb(255 255 255 / 5%); box-shadow: inset 0 1px var(--dss-whale-line);' },
  { part: 'settings.row.label', css: 'color: var(--dss-whale-muted); font-size: var(--dss-whale-control-size); letter-spacing: .025em;' },
  {
    part: 'settings.hint',
    css: 'max-inline-size: var(--dss-whale-hint-max-inline-size, 65ch); color: var(--dss-whale-muted); font-size: .8125rem; line-height: 1.5;'
  },

  {
    part: 'field.surface',
    css: `
    box-sizing: border-box; inline-size: 100%; min-inline-size: 0; min-block-size: var(--dss-whale-control-height);
    padding: .25rem .5rem; border: 1px solid var(--dss-whale-edge-3); border-radius: 2px;
    color: var(--dss-whale-label); font: inherit; font-size: var(--dss-whale-control-size); line-height: 1.45;
  `
  },
  { part: 'field.text', css: 'background: var(--dss-whale-input-major); caret-color: var(--dss-whale-accent-text);' },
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
  { part: 'field.picker', when: 'lite', css: '--dss-whale-menu-filter:none;--dss-whale-menu:var(--dss-whale-menu-lite);' },
  { part: 'field.focus', css: 'border-color: var(--dss-whale-focus-ink);' },
  {
    part: 'field.disabled',
    css: 'border-color: var(--dss-whale-rule); background: var(--dss-whale-tile); color: var(--dss-whale-muted); cursor: not-allowed;'
  },
  { part: 'field.invalid', css: 'border-color: var(--dss-whale-error);' },
  { part: 'field.error', css: 'color: var(--dss-whale-error);' },

  {
    part: 'parameter.group',
    css: `
    box-sizing: border-box; min-block-size: var(--dss-whale-row-height); padding: .375rem .5rem; border: 0; border-block-end: 1px solid var(--dss-whale-rule);
  `
  },
  {
    part: 'parameter.label',
    css: `
    float: inline-start; box-sizing: border-box; inline-size: min(36%, 9.375rem); margin: 0 .75rem 0 0; padding: .25rem 0; border: 0;
    color: var(--dss-whale-muted); font-size: var(--dss-whale-control-size); font-weight: 500;
  `
  },
  { part: 'parameter.label', when: 'compact', css: 'float: none; inline-size: auto; margin: 0 0 .25rem; padding: 0;' },
  {
    part: 'parameter.options',
    css: `
    display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 5.25rem), 1fr)); gap: .25rem;
  `
  },
  {
    part: 'parameter.choice',
    css: `
    display: grid; place-items: center; box-sizing: border-box; inline-size: 100%; min-block-size: var(--dss-whale-control-height);
    padding: .25rem; border: 1px solid var(--dss-whale-edge-3); border-radius: 2px;
    ${studdedControl} color: var(--dss-whale-label); font-size: var(--dss-whale-control-size); line-height: 1.45; text-align: center;
  `
  },
  { part: 'parameter.choice.hover', css: 'background-color: var(--dss-whale-hover);' },
  {
    part: 'parameter.choice.selected',
    css: `
    border-color: var(--dss-whale-line); background-color: var(--dss-whale-selection); color: var(--dss-whale-accent-text);
    box-shadow: inset 0 2px var(--dss-whale-line); font-weight: 600;
  `
  },

  // J477–482：动作是按一次翻转，而不是两枚分段钮或滑块。命中层与文字面分开。
  {
    part: 'switch.row',
    css: `
    display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: .75rem;
    min-block-size: var(--dss-whale-row-height); padding: .375rem .5rem; border-block-end: 1px solid var(--dss-whale-rule);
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
    display: grid; place-items: center; box-sizing: border-box; inline-size: auto; block-size: auto;
    min-inline-size: 4.875rem; min-block-size: var(--dss-whale-control-height); padding: .25rem .625rem;
    border: 1px solid var(--dss-whale-edge-3); border-radius: 2px; background: var(--dss-whale-control-decoration, transparent); color: var(--dss-whale-label);
    font-family: inherit; font-size: var(--dss-whale-control-size); line-height: 1.45; white-space: nowrap;
  `
  },
  { part: 'switch.face.studs', css: `--dss-whale-control-decoration: ${whaleStuds};` },
  { part: 'switch.thumb', css: 'display: none;' },
  { part: 'switch.caption', css: `content: var(--dss-whale-switch-caption); content: var(--dss-whale-switch-caption) / ''; pointer-events: none;` },
  // 按字体度量裁去行盒余量；旧浏览器仍按原行盒居中，不用像素位移补偿。
  { part: 'switch.caption.centered', css: 'text-shadow: none; text-box: trim-both cap alphabetic;' },
  { part: 'switch.face.hover', css: 'background-color: var(--dss-whale-hover);' },
  {
    part: 'switch.face.checked',
    css: `
    --dss-whale-switch-caption: '开 · On';
    border-color: var(--dss-whale-line); background-color: var(--dss-whale-selection); color: var(--dss-whale-accent-text); box-shadow: inset 0 2px var(--dss-whale-line);
  `
  },
  { part: 'switch.face.checked.centered', css: 'box-shadow: none;' },

  { part: 'palette.options', css: 'gap: .625rem; margin-block: .375rem;' },
  {
    part: 'palette.option',
    css: `
    display: grid; align-content: start; justify-items: center; gap: 5px; min-inline-size: 2.75rem;
    min-block-size: 0; padding: .125rem; border: 0; border-radius: 0; background: transparent; color: var(--dss-whale-muted); font-size: .75rem;
  `
  },
  { part: 'palette.option.active', css: 'color: var(--dss-whale-label);' },
  {
    part: 'palette.swatch',
    css: `
    display: grid; place-items: center; box-sizing: border-box; inline-size: 34px; block-size: 34px; margin: 0; padding: 3px;
    border: 1px solid var(--dss-whale-edge-3); border-radius: 0; background-clip: content-box; font-size: 1.125rem;
  `
  },
  { part: 'palette.swatch.empty', css: 'border-style: dashed;' },
  { part: 'palette.swatch.selected', css: 'border-color: currentColor; box-shadow: 0 4px 0 -2px currentColor;' },
  { part: 'palette.editor', css: 'row-gap: .5rem; column-gap: 1.125rem; margin-block: .25rem .625rem;' },
  { part: 'palette.picker', css: 'gap: .625rem;' },
  { part: 'palette.plane', css: 'box-shadow: inset 0 0 0 1px var(--dss-whale-bracket);' },
  { part: 'palette.hue', css: 'block-size: 1.5rem; background-position: center; background-repeat: no-repeat; background-size: 100% 10px; cursor: pointer;' },
  { part: 'palette.hue.thumb', css: 'inset-block: calc(50% - 8px);' },
  { part: 'palette.fields', css: 'gap: .5rem;' },
  { part: 'palette.value', css: 'font-variant-numeric: tabular-nums; text-shadow: none;' },
  { part: 'palette.channels', css: 'column-gap: .375rem;' },

  { part: 'action.group', css: 'gap: .375rem;' },
  {
    part: 'action.button',
    css: `
    justify-self: start; box-sizing: border-box; min-inline-size: 3.25rem; min-block-size: var(--dss-whale-control-height);
    padding: .25rem .625rem; border: 1px solid var(--dss-whale-edge-3); border-radius: 2px; ${studdedControl}
    color: var(--dss-whale-label); font-size: var(--dss-whale-control-size); line-height: 1.45;
  `
  },
  { part: 'action.button.hover', css: 'border-color: var(--dss-whale-edge-3); background-color: var(--dss-whale-hover);' },
  { part: 'action.button.pressed', css: 'background-color: color-mix(in srgb, currentColor 15%, transparent);' },
  { part: 'action.button.primary', css: 'color: var(--dss-whale-accent-text);' },
  { part: 'action.button.danger', css: 'color: var(--dss-whale-error);' },
  {
    part: 'onboarding.secondary.paint',
    css: '--dsw-alias-onboarding-secondary-fill:var(--dss-whale-layer-2);--dsw-alias-interactive-bg-hover:var(--dss-whale-hover);'
  },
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
    border-radius: 2px; background: var(--dss-whale-dialog); color: var(--dss-whale-label); box-shadow: var(--dss-whale-depth); text-shadow: none;
  `
  },
  { part: 'dialog.surface', when: 'lite', css: 'background: var(--dss-terminal-base, Canvas); box-shadow: none;' },
  { part: 'dialog.title', css: 'font-size: 1rem; line-height: 1.4;' },
  { part: 'popover.plate', css: 'background: var(--dss-whale-menu); backdrop-filter: var(--dss-whale-menu-filter);' },
  { part: 'popover.plate', when: 'lite', css: 'background:var(--dss-whale-menu-lite);backdrop-filter:none;' },
  { part: 'popover.elevation', css: 'box-shadow: var(--dss-whale-elevation-prominent);' },
  { part: 'popover.elevation.panel', css: 'box-shadow: var(--dss-whale-elevation-panel);' },
  { part: 'panel.border', css: 'border-color: var(--dss-whale-edge-3);' },
  { part: 'panel.border.active', css: 'border-color: var(--dss-whale-line);' },
  { part: 'panel.separator', css: 'background-color: var(--dss-whale-rule);' },
  { part: 'control.icon-action', css: 'color: var(--dss-whale-muted); background: transparent;' },
  { part: 'control.icon-action.hover', css: 'color: var(--dss-whale-label); background-color: var(--dss-whale-hover);' },
  { part: 'control.danger-ink', css: 'color: var(--dss-whale-host-danger);' },
  { part: 'control.danger-hover', css: 'background-color: color-mix(in srgb, var(--dss-whale-host-danger) 10%, transparent);' },
  { part: 'choice.option', css: 'color: var(--dss-whale-label); background-color: transparent;' },
  { part: 'choice.option.hover', css: 'background-color: var(--dss-whale-hover);' },
  { part: 'choice.option.current', css: 'box-shadow: inset 0 0 0 1px var(--dss-whale-edge-3);' },
  {
    part: 'choice.option.selected',
    css: 'color: var(--dss-whale-accent-text); background-color: var(--dss-whale-selection); box-shadow: inset 0 -1px var(--dss-whale-line);'
  },
  { part: 'feedback.warning', css: 'color: var(--dss-whale-host-warning);' },
  { part: 'feedback.warning.surface', css: 'background-color: color-mix(in srgb, var(--dss-whale-host-warning) 12%, transparent);' },
  { part: 'feedback.warning.edge', css: 'border-color: color-mix(in srgb, var(--dss-whale-host-warning) 38%, transparent);' },
  {
    part: 'connection.paint',
    css: `--dsw-alias-state-warn-label:var(--dss-whale-host-warning);
    --dsw-alias-state-warn-primary:var(--dss-whale-host-warning);
    --dsw-alias-state-warn-tertiary:color-mix(in srgb,var(--dss-whale-host-warning) 14%,transparent);
    --dsw-alias-state-success-primary:var(--dss-whale-host-success);
    --dsw-alias-state-success-tertiary:color-mix(in srgb,var(--dss-whale-host-success) 14%,transparent);`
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
  {
    part: 'control.disabled',
    css: '--dss-whale-stud-ink: GrayText; border-color: var(--dss-whale-rule); background: var(--dss-whale-control-decoration, transparent); color: GrayText; box-shadow: none; cursor: not-allowed;'
  },
  {
    part: 'diagnostic.palette',
    css: `
    --dsw-alias-bg-base: var(--dss-whale-layer); --dsw-alias-bg-layer-1: var(--dss-whale-layer);
    --dsw-alias-bg-layer-2: var(--dss-whale-tile); --dsw-alias-bg-layer-3: var(--dss-whale-layer-3);
    --dsw-alias-bg-module-platform: var(--dss-whale-tile); --dsw-specific-sidebar-fill: var(--dss-whale-tile);
    --dsw-alias-border-l1: var(--dss-whale-rule); --dsw-alias-border-l2: var(--dss-whale-edge-3);
    --dsw-alias-border-l3: var(--dss-whale-edge-3); --dsw-alias-border-l4: var(--dss-whale-edge-3);
    --dsw-alias-label-primary: var(--dss-whale-label); --dsw-alias-label-secondary: var(--dss-whale-muted);
    --dsw-alias-label-tertiary: var(--dss-whale-muted); --dsw-alias-label-caption: var(--dss-whale-muted);
    --dsw-alias-interactive-bg-hover: var(--dss-whale-hover); --dsw-alias-interactive-bg-active: var(--dss-whale-selection);
    --dsw-alias-brand-primary-new-colorprimary-new-color: var(--dss-whale-line);
    --dsw-alias-state-business-primary: var(--dss-whale-accent-text); --dsw-alias-state-business-tertiary: var(--dss-whale-selection);
    --dsw-alias-state-success-primary: var(--dss-whale-host-success);
    --dsw-alias-state-success-tertiary: color-mix(in srgb, var(--dss-whale-host-success) 14%, transparent);
    --dsw-alias-state-error-primary: var(--dss-whale-host-danger);
    --dsw-alias-state-error-secondary: color-mix(in srgb, var(--dss-whale-host-danger) 14%, transparent);
    --dsw-alias-state-warn-label: var(--dss-whale-host-warning);
    --dsw-alias-state-warn-tertiary: color-mix(in srgb, var(--dss-whale-host-warning) 14%, transparent);
    --dsw-focus-ring-color: var(--dss-whale-focus-ink);
    `
  },
  {
    part: 'diagnostic.separator.tokens',
    css: '--dsw-alias-border-l2:var(--dss-whale-rule);--dsw-alias-state-business-primary:var(--dss-whale-line);--dsw-alias-interactive-bg-hover:var(--dss-whale-hover);'
  },
  { part: 'diagnostic.separator.active', css: 'background-color: var(--dss-whale-line);' },
  { part: 'diagnostic.separator.vertical', css: 'background:linear-gradient(var(--dss-whale-line),var(--dss-whale-line)) center / 1px 100% no-repeat;' },
  { part: 'diagnostic.table.sticky', css: 'background-color:var(--dss-whale-menu-lite);' },
  { part: 'diagnostic.row.current', css: 'background-color: var(--dss-whale-selection);' },
  { part: 'diagnostic.row.sticky-current', css: 'background-color:color-mix(in srgb,var(--dss-whale-accent) 14%,var(--dss-whale-menu-lite));' },
  {
    part: 'diagnostic.object.key',
    css: 'color: var(--dss-whale-accent-text);'
  },
  { part: 'station.trace', when: 'lite', css: 'animation: none;' }
] as const satisfies readonly SurfaceRule[]
