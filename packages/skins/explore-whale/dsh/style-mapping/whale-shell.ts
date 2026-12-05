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
import type { createElement, ReactNode } from 'react'

import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { readWhaleBrandText, type BrandCopy } from '../../preferences.ts'

// Desktop 0.2.2-rc.5, build 3f85d888. AppFrame.tsx:289–338：不匹配相邻产品的同名 class。
const local = (key: string) => `:is([class*="_${key}_"],[class$="_${key}"],[class*="_${key} "])`
const frame = 'div:has(> [data-shell-overlay]):has(> [data-rightbar-col])'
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
const right = `${openRight} > ${rightCol}`
const inner = `div${local('root')}:has(> [data-window-drag]):has(> ${local('scrollRegion')} > [data-sidebar-scrollport])`
const win = ':scope:is(html[data-windows-titlebar] body)'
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
const plainTitle = '[data-dockkit-tab-title]:has([data-sidebar-right-occurrence]):not(:has([data-sidebar-right-occurrence] *))'
const stripTab = `${local('tabHostHeader')} [data-dockkit-strip] [data-dockkit-tab]`
const stripTitle = `${stripTab} ${plainTitle}`
const bodyParts = [compass, filesCard, moreCard, unavailable]
const bodyFace = `${dockPane} > ${tabBody} :is(${bodyParts.join(',')})`
const emptyMessage = `${pane} > ${local('paneBody')} > p${local('empty')}`
const emptyText = `${dockGrid} > [data-dockkit-empty] > ${emptyMessage}`
const tabLabel = `${dockPane} > ${stripTitle}`
const full = `[data-sidebar-right-panel="fullscreen"][data-sidebar-right-open]${surface} > :is([data-dockkit-host="dock"]:not([hidden]),[data-dockkit-empty]) > [data-dockkit-pane]`
// SidebarRoot、Rows、AccountMenu：只声明视觉状态；不触碰 unpin、拖放、账户数据或快捷键。
const workspace = '[role="treeitem"][data-row-key^="workspace:"][aria-expanded]'
const session = `${side} [role="treeitem"][data-row-key^="session:"][aria-selected]`
const panelNav = `[data-sidebar-scrollport] > nav${local('panelList')}`
const nav = `${side} ${panelNav} button${local('panelRow')}`
const newSession = `${left} ${local('newSessionRow')} button${local('newSession')}`
// 导航作为一块投影；会话树含逐行贡献、拖放和独立滚动，不再让行标题各转一次。
const measuredFace = '[data-dss-whale-face]'
// SidebarRoot.tsx:330–379：只投影品牌图文的 span，不投影拖动行、品牌按钮或侧栏开关。
const logoRow = `div${local('logoRow')}[data-window-drag]`
const brandControl = `:is(button,span)${local('brand')}`
const brandVisual = `> ${brandControl} > span${local('brandIdentity')}[aria-hidden="true"]`
const brandFace = `${logoRow} ${brandVisual}`
const settledLeft = `${openLeft}:not([data-animating]) > ${leftCol}`
// SidebarRoot.tsx:468–474、AccountMenu.tsx:63–72：只投影「更多」的画面；按钮和 Menu 的外层锚点留在原位。
const footerMore =
  `div${local('footArea')} > div${local('settingsArea')} span${local('anchor')} > ` +
  `button${local('trigger')}[data-signed-out="true"][data-collapsed="false"][aria-haspopup="menu"]`
const moreButton = `${left} ${footerMore}${measuredFace}`
const moreLabel = `span${local('label')}`
const leftFaces = `${left} ${inner} ${panelNav}${measuredFace},${newSession}${measuredFace},${left} ${brandFace}${measuredFace}`
const account = `${side} button[data-signed-out][data-collapsed][aria-haspopup="menu"]`
// rc.5 EmptyHero.tsx:135–157 和 ConversationContent.tsx:165–186,190–206 的主区直系结构。
const heroBadge = `span${local('previewBadge')}:last-child`
const titleGroup = `span${local('titleGroup')}`
const heroGroup =
  `[data-conversation-content][data-conversation-region="chat"]:not(${local('embeddedBody')}) [data-composer-seat] ` +
  `div${local('composerHero')} > div${local('root')} > div${local('stack')} > div${local('headline')} > ` +
  `span${local('fishHitbox')} + ${titleGroup}:has(> span:first-child:not([class]) + ${heroBadge})`
// rc.5 仅已退出账户的 portal 获得可明确归属的 signedOutMenu；已登录时保留宿主锚定。
const accountMenu =
  ':scope[data-dss-whale-account-room]:has(button[data-signed-out="true"][data-collapsed="false"][aria-expanded="true"]) > [role="menu"][class*="_signedOutMenu_"][data-menu-phase]'
const rows = [session, nav, newSession, account]
const states = (targets: readonly string[], suffix: string) => targets.map((target) => target + suffix).join(',')
const settings = '[role="dialog"][data-shortcut-modal="settings"]'
const navChoice = `${settings} > nav > div > button`
const cube = `${settings} button[class*="_themeCube_"][aria-pressed]`
const choices = [navChoice, cube]
const currentChoice = `${navChoice}[aria-current="true"],${cube}[aria-pressed="true"]`

/** 精确到本版的 DSH 适配层；不把模块的 CSS、宿主行为或 class 名混入皮肤库。 */
export const whaleShellBindings: SurfaceBindings = {
  'shell.palette': ':scope',
  'shell.frame': frame,
  'shell.frame-wide': wide,
  'shell.caption-inset': `${win} ${wide}`,
  'shell.caption-band': `${win} ${frame}::before`,
  'shell.instant-tracks': `${wide}[data-animating],${wide}[data-animating] > [data-side],${wide}[data-animating] > ${leftCol} ${inner}`,
  'shell.left-handle': `${openLeft} > [data-side="sidebar"]`,
  'shell.right-handle': `${openRight} > [data-side="rightbar"]`,
  'shell.left': `${wide}[data-sidebar-collapsed] > ${leftCol}`,
  'shell.left-sheet': `${openLeft}::after`,
  'shell.left-tilt': leftFaces,
  'shell.left-projection-clip': `${settledLeft},${settledLeft} ${logoRow}:has(${brandVisual}${measuredFace})`,
  'shell.left-brand-clip': `${left} ${logoRow} > ${brandControl}:has(> span${local('brandIdentity')}${measuredFace})`,
  'shell.left-brand-name-clip': `${left} ${brandFace}${measuredFace} > span${local('brandName')}`,
  'shell.footer-more': moreButton,
  'shell.footer-more-plate': `${moreButton}::before`,
  'shell.footer-more-copy': `${moreButton} > :is(svg,${moreLabel})${measuredFace}`,
  'shell.left-track': left,
  'shell.left-inner': `${left} ${inner}`,
  // 仅宽窗展开时让原切换钮回到未倾斜的品牌行；窄轨沿用宿主 fixed，不改 no-drag 或点击动作。
  'shell.left-toggle': `${win} ${left} ${local('logoRow')}[data-window-drag] button[data-sidebar-toggle]`,
  'shell.center': center,
  'shell.corner-marks': `${center}::before`,
  'shell.right': right,
  'shell.right-sheet': `${right}::before`,
  'shell.right-rim': `${right}::after`,
  'shell.right-face': `${bodyFace}${measuredFace},${emptyText}${measuredFace}`,
  'shell.right-label': `${tabLabel}${measuredFace}`,
  'shell.dock-clear': `${dockPane},${dockGrid} > [data-dockkit-empty],${dockGrid} > [data-dockkit-empty] > ${pane}`,
  'shell.fullscreen-sheet': full,
  'shell.moving-edge': `${left}::after,${right} ${dock}::before`,
  'shell.left-edge': `${left}::after`,
  'shell.right-edge': `${right} ${dock}::before`,
  'shell.edge-lit': `${left}[data-dss-whale-moving]::after,${right}[data-dss-whale-moving] ${dock}::before`,
  'shell.brand-mark': '[data-dss-whale-brand="mark"]',
  'shell.brand-tail': '[data-dss-whale-brand="tail"]',
  'shell.brand-name': '[data-dss-whale-brand="name"]',
  'shell.workspace': `${side} ${workspace}`,
  'shell.workspace-rail': `${frame}[data-sidebar-collapsed]:not([data-sidebar-drawer]) > ${leftCol} ${workspace}`,
  'shell.session': session,
  'shell.navigation': nav,
  'shell.new-session': newSession,
  'shell.account': account,
  'shell.search': `${side} [data-sidebar-scrollport] input[class*="_searchInput_"]`,
  'shell.account-anchor': left,
  'overlay.account-menu': accountMenu,
  'overlay.account-marks': `${accountMenu}::before`,
  'shell.row-hover': states(rows, ':is(:hover,:focus-visible)'),
  'shell.row-current': `${session}[aria-selected="true"],${nav}:is([aria-current="page"],[aria-expanded="true"]),${account}[aria-expanded="true"]`,
  'shell.session-flash': `${session}[aria-selected="true"]`,
  'shell.row-motion': rows.join(','),
  'shell.hover-lift': `${nav}:hover:not(:focus-within),${newSession}:hover:not(:focus-within) ${local('newSessionContent')}`,
  // 已投影的省略号不能绕远处的列内沿放大；未投影的原生行继续沿用悬停缩放。
  'shell.row-glyph': `${nav}:hover > span[aria-hidden="true"] > svg,${account}:hover > svg:not(${measuredFace})`,
  'shell.brand-idle': ':scope[data-dss-whale-shell-idle] [data-dss-whale-brand="tail"]',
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
  'settings.choice-hover': states(choices, ':hover'),
  'settings.choice-active': currentChoice,
  'settings.choice-highlight': `${states(choices, ':hover')},${currentChoice}`,
  'settings.choice-motion': choices.join(','),
  'shell.unblurred': `${win} ${settings},${win} ${full},:scope[data-dss-whale-no-glass] ${settings},:scope[data-dss-whale-no-glass] ${full}`,
  'shell.unshadowed': `${win} ${wide}[data-sidebar-collapsed] > ${leftCol},${win} ${openLeft}::after,${win} ${center},${win} ${right}::before`,
  'settings.drawer-panel': `:scope:has([data-sidebar-drawer]) ${settings}`,
  'settings.solid': `${win} ${settings},:scope[data-dss-whale-no-glass] ${settings}`
}

type Dispose = () => void
type BrandSeat = 'sidebar.brand.mark' | 'sidebar.brand.name' | 'conversation.hero.brand.mark'
type BrandProps = { size?: number; className?: string }
export type WhaleBrandSlots = {
  inject(name: BrandSeat, setup: () => Dispose): Dispose
  register(registration: { name: BrandSeat; id: string; priority: number }, component: (props: BrandProps) => ReactNode): Dispose
}
const outline =
  'M8.844 13.742C8.967 12.328 8.45 10.4 8.45 9.65C8.45 8.94 8.88 8.43 9.6 8.43C11.285 8.43 12.106 8.281 12.685 8.104C13.71 7.791 14.585 6.768 15.055 5.945C15.137 5.803 14.99 5.641 14.829 5.671C13.829 5.86 12.828 5.376 11.827 4.978C10.659 4.514 9.491 4.707 8.935 4.876C8.805 4.915 8.658 4.819 8.636 4.686C8.468 3.643 7.405 2.615 5.498 2.238C4.54 2.048 3.748 1.574 3.347 1.202C3.252 1.113 3.088 1.125 3.03 1.242C2.628 2.059 2.168 3.82 5.248 6.115C5.82 6.494 6.31 6.785 6.574 7.637C6.72 8.104 6.157 9.168 6.061 9.368C5.157 11.27 5.089 12.19 4.926 13.742'

/** 新会话没有文案槽：只改 rc.5 明确结构中的纯文本，保留宿主节点和语言变化。 */
function mountWhaleHeroCopy(title: string, badge: string): Dispose | undefined {
  if ((!title && !badge) || typeof document === 'undefined' || !document.body || typeof MutationObserver !== 'function') return
  const records = new Map<Text, { original: string; written: string }>()
  const hidden = new Set<Element>()
  function restoreBadge(pill: Element) {
    if (pill.getAttribute('hidden') === '') pill.removeAttribute('hidden')
    hidden.delete(pill)
  }
  function restore(node: Text) {
    const record = records.get(node)
    if (record && node.data === record.written) node.data = record.original
    records.delete(node)
  }
  function sync() {
    const kept = new Set<Text>()
    const keptHidden = new Set<Element>()
    function write(span: Element, value: string) {
      const node = span.firstChild
      if (!value || !(node instanceof Text) || node !== span.lastChild) return
      if (records.has(node) || node.data !== value) {
        kept.add(node)
        if (node.data !== value) {
          records.set(node, { original: node.data, written: value })
          node.data = value
        }
      }
    }
    for (const group of document.querySelectorAll(heroGroup)) {
      const heading = group.firstElementChild
      const pill = group.lastElementChild
      if (group.children.length !== 2 || !heading || !pill) continue
      write(heading, title)
      if (badge === '-') {
        keptHidden.add(pill)
        if (!pill.hasAttribute('hidden')) {
          pill.setAttribute('hidden', '')
          hidden.add(pill)
        }
      } else {
        write(pill, badge)
      }
    }
    for (const node of records.keys()) if (!kept.has(node)) restore(node)
    for (const pill of hidden) if (!keptHidden.has(pill)) restoreBadge(pill)
  }
  const relevant = (node: Node) => node instanceof Element && (node.matches(titleGroup) || node.querySelector(titleGroup) !== null)
  function rememberHostWrites(changes: readonly MutationRecord[]) {
    for (const { type, target } of changes) {
      if (type !== 'characterData' || !(target instanceof Text)) continue
      const record = records.get(target)
      if (record) record.original = target.data
    }
  }
  const root = document.body
  const observe = () =>
    observer.observe(root, {
      childList: true,
      characterData: true,
      subtree: true,
      ...(badge === '-' ? { attributeFilter: ['hidden'] } : {})
    })
  const observer = new MutationObserver((changes) => {
    rememberHostWrites(changes)
    if (
      !changes.some(({ target, addedNodes }) => {
        const element = target instanceof Element ? target : target.parentElement
        return element?.closest(titleGroup) || [...addedNodes].some(relevant)
      }) &&
      ![...records.keys(), ...hidden].some((node) => !node.isConnected)
    )
      return
    // 不观察自己的写入；宿主换语言写成相同文本也会被当作新的原文。
    observer.disconnect()
    try {
      sync()
    } finally {
      observe()
    }
  })
  sync()
  observe()
  return () => {
    rememberHostWrites(observer.takeRecords())
    observer.disconnect()
    for (const node of records.keys()) restore(node)
    for (const pill of hidden) restoreBadge(pill)
  }
}

/** 使用宿主传入的 React；品牌缺项用鲸影默认，显式空值保留宿主文本。 */
export function installWhaleShellBrand(slots: WhaleBrandSlots, h: typeof createElement, saved?: BrandCopy) {
  const mark = ({ size = 24, className }: BrandProps) =>
    h(
      'svg',
      {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        'aria-hidden': true,
        focusable: false,
        className,
        'data-dss-whale-brand': 'mark'
      },
      h('g', { 'data-dss-whale-brand': 'tail' }, h('path', { d: outline, fill: 'none', stroke: 'currentColor', strokeWidth: 1 }))
    )
  function register(seat: BrandSeat, component: (props: BrandProps) => ReactNode): Dispose | undefined {
    try {
      return slots.inject(seat, () => {
        try {
          return slots.register({ name: seat, id: `dss-appearance-engine:${seat}`, priority: -1 }, component)
        } catch (error) {
          console.warn(`[DSS] 保留已有品牌位 ${seat}`, error)
          return () => {}
        }
      })
    } catch (error) {
      console.warn(`[DSS] 无法注入品牌位 ${seat}`, error)
    }
  }
  function release(stop?: Dispose) {
    try {
      stop?.()
    } catch (error) {
      console.warn('[DSS] 品牌位清理失败', error)
    }
  }
  const markDisposers = [register('sidebar.brand.mark', mark), register('conversation.hero.brand.mark', mark)]
  let name: string | undefined,
    title = '',
    badge = ''
  let releaseName: Dispose | undefined, releaseHero: Dispose | undefined
  function update(copy?: BrandCopy) {
    const nextName = readWhaleBrandText(copy, 'sidebarName').trim()
    if (nextName !== name) {
      release(releaseName)
      name = nextName
      releaseName = name ? register('sidebar.brand.name', () => h('span', { 'data-dss-whale-brand': 'name' }, nextName)) : undefined
    }
    const nextTitle = readWhaleBrandText(copy, 'heroTitle').trim()
    const nextBadge = readWhaleBrandText(copy, 'heroBadge').trim()
    if (nextTitle !== title || nextBadge !== badge) {
      release(releaseHero)
      title = nextTitle
      badge = nextBadge
      releaseHero = mountWhaleHeroCopy(title, badge)
    }
  }
  function dispose() {
    release(releaseHero)
    releaseHero = undefined
    release(releaseName)
    releaseName = undefined
    markDisposers.splice(0).reverse().forEach(release)
  }
  try {
    update(saved)
  } catch (error) {
    dispose()
    throw error
  }
  return { update, dispose }
}

/** 内侧边作铰链，外侧最多前伸 32px；由三角投影求留白，不反复写 CSS 再读变换矩形。 */
function projection(width: number) {
  const radians = width ? Math.min((7 * Math.PI) / 180, Math.asin(Math.min(1, 32 / width))) : 0
  const depth = (width * Math.sin(radians)) / 1000
  const projected = (width * Math.cos(radians)) / (1 - depth)
  return {
    angle: `${((radians * 180) / Math.PI).toFixed(2)}deg`,
    room: `${Math.max(8, Math.ceil(projected - width) + 4)}px`
  }
}

/** 把列的内沿中点换算成视觉块的局部坐标。布局偏移不包含块自身已经施加的透视。 */
function faceAxis(face: HTMLElement, column: HTMLElement, hingeX: number) {
  const base = column.offsetParent
  if (!base || !face.offsetParent) return
  let x = hingeX + column.offsetLeft + column.clientLeft,
    y = column.clientHeight / 2 + column.offsetTop + column.clientTop
  for (let node = face; node !== base;) {
    const parent: Element | null = node.offsetParent
    if (!(parent instanceof HTMLElement) || !base.contains(parent)) return
    x -= node.offsetLeft + (parent === base ? 0 : parent.clientLeft)
    y -= node.offsetTop + (parent === base ? 0 : parent.clientTop)
    node = parent
  }
  for (let node = face.parentElement; node && node !== column; node = node.parentElement) {
    x += node.scrollLeft
    y += node.scrollTop
  }
  return { x, y }
}

type Face = HTMLElement | SVGSVGElement

/** 仅测量宿主网格和有限的原生图文块；不改网格宽度、指针捕获、抽屉与全屏逻辑。 */
export function installWhaleShellGeometry(): Dispose {
  if (typeof matchMedia !== 'function' || typeof ResizeObserver !== 'function' || typeof MutationObserver !== 'function') return () => {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const forced = matchMedia('(forced-colors: active)')
  const noGlass = matchMedia('(prefers-reduced-transparency: reduce)')
  const { body } = document
  const bodyFlags = ['data-dss-whale-account-room', 'data-dss-whale-no-glass', 'data-dss-whale-shell-idle'] as const
  const priorFlags = bodyFlags.map((key) => body.getAttribute(key))
  const canBlur = typeof CSS !== 'undefined' && CSS.supports('backdrop-filter', 'blur(1px)')
  const glass = () => body.toggleAttribute('data-dss-whale-no-glass', noGlass.matches || !canBlur)
  glass()
  noGlass.addEventListener('change', glass)
  const animations = new Map<Element, Animation>()
  const movable = () => !document.hidden && !reduce.matches && !forced.matches && !body.hasAttribute('data-dss-hud-lite')
  const anchored = typeof CSS !== 'undefined' && CSS.supports('left', 'anchor(--dss-whale-account-column right)')
  const idle = () => body.toggleAttribute('data-dss-whale-shell-idle', document.hidden)
  idle()
  document.addEventListener('visibilitychange', idle)
  function animate(element: HTMLElement, frames: Keyframe[], duration: number) {
    if (typeof element.animate !== 'function') return
    animations.get(element)?.cancel()
    const anim = element.animate(frames, { duration, easing: 'cubic-bezier(.22,.88,.24,1)' })
    animations.set(element, anim)
    anim.onfinish = anim.oncancel = () => {
      if (animations.get(element) === anim) animations.delete(element)
    }
  }
  const stopAnimations = () => {
    for (const anim of animations.values()) anim.cancel()
    animations.clear()
  }

  let holder: HTMLElement | null = null
  let leftNode: HTMLElement | null = null,
    rightNode: HTMLElement | null = null,
    mid: HTMLElement | null = null
  let lw: number | undefined, rw: number | undefined
  const lamps = new Map<HTMLElement, number>()
  function glow(element: HTMLElement) {
    element.setAttribute('data-dss-whale-moving', '')
    window.clearTimeout(lamps.get(element))
    lamps.set(
      element,
      window.setTimeout(() => {
        lamps.delete(element)
        element.removeAttribute('data-dss-whale-moving')
        if (movable() && !holder?.matches('[data-sidebar-drawer],[data-rightbar-fullscreen]') && element.offsetWidth > 2) {
          animate(
            element,
            [
              {
                boxShadow:
                  'inset 0 0 0 1px color-mix(in srgb,var(--dss-whale-accent) 26%,transparent),inset 0 0 18px color-mix(in srgb,var(--dss-whale-accent) 10%,transparent)'
              },
              { boxShadow: 'inset 0 0 0 1px transparent' }
            ],
            240
          )
        }
      }, 280)
    )
  }
  let measuredPanel: HTMLElement | undefined, measuredSecond: HTMLElement | undefined
  const faceVar = '--dss-whale-face-axis'
  const faces = new Set<Face>()
  function releaseFace(face: Face) {
    faces.delete(face)
    sizes.unobserve(face)
    face.removeAttribute('data-dss-whale-face')
    face.style.removeProperty(faceVar)
  }
  function alignFaces(panel: HTMLElement | undefined, leftOpen: boolean, r: number) {
    if (!leftNode || !rightNode) return
    const next = new Map<Face, { x: number; y: number }>()
    const add = (face: HTMLElement | null, col: HTMLElement, x: number) => {
      if (!face) return
      const origin = faceAxis(face, col, x)
      if (origin) next.set(face, origin)
    }
    function addMore(button: HTMLButtonElement, col: HTMLElement, x: number) {
      const label = button.querySelector<HTMLElement>(`:scope > ${moreLabel}`)
      const icon = button.querySelector<SVGSVGElement>(':scope > svg')
      if (!label || !icon) return
      const plate = faceAxis(button, col, x)
      const copy = faceAxis(label, col, x)
      const iconWidth = icon.clientWidth,
        iconHeight = icon.clientHeight
      if (!plate || !copy || !iconWidth || !iconHeight) return
      // 绝对定位的背板以按钮 padding box 为原点；图标和文字是原生居中的直接 flex 项。
      next.set(button, { x: plate.x - button.clientLeft, y: plate.y - button.clientTop })
      next.set(label, copy)
      const { direction, columnGap } = getComputedStyle(button)
      const gap = Number.parseFloat(columnGap) || 0
      next.set(icon, {
        x: copy.x + (direction === 'rtl' ? -label.offsetWidth - gap : iconWidth + gap),
        y: copy.y + (iconHeight - label.offsetHeight) / 2
      })
    }
    if (leftOpen) {
      const x = leftNode.clientWidth
      add(leftNode.querySelector(panelNav), leftNode, x)
      add(leftNode.querySelector(`${local('newSessionRow')} button${local('newSession')}`), leftNode, x)
      add(leftNode.querySelector(brandFace), leftNode, x)
      const more = leftNode.querySelector<HTMLButtonElement>(footerMore)
      if (more) addMore(more, leftNode, x)
    }
    const grid = panel?.querySelector(`:scope${surface}`)
    if (grid) {
      const x = rightNode.clientWidth - r
      add(grid.querySelector(`:scope > [data-dockkit-empty] > ${emptyMessage}`), rightNode, x)
      // 宿主最多两个停靠格；每格只取固定部位，文件列表、会话列表及第三方贡献均不遍历。
      for (const cell of grid.querySelectorAll(`:scope > [data-dockkit-host="dock"]:not([hidden]) > ${pane}`)) {
        const title =
          cell.querySelector<HTMLElement>(`:scope > ${stripTab}[aria-selected="true"] ${plainTitle}`) ??
          cell.querySelector<HTMLElement>(`:scope > ${stripTitle}`)
        add(title, rightNode, x)
        for (const part of bodyParts) add(cell.querySelector(`:scope > ${tabBody} ${part}`), rightNode, x)
      }
    }
    for (const face of faces) if (!next.has(face)) releaseFace(face)
    for (const [face, { x, y }] of next) {
      if (!faces.has(face)) {
        faces.add(face)
        sizes.observe(face)
        face.setAttribute('data-dss-whale-face', '')
      }
      const origin = `${x}px ${y}px`
      if (face.style.getPropertyValue(faceVar) !== origin) face.style.setProperty(faceVar, origin)
    }
  }
  const vars = ['--dss-whale-tilt-l', '--dss-whale-tilt-r', '--dss-whale-room-l', '--dss-whale-room-r', '--dss-whale-dock-span'] as const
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
    const second = panel?.querySelector<HTMLElement>(`:scope${surface} > [data-dockkit-host="dock"][data-dockkit-column="1"]:not([hidden])`) ?? undefined
    if (second !== measuredSecond) {
      if (measuredSecond) sizes.unobserve(measuredSecond)
      if (second) sizes.observe(second)
      measuredSecond = second
    }
    const l = leftNode.offsetWidth,
      r = panel?.offsetWidth ?? 0
    const wasL = lw,
      wasR = rw
    lw = l
    rw = r
    const dl = l - (wasL ?? l),
      dr = r - (wasR ?? r)
    const leftOpen = !fixed && !holder.hasAttribute('data-sidebar-collapsed')
    const lp = projection(leftOpen ? l : 0)
    alignFaces(panel, leftOpen, r)
    const rp = projection(fixed ? 0 : r)
    // signedOutMenu 随包 max-width 280px，放不下完整菜单时继续使用宿主的碰撞避让。
    const accountRoom = anchored && !fixed && !holder.hasAttribute('data-sidebar-collapsed') && holder.clientWidth - leftNode.offsetLeft - l >= 300
    body.toggleAttribute('data-dss-whale-account-room', accountRoom)
    const style = holder.style
    const values = [lp.angle, rp.angle, lp.room, rp.room, `${r}px`]
    vars.forEach((key, i) => {
      const next = values[i]!
      const prev = style.getPropertyValue(key)
      // 收敛到 1px 容差，避免网格宽和外侧留白在取整边界来回改变。
      if ((i === 2 || i === 3) && Math.abs(Number.parseFloat(next) - (Number.parseFloat(prev) || 8)) <= 1) return
      if (prev !== next) {
        if (!priorGeometry.has(key)) priorGeometry.set(key, { value: prev, priority: style.getPropertyPriority(key) })
        style.setProperty(key, next)
      }
    })
    if (fixed || !movable()) return
    if (Math.abs(dl) > 2) glow(leftNode)
    if (Math.abs(dr) > 2) glow(rightNode)
    if (!holder.hasAttribute('data-animating') || holder.hasAttribute('data-dragging')) return
    if (Math.abs(dl) > 2 && mid) animate(mid, [{ translate: `${-dl}px 0` }, { translate: '0 0' }], 190)
    // 左侧展开只淡入导航，标题带 fixed 按钮的祖先不位移；右侧沿用 Dockkit 自己的 slide。
    if (dl > 2) {
      const content = leftNode.querySelector<HTMLElement>(panelNav)
      if (content) animate(content, [{ opacity: 0.4 }, { opacity: 1 }], 190)
    }
  }
  let raf = 0
  const enqueue = () => {
    if (!raf)
      raf = requestAnimationFrame(() => {
        raf = 0
        measure()
      })
  }
  // 仅当滚动的是已测视觉块的祖先时更新；滚动会话、文件树或终端正文不扫描任何行。
  const onSideScroll = (event: Event) => {
    const port = event.target
    if (port instanceof Element)
      for (const face of faces)
        if (port.contains(face)) {
          enqueue()
          break
        }
  }
  const sizes = new ResizeObserver(enqueue)
  function clear() {
    leftNode?.removeEventListener('scroll', onSideScroll, true)
    rightNode?.removeEventListener('scroll', onSideScroll, true)
    for (const face of faces) releaseFace(face)
    sizes.disconnect()
    measuredPanel = measuredSecond = undefined
    stopAnimations()
    cancelAnimationFrame(raf)
    raf = 0
    for (const [element, timer] of lamps) {
      window.clearTimeout(timer)
      element.removeAttribute('data-dss-whale-moving')
    }
    lamps.clear()
    body.removeAttribute('data-dss-whale-account-room')
    for (const [key, prior] of priorGeometry) {
      if (prior.value) holder?.style.setProperty(key, prior.value, prior.priority)
      else holder?.style.removeProperty(key)
    }
    priorGeometry.clear()
    lw = rw = undefined
  }
  // 外壳重挂时才换观察对象。平时只观察 frame 与祖先的直接子节点，不监听聊天消息子树。
  const mounts = new MutationObserver(bind)
  const flags = new MutationObserver(enqueue)
  const leftVisualOwners = `${logoRow},div${local('settingsArea')}`
  const leftChanges = new MutationObserver((records) => {
    // 注册品牌槽与账户进出都可能更换目标、但不改变列宽。
    if (
      records.some(
        ({ target, addedNodes, removedNodes }) =>
          (target instanceof Element && target.closest(leftVisualOwners)) ||
          [...addedNodes, ...removedNodes].some((node) => node instanceof Element && (node.matches(leftVisualOwners) || node.querySelector(leftVisualOwners)))
      )
    )
      enqueue()
  })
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
      const grid = seat.querySelector(`:scope${surface}`)
      if (!grid) continue
      panels.observe(grid, { childList: true })
      for (const cell of grid.children) {
        panels.observe(cell, { childList: true, attributes: true, attributeFilter: ['hidden', 'data-dockkit-host', 'data-dockkit-column'] })
        if (!cell.matches('[data-dockkit-host="dock"]:not([hidden])')) continue
        const host = cell.querySelector(`:scope > ${pane} > ${local('tabHostBody')}`)
        if (host) {
          panels.observe(host, { childList: true })
          for (const tab of host.children)
            panels.observe(tab, { childList: true, attributes: true, attributeFilter: ['hidden', 'data-sidebar-right-occurrence', 'data-sidebar-right-tab'] })
        }
      }
    }
  }
  function bind() {
    const next = document.querySelector<HTMLElement>(frame)
    const l = next?.querySelector<HTMLElement>(`:scope > ${leftCol}`) ?? null
    const r = next?.querySelector<HTMLElement>(`:scope > ${rightCol}`) ?? null
    const c = next?.querySelector<HTMLElement>(`:scope > ${centerCol}`) ?? null
    if (next !== holder || l !== leftNode || r !== rightNode || c !== mid) {
      clear()
      flags.disconnect()
      panels.disconnect()
      leftChanges.disconnect()
      holder = next
      leftNode = l
      rightNode = r
      mid = c
      if (next) {
        flags.observe(next, {
          attributes: true,
          attributeFilter: ['data-sidebar-collapsed', 'data-rightbar-collapsed', 'data-sidebar-drawer', 'data-rightbar-fullscreen']
        })
        sizes.observe(next)
      }
      if (l) {
        sizes.observe(l)
        l.addEventListener('scroll', onSideScroll, { capture: true, passive: true })
        leftChanges.observe(l, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-signed-out', 'data-collapsed'] })
      }
      if (r) {
        sizes.observe(r)
        r.addEventListener('scroll', onSideScroll, { capture: true, passive: true })
      }
      watchPanels()
      measure()
    }
    mounts.disconnect()
    if (!next) mounts.observe(body, { childList: true, subtree: true })
    else for (let el: HTMLElement | null = next; el; el = el.parentElement) mounts.observe(el, { childList: true })
  }
  bind()
  return () => {
    mounts.disconnect()
    flags.disconnect()
    panels.disconnect()
    leftChanges.disconnect()
    clear()
    noGlass.removeEventListener('change', glass)
    document.removeEventListener('visibilitychange', idle)
    bodyFlags.forEach((key, i) => {
      const value = priorFlags[i]
      if (value == null) body.removeAttribute(key)
      else body.setAttribute(key, value)
    })
  }
}
