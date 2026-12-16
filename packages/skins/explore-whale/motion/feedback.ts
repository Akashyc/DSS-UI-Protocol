import { whaleEnterCurve } from './timing.ts'

/** 每组并行工具只接收一个可见前台项。进度刷新不重播，同一行的完成提示可独立结束。 */
export function bindWhaleToolFeedback() {
  let front: HTMLElement | null = null
  let sweep: Animation | undefined
  const pulses = new Map<HTMLElement, Animation>()
  let disposed = false

  function settle() {
    sweep?.cancel()
    sweep = undefined
    for (const animation of pulses.values()) animation.cancel()
    pulses.clear()
  }

  return {
    foreground(line: HTMLElement | null, reduced = false, finished?: () => void) {
      if (disposed) return
      const changed = front !== line
      front = line
      if (reduced) return settle()
      if (!changed) return
      sweep?.cancel()
      sweep = undefined
      if (!line || line.ownerDocument.hidden) return
      const animation = line.animate(
        [
          { transform: 'translateX(-100%)', opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { opacity: 1, offset: 0.65 },
          { transform: 'translateX(250%)', opacity: 0 }
        ],
        { duration: 640, easing: whaleEnterCurve }
      )
      sweep = animation
      animation.onfinish = () => {
        if (sweep !== animation) return
        sweep = undefined
        finished?.()
      }
    },
    success(pins: HTMLElement, reduced = false, finished?: () => void) {
      if (disposed) return
      if (reduced) return settle()
      if (pulses.has(pins) || pins.ownerDocument.hidden) return
      const animation = pins.animate([{ opacity: 0 }, { opacity: 1, offset: 0.24 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' })
      pulses.set(pins, animation)
      animation.onfinish = () => {
        if (pulses.get(pins) !== animation) return
        pulses.delete(pins)
        finished?.()
      }
    },
    settle,
    dispose() {
      disposed = true
      front = null
      settle()
    }
  }
}
