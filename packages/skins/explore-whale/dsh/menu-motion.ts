import { bindAction } from '../../../motion/dom.ts'
import { whaleActions } from '../explore-whale.ts'

export const whaleMenuReplaceMs = 60
export const whaleMenuPortal = ':scope > ._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"][data-menu-phase]'

export function bindWhaleMenu(panel: HTMLElement, reduced: () => boolean) {
  const action = whaleActions.panel
  const bound = bindAction(panel)
  const marker = 'data-dss-whale-menu-motion'
  const previousMarker = panel.getAttribute(marker)
  panel.setAttribute(marker, '')
  let previous: string | null | undefined
  let wasReduced: boolean | undefined
  function update() {
    const phase = panel.getAttribute('data-menu-phase')
    const instant = reduced()
    const exiting = phase === 'dismiss' || phase === 'replace'
    if (previous !== undefined && instant === wasReduced && (phase === previous || (!exiting && previous !== 'dismiss' && previous !== 'replace'))) return
    const first = previous === undefined
    previous = phase
    wasReduced = instant
    if (first && phase === 'enter' && !instant) bound.play(action.from, action, true)
    const durationMs = phase === 'replace' ? whaleMenuReplaceMs : exiting ? action.exitDurationMs : action.durationMs
    bound.play(exiting ? action.exit : action.to, { ...action, durationMs }, instant || (first && phase !== 'enter' && !exiting))
  }
  update()
  return {
    update,
    dispose() {
      bound.dispose()
      if (previousMarker === null) panel.removeAttribute(marker)
      else panel.setAttribute(marker, previousMarker)
    }
  }
}
