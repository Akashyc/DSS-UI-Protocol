import type { SkinAction } from '../ui/index.js'

export { AnimatePresence, motion, useIsPresent } from 'motion/react'

export function actionProps(action?: SkinAction, reduced = false) {
  if (!action) return { initial: false as const }
  const { from, to, exit = from, durationMs, exitDurationMs = durationMs, ease } = action
  const transition = { duration: reduced ? 0 : durationMs / 1000, ease }
  return {
    initial: reduced ? (false as const) : from,
    animate: to,
    exit: reduced ? to : { ...exit, transition: { duration: exitDurationMs / 1000, ease } },
    transition
  }
}
