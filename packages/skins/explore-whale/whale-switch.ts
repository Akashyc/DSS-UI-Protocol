import { renderSurfaceRules, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import type { SkinDefinition } from '../../ui/style-contract.ts'
import { whaleControlRules } from './whale-controls.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

export const whaleSwitchProps = {
  control: 'data-dss-whale-switch',
  frame: 'data-dss-whale-switch-frame',
  face: 'data-dss-whale-switch-face',
  thumb: 'data-dss-whale-switch-thumb'
} as const

export function renderWhaleSwitchStyles(skin: SkinDefinition, scopes: SurfaceScopes) {
  const control = `[${whaleSwitchProps.control}]`
  const button = `button${control}`
  const input = `input${control}`
  const face = `[${whaleSwitchProps.face}]`
  const enabled = ':enabled:not([aria-disabled="true"])'
  const checked = `${button}[aria-checked="true"], ${input}:checked + ${face}`
  const accent = skin.rules.flatMap((rule) =>
    rule.part === 'switch.track' && rule.state === 'checked' ? [{ part: 'switch.accent', css: `--dss-whale-accent:${rule.value};` }] : []
  )
  return `${face} {display:none;}
@media (forced-colors:active) {
  ${scopes.base} ${button}[role="switch"] {
    box-sizing:border-box;inline-size:auto;min-inline-size:4.875rem;block-size:auto;min-block-size:1.75rem;
    padding:0 .5rem;border:1px solid ButtonText;background:ButtonFace;color:ButtonText;
  }
  ${scopes.base} ${button}[role="switch"] > [${whaleSwitchProps.thumb}] {display:none;}
  ${scopes.base} ${button}[role="switch"]::before {content:var(--dss-whale-switch-caption,'关 · Off') / '';}
  ${scopes.base} ${button}[role="switch"][aria-checked="true"]::before {content:var(--dss-whale-switch-caption,'开 · On') / '';}
  ${scopes.base} ${button}:is(:disabled,[aria-disabled="true"]) {opacity:1;color:GrayText;border-color:GrayText;}
  ${scopes.base} ${control}:focus-visible {outline:2px solid Highlight;outline-offset:2px;}
}
${renderSurfaceRules(
  [...whalePrimitiveRules, ...whaleControlRules, ...accent],
  {
    'material.palette': ':scope',
    'control.palette': ':scope',
    'switch.control': `[${whaleSwitchProps.frame}]`,
    'switch.input': input,
    'switch.thumb': `${button} > [${whaleSwitchProps.thumb}]`,
    'switch.face': `${button}, ${face}`,
    'switch.face.studs': `${button}, ${face}`,
    'switch.caption': `${button}::before, ${face}::before`,
    'switch.caption.centered': `${button}::before, ${face}::before`,
    'switch.face.checked': checked,
    'switch.accent': checked,
    'switch.face.hover': `${button}[aria-checked="false"]${enabled}:hover:not(:active), label:hover ${input}${enabled}:not(:checked,:active) + ${face}`,
    'switch.face.pressed': `${button}${enabled}:active, ${input}${enabled}:active + ${face}`,
    'control.focus.inset': `${button}:focus-visible, ${input}:focus-visible + ${face}`,
    'control.disabled': `${button}:is(:disabled,[aria-disabled="true"]), ${input}:is(:disabled,[aria-disabled="true"]) + ${face}`
  },
  scopes
)}`
}
