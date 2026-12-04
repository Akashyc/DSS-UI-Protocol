import * as React from 'react'

type Tone = 'success' | 'attention' | 'error'
export type Notify = (group: string, tone: Tone, text: string) => void
type Notice = { id: number; group: string; tone: Tone; text: string; count: number }

/** 每次挂载插件创建一份。成功按操作合并；不同错误独立保留，同因重复只增加次数。 */
export function createNotifications() {
  let items: readonly Notice[] = []
  let sequence = 0
  let disposed = false
  const listeners = new Set<(added?: Notice) => void>()
  function publish(next: readonly Notice[], added?: Notice) {
    items = next
    for (const listener of listeners) listener(added)
  }
  const notify: Notify = (group, tone, text) => {
    if (disposed) return
    const before = items.find((item) => item.group === group && item.tone === tone && (tone === 'success' || item.text === text))
    const next = { group, tone, text, id: before?.id ?? ++sequence, count: (before?.count ?? 0) + 1 }
    publish([next, ...items.filter((item) => item !== before)], next)
  }
  return {
    notify,
    snapshot: () => items,
    subscribe(listener: (added?: Notice) => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    close(id: number) {
      publish(items.filter((item) => item.id !== id))
    },
    dispose() {
      disposed = true
      publish([])
      listeners.clear()
    }
  }
}

type Center = ReturnType<typeof createNotifications>
function noticeText(item: Notice) {
  return item.count > 1 ? `${item.text}（${item.count} 次）` : item.text
}

const styles = `
.dss-notice-live {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.dss-notice-tray {
  position: fixed;
  inset: auto min(1rem, 4vw) min(1rem, 4vh) auto;
  z-index: 1000;
  box-sizing: border-box;
  inline-size: max-content;
  max-inline-size: min(23rem, 92vw);
  max-block-size: 70vh;
  margin: 0;
  padding: 0.25rem;
  overflow: auto;
  overscroll-behavior: contain;
  border: 0;
  background: transparent;
  pointer-events: none;
}
.dss-notice-tray:empty { display: none; }
.dss-notice-tray > div {
  display: flex;
  align-items: start;
  gap: 0.4rem;
  padding: 0.35rem 0.6rem;
  border: 0.5px solid var(--dss-notice-edge, GrayText);
  border-radius: 0.3rem;
  background: var(--dss-notice-bg, Canvas);
  color: var(--dss-notice-ink, CanvasText);
  font-size: 0.8125rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
  pointer-events: auto;
}
.dss-notice-tray > div + div { margin-block-start: 0.3rem; }
.dss-notice-tray svg { flex: none; inline-size: 1rem; block-size: 1rem; margin-block-start: 0.125rem; }
.dss-notice-tray [data-tone="success"] svg { color: var(--dss-notice-success, currentColor); }
.dss-notice-tray [data-tone="attention"] svg { color: var(--dss-notice-attention, currentColor); }
.dss-notice-tray [data-tone="error"] svg { color: var(--dss-notice-error, currentColor); }
.dss-notice-tray button {
  flex: none;
  margin-inline-start: auto;
  padding: 0.125rem 0.375rem;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}
.dss-notice-tray button:is(:hover, :focus-visible) { text-decoration: underline; }
.dss-notice-tray button:focus-visible { outline: 2px solid Highlight; outline-offset: 1px; }
@media (forced-colors: active) {
  .dss-notice-tray > div { border: 1px solid CanvasText; background: Canvas; color: CanvasText; }
  .dss-notice-tray [data-tone] svg { color: CanvasText; }
  .dss-notice-tray button { color: ButtonText; }
}
`

function NoticeRow({ item, close, paused }: { item: Notice; close: (id: number) => void; paused: boolean }) {
  const row = React.useRef<HTMLDivElement>(null)
  const [hover, setHover] = React.useState(false)
  React.useEffect(() => {
    const node = row.current
    const view = node?.ownerDocument.defaultView
    if (!node || !view?.IntersectionObserver || item.tone !== 'success' || hover || paused) return
    let fullyVisible = false
    let timer: number | undefined
    function schedule() {
      if (!node || !view) return
      view.clearTimeout(timer)
      if (fullyVisible && !node.ownerDocument.hidden) timer = view.setTimeout(() => close(item.id), 4000)
    }
    const observer = new view.IntersectionObserver(
      (entries) => {
        fullyVisible = (entries.at(-1)?.intersectionRatio ?? 0) >= 1
        schedule()
      },
      { threshold: 1 }
    )
    observer.observe(node)
    node.ownerDocument.addEventListener('visibilitychange', schedule)
    return () => {
      view.clearTimeout(timer)
      observer.disconnect()
      node.ownerDocument.removeEventListener('visibilitychange', schedule)
    }
  }, [item, close, hover, paused])
  return (
    <div ref={row} data-notice-id={item.id} data-tone={item.tone} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} aria-hidden="true">
        {item.tone === 'success' ? (
          <path d="m2.5 8 3.5 3.5L13.5 4" />
        ) : item.tone === 'attention' ? (
          <path d="M8 2 15 14H1L8 2Zm0 4.5v3m0 2v.2" />
        ) : (
          <>
            <circle cx={8} cy={8} r={6} />
            <path d="m6 6 4 4m0-4-4 4" />
          </>
        )}
      </svg>
      <span>{noticeText(item)}</span>
      <button type="button" onClick={() => close(item.id)} aria-label={`关闭通知：${item.text}`}>
        关闭
      </button>
    </div>
  )
}

/** 在页面外只挂一份；原生 manual popover 不抢焦点，不支持时使用固定定位托盘。 */
export function NotificationTray({ center, style }: { center: Center; style?: React.CSSProperties }) {
  const items = React.useSyncExternalStore(center.subscribe, center.snapshot, center.snapshot)
  const tray = React.useRef<HTMLDivElement>(null)
  const previous = React.useRef<HTMLElement | null>(null)
  const live = React.useRef<HTMLSpanElement>(null)
  // 键盘正在托盘内操作时，冻结已有行的顺序；离开后再把新结果（含合并项）提到最前。
  const [heldOrder, setHeldOrder] = React.useState<ReadonlyMap<number, number>>()
  const ordered = heldOrder ? [...items].sort((a, b) => (heldOrder.get(a.id) ?? heldOrder.size + a.id) - (heldOrder.get(b.id) ?? heldOrder.size + b.id)) : items
  // 播报只由实际操作驱动；重挂时保留未关闭条目，但不重新播报旧回执。
  React.useLayoutEffect(
    () =>
      center.subscribe((added) => {
        const region = live.current
        if (!added || !region) return
        const doc = region.ownerDocument as Document & { ariaNotify?: (text: string) => void }
        const text = noticeText(added)
        if (typeof doc.ariaNotify === 'function') {
          try {
            doc.ariaNotify(text)
            return
          } catch {
            // 嵌入环境未允许播报时，退回已经挂载的 live region。
          }
        }
        region.replaceChildren(text)
      }),
    [center]
  )
  const visible = items.length > 0
  React.useLayoutEffect(() => {
    const element = tray.current
    if (!element || !('showPopover' in element) || !visible) return
    element.showPopover()
    return () => element.hidePopover()
  }, [visible])
  const newest = items[0]
  React.useLayoutEffect(() => {
    if (!newest && heldOrder) setHeldOrder(undefined)
    else if (!heldOrder && tray.current) tray.current.scrollTop = 0
  }, [newest, heldOrder])

  const close = React.useCallback(
    (id: number) => {
      const element = tray.current
      const button = element?.querySelector(`[data-notice-id="${id}"] button`)
      if (element && button && button === element.ownerDocument.activeElement) {
        const row = button.closest('[data-notice-id]')
        const adjacent = row?.nextElementSibling ?? row?.previousElementSibling
        const target = adjacent?.querySelector<HTMLButtonElement>('button') ?? (previous.current?.isConnected ? previous.current : null)
        target?.focus({ preventScroll: true })
      }
      center.close(id)
    },
    [center]
  )
  return (
    <>
      <style>{styles}</style>
      <span className="dss-notice-live" ref={live} role="status" aria-atomic="true" />
      <div
        className="dss-notice-tray"
        ref={tray}
        style={style}
        {...{ popover: 'manual' }}
        role="region"
        aria-label="DSS 操作通知"
        onFocusCapture={(event) => {
          const from = event.relatedTarget as HTMLElement | null
          if (!from || !event.currentTarget.contains(from)) {
            previous.current = from
            setHeldOrder(new Map(ordered.map((item, index) => [item.id, index])))
          }
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeldOrder(undefined)
        }}
      >
        {ordered.map((item) => (
          <NoticeRow key={item.id} item={item} close={close} paused={Boolean(heldOrder)} />
        ))}
      </div>
    </>
  )
}
