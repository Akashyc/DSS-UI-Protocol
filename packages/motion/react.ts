import type { SkinAction } from '../ui/index.js'

export { AnimatePresence, motion, useIsPresent, useMotionValue } from 'motion/react'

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
