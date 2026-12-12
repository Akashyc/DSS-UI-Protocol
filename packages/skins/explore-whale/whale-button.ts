import { renderSurfaceRules, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import { whaleActions } from './motion/timing.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

export type WhaleButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar' | 'danger'
export type WhaleButtonSize = 'sm' | 'md'

export function whaleButtonProps(variant: WhaleButtonVariant, size: WhaleButtonSize = 'md') {
  return { 'data-dss-whale-button': variant, 'data-dss-whale-button-size': size }
}

const button = 'button[data-dss-whale-button]'
const variant = (name: WhaleButtonVariant) => `button[data-dss-whale-button="${name}"]`
const disabled = ':is(:disabled,[aria-disabled="true"])'
function buttonBindings(button: string) {
  const enabled = `${button}:not(${disabled})`
  const hover = `${enabled}:hover:not(:active,[aria-pressed="true"])`
  const pressed = `${enabled}:active`
  return {
    'button.feedback': enabled,
    'button.hover': hover,
    'button.pressed': pressed,
    'button.selected': `${enabled}[aria-pressed="true"]`,
    'button.disabled': `${button}${disabled}`,
    'button.frame': button,
    'button.studs': `${enabled}, ${hover}, ${pressed}`,
    'button.studs.focus': `${button}:focus-visible`
  }
}
const parts = {
  ...buttonBindings(button),
  'material.palette': ':scope',
  'button.regular': `${button}[data-dss-whale-button-size="md"]`,
  'button.compact': `${button}[data-dss-whale-button-size="sm"]`,
  'button.outline': variant('outline'),
  'button.toolbar': variant('toolbar'),
  'button.icon': `${button} > :is(svg,[data-dss-whale-button-icon])`,
  'button.primary.outline': `${variant('primary')}, ${variant('danger')}`,
  'button.danger.label': variant('danger')
}

export function renderWhaleButtonStyles(scopes: SurfaceScopes, outlineButton?: string) {
  const feedback = whaleActions.feedback
  return renderSurfaceRules(
    [
      {
        part: 'button.frame',
        css: 'display:inline-flex;align-items:center;justify-content:center;padding-block:0;line-height:1;border-radius:var(--dss-whale-radius-xs);background-color:transparent;color:var(--dss-whale-host-ink,currentColor);box-shadow:none;'
      },
      { part: 'button.regular', css: 'font-size:14px;' },
      { part: 'button.compact', css: 'font-size:13px;' },
      { part: 'button.outline', css: 'border-color:var(--dss-whale-edge-3);' },
      {
        part: 'button.toolbar',
        css: 'background-color:var(--dss-whale-layer-3);'
      },
      { part: 'button.hover', css: 'background-color:var(--dss-whale-button-hover,var(--dss-whale-control-hover));' },
      { part: 'button.selected', css: 'background-color:var(--dss-whale-control-selected);box-shadow:inset 0 2px var(--dss-whale-line);' },
      { part: 'button.pressed', css: 'background-color:var(--dss-whale-button-pressed,var(--dss-whale-control-pressed));' },
      {
        part: 'button.feedback',
        when: 'motion',
        css: `transition:background-color ${feedback.durationMs}ms ease-out; &:active {transition-duration:${feedback.exitDurationMs}ms;}`
      },
      { part: 'button.feedback', when: 'lite', css: 'transition:none; &:active {transition:none;}' },
      { part: 'button.icon', css: 'color:inherit;' },
      ...whalePrimitiveRules
    ],
    outlineButton ? { ...buttonBindings(outlineButton), 'button.outline': outlineButton } : parts,
    scopes
  )
}
