import { bindAction } from '../../../motion/dom.ts'
import type { HostBindings } from '../../../ui/index.ts'
import { whaleMenuEdgeFrames } from '../motion/overlay.ts'
import { whaleEnterCurve, whaleMenuAction, whaleMenuReplaceMs } from '../motion/timing.ts'

export { whaleMenuReplaceMs }
const replace = { ...whaleMenuAction, exitDurationMs: whaleMenuReplaceMs }
export const whaleMenuPortal = ':scope > ._surface_1w4el_1._list_70kcw_7._portal_70kcw_43[data-menu-material][role="menu"][data-menu-phase]'

/** 菜单动画与窗口的原生动画抑制规则必须认领同一个直属门户。 */
export function createWhaleMenuPortal(host?: HostBindings) {
  if (!host) return whaleMenuPortal
  return host.selector(
    `:scope > ${host.part('MenuSurface.surface')}${host.part('Menu.list')}${host.part('Menu.portal')}[data-menu-material][role="menu"][data-menu-phase]`
  )
}

/** 模型菜单单独挂载，没有通用 Menu 的阶段信号。只移动两条伪元素，保留宿主的锚点、内容与关闭时机。 */
export function playWhaleModelEdges(panel: HTMLElement) {
  const timing = { duration: whaleMenuAction.durationMs, easing: whaleEnterCurve }
  return [
    panel.animate(whaleMenuEdgeFrames('X', 0, 1), { ...timing, pseudoElement: '::before' }),
    panel.animate(whaleMenuEdgeFrames('Y', 0, 1), { ...timing, pseudoElement: '::after' })
  ]
}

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
