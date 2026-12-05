import type { SkinDefinition } from '../../../../ui/index.ts'
import type { ExploreWhaleMaterial } from '../../explore-whale.js'
import { exploreWhaleWindowStyles } from './explore-whale-window.ts'
import { projectPublicTheme } from './rc5-windows.ts'
import { mountWhaleIdentity } from './whale-identity.ts'
import { mountWhaleScrollbars, whaleHostScrollbars } from './whale-primitives.ts'
import { installWhaleShellGeometry } from './whale-shell.ts'

type ThemeService = {
  getTheme?(): { active: { colorScheme: 'light' | 'dark' } }
  overrideTokens?(source: string, tokens: Record<string, { light: string; dark: string }>): () => void
}

const source = 'dss-soul-system:skin'

/** 将词元与可选的鲸影窗口样式作为同一可撤销层；不读写其他来源已注册的颜色。 */
export function applyThemeLayer(
  skin: SkinDefinition,
  theme?: ThemeService,
  material?: ExploreWhaleMaterial
): { kind: 'unsupported' } | { kind: 'applied'; dispose: () => void } {
  if (typeof theme?.overrideTokens !== 'function') return { kind: 'unsupported' }

  const { overrides } = projectPublicTheme(skin, material)
  if (Object.keys(overrides).length === 0) return { kind: 'unsupported' }
  const releaseTokens = theme.overrideTokens(source, overrides)
  let style: HTMLStyleElement | undefined
  let root: HTMLElement | undefined
  let releaseGeometry: (() => void) | undefined
  let releaseIdentity: (() => void) | undefined
  let releaseScrollbars: (() => void) | undefined
  let previousScheme: string | null = null
  let active = true
  const dispose = () => {
    if (!active) return
    active = false
    try {
      try {
        releaseIdentity?.()
      } finally {
        try {
          releaseGeometry?.()
        } finally {
          releaseScrollbars?.()
        }
      }
    } finally {
      style?.remove()
      if (root) {
        if (previousScheme === null) root.removeAttribute('data-dss-whale-scheme')
        else root.setAttribute('data-dss-whale-scheme', previousScheme)
      }
      releaseTokens()
    }
  }
  try {
    if (material && typeof document !== 'undefined') {
      style = document.createElement('style')
      style.textContent = exploreWhaleWindowStyles(material)
      document.head.appendChild(style)
      root = document.body
      previousScheme = root.getAttribute('data-dss-whale-scheme')
      root.setAttribute('data-dss-whale-scheme', theme.getTheme?.().active.colorScheme ?? 'light')
      releaseGeometry = installWhaleShellGeometry()
      releaseIdentity = mountWhaleIdentity(document)
      releaseScrollbars = mountWhaleScrollbars(root, whaleHostScrollbars)
    }
    return { kind: 'applied', dispose }
  } catch (error) {
    dispose()
    throw error
  }
}
