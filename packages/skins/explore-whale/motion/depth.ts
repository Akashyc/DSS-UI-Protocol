import { whalePlaneTarget, whaleProjection } from '../material.ts'

const control =
  'button,input,select,textarea,label,a,summary,[contenteditable],[aria-haspopup],[draggable="true"],[role="menu"],[role="button"],[role="switch"],[role="slider"],[role="separator"],[data-side],[tabindex]:not([tabindex="-1"])'
const editor = 'input:not([type="radio"],[type="checkbox"],[type="button"]),textarea,[contenteditable="true"],[role="textbox"]'
const opened = '[aria-haspopup][aria-expanded="true"],[role="menu"]:not([hidden]),[role="listbox"]:not([hidden])'
const clamp = (value: number, min = -1, max = 1) => Math.max(min, Math.min(max, value))
const radians = Math.PI / 180

/** 不改变宿主子树和裁切边界。背板与真实窗面共用尺寸、旋转中心和变换。 */
function mountDepth(panel: HTMLElement, draw?: () => void) {
  const document = panel.ownerDocument
  const layer = document.createElement('span')
  layer.hidden = true
  layer.setAttribute('aria-hidden', 'true')
  layer.setAttribute('data-dss-whale-depth', '')
  const cast = document.createElement('span')
  const sides = document.createElement('span')
  for (const tag of ['i', 'b']) for (let i = 0; i < 4; i++) sides.append(document.createElement(tag))
  layer.append(cast, sides)
  panel.after(layer)
  const box = { width: 0, height: 0 }
  const size = () => {
    box.width = panel.offsetWidth
    box.height = panel.offsetHeight
    layer.style.width = `${box.width}px`
    layer.style.height = `${box.height}px`
  }
  size()
  const observer = new document.defaultView!.ResizeObserver(() => {
    size()
    draw?.()
  })
  observer.observe(panel)
  return {
    element: layer,
    box,
    cast,
    sides,
    dispose() {
      observer.disconnect()
      layer.remove()
    }
  }
}

// 空白处允许拖转。文字即使和空白共用一个节点也要保留原生选区。
function isBlank(target: HTMLElement, event: PointerEvent) {
  if (target.closest(control) || target.isContentEditable || target.scrollHeight > target.clientHeight || target.scrollWidth > target.clientWidth) return false
  for (const child of target.childNodes) {
    if (child.nodeType !== target.TEXT_NODE || !child.textContent?.trim()) continue
    const range = target.ownerDocument.createRange()
    range.selectNodeContents(child)
    for (const box of range.getClientRects()) {
      if (event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) return false
    }
  }
  return true
}

/** 普通弹窗只在自身接收拖转，设置窗和背景沿用外壳的指针跟随。 */
export function watchWhaleDepth(body: HTMLElement, settingsPanel: string | HTMLElement, movable: () => boolean) {
  const modal = typeof settingsPanel === 'string' ? null : settingsPanel
  const document = body.ownerDocument
  const window = document.defaultView!
  let root: HTMLElement | null = null
  let host: HTMLElement | null = null
  let water: HTMLElement | null = null
  let panel: HTMLElement | null = null
  let layer: ReturnType<typeof mountDepth> | undefined
  let mode = 'follow'
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | undefined
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    yaw = 0,
    pitch = 0,
    frame = 0,
    last = 0
  const prior = new Map<string, () => void>()
  function paint(node: HTMLElement | null, key: string, value: string) {
    if (!node) return
    const property = `--dss-whale-${key}-view`
    const style = node.style
    if (!prior.has(key)) {
      const previous = style.getPropertyValue(property)
      const priority = style.getPropertyPriority(property)
      prior.set(key, () => style.setProperty(property, previous, priority))
    }
    style.setProperty(property, value)
  }
  function background(dx: number, dy: number) {
    paint(host, 'far', `calc(50% + ${dx}px) calc(50% + ${dy}px)`)
    if (water) {
      const zoom = 1 + 2 * Math.max(0.04, Math.abs(dx) / window.innerWidth, Math.abs(dy) / window.innerHeight)
      paint(water, 'water', `translate3d(${dx}px,${dy}px,0) scale(${zoom})`)
    }
  }
  function draw() {
    if (!panel || !layer) {
      background(x * Math.min(window.innerWidth * 0.031, 47), y * Math.min(window.innerHeight * 0.039, 31))
      if (window.innerWidth < 761 || !host) return
      const dx = -x * (window.innerWidth < 920 ? 3.1 : 4.5),
        dy = -y * (window.innerHeight < 630 ? 2 : 3)
      paint(host, 'rail-x', `${dx}px`)
      paint(host, 'rail-y', `${dy}px`)
      if (!document.activeElement?.closest('[data-composer-card]')) {
        paint(host, 'composer', `perspective(1600px) translate3d(${dx * 1.95}px,${dy * 1.6}px,0) rotateY(${1.05 + x * 1.07}deg) rotateX(${2.8 - y * 1.1}deg)`)
      }
      return
    }
    const dynamic = mode !== 'still'
    const ry = -whaleProjection.panel + yaw - (dynamic ? 2.6 * x : 0)
    const rx = 1.6 + pitch + (dynamic ? 1.55 * y : 0)
    if (modal) {
      // 静止时用原透视。定位偏移和背板厚度仍由相应弹窗的样式提供。
      const view =
        yaw || pitch
          ? `scale(${1 - 0.002 * Math.abs(yaw) - 0.003 * Math.abs(pitch)}) perspective(max(${whaleProjection.depth}px,75vw,100vh)) rotateY(${ry}deg) rotateX(${rx}deg)`
          : ''
      paint(panel, 'dialog', view)
      layer.element.style.setProperty('--dss-whale-dialog-view', view)
      return
    }
    const cy = Math.cos(ry * radians),
      sy = Math.sin(ry * radians),
      cx = Math.cos(rx * radians),
      sx = Math.sin(rx * radians)
    const lookX = -sy + 0.38 * x,
      lookY = sx + 0.3 * y
    background(lookX * 0.078 * window.innerWidth, lookY * 0.08 * window.innerHeight)
    const scene = `perspective(1800px) translate3d(${lookX * 2.1}vw,${lookY * 1.9}vh,0) rotateY(${ry * 0.07}deg) rotateX(${rx * 0.07}deg)`
    paint(host, 'scene', scene)
    const dx = dynamic ? sy * 11 - 4 * x : 0
    const dy = dynamic ? -sx * 13 - 4 * y - 44 * sx * Math.abs(sy) : 0
    const perspective = Math.max(1200, 2 * window.innerHeight)
    let z = 1 - 0.002 * Math.abs(yaw) - 0.003 * Math.abs(pitch) - 0.0001 * Math.abs(yaw * pitch)
    // 宿主窗面可能比样稿更高。按 50% / 45% 的旋转中心投影四角，只在近角将越界时多退一点。
    const { width, height } = layer.box
    for (const u of [-width / 2, width / 2]) {
      for (const v of [-0.45 * height, 0.55 * height]) {
        const scale = 1 - (cy * sx * v - sy * u) / perspective
        const px = cy * u + sy * sx * v
        const py = cx * v
        const roomX = window.innerWidth / 2 - 8 - Math.sign(px) * dx
        const roomY = window.innerHeight / 2 - 8 - Math.sign(py) * (dy - 0.05 * height)
        z = Math.min(z, (roomX * scale) / Math.max(1, Math.abs(px)), (roomY * scale) / Math.max(1, Math.abs(py)))
      }
    }
    const view = `translate3d(${dx}px,${dy}px,0) scale3d(${z},${z},${z}) perspective(${perspective}px) rotateY(${ry}deg) rotateX(${rx}deg)`
    paint(panel, 'panel', view)
    layer.sides.style.transform = view
    const shadow = [cy - 0.13 * sy, -0.22 * sy, (sy + 0.13 * cy) * sx, cx + 0.22 * cy * sx]
    layer.cast.style.transform = `translate3d(${dx + 18 + lookX * 30}px,${dy + 32 + lookY * 26}px,0) scale(${z}) matrix(${shadow.join(',')},0,0)`
  }

  function request() {
    if (!frame) frame = window.requestAnimationFrame(tick)
  }
  function tick(now: number) {
    frame = 0
    if ((yaw || pitch) && locked()) return hold()
    const gain = 1 - Math.exp(-Math.min(50, last ? now - last : 16) / (panel ? 82 : 80))
    last = now
    x += (tx - x) * gain
    y += (ty - y) * gain
    yaw *= 1 - gain
    pitch *= 1 - gain
    if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(yaw) + Math.abs(pitch) < 0.001) {
      x = tx
      y = ty
      last = yaw = pitch = 0
    } else request()
    draw()
  }
  function hold() {
    window.cancelAnimationFrame(frame)
    last = frame = 0
    tx = x
    ty = y
  }
  function home() {
    const id = drag?.id
    drag = undefined
    if (id !== undefined) {
      layer?.element.removeAttribute('data-turning')
      if (panel?.hasPointerCapture(id)) panel.releasePointerCapture(id)
    }
    tx = ty = 0
    if (x || y || yaw || pitch) request()
  }
  function reset() {
    home()
    hold()
    x = y = tx = ty = yaw = pitch = 0
    for (const restore of prior.values()) restore()
    prior.clear()
  }
  function readMode() {
    const next = window.getComputedStyle(body).getPropertyValue('--dss-whale-settings-motion').trim() || 'follow'
    layer?.element.setAttribute('data-dss-whale-depth', next)
    if (mode === next) return
    mode = next
    reset()
    draw()
  }
  const preferences = new window.MutationObserver(readMode)
  function sync(current: HTMLElement | null) {
    root = current
    if (root?.hasAttribute('data-dragging')) hold()
    const active = movable() && !root?.hasAttribute('data-rightbar-fullscreen')
    const dialog = typeof settingsPanel === 'string' && settingsPanel ? body.querySelector<HTMLElement>(settingsPanel) : modal
    const fullscreen = window.innerWidth < 768 && !document.documentElement.matches('[data-windows-titlebar],[data-platform="darwin"]')
    const enabled = !!modal || (active && !(dialog && fullscreen))
    const nextPanel = enabled ? dialog : null
    const nextHost = enabled ? root : null
    const nextWater = enabled && !modal && (dialog || root) ? body.querySelector<HTMLElement>(':scope > [data-dss-global-sonar-owner]') : null
    if (host === nextHost && panel === nextPanel && water === nextWater) return resumeReturn()
    reset()
    preferences.disconnect()
    layer?.dispose()
    host = nextHost
    water = nextWater
    panel = nextPanel
    layer = panel ? mountDepth(panel, draw) : undefined
    if (modal) layer?.element.setAttribute('data-dss-whale-depth', 'dialog')
    else if (panel) {
      preferences.observe(document.head, { childList: true, characterData: true, subtree: true })
      readMode()
    }
    if (panel || host) draw()
  }

  function locked() {
    const active = document.activeElement
    return (
      panel &&
      (!panel.matches(whalePlaneTarget) ||
        (panel.contains(active) && active?.matches(`${editor},:is(${control}):focus-visible`)) ||
        panel.querySelector(opened) ||
        body.querySelector(':scope > [role="menu"]:not([hidden]),:scope > [data-dss-whale-settings-selection]'))
    )
  }
  function operating() {
    return panel && (panel.matches(':active') || panel.querySelector(`:is(${control}):hover`) || locked())
  }
  // 关菜单、松开控件或移走焦点时，只有不再操作窗内控件才能接续未完的回位。
  function resumeReturn() {
    if (!panel || drag || frame || (!yaw && !pitch) || root?.hasAttribute('data-dragging')) return
    if (!operating()) home()
  }
  function move(event: PointerEvent) {
    if (drag) {
      if (event.pointerId !== drag.id) return
      const rate = 0.145 / clamp(Math.min(window.innerWidth / 942, window.innerHeight / 530), 0.5, 1)
      const bias = whaleProjection.panel + 2.6 * x,
        lean = 1.6 + 1.55 * y
      yaw = clamp(drag.yaw + (event.clientX - drag.x) * rate, -42 + bias, 42 + bias)
      pitch = clamp(drag.pitch + (drag.y - event.clientY) * rate, -23 - lean, 23 - lean)
      draw()
      return
    }
    if (
      modal ||
      (mode === 'drag' && panel?.matches('[data-shortcut-modal="settings"]')) ||
      (!host && !panel) ||
      event.buttons ||
      event.pointerType === 'touch' ||
      root?.hasAttribute('data-dragging')
    )
      return
    if (panel && (locked() || (event.target instanceof window.Element && event.target.closest(control)))) {
      hold()
      return
    }
    if (yaw || pitch) return home()
    tx = clamp((2 * event.clientX) / window.innerWidth - 1)
    ty = clamp((2 * event.clientY) / window.innerHeight - 1)
    request()
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button || drag) return
    hold()
    const target = event.target
    if (!panel || !movable() || locked() || !(target instanceof window.HTMLElement) || !panel.contains(target) || !isBlank(target, event)) return
    const settings = panel.matches('[data-shortcut-modal="settings"]')
    if (!modal && !settings && mode !== 'drag') return
    if (event.pointerType === 'touch' && !modal && !target.closest('[data-shortcut-modal="settings"] > nav + div,[data-shortcut-modal="settings"] > div[id]'))
      return
    panel.setPointerCapture(event.pointerId)
    event.preventDefault()
    layer?.element.setAttribute('data-turning', '')
    // 回位中再次按下，以当前姿态为这次手势的起点。
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch }
  }
  function release(event: PointerEvent) {
    if (drag?.id === event.pointerId) home()
    else resumeReturn()
  }
  const events = new window.AbortController()
  const options = { capture: true, signal: events.signal }
  const surface = modal ?? document.documentElement
  surface.addEventListener('pointermove', move, options)
  surface.addEventListener('pointerdown', down, options)
  surface.addEventListener('pointerup', release, options)
  surface.addEventListener('pointercancel', release, options)
  surface.addEventListener('lostpointercapture', release, options)
  surface.addEventListener(
    'focusin',
    () => {
      if (panel && !drag) hold()
    },
    options
  )
  surface.addEventListener('focusout', resumeReturn, options)
  surface.addEventListener(
    'pointerleave',
    (event) => {
      if (event.target === document.documentElement && !drag && !locked()) home()
    },
    options
  )
  window.addEventListener('blur', () => (!drag && operating() ? hold() : home()), { signal: events.signal })
  window.addEventListener(
    'resize',
    () => {
      sync(root)
      if (panel || host) draw()
    },
    { signal: events.signal }
  )
  if (modal) sync(null)
  return {
    sync,
    dispose() {
      events.abort()
      preferences.disconnect()
      reset()
      layer?.dispose()
    }
  }
}
