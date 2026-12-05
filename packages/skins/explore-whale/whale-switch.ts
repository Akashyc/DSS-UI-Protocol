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
  const checked = `${button}[aria-checked="true"], ${input}:checked + ${face}`
  const accent = skin.rules.flatMap((rule) =>
    rule.part === 'switch.track' && rule.state === 'checked' ? [{ part: 'switch.accent', css: `--dss-whale-accent:${rule.value};` }] : []
  )
  return `${face} {display:none;}\n${renderSurfaceRules(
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
      'switch.face.hover': `${button}[aria-checked="false"]:enabled:hover, label:hover ${input}:enabled:not(:checked) + ${face}`,
      'control.focus': `${button}:focus-visible, ${input}:focus-visible + ${face}`,
      'control.disabled': `${button}:disabled, ${input}:disabled + ${face}`
    },
    scopes
  )}`
}
