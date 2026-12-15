import { bindAction } from '../../../../motion/dom.ts'
/*!
 * MIT — Copyright (c) 2026 Paper Skin contributors; Copyright (c) 2026 Yuu (Akashyc) (DSS-Operation-UI changes).
 * RunningWhaleTail geometry: Copyright (c) 2026 DeepSeek. MIT License.
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without limitation
 * the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software,
 * and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO
 * THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */
import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { whaleActions, whaleProjection } from '../../explore-whale.ts'
import { bindWhaleSidebar } from '../../motion/feedback.ts'
import { watchWhaleSelection } from '../../motion/selection-group.ts'
import { whaleWorkspaceSearchBindings } from '../../whale-surfaces.ts'
import { bindWhaleMenu, playWhaleModelEdges, whaleMenuPortal } from '../menu-motion.ts'
import { watchWhaleTools } from '../tool-motion.ts'
import { watchWhaleViewportLayers, whaleViewportFixed } from '../viewport-layers.ts'
import { syncSettingsSelectionMenus } from './settings-menu-anchor.ts'
import { dockTab } from './whale-conversation.ts'
import { modelPane, modelPortal } from './whale-primitives.ts'

// Desktop 0.2.2-rc.5, build 3f85d888. AppFrame.tsx:289–338：不匹配相邻产品的同名 class。
const local = (key: string) => `:is([class*="_${key}_"],[class$="_${key}"],[class*="_${key} "])`
// 宿主重挂时识别一次外框。样式只读标记，避免每条布局规则都向下查找两列。
const frameStructure = 'div:has(> [data-shell-overlay]):has(> [data-rightbar-col])'
const frameAttribute = 'data-dss-whale-frame'
const frame = `div[${frameAttribute}]`
const wide = `${frame}:not([data-sidebar-drawer]):not([data-rightbar-fullscreen])`
const openLeft = `${wide}:not([data-sidebar-collapsed])`
const pushPanel = '[data-sidebar-right-panel="push"][data-sidebar-right-open]'
const openRight = `${wide}:not([data-rightbar-collapsed]):has(> [data-rightbar-col] ${pushPanel})`
const leftCol = `div${local('sidebarCol')}`
const centerCol = `div${local('centerCol')}`
const rightCol = '[data-rightbar-col]'
const side = `${frame} > ${leftCol}`
const left = `${openLeft} > ${leftCol}`
const center = `${wide} > ${centerCol}`
const conversationContent = '[data-conversation-content][data-content-phase]'
// 正文可直接挂载或由一层插槽包裹，避免嵌套会话让外层也画出角标。
const conversation = `${local('root')}[data-phase]:has(> ${conversationContent}, > :where([data-slot-factory]) > ${conversationContent})`
const right = `${openRight} > ${rightCol}`
const leftFace = `${wide} > ${leftCol}:not(html[data-windows-titlebar] [data-sidebar-collapsed] > *)`
const rail = `${leftFace} ${local('root')}${local('collapsed')}`
const railToggle = `${rail} button[data-sidebar-toggle]`
// 非 portal 的浮层和拖放必须保留视口坐标；这些状态不投影其祖先。
const safePlane = `:not(:has([role="menu"],[role="dialog"],[role="tooltip"],[data-dockkit-float]:not([hidden]),[data-dockkit-dock-scrim],${whaleViewportFixed}))`
const inner = `div${local('root')}:has(> [data-window-drag]):has(> ${local('scrollRegion')} > ${local('scrollArea')})`
const win = ':scope:is(html[data-windows-titlebar] body)'
const drawer = `${frame}[data-sidebar-drawer]:not([data-sidebar-instant],[data-dragging])`
const sideRoot = `${side} ${inner}`
const enteringRail = `${sideRoot}${local('railIn')}`
const captionLeft = `${win} ${wide} > ${leftCol}`
const captionContent = `${win} ${wide}:not([data-dragging]) > ${leftCol}${safePlane} ${inner}:not(${local('collapsed')})`
const dock = pushPanel
const surface = `[data-sidebar-right-session] > ${local('panelBody')} > [data-dockkit-surface] > ${local('tabLayout')}`
const dockGrid = `${right} ${dock}${surface}`
const dockCell = `${dockGrid} > [data-dockkit-host="dock"]:not([hidden])`
const pane = 'section[data-dockkit-pane]'
const dockPane = `${dockCell} > ${pane}`
const tabBody = `div${local('tabHostBody')} > div[data-sidebar-right-tab][data-sidebar-right-occurrence]:not([hidden])`
// 白名单限于随包正文的已知图文，不把整个贡献位、网页或终端变成 fixed / 拖放的坐标系。
const guide = '[data-sidebar-right-guide]'
const compass = `${guide} > span[aria-hidden="true"]${local('hero')}`
const nativeCard = `${guide} button${local('entry')}:has(> span${local('entryText')})`
const filesCard = `${nativeCard}[data-sidebar-right-guide-entry="files"]`
const moreCard = `${nativeCard}[aria-haspopup="menu"]:not([data-sidebar-right-guide-entry])`
const unavailable = 'p[data-sidebar-right-unavailable]:not(:has(*))'
const bodyParts = [compass, filesCard, moreCard, unavailable]
const bodyFace = `${dockPane} > ${tabBody} :is(${bodyParts.join(',')})`
const full = `[data-sidebar-right-panel="fullscreen"][data-sidebar-right-open]${surface} > :is([data-dockkit-host="dock"]:not([hidden]),[data-dockkit-empty]) > [data-dockkit-pane]`
// SidebarRoot、Rows、AccountMenu：只声明视觉状态；不触碰 unpin、拖放、账户数据或快捷键。
const workspace = '[role="treeitem"][data-row-key^="workspace:"][aria-expanded]'
const sessionItem = '[role="treeitem"][data-row-key^="session:"][aria-selected]'
const session = `${side} ${sessionItem}`
const searchRow = `${side} ${local('searchTree')}[role="tree"] ${local('searchResultRow')}[role="treeitem"][aria-selected]`
// 0.3.0-rc.2 的搜索框由展开外壳描边，保留内部输入框的显隐和焦点处理。
const search = `${side} [data-sidebar-scrollport] :is(input[class*="_searchInput_"],div.GAkraW_search.GAkraW_searchExpanded)`
export const whaleWorkspaceSearch = whaleWorkspaceSearchBindings(search)
const panelNav = `[data-sidebar-scrollport] > nav${local('panelList')}`
const nav = `${side} ${panelNav} button${local('panelRow')}`
const newSession = `${left} ${local('newSessionRow')} button${local('newSession')}`
const account = `${side} button[data-signed-out][data-collapsed][aria-haspopup="menu"]`
const expandedNav = `${left} ${panelNav}`
const brandRow = `${left} ${local('logoRow')}[data-window-drag]`
const signedOut = 'button[data-signed-out="true"][data-collapsed="false"][aria-haspopup="menu"]'
const launcherRow = `${left} ${local('settingsArea')} ${local('triggerRow')}:has(${signedOut})`
// 0.3.0-rc.2 的未登录账户菜单没有阶段标记。仅在侧栏展开且空间允许时接管其顶部菜单。
const accountScope = ':scope[data-dss-whale-account-room]:has(button[data-signed-out="true"][data-collapsed="false"])'
const signedOutPortal = 'div._5Qcc8a_signedOutMenu[data-menu-material="translucent"][data-anchor-side="top"]'
const accountMenu = `${accountScope} > [role="menu"]:is([class*="_signedOutMenu_"][data-menu-phase],${signedOutPortal})`
const rows = [session, searchRow, nav, newSession, account]
const states = (targets: readonly string[], suffix: string) => targets.map((target) => target + suffix).join(',')
const settings = '[role="dialog"][data-shortcut-modal="settings"]'
const navChoice = `${settings} > nav > div > button`
const cube = `${settings} button:is([class*="_themeCube_"],.Iwzhua_themeCube)[aria-pressed]`
const hoveredChoice = `${navChoice}:not([aria-current="true"]):hover,${cube}[aria-pressed="false"]:hover`
const currentChoice = `${navChoice}[aria-current="true"],${cube}[aria-pressed="true"]`

/** 精确到本版的 DSH 适配层；不把模块的 CSS、宿主行为或 class 名混入皮肤库。 */
export const whaleShellBindings: SurfaceBindings = {
  'shell.palette': ':scope',
  'shell.frame': frame,
  'shell.frame-wide': wide,
  'shell.caption-inset': `${win} ${wide}`,
  'shell.caption-band': `${win} ${frame}::before`,
  'shell.instant-tracks': `${wide}[data-animating] > [data-side],${frame}[data-sidebar-drawer][data-animating],${sideRoot}`,
  'shell.drawer': `${drawer} > ${leftCol}`,
  'shell.drawer-closed': `${drawer}[data-sidebar-collapsed] > ${leftCol}`,
  'shell.drawer-mask': `${drawer} > [data-sidebar-mask]`,
  'shell.lite-content': [
    `${sideRoot} ${local('wide')}`,
    `${sideRoot}${local('fading')} > *`,
    `${enteringRail} :is(${local('iconButton')},${local('panelList')},${local('regionArea')},${local('footArea')})`,
    `${enteringRail} ${local('newSessionRow')} > [data-slot="sidebar.session.action"] > *`
  ].join(','),
  'shell.track-timing': `${wide}[data-animating]:not([data-dragging])`,
  'shell.left-handle': `${openLeft} > [data-side="sidebar"]`,
  'shell.right-handle': `${openRight} > [data-side="rightbar"]`,
  'shell.left': `${leftFace}:not(html[data-windows-titlebar] *)`,
  'shell.left-plane': `${wide}:not([data-dragging]) > ${leftCol}:not(html[data-windows-titlebar] *)${safePlane}`,
  'shell.left-inner': `${leftFace} ${inner},${captionLeft} ${inner}`,
  'shell.row-track': `${brandRow},${left} ${local('newSessionRow')},${expandedNav},${launcherRow}`,
  'shell.row-span': `${expandedNav} ${local('panelEntryWide')},${expandedNav} ${local('moreAnchor')},${expandedNav} ${local('moreAnchor')} > :first-child,${expandedNav} button${local('panelRow')},${launcherRow} ${signedOut}`,
  'shell.row-slot': `${left} ${local('newSessionRow')} > [data-slot="sidebar.session.action"],${launcherRow} > [data-slot="settings.launcher"]`,
  'shell.brand-track': brandRow,
  'shell.build-version': `${brandRow} .wtg9ga_localBuildBrand > .wtg9ga_buildVersion`,
  'shell.tree-scroll-track': `${left} ${local('regionArea')} ${local('listArea')}:has([role="treeitem"])`,
  'shell.tree-row-edge': `${left} ${local('regionArea')} [role="treeitem"][data-row-key]`,
  'shell.row-leading': `${brandRow} ${local('brand')},${expandedNav} button${local('panelRow')},${launcherRow} ${signedOut}`,
  'shell.rail': rail,
  'shell.rail-group': `${rail} > :is(${local('logoRow')},${local('scrollRegion')},${local('footArea')},${local('newSessionRow')})`,
  'shell.rail-toggle': railToggle,
  'shell.rail-mark': `${railToggle} > ${local('railMark')}`,
  'shell.rail-icon': `${railToggle} > svg`,
  'shell.rail-icon-show': `${railToggle}:is(:hover,:focus-visible) > svg`,
  'shell.rail-mark-hide': `${railToggle}:is(:hover,:focus-visible) > ${local('railMark')}`,
  // 只斜切背景与同级内容枝，fixed 标题栏控件的整条祖先链不参与投影。
  'shell.caption-left-layer': `${win} ${wide}`,
  'shell.caption-left-column': captionLeft,
  'shell.caption-left-face': `${win} ${wide}::after`,
  'shell.left-content-plane': [
    `${captionContent} > ${local('logoRow')}[data-window-drag] > ${local('brand')}`,
    `${captionContent} > :is(${local('newSessionRow')},${local('scrollRegion')},${local('footArea')})`
  ].join(','),
  'shell.left-face-plane': `${win} ${wide}:not([data-dragging])::after`,
  'shell.caption-logo-fade': `${captionLeft} ${inner}${local('fading')} > ${local('logoRow')}[data-window-drag]`,
  'shell.caption-brand-fade': `${captionLeft} ${inner}${local('fading')} > ${local('logoRow')}[data-window-drag] > ${local('brand')}`,
  'shell.center': center,
  'shell.corner-marks': `${center}:not(:has(${conversationContent}))::before,${center} ${conversation}:not([data-sidebar-right-panel] *)::after`,
  'shell.right': `${right} ${dock}`,
  'shell.right-plane': `${right}:not([data-dragging] *) ${dock}${safePlane}`,
  'shell.right-track': right,
  'shell.dock-clear': `${dockPane},${dockGrid} > [data-dockkit-empty],${dockGrid} > [data-dockkit-empty] > ${pane}`,
  'shell.fullscreen-sheet': full,
  'shell.moving-edge': `${left}::after,${right} ${dock}::before`,
  'shell.left-edge': `${left}::after`,
  'shell.right-edge': `${right} ${dock}::before`,
  'shell.edge-lit': `${left}[data-dss-whale-moving]::after,${right}[data-dss-whale-moving] ${dock}::before`,
  'shell.workspace': `${side} ${workspace}`,
  'shell.workspace-rail': `${frame}[data-sidebar-collapsed]:not([data-sidebar-drawer]) > ${leftCol} ${workspace}`,
  'shell.session': `${session},${searchRow}`,
  'shell.session-title-current': `${session}[aria-selected="true"] > ${local('title')},${searchRow}[aria-selected="true"] ${local('searchResultTitle')}`,
  'shell.navigation': nav,
  'shell.new-session': newSession,
  'shell.account': account,
  'shell.account-anchor': left,
  'overlay.account-menu': accountMenu,
  'overlay.account-marks': `${accountMenu}::before`,
  'shell.row-hover': `${states(rows, ':hover')},${nav}[aria-expanded="true"],${account}[aria-expanded="true"]`,
  'shell.row-current': `${session}[aria-selected="true"],${searchRow}[aria-selected="true"],${nav}[aria-current="page"]`,
  'shell.dock-content-in': `${bodyFace}:is(${dock}[data-sidebar-right-opening] *)`,
  'overlay.dock-float': '[data-sidebar-right-panel] [data-dockkit-float]',
  'overlay.dock-float-active': '[data-sidebar-right-panel] [data-dockkit-float][data-dockkit-float-active]',
  'settings.mask': '[role="presentation"] > [aria-hidden="true"]:has(+ [role="dialog"][data-shortcut-modal="settings"])',
  'settings.panel': settings,
  'settings.title': `${settings} > div[id]`,
  'settings.clear': `${settings} > nav,${settings} > nav + div,${settings} > nav + div + div`,
  'settings.header': `${settings} > nav + div`,
  'settings.nav': navChoice,
  'settings.nav-label': `${navChoice} > span:last-child`,
  'settings.cube': cube,
  'settings.choice-hover': hoveredChoice,
  'settings.choice-active': currentChoice,
  'overlay.solid': `${win},:scope[data-dss-whale-no-glass]`,
  'shell.unshadowed': `${win} ${leftFace},${win} ${center},${win} ${right} ${dock}`,
  'settings.plane': `:scope:not(:has([data-sidebar-drawer])) ${settings}`
}

type Dispose = () => void

/** 侧板向前不超过 32px；高窗还要让远角留在上下 24px 的边距内。 */
function projection(width: number, height: number) {
  // 远端下角不能伸入共用底栏；窄轨以实际可用的斜升量限制前伸。
  const rise = Math.max(0, Math.min(whaleProjection.sideRise, width * Math.tan((whaleProjection.sideRake * Math.PI) / 180)) - 0.5)
  const reach = Math.min(32, (rise * whaleProjection.depth) / (height / 2 + 10))
  const radians = width ? Math.min((whaleProjection.side * Math.PI) / 180, Math.asin(Math.min(1, reach / width))) : 0
  const depth = (width * Math.sin(radians)) / whaleProjection.depth
  const projected = (width * Math.cos(radians)) / (1 - depth)
  return {
    angle: `${((radians * 180) / Math.PI).toFixed(2)}deg`,
    rake: `${Math.min(whaleProjection.sideRake, (Math.atan2(whaleProjection.sideRise * (1 - depth), width) * 180) / Math.PI).toFixed(2)}deg`,
    room: `${Math.max(8, Math.ceil(projected - width) + 4)}px`
  }
}

/** 只测量宿主网格和停靠板，不读图文、滚动坐标或编辑区。 */
export function mountWhaleShellGeometry(): Dispose {
  if (typeof matchMedia !== 'function' || typeof ResizeObserver !== 'function' || typeof MutationObserver !== 'function') return () => {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const forced = matchMedia('(forced-colors: active)')
  const noGlass = matchMedia('(prefers-reduced-transparency: reduce)')
  const { body } = document
  const bodyFlags = ['data-dss-whale-account-room', 'data-dss-whale-no-glass'] as const
  const priorFlags = bodyFlags.map((key) => body.getAttribute(key))
  const canBlur = typeof CSS !== 'undefined' && CSS.supports('backdrop-filter', 'blur(1px)')
  const glass = () => body.toggleAttribute('data-dss-whale-no-glass', noGlass.matches || !canBlur)
  glass()
  noGlass.addEventListener('change', glass)
  const menus = new Map<HTMLElement, ReturnType<typeof bindWhaleMenu>>()
  const modelEdges = new Map<HTMLElement, Animation[]>()
  function startModelEdges(node: Node) {
    if (!(node instanceof HTMLElement) || !node.matches(modelPane) || modelEdges.has(node)) return
    const edges = playWhaleModelEdges(node)
    modelEdges.set(node, edges)
    edges[0].onfinish = () => {
      if (modelEdges.get(node) === edges) modelEdges.delete(node)
    }
  }
  function stopModelEdges(panel: HTMLElement) {
    for (const effect of modelEdges.get(panel) ?? []) effect.cancel()
    modelEdges.delete(panel)
  }
  let navigation: ReturnType<typeof bindAction> | undefined
  let sidebar: ReturnType<typeof bindWhaleSidebar> | undefined
  let tools: ReturnType<typeof watchWhaleTools> | undefined
  let viewportLayers: Dispose | undefined
  const selections: ReturnType<typeof watchWhaleSelection>[] = []
  let tail: { node: SVGElement; action: ReturnType<typeof bindAction> } | undefined
  const movable = () => !document.hidden && !reduce.matches && !forced.matches && !body.hasAttribute('data-dss-hud-lite')
  const anchored = typeof CSS !== 'undefined' && CSS.supports('left', 'anchor(--dss-whale-account-column right)')
  /** 视口变化时更换布局所有者。只在展开落位后取侧栏内的品牌位。 */
  function bindSidebar() {
    sidebar?.dispose()
    sidebar = undefined
    if (!holder || !leftNode) return
    const overlay = holder.hasAttribute('data-sidebar-drawer')
    const column = leftNode
    const fin = () => column.querySelector<SVGElement>('[data-dss-whale-brand="mark"] [data-dss-whale-brand="tail"]')
    sidebar = bindWhaleSidebar(overlay ? column : holder, fin, overlay ? 'transform' : 'grid-template-columns')
  }

  /** 收展和悬停不能同时控制尾鳍。 */
  function stopHover() {
    tail?.action.dispose()
    tail = undefined
  }

  /** 宿主决定布局目标和能否过渡，点缀不延迟实际开合。 */
  function feedback() {
    navigation?.dispose()
    navigation = undefined
    stopHover()
    if (!holder || !movable() || holder.matches('[data-dragging],[data-sidebar-instant],[data-rightbar-fullscreen]')) return sidebar?.settle()
    const overlay = holder.hasAttribute('data-sidebar-drawer')
    if (!overlay && !holder.hasAttribute('data-animating')) return sidebar?.settle()
    const open = !holder.hasAttribute('data-sidebar-collapsed')
    sidebar?.change(open)
    if (!open || overlay) return
    const content = leftNode?.querySelector<HTMLElement>(panelNav)
    if (!content) return
    const action = whaleActions.feedback
    navigation = bindAction(content)
    navigation.play(action.from, action, true)
    navigation.play(action.to, action)
  }

  /** 减少动态、拖动和切肤时同步交还显示状态。 */
  function stopFeedback() {
    navigation?.dispose()
    navigation = undefined
    stopHover()
    sidebar?.settle()
    tools?.settle()
    for (const panel of modelEdges.keys()) stopModelEdges(panel)
    for (const selection of selections) selection.settle()
  }
  function sway(event: PointerEvent) {
    const mark = event.target instanceof Element ? event.target.closest('[data-dss-whale-brand="mark"]') : null
    if (!mark || (event.relatedTarget instanceof Node && mark.contains(event.relatedTarget)) || !movable() || event.pointerType === 'touch') return
    const fin = mark.querySelector<SVGElement>('[data-dss-whale-brand="tail"]')
    if (!fin) return
    if (leftNode?.contains(fin)) sidebar?.settle()
    if (tail?.node !== fin) {
      tail?.action.dispose()
      tail = { node: fin, action: bindAction(fin) }
    }
    tail.action.play({ transform: event.type === 'pointerover' ? 'rotate(-3.5deg)' : 'rotate(0deg)' }, whaleActions.feedback)
  }

  let holder: HTMLElement | null = null
  let centerNode: HTMLElement | null = null
  let leftNode: HTMLElement | null = null,
    rightNode: HTMLElement | null = null
  let measuredPanel: HTMLElement | undefined
  let measuredLeftWidth = -1
  const vars = ['--dss-whale-tilt-r', '--dss-whale-room-r', '--dss-whale-dock-span', '--dss-whale-rake-l', '--dss-whale-rake-r'] as const
  const priorGeometry = new Map<string, { value: string; priority: string }>()
  function measure() {
    if (!holder || !leftNode || !rightNode) return
    const fixed = holder.matches('[data-sidebar-drawer],[data-rightbar-fullscreen]')
    const panel =
      !fixed && !holder.hasAttribute('data-rightbar-collapsed')
        ? [...rightNode.querySelectorAll<HTMLElement>(dock)].find((node) => node.getClientRects().length > 0)
        : undefined
    if (panel !== measuredPanel) {
      if (measuredPanel) sizes.unobserve(measuredPanel)
      if (panel) sizes.observe(panel)
      measuredPanel = panel
    }
    const l = leftNode.offsetWidth,
      r = panel?.offsetWidth ?? 0
    measuredLeftWidth = l
    const leftRake = `${Math.min(whaleProjection.sideRake, (Math.atan2(whaleProjection.sideRise, l) * 180) / Math.PI).toFixed(2)}deg`
    const rp = projection(fixed ? 0 : r, rightNode.offsetHeight)
    // signedOutMenu 随包 max-width 280px，放不下完整菜单时继续使用宿主的碰撞避让。
    const accountRoom = anchored && !fixed && !holder.hasAttribute('data-sidebar-collapsed') && holder.clientWidth - leftNode.offsetLeft - l >= 300
    body.toggleAttribute('data-dss-whale-account-room', accountRoom)
    const style = holder.style
    const values = [rp.angle, rp.room, `${r}px`, leftRake, rp.rake]
    vars.forEach((key, i) => {
      const next = values[i]!
      const prev = style.getPropertyValue(key)
      // 收敛到 1px 容差，避免网格宽和外侧留白在取整边界来回改变。
      if (key === '--dss-whale-room-r' && Math.abs(Number.parseFloat(next) - (Number.parseFloat(prev) || 8)) <= 1) return
      if (prev !== next) {
        if (!priorGeometry.has(key)) priorGeometry.set(key, { value: prev, priority: style.getPropertyPriority(key) })
        style.setProperty(key, next)
      }
    })
  }
  const settling = () => Boolean(holder?.hasAttribute('data-animating') || holder?.hasAttribute('data-dragging'))
  let raf = 0
  const enqueue = (entries?: ResizeObserverEntry[]) => {
    if (raf || settling()) return
    // 收展结束的标记可能已触发测量。仅左栏重复上报相同宽度时，跳过下一帧的整组读取。
    const entry = entries?.length === 1 ? entries[0] : undefined
    if (entry && entry.target === leftNode && entry.borderBoxSize?.[0]?.inlineSize === measuredLeftWidth) return
    raf = requestAnimationFrame(() => {
      raf = 0
      if (settling()) return
      measure()
    })
  }
  const sizes = new ResizeObserver(enqueue)
  let markedFrame: HTMLElement | undefined
  /** 换壳或停用时仅撤下本层持有的标记。 */
  function markFrame(next: HTMLElement | null) {
    if (markedFrame === next && next?.hasAttribute(frameAttribute)) return
    if (markedFrame?.getAttribute(frameAttribute) === '') markedFrame.removeAttribute(frameAttribute)
    markedFrame = undefined
    if (next && !next.hasAttribute(frameAttribute)) {
      next.setAttribute(frameAttribute, '')
      markedFrame = next
    }
  }
  function clear() {
    sizes.disconnect()
    viewportLayers?.()
    viewportLayers = undefined
    measuredPanel = undefined
    measuredLeftWidth = -1
    stopFeedback()
    sidebar?.dispose()
    sidebar = undefined
    tools?.dispose()
    tools = undefined
    for (const selection of selections.splice(0)) selection.dispose()
    cancelAnimationFrame(raf)
    raf = 0
    body.removeAttribute('data-dss-whale-account-room')
    for (const [key, prior] of priorGeometry) {
      if (prior.value) holder?.style.setProperty(key, prior.value, prior.priority)
      else holder?.style.removeProperty(key)
    }
    priorGeometry.clear()
  }
  // 挂载后只观察 frame、祖先和模型菜单专属容器的直接子节点，不监听聊天消息子树。
  const mounts = new MutationObserver(bind)
  const flags = new MutationObserver((records) => {
    if (records.some(({ attributeName }) => attributeName === 'data-sidebar-drawer')) {
      stopFeedback()
      bindSidebar()
    } else if (holder?.hasAttribute('data-dragging')) stopFeedback()
    else if (records.some(({ attributeName }) => attributeName === 'data-sidebar-collapsed')) feedback()
    enqueue()
  })
  const phases = new MutationObserver((records) => {
    for (const { target } of records) menus.get(target as HTMLElement)?.update()
  })
  function updatePolicy() {
    if (!movable()) stopFeedback()
    for (const menu of menus.values()) menu.update()
  }
  const policy = new MutationObserver(updatePolicy)
  policy.observe(body, { attributes: true, attributeFilter: ['data-dss-hud-lite'] })
  reduce.addEventListener('change', updatePolicy)
  forced.addEventListener('change', updatePolicy)
  document.addEventListener('visibilitychange', updatePolicy)
  body.addEventListener('pointerover', sway)
  body.addEventListener('pointerout', sway)
  // 切会话可能只切换同列的显示项；新旧面板同宽时列的 ResizeObserver 不会通知。
  const panels = new MutationObserver(() => {
    watchPanels()
    enqueue()
  })
  function watchPanels() {
    panels.disconnect()
    if (!rightNode) return
    const seats = rightNode.querySelectorAll<HTMLElement>('[data-sidebar-right-session][data-sidebar-right-panel]')
    if (!seats.length) panels.observe(rightNode, { childList: true, subtree: true })
    for (const seat of seats) {
      for (let node: HTMLElement | null = seat; node && rightNode.contains(node); node = node.parentElement) {
        panels.observe(node, { childList: true, attributes: true, attributeFilter: ['hidden', 'data-sidebar-right-open', 'data-sidebar-right-panel'] })
      }
    }
  }
  function bind(records: MutationRecord[] = []) {
    syncSettingsSelectionMenus(body)
    phases.disconnect()
    for (const [node, menu] of menus) {
      if (node.parentElement !== body) {
        menu.dispose()
        menus.delete(node)
      }
    }
    for (const node of body.querySelectorAll<HTMLElement>(whaleMenuPortal)) {
      if (!menus.has(node))
        menus.set(
          node,
          bindWhaleMenu(node, () => !movable())
        )
    }
    for (const [node, menu] of menus) {
      menu.update()
      phases.observe(node, { attributes: true, attributeFilter: ['data-menu-phase'] })
    }
    const next = holder?.isConnected && holder.matches(frameStructure) ? holder : document.querySelector<HTMLElement>(frameStructure)
    markFrame(next)
    const l = next?.querySelector<HTMLElement>(`:scope > ${leftCol}`) ?? null
    const r = next?.querySelector<HTMLElement>(`:scope > ${rightCol}`) ?? null
    const middle = next?.querySelector<HTMLElement>(`:scope > ${centerCol}`) ?? null
    if (!viewportLayers || next !== holder || l !== leftNode || r !== rightNode || middle !== centerNode) {
      clear()
      flags.disconnect()
      holder = next
      centerNode = middle
      leftNode = l
      rightNode = r
      viewportLayers = watchWhaleViewportLayers(body, l, pushPanel)
      if (next) {
        flags.observe(next, {
          attributes: true,
          attributeFilter: [
            'data-animating',
            'data-dragging',
            'data-sidebar-collapsed',
            'data-rightbar-collapsed',
            'data-sidebar-drawer',
            'data-rightbar-fullscreen'
          ]
        })
        sizes.observe(next)
      }
      bindSidebar()
      const reduced = () => !movable() || Boolean(holder?.hasAttribute('data-dragging'))
      if (middle) tools = watchWhaleTools(middle, reduced)
      if (l) {
        sizes.observe(l)
        selections.push(watchWhaleSelection(l, sessionItem, '[role="tree"]', reduced))
      }
      if (r) {
        sizes.observe(r)
        selections.push(watchWhaleSelection(r, dockTab, '[data-dockkit-strip]', reduced))
      }
      watchPanels()
      measure()
    }
    // 容器可整棵挂入，也可复用并替换面板。同一面板换页、刷新列表或切肤时不重播。
    const modelPortals = new Set<Node>(body.querySelectorAll(`:scope > ${modelPortal}`))
    for (const panel of modelEdges.keys()) if (!panel.isConnected || !panel.matches(modelPane)) stopModelEdges(panel)
    if (
      records.length &&
      movable() &&
      !holder?.hasAttribute('data-dragging') &&
      typeof KeyframeEffect !== 'undefined' &&
      'pseudoElement' in KeyframeEffect.prototype
    ) {
      for (const record of records) {
        if (record.target !== body && !modelPortals.has(record.target)) continue
        for (const node of record.addedNodes) {
          if (node.parentNode !== record.target) continue
          if (modelPortals.has(node)) node.childNodes.forEach(startModelEdges)
          else startModelEdges(node)
        }
      }
    }
    mounts.disconnect()
    if (!next) mounts.observe(body, { childList: true, subtree: true })
    else {
      for (let el: HTMLElement | null = next; el; el = el.parentElement) mounts.observe(el, { childList: true })
      for (const portal of modelPortals) mounts.observe(portal, { childList: true })
    }
  }
  bind()
  return () => {
    syncSettingsSelectionMenus(body, true)
    phases.disconnect()
    for (const menu of menus.values()) menu.dispose()
    menus.clear()
    policy.disconnect()
    body.removeEventListener('pointerover', sway)
    body.removeEventListener('pointerout', sway)
    document.removeEventListener('visibilitychange', updatePolicy)
    reduce.removeEventListener('change', updatePolicy)
    forced.removeEventListener('change', updatePolicy)
    mounts.disconnect()
    flags.disconnect()
    panels.disconnect()
    clear()
    markFrame(null)
    noGlass.removeEventListener('change', glass)
    bodyFlags.forEach((key, i) => {
      const value = priorFlags[i]
      if (value == null) body.removeAttribute(key)
      else body.setAttribute(key, value)
    })
  }
}
