import type { renderWhaleSurfaces } from '../whale-surfaces.ts'
import { basicBindings, compositeStateBindings, sharedBindings } from './specimens/common.ts'
import {
  outputBindings,
  sessionActionBindings,
  messageBindings,
  conversationLayoutBindings,
  composerAndPreferenceBindings,
  contextAndToolBindings
} from './specimens/conversation.ts'
import { specimenLayouts } from './specimens/layout.ts'
import {
  modalCards,
  modalBindings,
  statusSpecimens,
  tooltipBubbles,
  compositeTags,
  tagTones,
  compositeFields,
  compositeCheckboxes,
  nestedMenuPlates
} from './specimens/overlays.ts'
import { panelSpecimenBindings, artifactAndTaskBindings } from './specimens/panels.ts'
import { appearanceSettingsBindings, modelSettingsBindings, pluginAndInspectorBindings, onboardingStateBindings } from './specimens/settings.ts'
import { shellSpecimenBindings, dockBindings, dockContentBindings, fileViewBindings } from './specimens/shell.ts'

const scopes = {
  base: ':host',
  light: ':host(:not([data-ds-dark-theme]))',
  dark: ':host([data-ds-dark-theme])',
  lite: ':host([data-dss-hud-lite="true"])'
}

const palettes = {
  'material.palette': ':scope',
  'chat.palette': ':scope',
  'shell.palette': ':scope',
  'control.palette': ':scope',
  'shape.tokens': ':scope',
  'label.reading': ':scope'
}

// 同一标本命中多组时取首个匹配项，通用映射最后兜底。弹窗、状态和其他叠层在选定后合并。
const bindingPriority = [
  basicBindings,
  outputBindings,
  appearanceSettingsBindings,
  shellSpecimenBindings,
  panelSpecimenBindings,
  sessionActionBindings,
  messageBindings,
  conversationLayoutBindings,
  composerAndPreferenceBindings,
  dockBindings,
  dockContentBindings,
  fileViewBindings,
  modelSettingsBindings,
  pluginAndInspectorBindings,
  contextAndToolBindings,
  artifactAndTaskBindings,
  onboardingStateBindings,
  compositeStateBindings,
  sharedBindings
]

/** 在选定的基础映射上叠加标本状态，未绑定的标本不生成样式。 */
export function whaleShadowOverlay(id: string, render: typeof renderWhaleSurfaces): string {
  const bindings = bindingPriority.find((group) => Object.hasOwn(group, id))
  const surface = modalCards.includes(id) ? { ...modalBindings, ...bindings?.[id] } : bindings?.[id]
  const session = surface?.['shell.session']
  const title = session && { 'shell.session-title-current': `:is(${session})[aria-selected="true"] :is(.c0-title,.c1-title,.c1-searchResultTitle)` }
  // 同一标本里可同时有菜单和弹窗或缩放条，阴影变量须在各自的外壳上求值。
  const elevation = surface?.['menu.frame'] && {
    'material.elevation': [surface['material.elevation'], surface['menu.frame'], surface['menu.frame.child']].filter(Boolean).join(', ')
  }
  const status = Object.hasOwn(statusSpecimens, id) ? statusSpecimens[id] : undefined
  const toastSeat = '.toast[role="alert"]'
  const toast = (id === 'toast' || id.endsWith('-toast') || id === 'toast-entry' || id === 'quota-notice-host') && {
    'toast.tokens': toastSeat,
    'toast.surface': toastSeat,
    'material.elevation': toastSeat,
    'icon.warning': `${toastSeat} > .icon:not(.success)`,
    'icon.success': `${toastSeat} > .icon.success`,
    'toast.action': `${toastSeat} button.action`,
    'toast.action.hot': `${toastSeat} button.action:enabled:is(:hover,:focus-visible)`,
    'control.focus': `${toastSeat} button.action:focus-visible`
  }
  const bubble = Object.hasOwn(tooltipBubbles, id) ? tooltipBubbles[id] : undefined
  const tooltip = bubble && {
    'tooltip.tokens': bubble,
    'tooltip.bubble': bubble,
    'tooltip.key.edge': `${bubble} :is(.c1-joined,.c2-joined,:not(.c1-joined,.c2-joined) > :is(kbd.c1-key,kbd.c2-key))`
  }
  const planes = [surface?.['overlay.plane'], surface?.['overlay.dock-float'], surface?.['toast.surface'], toast && toastSeat, bubble]
    .filter(Boolean)
    .join(', ')
  const overlay = planes && { 'overlay.plane': planes }
  const tag = Object.hasOwn(compositeTags, id) ? compositeTags[id] : undefined
  const tags = tag && { 'label.tag': `${tag}[data-tone]`, ...Object.fromEntries(tagTones.map((tone) => [`label.tag.${tone}`, `${tag}[data-tone="${tone}"]`])) }
  const field = Object.hasOwn(compositeFields, id) ? `:is(${compositeFields[id]})` : undefined
  const fields = field && {
    'field.surface': [surface?.['field.surface'], field].filter(Boolean).join(', '),
    'field.text': [surface?.['field.text'], field].filter(Boolean).join(', '),
    'field.copy.placeholder': `${field}::placeholder`,
    'field.disabled': [surface?.['field.disabled'], `${field}:disabled`].filter(Boolean).join(', '),
    'field.invalid': [surface?.['field.invalid'], `${field}[aria-invalid="true"]`].filter(Boolean).join(', ')
  }
  const checkbox = Object.hasOwn(compositeCheckboxes, id) ? { 'choice.checkbox': compositeCheckboxes[id] } : undefined
  const plates = Object.hasOwn(nestedMenuPlates, id)
    ? { 'popover.plate': [surface?.['popover.plate'], nestedMenuPlates[id]].filter(Boolean).join(', ') }
    : undefined
  if (!surface && !status && !toast && !tags && !fields && !checkbox && !tooltip && !plates) return ''
  const styles = render(
    { ...palettes, ...surface, ...elevation, ...title, ...status, ...tags, ...fields, ...checkbox, ...tooltip, ...toast, ...plates, ...overlay },
    scopes
  )
  return Object.hasOwn(specimenLayouts, id) ? `${styles}${specimenLayouts[id]}` : styles
}
