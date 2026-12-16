import { renderSurfaceRules, type SurfaceBindings, type SurfaceRule, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import { whaleMotionRules } from './motion/surfaces.ts'
import { renderSelectionPickerCss } from './selection-menu.ts'
import { whaleControlRules } from './whale-controls.ts'
import { whalePrimitiveRules, whaleTextFocus } from './whale-primitives.ts'

const touchTarget =
  'min-block-size:44px;&:is(button,input,select,[role="button"],[role="switch"],a[href]) {min-inline-size:max(44px,var(--dss-whale-context-min-inline,0px));}'

// 仅状态徽标有同色底。图标、提示和差异计数仍可单独取文字色。
const badgeTones = `
  &[data-tone="success"] {color:var(--dss-whale-tag-success-text);background-color:var(--dss-whale-tag-success);}
  &[data-tone="info"] {color:var(--dss-whale-tag-info-text);background-color:var(--dss-whale-tag-info);}
  &[data-tone="warning"] {color:var(--dss-whale-tag-warning-text);background-color:var(--dss-whale-tag-warning);}
  &:is([data-tone="danger"],[data-tone="error"]) {color:var(--dss-whale-tag-danger-text);background-color:var(--dss-whale-tag-danger);}`

const whaleSurfaceRules: readonly SurfaceRule[] = [
  ...whaleMotionRules,
  ...whalePrimitiveRules,
  { part: 'settings.title', css: 'letter-spacing:.14em;text-transform:uppercase;' },
  { part: 'settings.header', css: 'padding-inline-start:10px;' },
  ...whaleControlRules,
  { part: 'size.compact', css: '--dss-whale-context-height:28px;' },
  { part: 'size.form', css: '--dss-whale-context-height:36px;' },
  { part: 'size.touch', css: `@media (pointer:coarse) {${touchTarget}}` },
  {
    part: 'size.control',
    css: `box-sizing:border-box;block-size:var(--dss-whale-context-height);min-block-size:var(--dss-whale-context-height);
    @media (pointer:coarse) {${touchTarget}}`
  },
  { part: 'control.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  { part: 'panel.edge', css: 'border-radius:var(--dss-whale-radius-panel);corner-shape:round;' },
  { part: 'menu.tokens', css: '--dsw-menu-surface-fill:var(--dss-whale-overlay-bg); --dsw-menu-backdrop-filter:var(--dss-whale-overlay-filter);' },
  {
    part: 'status.error.surface',
    css: 'background-color:color-mix(in srgb,var(--dss-whale-error) 8%,transparent);border-radius:var(--dss-whale-radius-panel);'
  },
  { part: 'label.secondary', css: 'color:var(--dss-whale-host-secondary);' },
  {
    part: 'choice.checkbox',
    css: `appearance:none;box-sizing:border-box;display:inline-grid;place-items:center;flex:none;
    min-inline-size:14px;min-block-size:14px;padding:0;border:1px solid var(--dss-whale-edge-4);border-radius:var(--dss-whale-radius-xs);
    background:var(--dss-whale-input-major);color:var(--dss-whale-on-accent);
    &:is(:checked,:indeterminate) {background:var(--dss-whale-accent);border-color:var(--dss-whale-accent);}
    &:checked:not(:indeterminate)::before {content:'';width:7px;height:4px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg);}
    &:indeterminate::before {content:'';width:7px;border-top:2px solid currentColor;}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:2px;}
    &:disabled {opacity:1;cursor:not-allowed;color:var(--dss-whale-disabled-text);border-color:var(--dss-whale-edge-3);background:var(--dss-whale-disabled-surface);}`
  },
  {
    part: 'label.tag',
    css: `border-radius:var(--dss-whale-radius-xs);background-color:var(--dss-whale-layer-3);color:var(--dss-whale-host-secondary);border-color:var(--dss-whale-edge-3);
    ${badgeTones}`
  },
  { part: 'label.tag.success', css: 'color:var(--dss-whale-success-text);' },
  { part: 'label.tag.info', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'label.tag.warning', css: 'color:var(--dss-whale-warning-text);' },
  { part: 'label.tag.danger', css: 'color:var(--dss-whale-danger-text);' },
  { part: 'progress.native', css: 'appearance:none;border:0;border-radius:0;background-color:var(--dss-whale-edge-3);' },
  { part: 'progress.native.track', css: 'background:transparent;' },
  ...['webkit', 'moz'].map((browser) => ({ part: `progress.native.fill.${browser}`, css: 'border-radius:0;background-color:var(--dss-whale-accent);' }))
]

const solidLayers = whaleControlRules.filter(
  (rule) => 'when' in rule && rule.when === 'lite' && (rule.part === 'dialog.surface' || rule.part === 'popover.plate')
)

/** 仅输出弹窗和浮层的实底规则。作用域和减少透明度的媒体条件由消费方指定。 */
export function renderWhaleSolidSurfaces(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  return renderSurfaceRules(solidLayers, bindings, scopes)
}

export function renderWhaleSurfaces(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  const picker = bindings['field.picker']
  const text = [bindings['field.text'], bindings['search.field']].filter(Boolean).join(', ')
  const focus = [bindings['field.system-focus'], text && `:is(${text})${whaleTextFocus}`].filter(Boolean).join(', ')
  const systemFocus = focus ? `@media (forced-colors: active) { ${scopes.base} :is(${focus}) { outline: 2px solid Highlight; outline-offset: -2px; } }` : ''
  const touch = [bindings['size.control'], bindings['size.touch']].filter(Boolean).join(',')
  const systemTouch = touch ? `@media (forced-colors:active) and (pointer:coarse) {${scopes.base} :is(${touch}) {box-sizing:border-box;${touchTarget}}}` : ''
  return (
    renderSurfaceRules(whaleSurfaceRules, bindings, scopes) + (picker ? renderSelectionPickerCss(`${scopes.base} ${picker}`) : '') + systemFocus + systemTouch
  )
}

export { whalePrimitiveRules, whaleScrollbarBindings } from './whale-primitives.ts'
