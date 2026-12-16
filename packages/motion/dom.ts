import { animate as animateElement } from 'motion/mini'

import { motionAction, type MotionControl, type SkinMotion, type ActionFrame, type SkinAction } from '../ui/index.js'
import { prefersInstant, watchMotion } from '../ui/motion.js'

export { animate } from 'motion'

export function bindAction(element: HTMLElement | SVGElement) {
  const previous = new Map<string, [string, string]>()
  let animation: ReturnType<typeof animateElement> | undefined
  let disposed = false
  let stopWatching: (() => void) | undefined
  function restore(except?: ActionFrame) {
    for (const [key, [value, priority]] of previous) {
      if (except && Object.hasOwn(except, key)) continue
      element.style.setProperty(key, value, priority)
      previous.delete(key)
    }
  }
  function play(target: ActionFrame, action: SkinAction, reduced = false) {
    if (disposed) return
    const instant = reduced || !action.durationMs
    // stop 将当前画面交给下一段。直接切换或释放时取消旧动画，不让结束回调写回旧目标。
    if (instant) animation?.cancel()
    else animation?.stop()
    for (const [name, value] of Object.entries(target)) {
      const key = name.replace(/[A-Z]/gu, (letter) => `-${letter.toLowerCase()}`)
      if (!previous.has(key)) previous.set(key, [element.style.getPropertyValue(key), element.style.getPropertyPriority(key)])
      if (instant) element.style.setProperty(key, typeof value === 'number' && (key === 'width' || key === 'height') ? `${value}px` : String(value))
    }
    animation = instant ? undefined : animateElement(element, target, { duration: action.durationMs / 1000, ease: action.ease })
  }
  return {
    play,
    playPreset(config: SkinMotion, control: MotionControl, phase: 'enter' | 'exit', reduced = false) {
      if (disposed) return
      if (!reduced)
        stopWatching ??= watchMotion(() => {
          if (prefersInstant()) animation?.complete()
        })
      const action = motionAction(config, control)
      animation?.stop()
      animation = undefined
      restore(action.to)
      if (!previous.size && phase === 'enter') play(action.from, action, true)
      playPhase(action, phase, reduced || prefersInstant())
    },
    playPhase,
    dispose() {
      if (disposed) return
      disposed = true
      stopWatching?.()
      animation?.cancel()
      animation = undefined
      restore()
    }
  }
  function playPhase(action: SkinAction, phase: 'enter' | 'exit', reduced = false) {
    if (phase === 'enter') play(action.to, action, reduced)
    else play(action.exit ?? action.from, { ...action, durationMs: action.exitDurationMs ?? action.durationMs, ease: action.exitEase ?? action.ease }, reduced)
  }
}
