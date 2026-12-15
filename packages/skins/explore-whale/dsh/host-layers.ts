import { watchWhaleHostControls } from './host-controls.ts'
import { defaultWhaleWindow } from './style-mapping/explore-whale-window.ts'
import { mountWhaleScrollbars } from './style-mapping/whale-primitives.ts'

// 同一 document 可能从独立插件和消费方 Bundle 加载两份同版模块。
const geometryKey = Symbol.for('dss.explore-whale.host-geometry.v1')
const schemeKey = Symbol.for('dss.explore-whale.host-scheme.v1')
const schemeAttr = 'data-dss-whale-scheme'
type Scheme = 'light' | 'dark'

/** 保持图鉴与无参调用的入口，避免宿主传入的回调参数被当作映射。 */
export function installWhaleShellGeometry() {
  return installWhaleWindow(defaultWhaleWindow)
}

/** 只让同一份映射共享监听。切换前释放上一组标记、浮层和动效。 */
export function installWhaleWindow(window: typeof defaultWhaleWindow) {
  if (typeof document === 'undefined') return () => {}
  const doc = document as Document & { [geometryKey]?: { version?: string; count: number; dispose(): void } }
  const version = window.host?.version
  let layer = doc[geometryKey]
  if (layer && layer.version !== version) {
    delete doc[geometryKey]
    layer.dispose()
    layer = undefined
  }
  if (!layer) {
    const geometry = window.mountWhaleShellGeometry()
    let controls: (() => void) | undefined
    try {
      controls = watchWhaleHostControls(doc.body, window)
      const selector = window.primitives.whaleHostScrollbars
      const scrollbars = selector ? mountWhaleScrollbars(doc.body, selector) : undefined
      layer = doc[geometryKey] = {
        version,
        count: 0,
        dispose() {
          try {
            geometry()
          } finally {
            try {
              controls?.()
            } finally {
              scrollbars?.()
            }
          }
        }
      }
    } catch (error) {
      controls?.()
      geometry()
      throw error
    }
  }
  layer.count++
  let active = true
  return () => {
    if (!active) return
    active = false
    if (doc[geometryKey] === layer && --layer.count === 0) {
      delete doc[geometryKey]
      layer.dispose()
    }
  }
}

export function mountWhaleScheme(root: HTMLElement, scheme: Scheme) {
  const node = root as HTMLElement & { [schemeKey]?: { previous: string | null; written: string | null; owners: Map<symbol, Scheme> } }
  const current = node.getAttribute(schemeAttr)
  const layer = (node[schemeKey] ??= { previous: current, written: current, owners: new Map() })
  const id = Symbol()
  function apply(value: Scheme) {
    const actual = node.getAttribute(schemeAttr)
    if (actual !== layer.written) layer.previous = actual
    layer.owners.delete(id)
    layer.owners.set(id, value)
    layer.written = value
    if (actual !== value) node.setAttribute(schemeAttr, value)
  }
  apply(scheme)
  return {
    update(value: Scheme) {
      if (layer.owners.has(id)) apply(value)
    },
    dispose() {
      if (!layer.owners.delete(id)) return
      const next = [...layer.owners.values()].at(-1) ?? layer.previous
      if (node.getAttribute(schemeAttr) === layer.written) {
        if (next === null) node.removeAttribute(schemeAttr)
        else node.setAttribute(schemeAttr, next)
        layer.written = next
      }
      if (!layer.owners.size) delete node[schemeKey]
    }
  }
}
