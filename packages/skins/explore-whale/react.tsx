import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'

import { actionProps, AnimatePresence, motion, useIsPresent } from '../../motion/react.ts'
import { whaleActions } from './explore-whale.ts'

const media = '(prefers-reduced-motion: reduce), (forced-colors: active)'
const subscribe = (notify: () => void) => {
  const query = globalThis.matchMedia(media)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}
const getReduced = () => globalThis.matchMedia(media).matches

function Panel({ reduced, children }: { reduced: boolean; children: ReactNode }) {
  const present = useIsPresent()
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (ref.current) ref.current.inert = !present
  }, [present])
  return (
    <motion.div {...actionProps(whaleActions.panel, reduced)} ref={ref} aria-hidden={present ? undefined : true}>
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
