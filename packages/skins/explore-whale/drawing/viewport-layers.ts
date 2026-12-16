// :has() 内查询 [style] 会让无关的行内样式更新也使祖先失效。仅在投影区域内标记真正使用视口坐标的后代。
const marker = 'data-dss-whale-viewport-fixed'
export const whaleViewportFixed = `[${marker}]:not([hidden], [hidden] *, [popover], [popover] *, :modal, :modal *)`

export function watchWhaleViewportLayers(body: HTMLElement, left: HTMLElement | null, regions: string) {
  const watched = new Map<Element, MutationObserver>()
  const marked = new Set<Element>()

  function release(node: Element) {
    if (marked.delete(node) && node.getAttribute(marker) === '') node.removeAttribute(marker)
  }
  function sync(node: Element) {
    if (!(node instanceof HTMLElement || node instanceof SVGElement) || node.style.position !== 'fixed') {
      release(node)
    } else if (!node.hasAttribute(marker)) {
      node.setAttribute(marker, '')
      marked.add(node)
    }
  }
  function watch(region: Element) {
    if (watched.has(region)) return
    const styles = new MutationObserver((records) => {
      for (const { target } of records) {
        if (target !== region && target instanceof Element && region.contains(target)) sync(target)
      }
    })
    styles.observe(region, { subtree: true, attributeFilter: ['style'] })
    watched.set(region, styles)
    region.querySelectorAll('[style]').forEach(sync)
  }
  function inside(node: Element) {
    return left?.contains(node) || node.closest(regions) !== null
  }

  // 只在新挂入的分支中找浮层。流式正文、侧栏布局和顶线逐帧改写 style 时不做整页查询。
  const mounts = new MutationObserver((records) => {
    let prune = false
    for (const { target, type, addedNodes, removedNodes } of records) {
      if (!(target instanceof Element)) continue
      if (type === 'attributes') {
        if (target.matches(regions)) watch(target)
        else prune = true
        continue
      }
      if (!prune) {
        for (const node of removedNodes) {
          if (node instanceof Element) {
            prune = true
            break
          }
        }
      }
      let local: boolean | undefined
      for (const node of addedNodes) {
        if (!(node instanceof Element) || node.parentElement !== target) continue
        local ??= inside(target)
        if (local) {
          sync(node)
          if (node.firstElementChild) node.querySelectorAll('[style]').forEach(sync)
        }
        if (node.matches(regions)) watch(node)
        if (node.firstElementChild) node.querySelectorAll(regions).forEach(watch)
      }
    }
    // 同一批变更可能把浮层移到另一列。按最终归属清理，避免误删仍在使用的标记。
    if (prune) {
      for (const [region, observer] of watched) {
        if (body.contains(region) && (region === left || region.matches(regions))) continue
        observer.disconnect()
        watched.delete(region)
      }
      for (const node of marked) {
        if (!body.contains(node) || !node.parentElement || !inside(node.parentElement)) release(node)
        else sync(node)
      }
    }
  })
  mounts.observe(body, {
    subtree: true,
    childList: true,
    attributeFilter: ['data-composer-card', 'data-menu-material', 'data-sidebar-right-panel', 'data-sidebar-right-open']
  })
  if (left) watch(left)
  body.querySelectorAll(regions).forEach(watch)
  return () => {
    mounts.disconnect()
    for (const observer of watched.values()) observer.disconnect()
    watched.clear()
    for (const node of marked) release(node)
  }
}
