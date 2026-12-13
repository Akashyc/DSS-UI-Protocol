import { watchWhaleHostControls } from './host-controls.ts'
import { mountWhaleScrollbars, whaleHostScrollbars } from './style-mapping/whale-primitives.ts'
import { mountWhaleShellGeometry } from './style-mapping/whale-shell.ts'

// 同一 document 可能从独立插件和消费方 Bundle 加载两份同版模块。
const geometryKey = Symbol.for('dss.explore-whale.host-geometry.v1')
const schemeKey = Symbol.for('dss.explore-whale.host-scheme.v1')
const schemeAttr = 'data-dss-whale-scheme'
type Scheme = 'light' | 'dark'

export function installWhaleShellGeometry() {
  if (typeof document === 'undefined') return () => {}
  const doc = document as Document & { [geometryKey]?: { count: number; dispose(): void } }
  let layer = doc[geometryKey]
  if (!layer) {
    const geometry = mountWhaleShellGeometry()
    let controls: (() => void) | undefined
    try {
      controls = watchWhaleHostControls(doc.body)
      const scrollbars = mountWhaleScrollbars(doc.body, whaleHostScrollbars)
      layer = doc[geometryKey] = {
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
    if (--layer.count === 0) {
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
