import { whaleActions, whaleDialogTransform, whaleEnterCurve, whaleExitCurve, whaleMenuAction, whaleMenuReplaceMs } from './timing.ts'

export type WhaleOverlay =
  | { kind: 'menu'; panel: HTMLElement; body?: HTMLElement; edgeX: HTMLElement; edgeY: HTMLElement }
  | { kind: 'dialog'; panel: HTMLElement; plane: HTMLElement; veil?: HTMLElement }

export function whaleMenuEdgeFrames(axis: 'X' | 'Y', from: number, to: number) {
  const positions = [from, to]
  if (Math.min(from, to) < 0.45 && Math.max(from, to) > 0.45) positions.splice(1, 0, 0.45)
  return positions.map((value) => ({
    offset: from === to ? value : (value - from) / (to - from),
    transform: `translate${axis}(${(1 - value) * 100}%)`,
    opacity: Math.min(value / 0.45, (1 - value) / 0.55)
  }))
}

/** 只绑定自有浮层。调用方控制锚点、键盘导航和返焦目标，hidden 表示初始开关。 */
export function bindWhaleOverlay(layers: WhaleOverlay, onExited?: () => void) {
  const { panel } = layers
  const veil = layers.kind === 'dialog' ? layers.veil : undefined
  const action = layers.kind === 'menu' ? whaleMenuAction : whaleActions.panel
  const priorInert = panel.inert
  let open = !panel.hidden
  let disposed = false
  let run: { effects: Animation[]; at: number; alpha: number } | undefined
  let swap: { animation: Animation; offset: number } | undefined

  function stopSwap() {
    if (!swap) return
    swap.animation.onfinish = null
    swap.animation.cancel()
    swap = undefined
  }

  function interrupt() {
    const end = Number(open)
    if (!run) return { at: end, alpha: end }
    const progress = run.effects[0].effect?.getComputedTiming().progress ?? 0
    const mix = (start: number) => start + (end - start) * progress
    const current = { at: mix(run.at), alpha: mix(run.alpha) }
    run.effects[0].onfinish = null
    for (const animation of run.effects) animation.cancel()
    run = undefined
    return current
  }

  function finishPanel() {
    const leaving = !open && !panel.hidden
    interrupt()
    panel.hidden = !open
    if (veil) veil.hidden = !open
    panel.inert = priorInert
    if (leaving && !disposed) onExited?.()
  }

  function settle() {
    if (disposed) return
    finishPanel()
    stopSwap()
  }

  function setOpen(next: boolean, reduced = false, returnFocus?: HTMLElement | null) {
    if (disposed) return
    if (next === open) {
      if (reduced) settle()
      return
    }
    const continuing = Boolean(run)
    const current = interrupt()
    const { at } = current
    // 初次显示即能读到确认文案。退场折返则延续当前透明度，不闪回首帧。
    const alpha = next && !continuing ? 1 : current.alpha
    const end = Number(next)
    open = next
    if (!open) {
      stopSwap()
      returnFocus?.focus({ preventScroll: true })
      if (disposed || open) return
    }
    if (reduced || (at === end && alpha === end)) return settle()
    panel.hidden = false
    if (veil) veil.hidden = false
    panel.inert = !open || priorInert
    const timing = {
      duration: (open ? action.durationMs : action.exitDurationMs) * Math.max(0.3, Math.abs(at - end)),
      easing: open ? whaleEnterCurve : whaleExitCurve,
      fill: 'both'
    } as const
    const effects = [panel.animate({ opacity: [alpha, end] }, timing)]
    if (layers.kind === 'menu') {
      effects.push(layers.edgeX.animate(whaleMenuEdgeFrames('X', at, end), timing), layers.edgeY.animate(whaleMenuEdgeFrames('Y', at, end), timing))
      if (layers.body) effects.push(layers.body.animate({ opacity: [0.65 + 0.35 * at, 0.65 + 0.35 * end] }, timing))
    } else {
      if (veil) effects.push(veil.animate({ opacity: [at, end] }, timing))
      if (panel.ownerDocument.defaultView?.matchMedia('(min-width: 761px)').matches) {
        const frames = [at, end].map((value) => ({ transform: whaleDialogTransform(value) }))
        effects.push(layers.plane.animate(frames, timing))
      }
    }
    run = { effects, at, alpha }
    effects[0].onfinish = () => {
      if (run?.effects === effects) finishPanel()
    }
  }

  return {
    setOpen,
    replace(page: HTMLElement, direction: -1 | 1, reduced = false) {
      if (disposed || layers.kind !== 'menu') return
      if (reduced) return settle()
      if (!open) return
      const offset = swap ? swap.offset * (1 - (swap.animation.effect?.getComputedTiming().progress ?? 0)) : direction * 3
      stopSwap()
      if (Math.abs(offset) < 0.001) return
      const animation = page.animate(
        [
          { opacity: 1 - 0.22 * Math.abs(offset / 3), transform: `translateX(${offset}px)` },
          { opacity: 1, transform: 'translateX(0)' }
        ],
        { duration: whaleMenuReplaceMs, easing: whaleEnterCurve }
      )
      swap = { animation, offset }
      animation.onfinish = () => {
        if (swap?.animation === animation) swap = undefined
      }
    },
    settle,
    dispose() {
      if (disposed) return
      disposed = true
      if (run) finishPanel()
      stopSwap()
    }
  }
}
