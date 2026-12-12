import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'

import { actionProps, AnimatePresence, motion, useIsPresent, useMotionValue } from '../../motion/react.ts'
import { whaleActions } from './explore-whale.ts'
import { whaleReducedMedia } from './motion/timing.ts'

export * from './controls.ts'
export { WhaleMenuSurface } from './menu.ts'

const subscribe = (notify: () => void) => {
  const query = globalThis.matchMedia(whaleReducedMedia)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}
const getReduced = () => globalThis.matchMedia(whaleReducedMedia).matches

function Panel({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  const present = useIsPresent()
  const ref = useRef<HTMLDivElement>(null)
  const opacity = useMotionValue<number>(whaleActions.panel.to.opacity)
  useLayoutEffect(() => {
    if (ref.current) ref.current.inert = !present
    // 进入目标一直是 1，单改时长不会打断已启动的 Motion 动画。只结束本面板持有的值。
    if (present && reduced) opacity.jump(whaleActions.panel.to.opacity)
  }, [present, reduced, opacity])
  return (
    <motion.div {...actionProps(whaleActions.panel, reduced)} ref={ref} aria-hidden={present ? undefined : true} style={{ opacity }}>
      {children}
    </motion.div>
  )
}

export function WhalePanelPresence({ open, lite = false, children }: { open: boolean; lite?: boolean; children: ReactNode }) {
  const reduced = useSyncExternalStore(subscribe, getReduced, () => true)
  if ((lite || reduced) && !open) return null
  return (
    <AnimatePresence initial={false}>
      {open && (
        <Panel key="panel" reduced={lite || reduced}>
          {children}
        </Panel>
      )}
    </AnimatePresence>
  )
}
