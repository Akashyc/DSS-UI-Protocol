/** 同一窗口共享滚动反馈，图鉴的独立样例需从各自的 ShadowRoot 接收不冒泡的滚动事件。 */
export function mountWhaleScrollbars(root: HTMLElement, selector: string, samples: readonly ShadowRoot[] = []) {
  const doc = root.ownerDocument
  const owner = doc.defaultView
  if (!owner) return
  const view = owner
  const forced = view.matchMedia('(forced-colors: active)')
  const controller = new view.AbortController()
  const options = { capture: true, passive: true, signal: controller.signal }
  const scrolling = 'data-dss-whale-scrolling'
  const rail = 'data-dss-whale-rail'
  const timers = new Map<HTMLElement, number>()
  const surface = root === doc.documentElement ? doc : root

  function targetOf(event: Event) {
    const node = event.target === doc ? doc.scrollingElement : event.target
    if (!forced.matches && node instanceof view.HTMLElement && node !== surface && node.matches(selector)) return node
  }

  function stop(node: HTMLElement) {
    view.clearTimeout(timers.get(node))
    timers.delete(node)
    node.removeAttribute(scrolling)
  }

  function onScroll(event: Event) {
    const node = targetOf(event)
    if (!node) return
    if (node !== hovered) invalidate()
    if (!timers.has(node)) {
      if (node.hasAttribute(scrolling)) return
      node.setAttribute(scrolling, '')
    }
    // 单步滚动的 scrollend 可能与 scroll 同帧，末次移动后短暂保留灰色滑块。
    view.clearTimeout(timers.get(node))
    timers.set(
      node,
      view.setTimeout(() => stop(node), 160)
    )
  }

  // 空轨道与正文共用事件目标。只缓存鼠标所在滚动口，指针移动时不查询布局。
  let hovered: HTMLElement | undefined
  let bounds: ReturnType<typeof measure> | undefined
  let x = 0
  let y = 0
  let frame = 0
  const observer = new view.ResizeObserver(invalidate)

  function measure(node: HTMLElement) {
    if (node === doc.scrollingElement)
      return { left: 0, top: 0, right: view.innerWidth, bottom: view.innerHeight, endX: node.clientWidth, endY: node.clientHeight }
    const rect = node.getBoundingClientRect()
    const style = view.getComputedStyle(node)
    const sx = rect.width / (node.offsetWidth || 1)
    const sy = rect.height / (node.offsetHeight || 1)
    const left = rect.left + node.clientLeft * sx
    const top = rect.top + node.clientTop * sy
    return {
      left,
      top,
      right: rect.right - Number.parseFloat(style.borderRightWidth) * sx,
      bottom: rect.bottom - Number.parseFloat(style.borderBottomWidth) * sy,
      endX: left + node.clientWidth * sx,
      endY: top + node.clientHeight * sy
    }
  }

  function paint() {
    if (!hovered || !bounds) return
    const { left, top, right, bottom, endX, endY } = bounds
    const vertical = right - endX > 1 && x >= endX && x < right && y >= top && y < endY
    const horizontal = bottom - endY > 1 && y >= endY && y < bottom && x >= left && x < endX
    const axis = vertical ? 'y' : horizontal ? 'x' : null
    if (hovered.getAttribute(rail) === axis) return
    if (axis) hovered.setAttribute(rail, axis)
    else hovered.removeAttribute(rail)
  }

  function invalidate() {
    if (!hovered || frame) return
    frame = view.requestAnimationFrame(() => {
      frame = 0
      if (!hovered?.isConnected) return leave()
      bounds = measure(hovered)
      paint()
    })
  }

  function move(event: PointerEvent) {
    if (event.pointerType !== 'mouse' || event.target !== hovered) return
    x = event.clientX
    y = event.clientY
    paint()
  }

  function leave() {
    if (!hovered) return
    view.cancelAnimationFrame(frame)
    frame = 0
    observer.disconnect()
    hovered.removeEventListener('pointermove', move)
    hovered.removeAttribute(rail)
    hovered = undefined
    bounds = undefined
  }

  function enter(event: Event) {
    const pointer = event as PointerEvent
    if (pointer.pointerType !== 'mouse') return
    const node = targetOf(pointer)
    if (!node || node === hovered || node.hasAttribute(rail)) return
    if (node !== doc.scrollingElement) {
      const style = view.getComputedStyle(node)
      if (!/auto|scroll|overlay/u.test(style.overflow)) return
    }
    leave()
    hovered = node
    node.addEventListener('pointermove', move, { passive: true })
    observer.observe(node)
    move(pointer)
    invalidate()
  }

  function clear() {
    leave()
    for (const node of timers.keys()) stop(node)
  }

  const scopes: EventTarget[] = [surface, ...samples]
  for (const scope of scopes) {
    scope.addEventListener('scroll', onScroll, options)
    scope.addEventListener('pointerover', enter, options)
    scope.addEventListener(
      'pointerout',
      (event) => {
        if (event.target === hovered) leave()
      },
      options
    )
  }
  view.addEventListener('resize', invalidate, options)
  view.addEventListener('blur', clear, { signal: controller.signal })
  forced.addEventListener('change', clear, options)

  return () => {
    controller.abort()
    clear()
  }
}
