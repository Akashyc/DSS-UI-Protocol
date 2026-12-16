import type { DrawingTargets } from '../../../ui/index.ts'
import { mountWhaleProcessTree, treeAttributes } from './process-tree.ts'
import { treeEnabled } from './whale-conversation.ts'
import type { createWhalePrimitives } from './whale-primitives.ts'
import { hostButtonAttribute, scrollPortAttribute } from './whale-primitives.ts'

// 子智能体设置在插件详情中独立挂载，帮助按钮仍需设置字段的触控尺寸。
const settings = '[role="dialog"][data-shortcut-modal="settings"],[data-dss-whale-settings-selection],[data-plugin-item-detail="subagent"]'
// 仅当通知栈存在时才匹配层叠样式，不在长会话中监听任何元素的逐帧 style 变化。
const notice = 'aside[data-front]'
const portAttributes = [
  'data-sidebar-scrollport',
  'data-sidebar-list-area',
  'data-conversation-scroll',
  'data-step-process-body',
  'data-input-scroll',
  'data-dockkit-strip-tabs',
  'data-dockkit-pane-body',
  'data-files-body',
  'data-shell-bottom',
  'data-code-block'
]
const attributes = [
  'class',
  'role',
  'aria-checked',
  'aria-pressed',
  'aria-label',
  'aria-keyshortcuts',
  'aria-haspopup',
  'title',
  'aria-modal',
  'data-modal-autofocus',
  'data-slot',
  'data-session-panel-toggle',
  'data-plugin-row',
  'data-plugin-item-detail',
  'data-composer-card',
  'data-front',
  'data-shortcut-modal',
  'data-dss-whale-settings-selection',
  treeEnabled,
  ...portAttributes
]

/** 首次挂入前准备好样式。最后一个同类浮层移除后，样式表随之退出匹配。 */
function panelSheet(doc: Document, selector: string, css: string) {
  const owners = new Set<Element>()
  let sheet: HTMLStyleElement | undefined
  return {
    selector,
    owners,
    sync() {
      if (owners.size && !sheet?.isConnected) {
        if (!sheet) {
          sheet = doc.createElement('style')
          sheet.textContent = css
        }
        doc.head.appendChild(sheet)
      } else if (!owners.size && sheet?.isConnected) sheet.remove()
    }
  }
}

export function controlTargets(host: DrawingTargets) {
  const panel = host.part('Modal.dialog')
  const dialogsQuery = `[role="dialog"][aria-modal="true"],[role="alertdialog"][aria-modal="true"],${panel},[data-shortcut-modal]`
  const dialog = host.selector(dialogsQuery)
  const scrollAreas = host.selector(
    host.part(
      'ConversationRoot.scrollBody',
      'SidebarRoot.scrollArea',
      'PopupSelectView.viewport',
      'MenuView.viewport',
      'Editor.viewport',
      'TaskMenu.viewport',
      'PlatformOverlay.viewport',
      'Browser.viewport'
    )
  )
  const ports = ['textarea', 'pre', '.scrollable', scrollAreas, ...portAttributes.map((key) => `[${key}]`)].filter(Boolean).join(',')
  return { dialog, ports }
}

/** 增量识别新控件，不读布局或监听逐帧 style。 */
export function watchWhaleHostControls(
  body: HTMLElement,
  window: ReturnType<typeof controlTargets> & {
    primitives: ReturnType<typeof createWhalePrimitives>
    whaleDialogStyles: string
    whaleNoticeStyles: string
    whaleSettingsStyles: string
    whaleTreeEdgeStyles: string
  }
) {
  const doc = body.ownerDocument
  const view = doc.defaultView
  if (!view?.MutationObserver) return
  const { dialog, ports, primitives, whaleDialogStyles, whaleSettingsStyles, whaleNoticeStyles } = window
  const { skipButton, whaleHostButtons, whaleHostScrollbars } = primitives
  const buttonRoles = Object.entries(whaleHostButtons)
  const candidates = `button,${ports},${dialog},${settings},${notice}`
  const dialogs = panelSheet(doc, dialog, whaleDialogStyles)
  const layers = [dialogs, panelSheet(doc, settings, whaleSettingsStyles), panelSheet(doc, notice, whaleNoticeStyles)]
  const marked = new Map<Element, string>()
  const pending = new Set<Element>()
  let tree: ReturnType<typeof mountWhaleProcessTree> | undefined

  /** 跳过已有的外部标记，撤销前核对最后写入的值。 */
  function mark(node: Element, value: string | undefined) {
    const key = node.tagName === 'BUTTON' ? hostButtonAttribute : scrollPortAttribute
    const previous = marked.get(node)
    const actual = node.getAttribute(key)
    if (actual !== null && actual !== previous) {
      marked.delete(node)
      return
    }
    if (value === undefined) {
      if (previous !== undefined) node.removeAttribute(key)
      marked.delete(node)
    } else if (value !== actual) {
      node.setAttribute(key, value)
      marked.set(node, value)
    }
  }

  /** 子树整体加入时只枚举一次，流式新增的纯文字无需扫描。 */
  function collect(node: Element) {
    if (node.matches(candidates)) pending.add(node)
    if (node.firstElementChild) node.querySelectorAll(candidates).forEach((child) => pending.add(child))
  }

  /** 同批移除后又插回的节点按最终位置识别，浮层替换时不重挂样式。 */
  function flush(prune: boolean) {
    if (prune) {
      for (const node of marked.keys()) if (!body.contains(node)) mark(node, undefined)
      for (const layer of layers) {
        for (const node of layer.owners) if (!body.contains(node)) layer.owners.delete(node)
      }
    }
    for (const node of pending) {
      if (!body.contains(node)) continue
      if (node.tagName === 'BUTTON') {
        const roles = skipButton(node) ? [] : buttonRoles.filter(([, selector]) => node.matches(selector)).map(([role]) => role)
        const active = roles.includes('button')
        mark(node, active ? roles.join(' ') : undefined)
        continue
      }
      for (const layer of layers) {
        if (node.matches(layer.selector)) layer.owners.add(node)
        else layer.owners.delete(node)
      }
      if (whaleHostScrollbars && node.matches(ports) && node.matches(whaleHostScrollbars)) mark(node, '')
      else if (marked.has(node)) mark(node, undefined)
    }
    pending.clear()
    for (const layer of layers) layer.sync()
  }

  const observer = new view.MutationObserver((records) => {
    if (body.hasAttribute(treeEnabled) !== Boolean(tree)) syncTree()
    else tree?.update(records)
    let prune = false
    const changedDialogs = new Set<Element>()
    for (const { target, type, addedNodes, removedNodes, attributeName } of records) {
      if (!(target instanceof view.Element)) continue
      if (type === 'attributes') {
        if (attributeName === treeEnabled || (tree && treeAttributes.includes(attributeName!))) continue
        pending.add(target)
        if (attributeName === 'role' || attributeName === 'data-slot' || attributeName === 'data-composer-card' || attributeName === 'data-sidebar-scrollport')
          collect(target)
      } else {
        for (const node of addedNodes) if (node instanceof view.Element && node.parentElement === target) collect(node)
        if (!prune) prune = [...removedNodes].some((node) => node instanceof view.Element)
      }
      if (target.tagName === 'BUTTON') pending.add(target)
      if (target.parentElement?.tagName === 'BUTTON') pending.add(target.parentElement)
      // 设置页的增删与归档提示会改变相邻按钮的用途，不能只看按钮自身的 class。
      if (dialogs.owners.size) {
        const panel = target.closest(dialog)
        if (panel) changedDialogs.add(panel)
      }
    }
    for (const panel of changedDialogs) panel.querySelectorAll('button').forEach((button) => pending.add(button))
    flush(prune)
  })
  /** 开关变化时才调整同一个观察器的过滤范围，初次挂载也读取当前开关。 */
  function syncTree() {
    tree?.dispose()
    tree = body.hasAttribute(treeEnabled) ? mountWhaleProcessTree(body, window.whaleTreeEdgeStyles) : undefined
    observer.observe(body, { subtree: true, childList: true, attributeFilter: tree ? [...attributes, ...treeAttributes] : attributes })
  }

  collect(body)
  flush(false)
  syncTree()
  return () => {
    observer.disconnect()
    tree?.dispose()
    for (const node of marked.keys()) mark(node, undefined)
    for (const layer of layers) {
      layer.owners.clear()
      layer.sync()
    }
  }
}
