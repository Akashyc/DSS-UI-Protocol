/*!
 * Color-picker geometry adapted from DSS-Operation-UI/src/material.css, MIT.
 * Copyright (c) 2026 Paper Skin contributors and Yuu (Akashyc) (DSS-Operation-UI changes).
 * Full permission notice: ../whale-controls.ts.
 */

/** 基础几何与原生回退随控件提供。消费方在自己的根容器内引入，整行和列宽由页面安排。 */
export const whaleControlLayout = `
.dss-switch-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: .75rem;
  align-items: center;
}
.dss-switch-copy { display: grid; gap: .25rem; min-inline-size: 0; overflow-wrap: anywhere; }
.dss-switch-copy > span:first-child { font-size: 14px; font-weight: 500; color: var(--dss-native-label-1, currentColor); }
.dss-switch-hint { font-size: min(.92em, .8125rem); font-weight: 400; line-height: 1.45; letter-spacing: normal; color: var(--dss-ink-muted, currentColor); }
.dss-switch-control { display: inline-grid; justify-self: end; vertical-align: middle; }
.dss-switch-face { display: none; }
.dss-select-box { position: relative; display: inline-block; }
.dss-select-trigger {
  font: inherit;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  inline-size: 100%;
  box-sizing: border-box;
  block-size: 30px;
  padding: 0 10px;
  border: 1px solid var(--dss-native-border, GrayText);
  border-radius: var(--dss-native-radius-sm, 4px);
  background: var(--dss-native-subtle, Canvas);
  color: var(--dss-native-label-1, CanvasText);
  font-size: 13px;
  text-align: start;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.dss-select-trigger:hover:not(:disabled) { border-color: var(--dss-native-border-strong, CanvasText); }
.dss-select-trigger:focus-visible, .dss-select-box[data-open] .dss-select-trigger {
  border-color: var(--dss-native-brand, Highlight);
  background: var(--dss-native-surface, Canvas);
}
.dss-select-trigger:disabled { opacity: 0.45; cursor: not-allowed; }
.dss-select-label { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dss-select-chevron { flex: none; color: var(--dss-native-label-3, GrayText); transition: transform 0.15s ease; }
.dss-select-box[data-open] .dss-select-chevron { transform: rotate(180deg); }
.dss-select-menu {
  position: absolute;
  inset-block-start: calc(100% + 4px);
  inset-inline-end: 0;
  z-index: 40;
  min-inline-size: 100%;
  box-sizing: border-box;
  padding: 4px;
  border: 1px solid var(--dss-native-border, GrayText);
  border-radius: var(--dss-native-radius-md, 4px);
  background: var(--dss-native-surface, Canvas);
  box-shadow: var(--dss-select-elevation, 0 10px 28px -6px rgba(16, 24, 40, 0.18), 0 2px 6px rgba(16, 24, 40, 0.08));
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.dss-select-option {
  font: inherit;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  inline-size: 100%;
  block-size: 28px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dss-native-label-1, CanvasText);
  font-size: 12.5px;
  text-align: start;
  white-space: nowrap;
  cursor: pointer;
}
.dss-select-option:hover:not(:disabled) { background: var(--dss-native-hover, ButtonFace); }
.dss-select-option[aria-selected="true"] { background: var(--dss-native-brand-soft, ButtonFace); color: var(--dss-native-brand, Highlight); font-weight: 500; }
.dss-select-option:disabled { opacity: 0.45; cursor: not-allowed; }
.dss-select-menu[hidden] { display: none; }
@media (prefers-reduced-motion: reduce), (forced-colors: active) {
  .dss-select-trigger, .dss-select-chevron { transition: none; }
}
.dss-color-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.dss-color-presets button[aria-pressed="true"] {
  font-weight: 700;
  border-color: currentColor;
}
.dss-color-swatch {
  display: inline-block;
  inline-size: 0.75em;
  block-size: 0.75em;
  margin-inline-end: 0.375em;
  border: 1px solid GrayText;
  border-radius: 50%;
}
/* 色域、把手和指针命中是取色器自身的功能；换皮或强制配色时仍可读色。 */
.dss-color-picker { display: grid; gap: .75rem; inline-size: min(100%, 15rem); margin-block: .25rem; }
:is(.dss-color-plane, .dss-color-hue) { position: relative; touch-action: none; cursor: crosshair; forced-color-adjust: none; }
.dss-color-plane { aspect-ratio: 3 / 2; background-image: linear-gradient(transparent, #000), linear-gradient(90deg, #fff, transparent); }
.dss-color-hue { block-size: 1rem; background: linear-gradient(90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
:is(.dss-color-plane, .dss-color-hue) > span { position: absolute; box-sizing: border-box; border: 2px solid white; box-shadow: 0 0 0 1px rgb(0 0 0 / 40%); pointer-events: none; }
.dss-color-plane > span { inline-size: 14px; block-size: 14px; transform: translate(-50%, -50%) rotate(45deg); }
.dss-color-hue > span { inset-block: -3px; inline-size: 6px; background: white; transform: translateX(-50%); }
.dss-color-swatch[style] { forced-color-adjust: none; }
.dss-color-rgb { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .5rem; }
.dss-color-rgb label, .dss-color-input, .dss-color-fields input { box-sizing: border-box; min-inline-size: 0; inline-size: 100%; }
.dss-color-editor, .dss-color-fields { display: grid; align-content: start; gap: 0.65rem; min-inline-size: 0; }
.dss-color-editor { align-items: start; margin-block-start: 0.5rem; }
.dss-color-fields p { max-inline-size: 36ch; font-size: 0.875rem; color: var(--dss-ink-muted, currentColor); }
.dss-color-fields > label, .dss-color-rgb > label { display: flex; flex-direction: column; align-items: stretch; gap: 4px; }
.dss-color-reset { justify-self: start; }
@media (pointer: coarse) {
  .dss-color-hue {
    min-block-size: 44px;
    background-position: center;
    background-repeat: no-repeat;
    background-size: 100% 10px;
  }
  .dss-color-hue > span { inset-block: calc(50% - 8px); }
}
`
