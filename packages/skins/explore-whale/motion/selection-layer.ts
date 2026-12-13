import { bindWhaleSelection, type WhaleSignal } from './selection.ts'

type Track = { node: HTMLSpanElement; signal: WhaleSignal; item?: HTMLElement }

/** 在共同斜面内计量。祖先的透视已同时作用于控件和装饰，不能再用屏幕上的外接矩形定位。 */
function localBox(item: HTMLElement, host: HTMLElement) {
  let left = item.clientLeft
  let top = item.clientTop
  for (let node = item; node !== host;) {
    left += node.offsetLeft
    top += node.offsetTop
    const parent: Element | null = node.offsetParent
    if (!(parent instanceof host.ownerDocument.defaultView!.HTMLElement) || !host.contains(parent)) return
    node = parent
    if (node !== host) {
      left += node.clientLeft
      top += node.clientTop
    }
  }
  // 滚动容器不一定是 offsetParent。外层滚动由同一棵子树自然跟随。
  for (let node = item.parentElement; node && node !== host; node = node.parentElement) {
    left -= node.scrollLeft
    top -= node.scrollTop
  }
  if (item.clientWidth && item.clientHeight) return { left, top, width: item.clientWidth, height: item.clientHeight }
}

/** 一棵会话树或一个分栏只挂一层。切换和落位都不增删节点，也不占用宿主的拖放伪元素。 */
export function createSelectionLayer(host: HTMLElement, dock: boolean) {
  const doc = host.ownerDocument
  const view = doc.defaultView!
  const anchor = 'data-dss-whale-selection-host'
  if (!host.hasAttribute(anchor) && view.getComputedStyle(host).position === 'static') host.setAttribute(anchor, '')
  const layer = doc.createElement('span')
  layer.setAttribute('data-dss-whale-selection-layer', '')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.display = 'none'
  function makeTrack(): Track {
    const node = layer.appendChild(doc.createElement('span'))
    const line = node.appendChild(doc.createElement('span'))
    const tip = line.appendChild(doc.createElement('span'))
    return { node, signal: { line, tip } }
  }
  const tracks = [makeTrack(), makeTrack()]
  host.append(layer)
  const binding = bindWhaleSelection(settle)
  let current: HTMLElement | undefined
  let viewport: HTMLElement | undefined
  const resize = new view.ResizeObserver(place)

  function show(node: HTMLElement, left: number, top: number, width: number) {
    node.style.left = `${left}px`
    node.style.top = `${top}px`
    node.style.width = `${width}px`
    node.style.display = ''
  }

  function place() {
    if (!current) return
    const clip = viewport && localBox(viewport, host)
    const boxes = tracks.map(({ item }) => item && localBox(item, host))
    const target = boxes[tracks.findIndex((track) => track.item === current)]
    if ((dock && !clip) || !target) return settle()
    if (clip && viewport) {
      // 标签滚动区之外是加号和分栏键。裁切和渐隐均与宿主一致。
      const mask = view.getComputedStyle(viewport).maskImage
      show(layer, clip.left, clip.top, clip.width)
      layer.style.height = `${clip.height}px`
      layer.style.overflow = 'hidden'
      layer.style.maskImage = mask
    } else {
      layer.style.display = ''
    }
    for (const [i, { node, item }] of tracks.entries()) {
      const box = boxes[i]
      if (!box) {
        node.style.display = 'none'
        delete node.dataset.dssWhaleSignal
        continue
      }
      show(node, box.left - (clip?.left ?? 0), box.top - (clip?.top ?? 0), box.width)
      const role = item === current ? 'current' : 'previous'
      if (node.dataset.dssWhaleSignal !== role) node.dataset.dssWhaleSignal = role
    }
    if (!current.hasAttribute('data-dss-whale-selecting')) current.setAttribute('data-dss-whale-selecting', '')
    return target.width
  }

  function onScroll(event: Event) {
    // 分栏共用停靠面。只有该标签区或它与停靠面之间的滚动会改变局部位置。
    const target = event.target
    if (current && target !== host && target instanceof view.HTMLElement && target.contains(viewport ?? current)) place()
  }

  function follow(to: HTMLElement) {
    if (current !== to) current?.removeAttribute('data-dss-whale-selecting')
    current = to
    viewport = dock ? (to.closest<HTMLElement>('[data-dockkit-strip-tabs]') ?? to.parentElement ?? undefined) : undefined
    resize.disconnect()
    if (viewport) resize.observe(viewport)
    for (const { item } of tracks) if (item) resize.observe(item)
    host.addEventListener('scroll', onScroll, true)
    return place()
  }

  /** 交接完成即交回静态顶线。隐藏的轨道不持有选中项、监听器或动画。 */
  function settle() {
    if (!current) return
    binding.settle()
    resize.disconnect()
    host.removeEventListener('scroll', onScroll, true)
    current?.removeAttribute('data-dss-whale-selecting')
    current = undefined
    viewport = undefined
    layer.style.display = 'none'
    for (const track of tracks) {
      track.item = undefined
      delete track.node.dataset.dssWhaleSignal
    }
  }

  /** 折返沿用原进度。连续切到第三项时，同一条物理轨道上的新目标从入口开始。 */
  function assign(track: Track, item: HTMLElement) {
    if (track.item !== item) {
      track.item = item
      track.signal = { ...track.signal, key: {} }
    }
    return track.signal
  }

  return {
    host,
    settle,
    dispose() {
      settle()
      binding.dispose()
      layer.remove()
      // 关闭一个分栏时，其他分栏的绝对定位基准必须保留。
      if (host.hasAttribute(anchor) && !host.querySelector(':scope > [data-dss-whale-selection-layer]')) host.removeAttribute(anchor)
    },
    replace(previous: HTMLElement[], next: HTMLElement[], unchanged: boolean) {
      if (!current) return
      const target = next[previous.indexOf(current)]
      for (const track of tracks) if (track.item) track.item = next[previous.indexOf(track.item)]
      if (!target) return settle()
      if (unchanged) follow(target)
    },
    move(from: HTMLElement | null, to: HTMLElement, direction: -1 | 1) {
      const [first, second] = tracks
      const [source, target] = first.item === from || second.item === to ? [first, second] : [second, first]
      if (!from) source.item = undefined
      const start = from && assign(source, from)
      const end = assign(target, to)
      const width = follow(to)
      if (!width) return
      // 会话线起步时在裁切区内留 1 CSS px，让合成器能提前绘制。复用定位宽度，避免再读布局。
      binding.move(start, !dock && width > 1 ? { ...end, entryInset: 1 / width } : end, direction)
    }
  }
}
