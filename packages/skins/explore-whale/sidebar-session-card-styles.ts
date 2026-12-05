/*! HUD geometry adapted from DSS-Operation-UI (MIT), © 2026 Paper Skin contributors and Yuu (Akashyc); full notice in packages/skins/explore-whale/whale-primitives.ts. */
import { renderSurfaceRules } from '../../ui/component-surfaces.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

const root = '.dss-sidebar-session-cards'
const material = renderSurfaceRules(
  whalePrimitiveRules,
  {
    'typography.monospace': 'dd'
  },
  { base: root, light: root, dark: root, lite: root }
)

export const sidebarSessionCardStyles = `
${root} {
  --sc-ink: var(--dss-whale-host-ink, var(--dsw-alias-label-primary, CanvasText));
  --sc-muted: var(--dss-whale-host-secondary, var(--dsw-alias-label-secondary, var(--sc-ink)));
  --sc-edge: var(--dss-whale-bracket, var(--dss-whale-edge-3, var(--dsw-alias-border-l3, GrayText)));
  --sc-fill: var(--dss-whale-layer-3, var(--dsw-specific-sidebar-fill, Canvas));
  --sc-blue: var(--dss-whale-accent-text, var(--dsw-alias-brand-primary, #3879cb));
  --sc-accent: var(--dss-whale-accent, var(--sc-blue));
  --sc-focus: var(--dss-whale-focus-ink, var(--dsw-alias-state-business-primary, Highlight));
  --sc-green: var(--dss-whale-host-success, var(--dsw-alias-state-success-primary, #278260));
  --sc-error: var(--dss-whale-host-danger, var(--dsw-alias-state-error-primary, #b94246));
  --sc-mark: linear-gradient(var(--sc-edge) 0 0);
  --sc-ease: cubic-bezier(.22, .88, .24, 1);
  position: relative;
  min-inline-size: 0;
  margin: 4px 6px;
  color: var(--sc-ink);
  font-size: .75rem;
  line-height: 1.35;
  text-align: start;
}
${root} .dss-sc-card {
  position: relative;
  min-inline-size: 0;
  box-sizing: border-box;
  border: .5px solid var(--sc-edge);
  border-radius: var(--dss-whale-radius-sm, 3px);
  background-color: var(--sc-fill);
}
${root} .dss-sc-card::before,
${root} .dss-sc-card::after { position: absolute; pointer-events: none; content: ''; }
${root} .dss-sc-card::before {
  inset: 4px;
  background:
    var(--sc-mark) left 0 top 5px / 11px 1px no-repeat,
    var(--sc-mark) left 5px top 0 / 1px 11px no-repeat,
    var(--sc-mark) right 0 top 5px / 11px 1px no-repeat,
    var(--sc-mark) right 5px top 0 / 1px 11px no-repeat,
    var(--sc-mark) left 0 bottom 5px / 11px 1px no-repeat,
    var(--sc-mark) left 5px bottom 0 / 1px 11px no-repeat,
    var(--sc-mark) right 0 bottom 5px / 11px 1px no-repeat,
    var(--sc-mark) right 5px bottom 0 / 1px 11px no-repeat;
}
${root} .dss-sc-card::after {
  inset-block-start: 3px;
  inset-inline-end: 6px;
  inline-size: 54px;
  block-size: 3px;
  background: repeating-linear-gradient(90deg, var(--sc-edge) 0 1px, transparent 1px 5px);
}
${root} .dss-sc-summary { display: grid; gap: 7px; padding: 10px 14px 11px; }
${root} .dss-sc-detail {
  position: absolute;
  inset-inline: 0;
  inset-block-end: calc(100% + 6px);
  z-index: 5;
  background-color: var(--dss-whale-menu, Canvas);
  background-color: rgb(from var(--sc-fill) r g b / .94);
  box-shadow: var(--dss-whale-shadow-3, 0 8px 18px rgb(0 0 0 / 28%));
  backdrop-filter: blur(14px);
}
${root} .dss-sc-detail[aria-hidden='true'] {
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
}
${root} .dss-sc-detail-body {
  display: grid;
  gap: 10px;
  box-sizing: border-box;
  max-block-size: min(56vh, 28rem);
  overflow: auto;
  overscroll-behavior-block: contain;
  padding: 20px 14px 18px;
}
${root} .dss-sc-detail-body:focus-visible { outline: 2px solid var(--sc-focus); outline-offset: -2px; }
${root} :is(h3, dl, p, dd) { margin: 0; }
${root} h3 {
  margin-block-end: 4px;
  color: var(--sc-muted);
  font-size: .625rem;
  font-weight: 500;
  letter-spacing: .09em;
  overflow-wrap: anywhere;
}
${root} .dss-sc-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, auto);
  align-items: baseline;
  column-gap: 8px;
  font-size: .6875rem;
  line-height: 1.7;
}
${root} .dss-sc-row dd { text-align: end; }
${root} dt { color: var(--sc-muted); overflow-wrap: anywhere; }
${root} dd { min-inline-size: 0; font-variant-numeric: tabular-nums; }
${root} .dss-sc-sr-only { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
${root} .dss-sc-controls { display: flex; align-items: center; gap: 6px; }
${root} .dss-sc-fold { margin-inline-start: auto; }
${root} button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-block-size: 24px;
  min-inline-size: 24px;
  max-inline-size: 100%;
  padding: 2px 0;
  border: 0;
  color: var(--sc-muted);
  background: none;
  font: inherit;
  font-size: .625rem;
  letter-spacing: .09em;
  cursor: pointer;
}
${root} button:enabled:not([aria-disabled='true']):hover { color: var(--sc-blue); }
${root} button:is(:disabled, [aria-disabled='true']) { cursor: default; }
${root} button:focus-visible { outline: 2px solid var(--sc-focus); outline-offset: 2px; }
${root} .dss-sc-costs { display: grid; gap: 7px; }
${root} :is(.dss-sc-amount, .dss-sc-cache, .dss-sc-context) {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 8px;
}
${root} .dss-sc-context { margin-block-start: 5px; }
${root} :is(.dss-sc-amount, .dss-sc-cache, .dss-sc-context) dt {
  grid-area: 1 / 2;
  font-size: .625rem;
  letter-spacing: .09em;
  text-align: end;
}
${root} :is(.dss-sc-amount, .dss-sc-cache, .dss-sc-context) dd:not(.dss-sc-row-bar) { grid-area: 1 / 1; }
${root} :is(.dss-sc-amount, .dss-sc-metric, .dss-sc-cache, .dss-sc-context) dd:not(.dss-sc-row-bar) {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr);
  align-items: center;
  gap: 6px;
  padding-block: 3px;
  font-size: .8125rem;
  line-height: 1.15;
  letter-spacing: .02em;
  overflow-wrap: anywhere;
}
${root} .dss-sc-glyph { inline-size: 15px; block-size: 15px; color: var(--sc-muted); }
${root} .dss-sc-amount:first-child dd {
  box-sizing: border-box;
  min-block-size: calc(1.3125rem + 6px);
  color: var(--sc-blue);
  font-size: 1.3125rem;
  line-height: 1;
}
${root} .dss-sc-metric[data-metric='speed'] dd { color: var(--sc-blue); }
${root} .dss-sc-amount:first-child .dss-sc-glyph,
${root} .dss-sc-metric[data-metric='speed'] .dss-sc-glyph { color: inherit; }
${root} .dss-sc-status {
  display: inline-block;
  inline-size: 6px;
  block-size: 6px;
  margin-inline-start: 6px;
  border-radius: 50%;
  background-color: var(--sc-muted);
  vertical-align: middle;
}
${root} .dss-sc-status[data-state='idle'] { opacity: .45; }
${root} .dss-sc-status[data-state='active'] { background-color: var(--sc-accent); }
${root} .dss-sc-status[data-state='error'] { background-color: var(--sc-error); }
${root} .dss-sc-metrics { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px 14px; }
${root} .dss-sc-metrics abbr { text-decoration: none; }
${root} .dss-sc-unit { color: var(--sc-muted); font-size: .625rem; letter-spacing: .06em; white-space: nowrap; }
${root} .dss-sc-note { color: var(--sc-muted); font-size: .6875rem; overflow-wrap: anywhere; }
${root} .dss-sc-note:empty { display: none; }
${root} .dss-sc-row-bar { grid-column: 1 / -1; }
${root} .dss-sc-bar {
  display: flex;
  block-size: 4px;
  overflow: hidden;
  margin-block-start: 3px;
  background-color: color-mix(in srgb, var(--sc-edge) 28%, transparent);
  mask-image: repeating-linear-gradient(90deg, #000 0 4px, transparent 4px 6px);
}
${root} .dss-sc-group .dss-sc-bar { margin-block-end: 5px; }
${root} [data-tone='cache'] { --sc-segment: var(--sc-green); }
${root} [data-tone='system'] { --sc-segment: var(--sc-muted); }
${root} [data-tone='tools'] { --sc-segment: color-mix(in srgb, var(--sc-accent) 50%, transparent); }
${root} [data-tone='messages'], ${root} [data-tone='used'] { --sc-segment: var(--sc-accent); }
${root} .dss-sc-bar > span { flex: none; background-color: var(--sc-segment); }
${root} dt[data-tone]::before { display: inline-block; inline-size: 6px; block-size: 6px; margin-inline-end: 6px; background: var(--sc-segment); content: ''; }
${root} .dss-sc-chart { display: block; inline-size: 100%; block-size: 28px; overflow: visible; }
${root} .dss-sc-chart line { stroke: var(--sc-edge); stroke-width: .5; }
${root} .dss-sc-chart polyline { stroke: var(--sc-blue); stroke-width: 1.2; stroke-linejoin: round; }
${material}
@media (prefers-reduced-motion: no-preference) {
  .dss-terminal:not([data-dss-hud-lite='true']) ${root} .dss-sc-detail {
    clip-path: inset(-20px);
    transition: clip-path 220ms var(--sc-ease), opacity 220ms var(--sc-ease), visibility 220ms;
  }
  .dss-terminal:not([data-dss-hud-lite='true']) ${root} .dss-sc-detail[aria-hidden='true'] { clip-path: inset(100% -20px -20px); }
  .dss-terminal:not([data-dss-hud-lite='true']) ${root} .dss-sc-bar > span { transition: inline-size 220ms var(--sc-ease); }
}
@media (prefers-reduced-transparency: reduce) {
  ${root} .dss-sc-detail { background-color: Canvas; backdrop-filter: none; }
}
@media (forced-colors: active) {
  ${root} { --sc-ink: CanvasText; --sc-muted: CanvasText; --sc-edge: CanvasText; --sc-fill: Canvas; --sc-blue: CanvasText; --sc-focus: Highlight; }
  ${root} .dss-sc-detail { background-color: Canvas; backdrop-filter: none; }
  ${root} button { outline: 1px solid ButtonText; }
  ${root} button:is(:disabled, [aria-disabled='true']) { color: GrayText; outline-color: GrayText; }
  ${root} .dss-sc-bar { forced-color-adjust: none; background: GrayText; }
  ${root} .dss-sc-bar > span { background: Highlight; }
}
`
