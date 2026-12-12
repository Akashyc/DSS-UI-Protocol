import { watchWhaleSelection } from '../motion/selection-group.ts'
import { whaleReducedMedia } from '../motion/timing.ts'

/** 只让鲸影图鉴中的普通标本响应键鼠。拖动、静默页签与悬停标本留作静态对照。 */
export function bindSelectionExample(figure: HTMLElement) {
  const { window, document } = globalThis
  const stage = figure.querySelector<HTMLElement>('.stage')!
  const root = stage.shadowRoot!
  const dock = figure.dataset.whaleSelection === 'dock'
  const lite = figure.querySelector<HTMLInputElement>('[data-lite]')!
  const reset = figure.querySelector<HTMLButtonElement>('[data-restore]')
  const media = window.matchMedia(whaleReducedMedia)
  const reduced = () => lite.checked || media.matches || document.hidden
  const restores: (() => void)[] = []
  if (!dock) {
    const tree = root.querySelector<HTMLElement>('[role="treeitem"]')!.parentElement!
    tree.setAttribute('role', 'tree')
    tree.setAttribute('aria-label', '会话列表')
  }
  const group = dock ? '[data-dockkit-strip]' : '[role="tree"]'
  const selector = dock ? '[data-dockkit-tab][role="tab"]' : '[role="treeitem"]'
  const active = dock ? 'tabActive' : 'c1-selected'
  const selections = [...root.querySelectorAll<HTMLElement>(group)].map((owner) => {
    const items = [...owner.querySelectorAll<HTMLElement>(selector)]
    const initial = items.find((item) => item.ariaSelected === 'true')!
    const pane = owner.closest('[data-dockkit-pane]')?.querySelector<HTMLElement>('.paneBody > div')
    const original = pane?.textContent ?? ''
    const visible = () => items.filter((item) => !item.hidden)
    const binding = watchWhaleSelection(owner, selector, group, reduced)

    /** 正文与选中状态同一事件更新，装饰自行跟进。 */
    function select(target: HTMLElement) {
      for (const item of items) {
        const selected = item === target
        item.ariaSelected = String(selected)
        item.classList.toggle(active, selected)
        item.tabIndex = !dock || selected ? 0 : -1
      }
      if (pane) {
        const label = target.querySelector('[data-dockkit-tab-title]')!.textContent
        pane.textContent = target === initial ? original : `${label} · 当前页签`
      }
    }

    /** 每个分栏各自保留一个可用页签。关闭非当前项不切换正文。 */
    function close(item: HTMLElement) {
      const remaining = visible()
      if (remaining.length <= 1) return
      const index = remaining.indexOf(item)
      const target = item.ariaSelected === 'true' ? (remaining[index + 1] ?? remaining[index - 1]) : remaining.find((tab) => tab.ariaSelected === 'true')!
      const slot = index === remaining.length - 1 ? remaining[index - 1].nextElementSibling : item.nextElementSibling
      if (slot instanceof window.HTMLElement && slot.matches('.slot')) slot.hidden = true
      item.hidden = true
      select(target)
      if (remaining.length === 2) target.querySelector<HTMLButtonElement>('[data-dockkit-tab-close]')!.hidden = true
      target.focus()
      reset!.disabled = false
    }

    select(initial)
    binding.settle()
    restores.push(() => {
      for (const node of owner.querySelectorAll<HTMLElement>('[hidden]')) node.hidden = false
      select(initial)
      binding.settle()
    })
    for (const item of items) {
      const closeButton = item.querySelector<HTMLButtonElement>('[data-dockkit-tab-close]')
      if (closeButton) {
        closeButton.ariaLabel = `关闭${item.querySelector('[data-dockkit-tab-title]')!.textContent}`
        closeButton.onclick = () => close(item)
      }
      item.onclick = (event) => {
        if (event.target instanceof window.Element && event.target.closest('button')) return
        select(item)
        item.focus()
      }
      item.onkeydown = (event) => {
        if (event.target !== item || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
        const list = visible()
        const index = list.indexOf(item)
        let target = item
        if (event.key === (dock ? 'ArrowRight' : 'ArrowDown')) target = list[(index + 1) % list.length]
        else if (event.key === (dock ? 'ArrowLeft' : 'ArrowUp')) target = list[(index + list.length - 1) % list.length]
        else if (event.key === 'Home') target = list[0]
        else if (event.key === 'End') target = list.at(-1)!
        else if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (dock || event.key === 'Enter' || event.key === ' ') select(target)
        target.focus()
      }
    }
    return binding
  })
  if (reset)
    reset.onclick = () => {
      for (const restore of restores) restore()
      reset.disabled = true
      root.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
    }
  /** 动态策略改变时直接落到当前选中态。 */
  function refresh() {
    stage.toggleAttribute('data-dss-hud-lite', lite.checked)
    if (reduced()) for (const selection of selections) selection.settle()
  }
  lite.onchange = refresh
  media.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    media.removeEventListener('change', refresh)
    document.removeEventListener('visibilitychange', refresh)
    for (const selection of selections) selection.dispose()
  })
}
