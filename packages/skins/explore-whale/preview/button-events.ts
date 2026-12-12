const { document } = globalThis
const form = document.querySelector<HTMLFormElement>('.comparison form')!
const output = document.querySelector<HTMLOutputElement>('.comparison output')!
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.sample button:enabled'))
let fixed = 'auto'

/** 六个同位置按钮只共享绘制状态，点击与键盘焦点仍属于实际命中的按钮。 */
function show(state: string, button?: HTMLButtonElement) {
  for (const item of buttons) {
    if (button && item.dataset.key !== button.dataset.key) continue
    const released = item.dataset.state === 'press' && state !== 'press'
    item.toggleAttribute('data-release', released)
    if (state) item.dataset.state = state
    else delete item.dataset.state
  }
}

form.addEventListener('change', () => {
  fixed = String(new globalThis.FormData(form).get('state'))
  show(fixed === 'auto' ? '' : fixed)
})

for (const button of buttons) {
  const preview = (state: string) => {
    if (fixed === 'auto') show(state, button)
  }
  button.onpointerenter = () => preview('hover')
  button.onpointerdown = (event) => {
    if (event.button === 0) preview('press')
  }
  button.onpointerup = (event) => preview(event.pointerType === 'touch' ? '' : 'hover')
  button.onpointerleave = button.onpointercancel = () => preview('')
  button.onkeydown = (event) => {
    if (event.key === ' ' || event.key === 'Enter') preview('press')
  }
  button.onkeyup = (event) => {
    if (event.key === ' ' || event.key === 'Enter') preview('')
  }
  button.onblur = () => preview('')
  button.onclick = () => {
    const name = button.closest('section')?.querySelector('h2')?.textContent
    const mode = button.closest('figure')?.getAttribute('aria-label')
    output.value = `${name} · ${mode} · 已点击「${button.textContent}」`
  }
}

export {}
