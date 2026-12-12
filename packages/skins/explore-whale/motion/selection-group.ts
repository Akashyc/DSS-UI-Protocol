import { bindWhaleSelection, type WhaleSignal } from './selection.ts'

type Track = WhaleSignal & { track: HTMLSpanElement }

/** 只在交接期间放入无语义的装饰层。不改宿主行的尺寸、顺序、焦点或拖放用的伪元素。 */
function animateGroup(done: () => void) {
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
    done()
  }

  return {
    dispose,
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

  /** 不缓存整棵树。每次只处理选中属性发生净变化的项。 */
  const observer = new view.MutationObserver((records) => {
    if (reduced()) return settle()
    const before = new Map<HTMLElement, boolean>()
    const changes = new Map<Element, { from?: HTMLElement; to?: HTMLElement }>()
    for (const record of records) {
      const node = record.target as HTMLElement
      if (!before.has(node)) before.set(node, record.oldValue === 'true')
    }
    for (const [node, previous] of before) {
      const current = node.getAttribute('aria-selected') === 'true'
      if (previous === current || !root.contains(node) || !node.matches(item) || node.closest('[hidden],[inert]')) continue
      const owner = node.closest(group)
      if (!owner) continue
      const change = changes.get(owner) ?? {}
      change[current ? 'to' : 'from'] = node
      changes.set(owner, change)
    }
    for (const [owner, { from, to }] of changes) {
      if (!to) {
        active.get(owner)?.dispose()
        continue
      }
      const forward = !from || Boolean(from.compareDocumentPosition(to) & view.Node.DOCUMENT_POSITION_FOLLOWING)
      const adjacent = from && (forward ? from.nextElementSibling === to : to.nextElementSibling === from)
      const binding = active.get(owner) ?? animateGroup(() => active.delete(owner))
      active.set(owner, binding)
      // 标签轨之间有分隔槽。会话跨行跳转时只在目标行展开。
      binding.move(from && (adjacent || to.matches('[role="tab"]')) ? from : null, to, forward ? 1 : -1)
    }
  })
  observer.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-selected'], attributeOldValue: true })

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
