/** 全局层存在时立即隐藏本地层；停用引擎后无需重挂终端即可恢复。 */
export const localDimHandoff = `body:has(> [data-dss-hud-dim="global"]) .dss-terminal > [data-dss-hud-dim="local"] { display: none; }`

/** 只改变装饰层的透明度。旧 HUD 的浅、深主题使用同一层 34% 遮色。 */
export function bindHudDim(layer: HTMLDivElement, scope: 'local' | 'global'): () => void {
  const doc = layer.ownerDocument
  const win = doc.defaultView
  if (!win) return () => {}
  layer.dataset.dssHudDim = scope
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: scope === 'global' ? 'fixed' : 'absolute',
    inset: '0',
    zIndex: scope === 'global' ? '9998' : '2',
    pointerEvents: 'none',
    backgroundColor: 'rgb(4 5 7 / 34%)'
  })

  let timer: number | undefined
  const sync = () => {
    win.clearTimeout(timer)
    layer.style.transition = win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'none' : 'opacity 220ms ease'
    layer.style.opacity = doc.hidden || !doc.hasFocus() ? '1' : '0'
  }
  // 焦点进入页面内的 iframe 也会触发 window.blur，等焦点落定再判断。
  const onBlur = () => {
    win.clearTimeout(timer)
    timer = win.setTimeout(sync, 0)
  }
  win.addEventListener('blur', onBlur)
  win.addEventListener('focus', sync)
  doc.addEventListener('visibilitychange', sync)
  sync()
  return () => {
    win.clearTimeout(timer)
    win.removeEventListener('blur', onBlur)
    win.removeEventListener('focus', sync)
    doc.removeEventListener('visibilitychange', sync)
  }
}

/** 仅由启用的引擎创建；撤销不影响终端自有的失焦监听和装饰层。 */
export function mountGlobalHudDim(body: HTMLElement): () => void {
  const layer = body.ownerDocument.createElement('div')
  const unbind = bindHudDim(layer, 'global')
  body.appendChild(layer)
  return () => {
    unbind()
    layer.remove()
  }
}
