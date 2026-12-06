import { animate as animateElement } from 'motion/mini'

import type { ActionFrame, SkinAction } from '../ui/index.js'

export { animate } from 'motion'

export function bindAction(element: HTMLElement | SVGElement) {
  const previous = new Map<string, [string, string]>()
  let animation: ReturnType<typeof animateElement> | undefined
  let disposed = false
  return {
    play(target: ActionFrame, action: SkinAction, reduced = false) {
      if (disposed) return
      const instant = reduced || !action.durationMs
      if (instant) animation?.cancel()
      else animation?.stop()
      for (const [name, value] of Object.entries(target)) {
        const key = name.replace(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`)
        if (!previous.has(key)) previous.set(key, [element.style.getPropertyValue(key), element.style.getPropertyPriority(key)])
        if (instant) element.style.setProperty(key, typeof value === 'number' && (key === 'width' || key === 'height') ? `${value}px` : String(value))
      }
      if (!instant) animation = animateElement(element, target, { duration: action.durationMs / 1000, ease: action.ease })
    },
    dispose() {
      disposed = true
      animation?.cancel()
      for (const [key, [value, priority]] of previous) element.style.setProperty(key, value, priority)
      previous.clear()
    }
  }
}
