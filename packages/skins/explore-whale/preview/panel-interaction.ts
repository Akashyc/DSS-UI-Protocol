import { bindWhaleOverlay } from '../motion/overlay.ts'
import { whaleReducedMedia } from '../motion/timing.ts'

const focus = (node: HTMLElement) => node.focus({ preventScroll: true })

/** 只绑定补充图鉴中的示例操作。正式菜单的焦点、选值和键盘导航均归宿主。 */
function modelExample(root: ShadowRoot, reduced: () => boolean) {
  const trigger = root.querySelector<HTMLButtonElement>('.c0-trigger')!
  const panel = root.getElementById('picker')!
  const home = root.getElementById('choices')!
  const parents = [...home.querySelectorAll('button')]
  const binding = bindWhaleOverlay({
    kind: 'menu',
    panel,
    edgeX: panel.querySelector<HTMLElement>('.menu-edge-x')!,
    edgeY: panel.querySelector<HTMLElement>('.menu-edge-y')!
  })
  let page = home
  const items = () => [...page.querySelectorAll('button')]
  const selected = () => page.querySelector<HTMLButtonElement>('[aria-checked="true"]')!
  const isOpen = () => trigger.ariaExpanded === 'true'
  const parent = (child: HTMLElement) => parents.find((button) => button.getAttribute('aria-controls') === child.id)!
  for (const button of panel.querySelectorAll('button')) button.tabIndex = -1

  function show(next: HTMLElement, move: boolean, last = false) {
    const prior = page
    page = next
    prior.hidden = prior !== next
    page.hidden = false
    for (const button of parents) button.ariaExpanded = String(button.getAttribute('aria-controls') === page.id)
    if (move) binding.replace(page, page === home ? -1 : 1, reduced())
    const target = page !== home ? selected() : move ? parent(prior) : parents[last ? 1 : 0]
    focus(target)
  }

  function open(last = false) {
    trigger.ariaExpanded = 'true'
    binding.setOpen(true, reduced())
    show(home, false, last)
  }

  function close(restore = true) {
    trigger.ariaExpanded = 'false'
    for (const button of parents) button.ariaExpanded = 'false'
    binding.setOpen(false, reduced(), restore ? trigger : null)
  }

  function choose(button: HTMLButtonElement) {
    if (page === home) return show(root.getElementById(button.getAttribute('aria-controls')!)!, true)
    if (button.classList.contains('back')) return show(home, true)
    const old = selected()
    if (old !== button) {
      const check = old.querySelector('.c0-check svg')!
      old.ariaChecked = 'false'
      old.classList.remove('c0-selected')
      button.ariaChecked = 'true'
      button.classList.add('c0-selected')
      button.querySelector('.c0-check')!.append(check)
      const name = button.querySelector('.c0-optionCopy')!.textContent!.trim()
      parent(page).querySelector('.c0-cellValue')!.textContent = name
      const model = page.id === 'models'
      trigger.querySelector(model ? '.c0-triggerLabel' : '.c0-triggerEffort')!.textContent = name
      if (model) trigger.title = name
    }
    close()
  }

  trigger.onclick = () => (isOpen() ? close() : open())
  trigger.onkeydown = (event) => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    open(event.key === 'ArrowUp')
  }
  for (const button of panel.querySelectorAll('button')) button.onclick = () => choose(button)
  panel.onkeydown = (event) => {
    if (event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
    if (event.key === 'Tab') return close()
    const buttons = items()
    const current = buttons.indexOf(root.activeElement as HTMLButtonElement)
    if (current < 0) return
    switch (event.key) {
      case 'Escape':
      case 'ArrowLeft':
        if (page !== home) show(home, true)
        else if (event.key === 'Escape') close()
        break
      case 'ArrowRight':
        if (page === home) choose(buttons[current])
        break
      case 'Home':
      case 'End':
        focus(event.key === 'Home' ? buttons[0] : buttons.at(-1)!)
        break
      case 'ArrowUp':
      case 'ArrowDown':
        focus(buttons[(current + (event.key === 'ArrowUp' ? -1 : 1) + buttons.length) % buttons.length])
        break
      default:
        return
    }
    event.preventDefault()
    event.stopPropagation()
  }

  function outside(event: PointerEvent) {
    if (!isOpen()) return
    const path = event.composedPath()
    if (!path.includes(panel) && !path.includes(trigger)) close(false)
  }
  trigger.ownerDocument.addEventListener('pointerdown', outside)
  return {
    settle: binding.settle,
    dispose() {
      trigger.ownerDocument.removeEventListener('pointerdown', outside)
      binding.dispose()
    }
  }
}

function confirmationExample(root: ShadowRoot, reduced: () => boolean) {
  const trigger = root.querySelector<HTMLButtonElement>('[data-trigger]')!
  const context = trigger.parentElement!
  const result = context.querySelector('output')!
  const panel = root.getElementById('confirmation')!
  const veil = panel.previousElementSibling as HTMLElement
  const buttons = [...panel.querySelectorAll('button')]
  const [dismiss, cancel, confirm] = buttons
  const binding = bindWhaleOverlay({ kind: 'dialog', panel, veil, plane: panel.querySelector<HTMLElement>('.dialog-plane')! })

  trigger.onclick = () => {
    result.value = ''
    trigger.ariaExpanded = 'true'
    binding.setOpen(true, reduced())
    focus(cancel)
    context.inert = true
  }
  function close() {
    context.inert = false
    trigger.ariaExpanded = 'false'
    binding.setOpen(false, reduced(), trigger)
  }
  dismiss.onclick = cancel.onclick = veil.onclick = close
  confirm.onclick = () => {
    close()
    result.value = '演示结束，数据未改动'
  }
  panel.onkeydown = (event) => {
    if (event.isComposing || event.defaultPrevented) return
    if (event.key === 'Escape') close()
    else if (event.key === 'Tab') {
      const index = buttons.indexOf(root.activeElement as HTMLButtonElement)
      focus(buttons[(index + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length])
    } else return
    event.preventDefault()
    event.stopPropagation()
  }
  return binding
}

export function bindPanelExample(figure: HTMLElement) {
  const { window, document } = globalThis
  const stage = figure.querySelector<HTMLElement>('.stage')!
  const lite = figure.querySelector<HTMLInputElement>('[data-lite]')!
  const media = window.matchMedia(whaleReducedMedia)
  const reduced = () => lite.checked || media.matches || document.hidden
  const bind = figure.dataset.whalePanel === 'model' ? modelExample : confirmationExample
  const binding = bind(stage.shadowRoot!, reduced)
  function refresh() {
    if (lite.checked) stage.dataset.dssHudLite = 'true'
    else delete stage.dataset.dssHudLite
    if (reduced()) binding.settle()
  }
  refresh()
  lite.onchange = refresh
  media.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    media.removeEventListener('change', refresh)
    document.removeEventListener('visibilitychange', refresh)
    binding.dispose()
  })
}
