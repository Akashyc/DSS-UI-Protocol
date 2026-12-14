import { bindWhaleSidebar } from '../motion/feedback.ts'
import { bindWhaleOverlay } from '../motion/overlay.ts'
import { mountWhaleScrollbars } from '../motion/scrollbars.ts'
import { whaleReducedMedia } from '../motion/timing.ts'
import { bindChatView } from './chat-view.ts'
import { bindPanelExample } from './panel-interaction.ts'
import { bindSelectionExample } from './selection.ts'
import { bindToolExample } from './tool-feedback.ts'

const { window, document } = globalThis
for (const stage of document.querySelectorAll<HTMLElement>('#chat-view .stage')) bindChatView(stage)
const scrollSamples: ShadowRoot[] = []
for (const stage of document.querySelectorAll('.stage')) {
  if (stage.shadowRoot?.querySelector('style[data-whale-scrollbars]')) scrollSamples.push(stage.shadowRoot)
}
const releaseScrollbars = mountWhaleScrollbars(document.documentElement, '*', scrollSamples)
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) releaseScrollbars?.()
})

for (const figure of document.querySelectorAll<HTMLElement>('[data-whale-panel]')) bindPanelExample(figure)
for (const figure of document.querySelectorAll<HTMLElement>('[data-whale-selection]')) bindSelectionExample(figure)
const toolExample = document.getElementById('whale-tool-motion')
if (toolExample) bindToolExample(toolExample)

for (const figure of document.querySelectorAll('[data-skin-supplement="menu-motion"], [data-skin-supplement="sidebar-motion"]')) {
  const stage = figure.querySelector<HTMLElement>('.stage')!
  const root = stage.shadowRoot!
  const trigger = root.querySelector<HTMLButtonElement>('[data-trigger]')!
  const lite = root.querySelector<HTMLInputElement>('[data-lite]')!
  const menu = root.querySelector<HTMLElement>('[role="menu"]')
  const media = window.matchMedia(whaleReducedMedia)
  const reduced = () => lite.checked || media.matches || document.hidden
  if (!menu) {
    const sidebar = root.querySelector<HTMLElement>('aside')!
    const layout = root.querySelector<HTMLElement>('.layout')!
    const fin = sidebar.querySelector<SVGElement>('svg g')!
    const narrow = window.matchMedia('(max-width:760px)')
    let motion: ReturnType<typeof bindWhaleSidebar>
    /** 模拟窗口按宽度切换网格与抽屉，正式皮肤读取 AppFrame 的布局标记。 */
    function setLayout() {
      motion?.dispose()
      layout.toggleAttribute('data-drawer', narrow.matches)
      motion = narrow.matches ? bindWhaleSidebar(sidebar, fin, 'transform') : bindWhaleSidebar(layout, fin, 'grid-template-columns')
    }
    /** 在交互过程中切换轻量或系统策略时直接恢复静态徽标。 */
    function refresh() {
      stage.toggleAttribute('data-dss-hud-lite', lite.checked)
      if (reduced()) motion.settle()
    }
    setLayout()
    lite.onchange = refresh
    narrow.addEventListener('change', setLayout)
    media.addEventListener('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    trigger.onclick = () => {
      sidebar.inert = !sidebar.inert
      motion.change(!sidebar.inert, reduced())
      trigger.setAttribute('aria-expanded', String(!sidebar.inert))
      trigger.textContent = sidebar.inert ? '展开侧栏' : '收起侧栏'
    }
    window.addEventListener('pagehide', (event) => {
      if (event.persisted) return
      narrow.removeEventListener('change', setLayout)
      media.removeEventListener('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
      motion.dispose()
    })
    continue
  }

  const binding = bindWhaleOverlay({
    kind: 'menu',
    panel: menu,
    body: menu.querySelector<HTMLElement>('.c1-viewport')!,
    edgeX: menu.querySelector<HTMLElement>('.menu-edge-x')!,
    edgeY: menu.querySelector<HTMLElement>('.menu-edge-y')!
  })
  const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'))
  const setOpen = (open: boolean, index = 0) => {
    trigger.setAttribute('aria-expanded', String(open))
    binding.setOpen(open, reduced(), trigger)
    if (open) items[index].focus()
  }
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true'
  function close() {
    setOpen(false)
  }
  /** 菜单材质按明确的 true 识别轻量模式，与面板演示保持一致。 */
  function refreshMotion() {
    if (lite.checked) stage.dataset.dssHudLite = 'true'
    else delete stage.dataset.dssHudLite
    if (reduced()) binding.settle()
  }
  lite.onchange = refreshMotion
  media.addEventListener('change', refreshMotion)
  document.addEventListener('visibilitychange', refreshMotion)
  trigger.onclick = () => (isOpen() ? close() : setOpen(true))
  trigger.onkeydown = (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    setOpen(true, event.key === 'ArrowUp' ? items.length - 1 : 0)
  }
  menu.onkeydown = (event) => {
    const index = items.indexOf(root.activeElement as HTMLButtonElement)
    if (event.key === 'Tab') return close()
    if (event.key === 'Escape') close()
    else if (event.key === 'ArrowDown') items[(index + 1) % items.length].focus()
    else if (event.key === 'ArrowUp') items[(index + items.length - 1) % items.length].focus()
    else if (event.key === 'Home') items[0].focus()
    else if (event.key === 'End') items.at(-1)!.focus()
    else return
    event.preventDefault()
  }
  for (const item of items)
    item.onclick = () => {
      root.querySelector('output')!.textContent = `已选择：${item.textContent}`
      close()
    }
  document.addEventListener('pointerdown', (event) => {
    const path = event.composedPath()
    if (isOpen() && !path.includes(menu) && !path.includes(trigger)) close()
  })
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    document.removeEventListener('visibilitychange', refreshMotion)
    media.removeEventListener('change', refreshMotion)
    binding.dispose()
  })
}
