/*! Adapted from DSS-Operation-UI (MIT), © 2026 Paper Skin contributors and Yuu (Akashyc). Full notice in ../whale-controls.ts. */
import { renderSurfaceRules, type SurfaceRule, type SurfaceScopes } from '../../../ui/component-surfaces.ts'
import { selectionMenuGapPx } from '../selection-menu.ts'
import { renderWhaleSolidSurfaces, renderWhaleSurfaces } from '../whale-surfaces.ts'

const paletteRules = [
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
  { part: 'palette.channels', css: 'column-gap: .375rem;' }
] as const satisfies readonly SurfaceRule[]

const palette = {
  'palette.options': '.dss-color-presets',
  'palette.option': '.dss-color-presets > button',
  'palette.option.active': '.dss-color-presets > button[aria-pressed="true"]',
  'palette.swatch': '.dss-color-swatch',
  'palette.swatch.empty': '.dss-color-custom-swatch:not(:empty)',
  'palette.swatch.selected': '.dss-color-presets button[aria-pressed="true"] > .dss-color-swatch',
  'palette.editor': '.dss-color-editor',
  'palette.picker': '.dss-color-picker',
  'palette.plane': '.dss-color-plane',
  'palette.hue': '.dss-color-hue',
  'palette.hue.thumb': '.dss-color-hue > span',
  'palette.fields': '.dss-color-fields',
  'palette.value': ':is(.dss-color-fields input, .dss-color-readout)',
  'palette.channels': '.dss-color-rgb'
} satisfies Record<(typeof paletteRules)[number]['part'], string>

/** 将开关行、单选菜单、色盘绑定到公共控件的结构。使用页面提供的明暗、轻量和强调色作用域。 */
export function renderWhaleFormStyles(scopes: SurfaceScopes) {
  const { base, lite } = scopes
  return [
    renderWhaleSurfaces(
      {
        'material.palette': ':scope',
        'control.palette': ':scope',
        'control.focus.paint': ':scope',
        'motion.palette': ':scope',
        'motion.plane': '.dss-select-menu > [data-dss-whale-menu-plane]',
        'motion.menu.below': '.dss-select-menu > [data-dss-whale-menu-plane]',
        'motion.menu.edge-x': '.dss-select-menu [data-dss-whale-edge="x"]',
        'motion.menu.edge-y': '.dss-select-menu [data-dss-whale-edge="y"]',
        'field.surface': '.dss-select-trigger',
        'field.select': '.dss-select-trigger',
        'field.focus': '.dss-select-trigger:focus',
        'field.disabled': '.dss-select-trigger:disabled',
        'field.system-focus': '.dss-select-trigger:focus-visible',
        'field.invalid': '.dss-color-input:has(> input[aria-invalid="true"])',
        'popover.plate': '.dss-select-menu',
        'popover.elevation.panel': '.dss-select-menu',
        'panel.border': '.dss-select-menu',
        'panel.edge': '.dss-select-menu',
        'material.elevation': '.dss-select-menu',
        'menu.tokens': '.dss-select-menu',
        'choice.option': '.dss-select-menu > .dss-select-option[role="option"]',
        'choice.option.hover': '.dss-select-option:enabled:not([aria-selected="true"], :active):hover',
        'choice.option.selected': '.dss-select-option[role="option"][aria-selected="true"]',
        'action.button.hover': '.dss-color-presets > button:enabled:hover',
        'action.button.pressed': ':is(.dss-color-presets > button, .dss-select-option, .dss-select-trigger):enabled:active',
        'control.disabled': '.dss-select-option:disabled',
        'control.focus': '.dss-color-picker [role="slider"]:focus-visible',
        'control.focus.inset': ':is(.dss-select-trigger, .dss-select-option, .dss-color-presets > button, .dss-color-reset):focus-visible',
        'size.touch': '.dss-select-trigger, .dss-select-option, .dss-switch-row, .dss-color-presets > button, .dss-color-reset',
        'settings.hint': '.dss-color-fields p',
        'typography.monospace': '.dss-color-fields input'
      },
      scopes
    ),
    renderSurfaceRules(paletteRules, palette, scopes),
    `@media (prefers-reduced-transparency: reduce) {${renderWhaleSolidSurfaces({ 'popover.plate': '.dss-select-menu' }, { ...scopes, lite: base })}}`,
    `${lite} :is(.dss-select-trigger, .dss-select-chevron) { transition: none; }
    @media (forced-colors: none) {
      ${base} .dss-switch-copy > span:first-child,
      ${base} .dss-color-input > input:enabled:not([aria-disabled="true"]) { color: var(--dss-whale-label); }
      ${base} .dss-color-readout { text-wrap: pretty; }
      ${base} :is(.dss-switch-hint, .dss-select-chevron) { color: var(--dss-whale-muted); }
      ${base} .dss-select-menu { inset-block-start: calc(100% + ${selectionMenuGapPx}px); border-radius: var(--dss-whale-radius-xs); }
      ${base} .dss-select-menu > button.dss-select-option { border-color: transparent; border-radius: var(--dss-whale-radius-xs); }
    }
    @media (forced-colors: active) {
      ${base} :is(.dss-color-presets button[aria-pressed="true"], .dss-select-option[aria-selected="true"]) { text-decoration: underline; }
    }`
  ].join('\n')
}
