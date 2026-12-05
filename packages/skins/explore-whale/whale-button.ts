import { renderSurfaceRules, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

export type WhaleButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar' | 'danger'
export type WhaleButtonSize = 'sm' | 'md'

export function whaleButtonProps(variant: WhaleButtonVariant, size: WhaleButtonSize = 'md') {
  return { 'data-dss-whale-button': variant, 'data-dss-whale-button-size': size }
}

const button = 'button[data-dss-whale-button]'
const variant = (name: WhaleButtonVariant) => `button[data-dss-whale-button="${name}"]`
const disabled = ':is(:disabled,[aria-disabled="true"])'
const enabled = `${button}:not(${disabled})`
const hover = `${enabled}:hover`
const pressed = `${enabled}:is(:active,[aria-pressed="true"])`
const parts = {
  'material.palette': ':scope',
  'button.frame': button,
  'button.outline': variant('outline'),
  'button.toolbar': variant('toolbar'),
  'button.hover': hover,
  'button.pressed': pressed,
  'button.disabled': `${button}${disabled}`,
  'button.icon': `${button} > :is(svg,[data-dss-whale-button-icon])`,
  'button.primary.outline': `${variant('primary')}, ${variant('danger')}`,
  'button.danger.label': variant('danger'),
  'button.studs': `${button}, ${hover}, ${pressed}`,
  'button.studs.focus': `${button}:focus-visible`
}

export function renderWhaleButtonStyles(scopes: SurfaceScopes) {
  return renderSurfaceRules(
    [
      {
        part: 'button.frame',
        css: 'border-radius:var(--dss-whale-radius-xs);background-color:transparent;color:var(--dss-whale-host-ink,currentColor);box-shadow:none;'
      },
      { part: 'button.outline', css: 'border-color:var(--dss-whale-edge-3);' },
      {
        part: 'button.toolbar',
        css: 'background-color:var(--dss-whale-layer-3);--dss-whale-button-hover:color-mix(in srgb,currentColor 10%,var(--dss-whale-layer-3));'
      },
      { part: 'button.hover', css: 'background-color:var(--dss-whale-button-hover,var(--dss-whale-hover));' },
      { part: 'button.pressed', css: 'background-color:color-mix(in srgb,currentColor 15%,transparent);' },
      { part: 'button.disabled', css: 'opacity:.5;cursor:not-allowed;' },
      { part: 'button.icon', css: 'color:inherit;' },
      ...whalePrimitiveRules
    ],
    parts,
    scopes
  )
}
