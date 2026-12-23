import { createElement, useId } from 'react'

import type { SkinFieldProps, SkinSettingsView } from '../../ui/index.ts'
import { exploreWhalePalette } from './material.ts'

function Accent({ value, change, finish, children }: SkinFieldProps) {
  return createElement(
    'div',
    { role: 'group', 'aria-label': '强调色', className: 'dss-palette' },
    ...exploreWhalePalette.map(({ name, accent }) =>
      createElement('button', {
        key: accent,
        type: 'button',
        title: name,
        'aria-label': name,
        'aria-pressed': String(value).toLowerCase() === accent,
        style: { backgroundColor: accent, borderRadius: 'var(--dss-whale-radius-xs, 2px)' },
        onClick: () => {
          if (change(accent)) finish()
        }
      })
    ),
    children
  )
}

const motionOptions: Record<string, [string, string]> = {
  follow: ['窗面随指针轻轻倾斜。拖动空白处可旋转，松手回位。', 'M4 9 33 5v26L4 27Z M11 8v20 M4 13l29-2 M24 15l19 8-7 2-3 7Z'],
  drag: ['窗面不跟随指针。拖动空白处时旋转，松手回位。', 'M10 11 34 4v28l-24-7Z M16 10v16 M10 15l24-4 M38 15c17 9-11 15-31 9 M7 24l4 4M7 24l6-3'],
  still: ['指针移动时只带动背景。仍可拖动窗内空白处旋转。', 'M8 9H2m6-4-5 4 5 4 M40 27h6m-6-4 5 4-5 4 M10 10l27-2v20l-27-2Z M17 10v16 M10 14l27-1']
}

const motionStyles = `
.dss-skin-settings .dss-field:has(.dss-whale-motion){display:block;padding-block:16px}
.dss-skin-settings .dss-value:has(.dss-whale-motion){display:block;max-width:none;margin-top:10px}
.dss-whale-motion{--line:var(--dss-whale-line,var(--dsw-alias-state-business-primary));border:1px solid var(--dsw-alias-border-l3);border-radius:4px}
.dss-whale-motion label{display:flex;align-items:center;gap:14px;min-height:88px;box-sizing:border-box;padding:12px 16px;cursor:pointer}
.dss-whale-motion label+label{border-top:1px solid var(--dsw-alias-border-l3)}
.dss-whale-motion label:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dss-whale-motion label:has(:checked){box-shadow:inset 3px 0 var(--line);background:color-mix(in srgb,var(--line) 11%,transparent)}
.dss-whale-motion input{flex:none;margin:0;width:17px;height:17px;accent-color:var(--line);cursor:pointer}
@media (forced-colors:none){
  .dss-whale-motion input{appearance:none;border:1px solid var(--dsw-alias-label-secondary);border-radius:50%;background:var(--dsw-alias-bg-overlay)}
  .dss-whale-motion input:checked{border-color:var(--line);background:radial-gradient(circle,var(--line) 0 43%,var(--dsw-alias-bg-overlay) 47%)}
}
.dss-whale-motion input:focus-visible{outline:2px solid var(--dss-whale-focus-ink,Highlight);outline-offset:3px}
.dss-whale-motion span{flex:1;min-width:0}
.dss-whale-motion small{display:block;margin-top:3px;color:var(--dsw-alias-label-secondary);line-height:1.6}
.dss-whale-motion svg{flex:none;width:46px;height:36px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;stroke-linecap:round;opacity:.7}
.dss-whale-motion :checked~svg{color:var(--line);opacity:1}`

function SettingsMotion({ field, value, change }: SkinFieldProps) {
  const name = useId()
  if (field.type !== 'select') return null
  return createElement(
    'div',
    { role: 'radiogroup', 'aria-label': field.label, className: 'dss-whale-motion' },
    createElement('style', null, motionStyles),
    ...field.options.map((option) => {
      const [help, icon] = motionOptions[option.value]
      return createElement(
        'label',
        { key: option.value },
        createElement('input', { type: 'radio', name, value: option.value, checked: value === option.value, onChange: () => change(option.value) }),
        createElement('span', null, option.label, createElement('small', null, help)),
        createElement('svg', { viewBox: '0 0 48 36', 'aria-hidden': true }, createElement('path', { d: icon }))
      )
    })
  )
}

export const settingsView = { controls: { accent: Accent, settingsMotion: SettingsMotion } } satisfies SkinSettingsView
