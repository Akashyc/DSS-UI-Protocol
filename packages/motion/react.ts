import { useIsPresent } from 'motion/react'
import { useSyncExternalStore, version, type HTMLAttributes } from 'react'

import { motionAction, type SkinAction, type SkinMotion, type MotionControl } from '../ui/index.ts'
import { prefersInstant, watchMotion } from '../ui/motion.ts'

export { AnimatePresence, motion, useIsPresent, useMotionValue } from 'motion/react'

// React 18 将 inert 当作普通属性，19 起按布尔属性处理。运行时与类型都跟随消费方的 React。
type Inert = 'inert' extends keyof HTMLAttributes<HTMLElement> ? true : ''
const inert = (version.startsWith('18.') ? '' : true) as Inert

/** 将毫秒转换为 Motion 的秒数，减少动态或立即进入时跳过初始帧。 */
export function actionProps(action?: SkinAction, reduced = false) {
  if (!action) return { initial: false as const }
  const { from, to, exit = from, durationMs, exitDurationMs = durationMs, ease, exitEase = ease } = action
  const transition = { duration: reduced ? 0 : durationMs / 1000, ease }
  return {
    initial: reduced || durationMs === 0 ? (false as const) : from,
    animate: to,
    exit: reduced ? to : { ...exit, transition: { duration: exitDurationMs / 1000, ease: exitEase } },
    transition
  }
}

/** 放在 AnimatePresence 的子组件中。退出时保留画面并立即交还焦点和点击区域。 */
export function useMotionProps(config: SkinMotion, control: MotionControl, lite = false) {
  const present = useIsPresent()
  const reduced = useSyncExternalStore(watchMotion, prefersInstant, () => true)
  return {
    ...actionProps(motionAction(config, control), lite || reduced),
    ...(!present && { inert, 'aria-hidden': true as const, style: { pointerEvents: 'none' as const } })
  }
}
