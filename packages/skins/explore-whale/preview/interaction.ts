import { bindWhaleMenu } from '../dsh/menu-motion.ts'
import { whaleActions } from '../explore-whale.ts'

const { window, document } = globalThis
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

  const media = window.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  const reduced = () => lite.checked || media.matches
  let binding: ReturnType<typeof bindWhaleMenu> | undefined
  const items = Array.from(menu.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'))
  let hideTimer: number | undefined
  const hide = () => {
    binding?.dispose()
    binding = undefined
    menu.hidden = true
  }
  const setOpen = (open: boolean, index = 0) => {
    window.clearTimeout(hideTimer)
    trigger.setAttribute('aria-expanded', String(open))
    menu.inert = !open
    menu.hidden = false
    menu.dataset.menuPhase = open ? 'enter' : 'dismiss'
    if (binding) binding.update()
    else binding = bindWhaleMenu(menu, reduced)
    if (open) items[index].focus()
    else if (reduced()) hide()
    else hideTimer = window.setTimeout(hide, whaleActions.panel.exitDurationMs)
  }
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true'
  function close() {
    trigger.focus({ preventScroll: true })
    setOpen(false)
  }
  function refreshMotion() {
    stage.toggleAttribute('data-dss-hud-lite', lite.checked)
    binding?.update()
    if (reduced() && !isOpen()) {
      window.clearTimeout(hideTimer)
      hide()
    }
  }
  lite.onchange = refreshMotion
  media.addEventListener('change', refreshMotion)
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
    window.clearTimeout(hideTimer)
    media.removeEventListener('change', refreshMotion)
    binding?.dispose()
  })
}
