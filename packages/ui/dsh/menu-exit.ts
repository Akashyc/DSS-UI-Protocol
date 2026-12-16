import type { SkinMotion } from '../motion.ts'
import { timing } from './motion-css.ts'

/** 只复制当前窗口能重现的普通菜单。锚点、表单和媒体不能交给第二棵可操作的树。 */
function snapshot(source: HTMLElement, box: DOMRect) {
  if (!box.width || !box.height || !source.isConnected) return
  const style = globalThis.getComputedStyle(source)
  if (style.visibility !== 'visible') return
  if (source.querySelector('canvas,video,iframe,object,embed,script,style,form,input,select,textarea,[contenteditable]')) return
  const originals = [source, ...source.querySelectorAll('*')]
  if (originals.some((node) => node.localName.includes('-') || node.shadowRoot || node.hasAttribute('is'))) return
  const copy = source.cloneNode(true) as HTMLElement
  const nodes = [copy, ...copy.querySelectorAll('*')]
  const scrolled: [Element, number, number][] = []
  for (const [i, node] of nodes.entries()) {
    for (const name of node.getAttributeNames()) {
      if (/^(?:on|id$|name$|autofocus$|tabindex$|aria-controls$|data-context-menu$|data-menu-phase$)/iu.test(name)) node.removeAttribute(name)
    }
    if (originals[i].scrollTop || originals[i].scrollLeft) scrolled.push([node, originals[i].scrollLeft, originals[i].scrollTop])
  }
  copy.dataset.dssExit = 'menu'
  copy.inert = true
  copy.setAttribute('aria-hidden', 'true')
  copy.removeAttribute('role')
  // 旋转后的包围框已包含斜角。副本沿用布局尺寸、对齐中心，避免二次放大后被位置检查撤下。
  const rotated = style.rotate !== 'none'
  const width = rotated ? source.offsetWidth : box.width
  const height = rotated ? source.offsetHeight : box.height
  Object.assign(copy.style, {
    position: 'fixed',
    inset: 'auto',
    margin: '0',
    left: `${box.left + (box.width - width) / 2}px`,
    top: `${box.top + (box.height - height) / 2}px`,
    width: `${width}px`,
    height: `${height}px`,
    boxSizing: 'border-box',
    anchorName: 'none',
    positionAnchor: 'auto',
    positionTryFallbacks: 'none',
    pointerEvents: 'none'
  })
  globalThis.document.body.append(copy)
  for (const [node, x, y] of scrolled) node.scrollTo(x, y)
  const rect = copy.getBoundingClientRect()
  if (Math.abs(rect.width - box.width) > 1 || Math.abs(rect.height - box.height) > 1 || Math.abs(rect.x - box.x) > 1 || Math.abs(rect.y - box.y) > 1) {
    copy.remove()
    return
  }
  return copy
}

export function watchMenus(selector: string, config: SkinMotion) {
  const enter = timing(config, 'menu')
  const exit = timing(config, 'menu', true)
  const open = new Map<HTMLElement, Element | null>()
  const returns = new Map<HTMLElement, Animation>()
  let leaving: { source: HTMLElement; owner: Element | null; copy: HTMLElement; box: DOMRect; animation: Animation } | undefined

  // DSH 对同一触发点的重开也会先发 replace。只在关闭途中且来自原触发点时继续保留画面。
  let point: { x: number; y: number } | undefined
  let reopening = false
  function onContext(event: MouseEvent) {
    const { clientX: x, clientY: y } = event
    if (leaving) {
      reopening = !!point && Math.hypot(x - point.x, y - point.y) <= 4 && event.target instanceof globalThis.Node && !!leaving.owner?.contains(event.target)
      if (!reopening) clearCopy()
    }
    point = { x, y }
  }
  function clearCopy() {
    if (!leaving) return
    leaving.animation.cancel()
    leaving.copy.remove()
    leaving = undefined
    reopening = false
  }
  function release(node: HTMLElement) {
    open.delete(node)
    returns.get(node)?.cancel()
    returns.delete(node)
    node.removeAttribute('data-dss-menu-hidden')
  }
  function bind(node: HTMLElement) {
    if (!node.matches(context) || node.dataset.menuPhase !== 'enter' || !node.matches(selector) || !node.isConnected) return
    const owner = node.id ? globalThis.document.querySelector(`[aria-controls~="${globalThis.CSS.escape(node.id)}"]`) : null
    open.set(node, owner)
    node.removeAttribute('data-dss-menu-hidden')
    if (!leaving) return
    const { source, copy } = leaving
    const a = node.getBoundingClientRect()
    const b = leaving.box
    const same = node === source || (node.textContent === copy.textContent && owner === leaving.owner && Math.hypot(a.x - b.x, a.y - b.y) <= 4)
    if (same && enter.duration) {
      // 回交时整幅画面已在折返，背板不再从头播放进入。
      for (const animation of node.firstElementChild?.getAnimations() ?? [])
        if (animation instanceof globalThis.CSSAnimation && animation.animationName.startsWith('dss-menu-')) animation.finish()
      const now = globalThis.getComputedStyle(copy)
      const opacity = Number(now.opacity)
      const animation = node.animate(
        [
          { opacity, scale: now.scale, clipPath: now.clipPath },
          { opacity: 1, scale: 'none', clipPath: 'none' }
        ],
        { duration: enter.duration * (1 - opacity), easing: enter.easing }
      )
      returns.set(node, animation)
      animation.onfinish = () => {
        if (returns.get(node) === animation) returns.delete(node)
      }
    }
    clearCopy()
  }
  function dismiss(node: HTMLElement) {
    if (node.dataset.menuPhase === 'replace') {
      if (!reopening || leaving?.source !== node) clearCopy()
      return
    }
    if (!exit.duration || node.dataset.menuPhase !== 'dismiss' || !open.has(node) || leaving?.source === node || !node.isConnected) return
    // document.timeline.currentTime 仍可能指向上一帧。用本窗口的单调时钟记录关闭时刻。
    const start = performance.now()
    const opacity = Number(globalThis.getComputedStyle(node).opacity)
    const box = node.getBoundingClientRect()
    const copy = snapshot(node, box)
    if (!copy) return
    clearCopy()
    const end: Keyframe = { opacity: 0 }
    if (exit.effect === 'scale') end.scale = '.975'
    if (exit.effect === 'expand') end.clipPath = 'inset(0 0 25% round 10px)'
    const animation = copy.animate([{ opacity }, end], { duration: exit.duration * opacity, easing: exit.easing, fill: 'both' })
    animation.startTime = start
    leaving = { source: node, owner: open.get(node)!, copy, box, animation }
    node.dataset.dssMenuHidden = ''
    animation.onfinish = () => {
      if (leaving?.copy === copy) clearCopy()
    }
  }

  const context = '[data-context-menu][data-menu-phase]'
  const observer = new globalThis.MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes' && record.target instanceof globalThis.HTMLElement) {
        const node = record.target
        if (node.dataset.menuPhase === 'enter') bind(node)
        else if (open.has(node)) dismiss(node)
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof globalThis.HTMLElement) || node.hasAttribute('data-dss-exit')) continue
        if (node.matches(context)) bind(node)
        if (node.childElementCount) node.querySelectorAll<HTMLElement>(context).forEach(bind)
      }
    }
    for (const node of open.keys()) if (!node.isConnected) release(node)
  })
  globalThis.document.addEventListener('contextmenu', onContext, { capture: true, passive: true })
  globalThis.document.querySelectorAll<HTMLElement>(context).forEach(bind)
  observer.observe(globalThis.document.body, { childList: true, subtree: true, attributeFilter: ['data-menu-phase'] })
  return () => {
    globalThis.document.removeEventListener('contextmenu', onContext, true)
    observer.disconnect()
    for (const node of open.keys()) release(node)
    clearCopy()
  }
}
