import { prefersInstant, watchMotion, type SkinMotion } from '../motion.ts'
import type { MotionBinding } from './catalog.ts'
import { watchMenus } from './menu-exit.ts'
import { motionStyles, timing } from './motion-css.ts'

/** 位移沿用原生 transform，CSS 在中断时自动从当前值折返。只为指示线补一层交接或伸缩。 */
function watchTabs(selector: string, config: SkinMotion) {
  const enter = timing(config, 'tabs')
  const exit = timing(config, 'tabs', true)
  if ([enter, exit].every((action) => action.effect === 'slide' || !action.duration)) return
  const accents = new Map<Element, Animation>()
  function start(event: TransitionEvent) {
    const mark = event.target
    if (event.propertyName !== 'transform' || !(mark instanceof globalThis.HTMLElement) || !mark.matches(selector)) return
    const action = mark.nextElementSibling?.matches('[role=tab][aria-selected=true]') ? exit : enter
    if (action.effect === 'slide' || !action.duration) {
      accents.get(mark)?.cancel()
      accents.delete(mark)
      return
    }
    const slide = mark.getAnimations().find((animation) => animation instanceof globalThis.CSSTransition && animation.transitionProperty === 'transform')
    if (!slide?.effect) return
    const duration = Number(slide.effect.getComputedTiming().duration)
    const current = globalThis.getComputedStyle(mark)
    const stretch = action.effect === 'stretch'
    const frames = stretch ? [{ scale: current.scale }, { scale: '1.08 1' }, { scale: '1' }] : [{ opacity: current.opacity }, { opacity: 0.78 }, { opacity: 1 }]
    accents.get(mark)?.cancel()
    const accent = mark.animate(frames, { duration, easing: action.easing })
    if (slide.startTime !== null) accent.startTime = slide.startTime
    else {
      accent.pause()
      accent.currentTime = slide.currentTime
    }
    accents.set(mark, accent)
    accent.onfinish = () => {
      if (accents.get(mark) === accent) accents.delete(mark)
    }
  }
  globalThis.document.addEventListener('transitionrun', start, true)
  return () => {
    globalThis.document.removeEventListener('transitionrun', start, true)
    for (const animation of accents.values()) animation.cancel()
  }
}

/** AnimatedRows 已有行键、可见性、滚动与移除副本逻辑，只接管它创建的行动画时长。 */
function watchRows(selector: string, config: SkinMotion) {
  const changed = new Map<KeyframeEffect, OptionalEffectTiming>()
  const observer = new globalThis.MutationObserver((records) => {
    const lists = new Set<Element>()
    for (const { target } of records) {
      if (target instanceof globalThis.Element && (target.matches(selector) || target.nextElementSibling?.matches(selector))) lists.add(target)
    }
    for (const list of lists) {
      const exit = list.matches(selector)
      const action = timing(config, 'list', exit)
      for (const row of list.querySelectorAll(exit ? ':scope > [inert]' : ':scope > [data-row-key]')) {
        for (const animation of row.getAnimations()) {
          const effect = animation.effect
          if (
            !(effect instanceof globalThis.KeyframeEffect) ||
            changed.has(effect) ||
            animation instanceof globalThis.CSSAnimation ||
            animation instanceof globalThis.CSSTransition
          )
            continue
          const frames = effect.getKeyframes()
          if (frames.length !== 2 || !frames.every((frame) => frame.opacity !== undefined)) continue
          const original = effect.getTiming()
          const move = frames[0].transform !== undefined
          if ((move && action.effect === 'fade') || !action.duration) {
            animation.finish()
            continue
          }
          changed.set(effect, { duration: Number(original.duration), easing: original.easing })
          effect.updateTiming({ duration: action.duration, easing: action.easing })
          const forget = () => changed.delete(effect)
          animation.finished.then(forget, forget)
        }
      }
    }
  })
  observer.observe(globalThis.document.body, { childList: true, subtree: true })
  return (instant: boolean) => {
    observer.disconnect()
    for (const [effect, original] of changed) {
      if (instant) effect.updateTiming({ duration: 0 })
      else effect.updateTiming(original)
    }
    changed.clear()
  }
}

export function installMotion(config: SkinMotion, bindings: MotionBinding[], adapt?: (css: string) => string) {
  const sheet = globalThis.document.createElement('style')
  let dispose: ((instant: boolean) => void) | undefined
  const update = () => {
    const quiet = prefersInstant() || config.preset === 'instant'
    dispose?.(quiet)
    const motion: SkinMotion = quiet ? { preset: 'instant' } : config
    const { css, menu, rows, tabs } = motionStyles(motion, bindings)
    sheet.textContent = adapt ? adapt(css) : css
    const close = menu && !quiet ? watchMenus(menu, motion) : undefined
    const resetTabs = tabs ? watchTabs(tabs, motion) : undefined
    const resetRows = rows ? watchRows(rows, motion) : undefined
    dispose = (instant) => {
      close?.()
      resetTabs?.()
      resetRows?.(instant)
    }
  }
  const stop = watchMotion(update)
  update()
  globalThis.document.head.append(sheet)
  return () => {
    stop()
    dispose?.(false)
    sheet.remove()
  }
}
