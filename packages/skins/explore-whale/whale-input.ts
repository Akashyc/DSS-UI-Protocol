import { renderSurfaceRules, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import type { SkinDefinition } from '../../ui/style-contract.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'

export const whaleInputProps = {
  field: 'data-dss-whale-input-field',
  input: 'data-dss-whale-input',
  group: 'data-dss-whale-input-group',
  focusPreview: 'data-dss-whale-input-focus'
} as const

const field = `[${whaleInputProps.field}]`
const input = `input[${whaleInputProps.input}]`

export function renderWhaleInputStyles(skin: SkinDefinition, scopes: SurfaceScopes) {
  const focus = skin.rules.find((rule) => rule.part === 'input.surface' && rule.state === 'focus')
  return `${field}:not([${whaleInputProps.group}]), [${whaleInputProps.group}] > :first-child {display:inline-flex;align-items:center;gap:6px;}
${field}:not([${whaleInputProps.group}]) {height:32px;padding:0 8px;border:.5px solid GrayText;}
${input} {flex:1;min-inline-size:0;font:inherit;font-size:14px;line-height:22px;}
@media (forced-colors: active) {${field}:focus-within {outline:2px solid Highlight;outline-offset:2px;}}
${renderSurfaceRules(
  [
    ...whalePrimitiveRules,
    { part: 'input.frame', css: 'border-color:var(--dss-whale-edge-3);border-radius:var(--dss-whale-radius-xs);background-color:var(--dss-whale-layer-3);' },
    {
      part: 'input.text',
      css: 'border:0;outline:none;background:transparent;color:var(--dss-whale-host-ink,CanvasText);caret-color:var(--dss-whale-accent-text);'
    },
    { part: 'input.placeholder', css: 'color:var(--dss-whale-host-secondary,GrayText);opacity:1;' },
    { part: 'input.focus', css: `border-color:var(--dss-whale-focus-ink,${focus?.part === 'input.surface' ? focus.value : 'Highlight'});` },
    { part: 'input.keyboard', css: 'outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;' },
    { part: 'input.disabled', css: 'opacity:1;background-color:var(--dss-whale-disabled-surface);border-color:var(--dss-whale-edge-3);' },
    { part: 'input.unavailable', css: 'opacity:1;color:var(--dss-whale-disabled-text);cursor:not-allowed;' }
  ],
  {
    'material.palette': ':scope',
    'input.frame': field,
    'input.text': input,
    'input.placeholder': `${input}::placeholder`,
    'input.focus': `${field}:is(:focus-within,[${whaleInputProps.focusPreview}])`,
    'input.keyboard': `${field}:has(${input}:focus-visible)`,
    'input.disabled': `${field}:has(${input}:is(:disabled,[aria-disabled="true"]))`,
    'input.unavailable': `${input}:is(:disabled,[aria-disabled="true"]), ${input}:is(:disabled,[aria-disabled="true"])::placeholder`
  },
  scopes
)}`
}
