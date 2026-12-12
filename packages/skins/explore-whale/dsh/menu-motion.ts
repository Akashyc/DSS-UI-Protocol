import { bindAction } from '../../../motion/dom.ts'
import { whaleMenuAction, whaleMenuReplaceMs } from '../motion/timing.ts'

export { whaleMenuReplaceMs }
const replace = { ...whaleMenuAction, exitDurationMs: whaleMenuReplaceMs }
export const whaleMenuPortal = ':scope > ._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"][data-menu-phase]'

export function bindWhaleMenu(panel: HTMLElement, reduced: () => boolean) {
  const bound = bindAction(panel)
  const marker = 'data-dss-whale-menu-motion'
  const previousMarker = panel.getAttribute(marker)
  panel.setAttribute(marker, '')
  let previous: 'enter' | 'dismiss' | 'replace' | undefined
  let wasReduced = false
  let disposed = false
  function update() {
    if (disposed) return
    const phase = panel.getAttribute('data-menu-phase')
    const next = phase === 'dismiss' || phase === 'replace' ? phase : 'enter'
    const instant = reduced()
    const unchanged = previous === next
    const settle = instant && !wasReduced
    wasReduced = instant
    if (unchanged && !settle) return
    const first = previous === undefined
    previous = next
    if (first && phase === 'enter' && !instant) bound.play(whaleMenuAction.from, whaleMenuAction, true)
    // 宿主控制位置和卸载。切肤时已打开的菜单直接接管终态，恢复动态时不重播。
    const visible = next === 'enter'
    bound.playPhase(next === 'replace' ? replace : whaleMenuAction, visible ? 'enter' : 'exit', instant || (first && visible && phase !== 'enter'))
  }
  update()
  return {
    update,
    dispose() {
      if (disposed) return
      disposed = true
      bound.dispose()
      if (previousMarker === null) panel.removeAttribute(marker)
      else panel.setAttribute(marker, previousMarker)
    }
  }
}
