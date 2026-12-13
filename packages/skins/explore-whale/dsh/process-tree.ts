import { whaleTreeEdgeStyles } from './style-mapping/explore-whale-window.ts'
import { treeEdge, treeSelectors as tree } from './style-mapping/whale-conversation.ts'

// class、data-slot、data-step-process-body 已由宿主控件监听。
export const treeAttributes = [
  'hidden',
  'data-step-process',
  'data-chat-group-key',
  'data-step-process-content',
  'data-chat-node-key',
  'data-chat-flow-kind',
  'data-chat-group-part',
  'data-chat-call-id',
  'data-subcalls'
]

/** 按最终 DOM 判定首尾。只读元素结构，不测量布局，也不把屏幕外的行当成隐藏行。 */
function collectEdges(group: Element) {
  const edges = new Map<Element, string>()
  function ends(rows: NodeListOf<Element>) {
    if (!rows.length) return
    edges.set(rows[0], rows.length === 1 ? 'first last' : 'first')
    if (rows.length > 1) edges.set(rows[rows.length - 1], 'last')
  }
  for (const content of group.querySelectorAll(tree.content)) {
    if (!content.matches(tree.eligible)) continue
    ends(content.querySelectorAll(tree.direct))
    for (const branch of content.querySelectorAll(tree.branches)) ends(branch.querySelectorAll(tree.nested))
  }
  return edges
}

/** 同一批先撤下失效标记再写入新归属，允许宿主把行或整条分支移到其他组。 */
function release(edges: Map<Element, string>, next?: Map<Element, string>) {
  for (const [row, value] of edges) {
    if (next?.get(row) !== value && row.getAttribute(treeEdge) === value) row.removeAttribute(treeEdge)
  }
}

/** 复用宿主控件的变动批次。首次开启才枚举已有组，关闭或切肤时释放样式和自己写入的标记。 */
export function mountWhaleProcessTree(body: HTMLElement) {
  const view = body.ownerDocument.defaultView!
  const sheet = body.ownerDocument.createElement('style')
  sheet.textContent = whaleTreeEdgeStyles
  const owners = new Map<Element, Map<Element, string>>()
  const pending = new Set<Element>()
  const foreign = new WeakSet<Element>()
  const candidates = `${tree.group}, .dpt-host, [data-subcalls]`
  const rowContainers =
    '[data-step-process], [data-step-process-body], [data-step-process-content], [data-chat-node-key], [data-chat-call-id], [data-slot], [data-subcalls]'

  /** 第三方过程树可以挂在标题区，需让所属过程组整体退让。 */
  function collect(node: Element) {
    if (node.matches(tree.group) || owners.has(node)) pending.add(node)
    let affectsParent = node.matches('.dpt-host, [data-subcalls]')
    if (node.classList.contains('dpt-host')) foreign.add(node)
    if (!node.firstElementChild) return affectsParent
    for (const child of node.querySelectorAll(candidates)) {
      if (child.matches(tree.group)) pending.add(child)
      if (child.classList.contains('dpt-host')) foreign.add(child)
      if (child.matches('.dpt-host, [data-subcalls]')) affectsParent = true
    }
    return affectsParent
  }

  /** 只处理受影响的组，保留外部已有的属性值。 */
  function flush() {
    if (!pending.size) return
    const updates = new Map<Element, Map<Element, string>>()
    for (const group of pending) {
      const before = owners.get(group)
      const next = body.contains(group) && group.matches(tree.group) ? collectEdges(group) : undefined
      if (before) release(before, next)
      if (next?.size) updates.set(group, next)
      else owners.delete(group)
    }
    for (const [group, edges] of updates) {
      const before = owners.get(group)
      for (const [row, value] of edges) {
        const actual = row.getAttribute(treeEdge)
        if (actual === null) row.setAttribute(treeEdge, value)
        else if (actual !== value || before?.get(row) !== actual) edges.delete(row)
      }
      if (edges.size) owners.set(group, edges)
      else owners.delete(group)
    }
    pending.clear()
  }

  collect(body)
  flush()
  body.ownerDocument.head.appendChild(sheet)
  return {
    update(records: MutationRecord[]) {
      for (const { target, type, attributeName, addedNodes, removedNodes } of records) {
        if (!(target instanceof view.Element)) continue
        if (type === 'childList') {
          let changed = false
          let affectsParent = false
          for (const nodes of [removedNodes, addedNodes]) {
            for (const node of nodes) {
              if (!(node instanceof view.Element) || node.hasAttribute('data-dss-whale-tool')) continue
              changed = true
              if (collect(node)) affectsParent = true
            }
          }
          // 流式正文深处插入段落或代码时，不重排行序。分支或第三方宿主可能随整棵子树进出。
          if (!changed || (!affectsParent && !target.matches(rowContainers))) continue
        } else if (attributeName === 'class') {
          if (!target.classList.contains('dpt-host') && !foreign.delete(target)) continue
          collect(target)
        } else if (attributeName === 'hidden' || attributeName === 'data-step-process' || attributeName === 'data-chat-group-key') {
          collect(target)
        } else if (attributeName !== 'data-slot' && attributeName !== 'data-step-process-body' && !treeAttributes.includes(attributeName!)) continue

        for (let group = target.closest(tree.group); group; group = group.parentElement?.closest(tree.group) ?? null) pending.add(group)
      }
      flush()
    },
    dispose() {
      sheet.remove()
      for (const edges of owners.values()) release(edges)
      owners.clear()
    }
  }
}
