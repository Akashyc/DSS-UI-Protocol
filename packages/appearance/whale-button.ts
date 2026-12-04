import { renderSurfaceRules, type SurfaceScopes } from '../ui/component-surfaces.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

export type WhaleButtonVariant = 'primary' | 'outline' | 'danger'
export type WhaleButtonSize = 'sm' | 'md'

export function whaleButtonProps(variant: WhaleButtonVariant, size: WhaleButtonSize = 'md') {
  return { 'data-dss-whale-button': variant, 'data-dss-whale-button-size': size }
}

const button = 'button[data-dss-whale-button]'
const enabled = `${button}:not(:disabled,[aria-disabled="true"])`
const primary = `${enabled}[data-dss-whale-button="primary"]`
const danger = `${enabled}[data-dss-whale-button="danger"]`
const parts = {
  'material.palette': ':scope',
  'button.frame': button,
  'button.small': `${button}[data-dss-whale-button-size="sm"]`,
  'button.disabled': `${button}:is(:disabled,[aria-disabled="true"])`,
  'button.secondary.hover': `${enabled}[data-dss-whale-button="outline"]:hover`,
  'button.primary.outline': `${primary}, ${danger}`,
  'button.primary.outline.hover': `${primary}:hover, ${danger}:hover`,
  'button.danger.label': danger,
  'button.studs': `:is(${button},${primary}:hover)`,
  'button.studs.focus': `${enabled}:focus-visible`
}

export function renderWhaleButtonStyles(scopes: SurfaceScopes) {
  return renderSurfaceRules(
    [
      {
        part: 'button.frame',
        css: 'box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-block-size:36px;padding:0 14px;border:1px solid var(--dss-whale-edge-3);border-radius:var(--dss-whale-radius-xs);background-color:transparent;color:var(--dss-whale-host-ink,currentColor);font:inherit;font-size:14px;line-height:1.4;cursor:pointer;'
      },
      { part: 'button.small', css: 'min-block-size:28px;padding-inline:10px;font-size:13px;' },
      { part: 'button.secondary.hover', css: 'background-color:var(--dss-whale-hover);' },
      { part: 'button.disabled', css: 'opacity:.5;cursor:default;' },
      ...whalePrimitiveRules
    ],
    parts,
    scopes
  )
}
