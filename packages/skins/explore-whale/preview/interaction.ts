import { bindWhaleOverlay } from '../motion/overlay.ts'
import { mountWhaleScrollbars } from '../motion/scrollbars.ts'
import { whaleReducedMedia } from '../motion/timing.ts'

const { window, document } = globalThis
const scrollSamples: ShadowRoot[] = []
for (const stage of document.querySelectorAll('.stage')) {
  if (stage.shadowRoot?.querySelector('style[data-whale-scrollbars]')) scrollSamples.push(stage.shadowRoot)
}
const releaseScrollbars = mountWhaleScrollbars(document.documentElement, '*', scrollSamples)
window.addEventListener('pagehide', (event) => {
  if (!event.persisted) releaseScrollbars?.()
})

for (const figure of document.querySelectorAll('[data-skin-supplement="menu-motion"], [data-skin-supplement="sidebar-motion"]')) {
  const stage = figure.querySelector<HTMLElement>('.stage')!
  const root = stage.shadowRoot!
  const trigger = root.querySelector<HTMLButtonElement>('[data-trigger]')!
  const lite = root.querySelector<HTMLInputElement>('[data-lite]')!
  const menu = root.querySelector<HTMLElement>('[role="menu"]')
  lite.onchange = () => stage.toggleAttribute('data-dss-hud-lite', lite.checked)
  if (!menu) {
    const sidebar = root.querySelector<HTMLElement>('aside')!
    trigger.onclick = () => {
      sidebar.inert = !sidebar.inert
      trigger.setAttribute('aria-expanded', String(!sidebar.inert))
      trigger.textContent = sidebar.inert ? '展开侧栏' : '收起侧栏'
    }
    continue
  }

  const media = window.matchMedia(whaleReducedMedia)
  const reduced = () => lite.checked || media.matches || document.hidden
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
  function refreshMotion() {
    stage.toggleAttribute('data-dss-hud-lite', lite.checked)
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
