import { createSelectionLayer } from './selection-layer.ts'

type Change = { from?: HTMLElement; to?: HTMLElement }
const strip = '[data-dockkit-strip]'
const surface = '[data-dockkit-surface]'

/** 标签头、窗格和内容容器都可能随页签更换。只在同一个停靠面内交接。 */
function dockHost(owner: HTMLElement) {
  return owner.closest<HTMLElement>(surface) ?? owner.parentElement!
}

/** 既有单独换轨，也有整栏挂入。只进入已知的停靠容器，不扫描流式正文。 */
function visitStrips(node: HTMLElement, visit: (owner: HTMLElement) => void) {
  if (node.matches(strip)) visit(node)
  else if (node.matches('[data-dockkit-host],[data-dockkit-pane],[data-dockkit-split]')) {
    for (const owner of node.querySelectorAll<HTMLElement>(strip)) visit(owner)
  }
}

/** 宿主悬浮卡给每行单独包一层 span。只跨过这一层，不跨工作区或中间行。 */
function adjacent(first: HTMLElement, second: HTMLElement) {
  if (first.nextElementSibling === second) return true
  const a = first.parentElement
  const b = second.parentElement
  return a?.matches('span') && b?.matches('span') && a.nextElementSibling === b && a.childElementCount === 1 && b.childElementCount === 1
}

/** 仅监听本列真实选中值。一次提交里按列表或标签轨配对，避开流式正文及无关的节点变更。 */
export function watchWhaleSelection(root: HTMLElement, item: string, group: string, reduced: () => boolean) {
  const view = root.ownerDocument.defaultView!
  const layers = new Map<HTMLElement, ReturnType<typeof createSelectionLayer>>()
  const dock = group === strip
  const watchStrips = dock && !root.matches(strip)
  const attributeFilter = watchStrips ? ['aria-selected', 'data-sidebar-right-session'] : ['aria-selected']

  // 同一停靠面内每个分栏独立持有两条线，换轨时移交绑定。
  function ensure(owner: HTMLElement) {
    let layer = layers.get(owner)
    if (!layer) {
      const host = dock ? dockHost(owner) : view.getComputedStyle(owner).display === 'contents' ? owner.parentElement! : owner
      layer = createSelectionLayer(host, dock)
      layers.set(owner, layer)
    }
    return layer
  }

  function prune() {
    for (const [owner, layer] of layers) {
      if (root.contains(owner) && layer.host.contains(owner)) continue
      layer.dispose()
      layers.delete(owner)
    }
  }

  /** 同一停靠面内按分栏配对，新增、关闭和拖动重排都不算切换。只读取本批换挂的标签轨。 */
  function replaceStrip(previous: HTMLElement, next: HTMLElement, changes: Map<HTMLElement, Change>) {
    const layer = layers.get(previous)
    const oldTabs = [...previous.querySelectorAll<HTMLElement>(item)]
    const tabs = [...next.querySelectorAll<HTMLElement>(item)]
    const from = oldTabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
    const to = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')
    if (
      from < 0 ||
      !to ||
      oldTabs.length !== tabs.length ||
      oldTabs.some((tab, index) => !tab.dataset.dockkitTab || tab.dataset.dockkitTab !== tabs[index].dataset.dockkitTab) ||
      to.closest('[hidden],[inert],[aria-hidden="true"],[data-dragging]') ||
      previous.querySelector('[data-dockkit-caret]') ||
      next.querySelector('[data-dockkit-caret]')
    ) {
      return
    }
    if (layer && layer.host === dockHost(next)) {
      layers.delete(previous)
      layers.set(next, layer)
      layer.replace(oldTabs, tabs, tabs[from] === to)
    }
    if (tabs[from] !== to) changes.set(next, { from: tabs[from], to })
  }

  /** 不缓存整棵树。右栏也可能先插入新轨再移除旧轨，等同一批变更收齐再决定方向。 */
  const observer = new view.MutationObserver((records) => {
    if (reduced()) return settle()
    const before = new Map<HTMLElement, boolean>()
    const changes = new Map<HTMLElement, Change>()
    const added = new Set<HTMLElement>()
    const removed = new Map<HTMLElement, Element>()
    for (const record of records) {
      const node = record.target as HTMLElement
      if (record.attributeName === 'data-sidebar-right-session') {
        // 同一个容器被改派给其他会话时，分栏和页签编号也可能重用。
        if (record.oldValue !== node.dataset.sidebarRightSession) return settle()
        continue
      }
      if (record.type === 'childList') {
        if (!watchStrips) continue
        for (const child of record.addedNodes) {
          if (child instanceof view.HTMLElement) visitStrips(child, (track) => added.add(track))
        }
        for (const child of record.removedNodes) {
          if (child instanceof view.HTMLElement && !root.contains(child)) visitStrips(child, (track) => removed.set(track, node))
        }
        continue
      }
      if (!before.has(node)) before.set(node, record.oldValue === 'true')
    }
    for (const [node, previous] of before) {
      const current = node.getAttribute('aria-selected') === 'true'
      if (previous === current || !root.contains(node) || !node.matches(item) || node.closest('[hidden],[inert]')) continue
      const owner = node.closest<HTMLElement>(group)
      if (!owner || added.has(owner)) continue
      const change = changes.get(owner) ?? {}
      change[current ? 'to' : 'from'] = node
      changes.set(owner, change)
    }
    for (const [previous, header] of removed) {
      // 同一批内 A → B → C 时，临时挂入又移除的 B 不参与交接。
      if (added.has(previous)) continue
      // 整栏卸下后标签头已没有祖先，沿用原层的归属。分栏编号只在该面内唯一。
      const host = layers.get(previous)?.host ?? header.closest<HTMLElement>(surface)
      const pane = previous.dataset.dockkitStrip
      if (!host || !pane || host.querySelector('[data-dockkit-drop-active]')) continue
      for (const next of added) {
        if (next.dataset.dockkitStrip !== pane || !root.contains(next) || dockHost(next) !== host) continue
        if (next.closest('[hidden],[inert],[aria-hidden="true"],[data-dragging]')) continue
        replaceStrip(previous, next, changes)
        added.delete(next)
        break
      }
    }
    prune()
    for (const [owner, { from, to }] of changes) {
      if (!to) {
        layers.get(owner)?.settle()
        continue
      }
      const forward = !from || Boolean(from.compareDocumentPosition(to) & view.Node.DOCUMENT_POSITION_FOLLOWING)
      // 标签轨之间有分隔槽。会话跨行跳转时只在目标行展开。
      const source = from && (to.matches('[role="tab"]') || (forward ? adjacent(from, to) : adjacent(to, from))) ? from : null
      ensure(owner).move(source, to, forward ? 1 : -1)
    }
  })
  if (!reduced()) {
    for (const owner of root.matches(group) ? [root] : root.querySelectorAll<HTMLElement>(group)) {
      if (owner.querySelector(item)) ensure(owner)
    }
  }
  observer.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter, attributeOldValue: true })

  /** 切换显示策略时保留观察器，丢弃尚未交付的旧选中记录。 */
  function settle() {
    observer.takeRecords()
    prune()
    for (const layer of layers.values()) layer.settle()
  }

  return {
    settle,
    dispose() {
      observer.disconnect()
      for (const layer of layers.values()) layer.dispose()
      layers.clear()
    }
  }
}
