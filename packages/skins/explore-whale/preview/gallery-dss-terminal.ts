import type { renderWhaleSurfaces } from '../whale-surfaces.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}
const material = { 'material.palette': ':scope', 'control.palette': ':scope', 'terminal.surface': ':scope' }
const select = 'select.dss-appearance-select'
const choices = '.dss-choice-strip'
const row = `:is(.dss-terminal-appearance-toggle, ${choices}, .dss-select-row)`

const controlStyles = (render: typeof renderWhaleSurfaces) =>
  render(
    {
      ...material,
      'form.action': row,
      'form.row.idle': `${row}:not(:hover)`,
      'form.row.corners': `${row}::before`,
      'settings.row.hover': `${row}:hover`,
      'settings.row.label': ':is(.dss-terminal-switch-copy, .dss-choice-title, .dss-select-row)',
      'settings.hint': '.dss-terminal-switch-hint',
      'field.surface': select,
      'field.select': select,
      'field.focus': `${select}:focus`,
      'parameter.options': '.dss-choice-options',
      'parameter.choice': '.dss-choice-face',
      'parameter.choice.hover': 'label:hover input:enabled:not(:checked) + .dss-choice-face',
      'parameter.choice.selected': 'input:checked + .dss-choice-face',
      'control.focus': `input:focus-visible + .dss-choice-face, ${select}:focus-visible`,
      'control.disabled': `input:disabled + .dss-choice-face, ${select}:disabled`
    },
    scopes
  )

const paletteStyles = (render: typeof renderWhaleSurfaces) => `${render(
  {
    ...material,
    'palette.swatch': '.dss-terminal-appearance-swatch',
    'palette.editor': '.dss-terminal-color-editor',
    'palette.picker': '.dss-terminal-color-picker',
    'palette.plane': '.dss-terminal-color-plane',
    'palette.hue': '.dss-terminal-color-hue',
    'palette.hue.thumb': '.dss-terminal-color-hue > span',
    'palette.fields': '.dss-terminal-color-fields',
    'palette.value': '.dss-terminal-color-fields input',
    'palette.channels': '.dss-terminal-color-rgb',
    'field.surface': '.dss-terminal-color-fields input',
    'field.text': '.dss-terminal-color-fields input'
  },
  scopes
)}
.dss-terminal-color-hue { cursor: default; }
`

export function whaleTerminalStyles(render: typeof renderWhaleSurfaces) {
  return { controlCss: controlStyles(render), paletteCss: paletteStyles(render), hudCss: render(material, scopes) }
}
