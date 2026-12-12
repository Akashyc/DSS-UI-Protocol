import { whaleEnterCurve } from './timing.ts'

/** 布局只由网格或抽屉的 CSS 过渡负责。尾鳍只响应未被打断的展开。 */
export function bindWhaleSidebar(owner: HTMLElement, fin: SVGElement | (() => SVGElement | null), property: 'grid-template-columns' | 'transform') {
  let pending: 'expand' | 'skip' | undefined
  let swing: Animation | undefined
  let disposed = false

  function settle() {
    pending = undefined
    swing?.cancel()
    swing = undefined
  }

  function arrival(event: TransitionEvent) {
    if (event.target !== owner || event.propertyName !== property || event.pseudoElement) return
    const play = pending === 'expand' && event.type === 'transitionend'
    pending = undefined
    if (!play || owner.ownerDocument.hidden) return
    // 宿主在窄轨与展开态之间会替换徽标，实际落位时再找当前节点。
    const target = typeof fin === 'function' ? fin() : fin
    if (!target) return
    const animation = target.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-4deg)', offset: 0.42 }, { transform: 'rotate(0deg)' }], {
      duration: 230,
      easing: 'ease-in-out'
    })
    swing = animation
    animation.onfinish = () => {
      if (swing === animation) swing = undefined
    }
  }

  owner.addEventListener('transitionend', arrival)
  owner.addEventListener('transitioncancel', arrival)
  return {
    change(open: boolean, reduced = false) {
      if (disposed) return
      const reversing = pending !== undefined
      settle()
      if (!reduced) pending = open && !reversing ? 'expand' : 'skip'
    },
    settle,
    dispose() {
      if (disposed) return
      disposed = true
      settle()
      owner.removeEventListener('transitionend', arrival)
      owner.removeEventListener('transitioncancel', arrival)
    }
  }
}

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
