import { bindWhaleSelection, type WhaleSignal } from './selection.ts'

type Track = WhaleSignal & { track: HTMLSpanElement }
type Change = { from?: HTMLElement; to?: HTMLElement }
const strip = '[data-dockkit-strip]'

/** 宿主悬浮卡给每行单独包一层 span。只跨过这一层，不跨工作区或中间行。 */
function adjacent(first: HTMLElement, second: HTMLElement) {
  if (first.nextElementSibling === second) return true
  const a = first.parentElement
  const b = second.parentElement
  return a?.matches('span') && b?.matches('span') && a.nextElementSibling === b && a.childElementCount === 1 && b.childElementCount === 1
}

/** 只在交接期间放入无语义的装饰层。不改宿主行的尺寸、顺序、焦点或拖放用的伪元素。 */
function animateGroup(owner: Element, done: (owner: Element) => void) {
  const tracks = new Map<HTMLElement, Track>()
  const binding = bindWhaleSelection(dispose)

  /** 折返沿用正在播放的节点，以便从当前进度接手。 */
  function signal(item: HTMLElement, current: boolean) {
    let entry = tracks.get(item)
    if (!entry) {
      const doc = item.ownerDocument
      const track = doc.createElement('span')
      track.setAttribute('aria-hidden', 'true')
      const line = track.appendChild(doc.createElement('span'))
      const tip = line.appendChild(doc.createElement('span'))
      entry = { track, line, tip }
      tracks.set(item, entry)
      item.append(track)
    }
    entry.track.dataset.dssWhaleSignal = current ? 'current' : 'previous'
    return entry
  }

  /** 自然结束、切肤和减少动态都回到由真实选中态绘制的静态顶线。 */
  function dispose() {
    binding.dispose()
    for (const { track } of tracks.values()) track.remove()
    tracks.clear()
    done(owner)
  }

  return {
    dispose,
    /** 整轨换挂时只移交自己的装饰层。原动画仍可按当前进度折返。 */
    replace(next: HTMLElement, previous: HTMLElement[], current: HTMLElement[]) {
      owner = next
      for (const [index, item] of previous.entries()) {
        const entry = tracks.get(item)
        if (!entry) continue
        tracks.delete(item)
        tracks.set(current[index], entry)
        current[index].append(entry.track)
      }
    },
    move(from: HTMLElement | null, to: HTMLElement, direction: -1 | 1) {
      for (const [item, { track }] of tracks) {
        if (item === from || item === to) continue
        track.remove()
        tracks.delete(item)
      }
      binding.move(from && signal(from, false), signal(to, true), direction)
    }
  }
}

/** 仅监听本列真实选中值。一次提交里按列表或标签轨配对，避开流式正文及无关的节点变更。 */
export function watchWhaleSelection(root: HTMLElement, item: string, group: string, reduced: () => boolean) {
  const view = root.ownerDocument.defaultView!
  const active = new Map<Element, ReturnType<typeof animateGroup>>()
  const watchStrips = group === strip && !root.matches(strip)
  const attributeFilter = watchStrips ? ['aria-selected', 'data-sidebar-right-session'] : ['aria-selected']

  /** 同一停靠面内按分栏配对，新增、关闭和拖动重排都不算切换。只读取本批换挂的标签轨。 */
  function replaceStrip(previous: HTMLElement, next: HTMLElement, changes: Map<Element, Change>) {
    const binding = active.get(previous)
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
      binding?.dispose()
      return
    }
    if (binding) {
      active.delete(previous)
      binding.replace(next, oldTabs, tabs)
      active.set(next, binding)
    }
    if (tabs[from] !== to) changes.set(next, { from: tabs[from], to })
  }

  /** 不缓存整棵树。右栏也可能先插入新轨再移除旧轨，等同一批变更收齐再决定方向。 */
  const observer = new view.MutationObserver((records) => {
    if (reduced()) return settle()
    const before = new Map<HTMLElement, boolean>()
    const changes = new Map<Element, Change>()
    const added: HTMLElement[] = []
    const removed = new Map<HTMLElement, Element>()
    for (const record of records) {
      const node = record.target as HTMLElement
      if (record.attributeName === 'data-sidebar-right-session') {
        // 同一个容器被改派给其他会话时，分栏和页签编号也可能重用。
        if (record.oldValue !== node.dataset.sidebarRightSession) return settle()
        continue
      }
      if (record.type === 'childList') {
        for (const child of record.addedNodes) {
          if (child instanceof view.HTMLElement && child.hasAttribute('data-dockkit-strip') && root.contains(child)) added.push(child)
        }
        for (const child of record.removedNodes) {
          if (child instanceof view.HTMLElement && child.hasAttribute('data-dockkit-strip') && !root.contains(child)) removed.set(child, node)
        }
        continue
      }
      if (!before.has(node)) before.set(node, record.oldValue === 'true')
    }
    for (const [node, previous] of before) {
      const current = node.getAttribute('aria-selected') === 'true'
      if (previous === current || !root.contains(node) || !node.matches(item) || node.closest('[hidden],[inert]')) continue
      const owner = node.closest<HTMLElement>(group)
      if (!owner || added.includes(owner)) continue
      const change = changes.get(owner) ?? {}
      change[current ? 'to' : 'from'] = node
      changes.set(owner, change)
    }
    for (const [previous, header] of removed) {
      const surface = header.closest('[data-dockkit-surface]')
      const pane = previous.dataset.dockkitStrip
      const next = surface && pane && added.find((node) => node.dataset.dockkitStrip === pane && node.closest('[data-dockkit-surface]') === surface)
      if (next && !surface?.querySelector('[data-dockkit-drop-active]')) replaceStrip(previous, next, changes)
      else active.get(previous)?.dispose()
    }
    for (const [owner, { from, to }] of changes) {
      if (!to) {
        active.get(owner)?.dispose()
        continue
      }
      const forward = !from || Boolean(from.compareDocumentPosition(to) & view.Node.DOCUMENT_POSITION_FOLLOWING)
      const binding = active.get(owner) ?? animateGroup(owner, (key) => active.delete(key))
      active.set(owner, binding)
      // 标签轨之间有分隔槽。会话跨行跳转时只在目标行展开。
      const source = from && (to.matches('[role="tab"]') || (forward ? adjacent(from, to) : adjacent(to, from))) ? from : null
      binding.move(source, to, forward ? 1 : -1)
    }
  })
  observer.observe(root, { childList: watchStrips, subtree: true, attributes: true, attributeFilter, attributeOldValue: true })

  /** 切换显示策略时保留观察器，丢弃尚未交付的旧选中记录。 */
  function settle() {
    observer.takeRecords()
    for (const group of active.values()) group.dispose()
  }

  return {
    settle,
    dispose() {
      observer.disconnect()
      settle()
    }
  }
}
