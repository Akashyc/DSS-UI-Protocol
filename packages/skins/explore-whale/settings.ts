import { createElement } from 'react'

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

export const settingsView = { controls: { accent: Accent } } satisfies SkinSettingsView
