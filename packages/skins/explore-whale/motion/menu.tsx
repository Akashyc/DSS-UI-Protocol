import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'

import { bindWhaleOverlay } from './overlay.ts'
import { whaleReducedMedia } from './timing.ts'

type WhaleMenuProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & { open: boolean; enabled: boolean; children: () => ReactNode }

/** 仅依赖 React 与浏览器原生动效。选项保持直接子项，焦点和选择归调用方。 */
export function WhaleMenuSurface({ open, enabled, children, ...props }: WhaleMenuProps) {
  const [retained, setRetained] = useState(false)
  const present = open || (enabled && retained)
  const active = enabled && present
  const panel = useRef<HTMLDivElement>(null)
  const edgeX = useRef<HTMLSpanElement>(null)
  const edgeY = useRef<HTMLSpanElement>(null)
  const change = useRef<((next: boolean) => void) | undefined>(undefined)
  const wasOpen = useRef(false)

  useLayoutEffect(() => {
    if (!active || !panel.current || !edgeX.current || !edgeY.current) return
    const node = panel.current
    const doc = node.ownerDocument
    const media = doc.defaultView?.matchMedia(whaleReducedMedia)
    const reduced = () => !media || media.matches || doc.hidden
    node.hidden = !wasOpen.current
    const overlay = bindWhaleOverlay({ kind: 'menu', panel: node, edgeX: edgeX.current, edgeY: edgeY.current }, () => setRetained(false))
    change.current = (next) => overlay.setOpen(next, reduced())
    const settle = () => {
      if (reduced()) overlay.settle()
    }
    media?.addEventListener('change', settle)
    doc.addEventListener('visibilitychange', settle)
    return () => {
      doc.removeEventListener('visibilitychange', settle)
      media?.removeEventListener('change', settle)
      overlay.dispose()
      change.current = undefined
    }
  }, [active])

  useLayoutEffect(() => {
    wasOpen.current = open
    if (open || !active) setRetained(active)
    change.current?.(open)
  }, [active, open])

  if (!present) return null
  return (
    <div {...props} ref={panel}>
      {active && (
        <span data-dss-whale-menu-plane="" aria-hidden="true">
          <span ref={edgeX} data-dss-whale-edge="x" />
          <span ref={edgeY} data-dss-whale-edge="y" />
        </span>
      )}
      {children()}
    </div>
  )
}
