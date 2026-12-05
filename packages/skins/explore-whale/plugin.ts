import { exploreWhaleWindowStyles } from './dsh/style-mapping/explore-whale-window.ts'
import { projectPublicTheme } from './dsh/style-mapping/rc5-windows.ts'
import { mountWhaleScrollbars, whaleHostScrollbars } from './dsh/style-mapping/whale-primitives.ts'
import { installWhaleShellGeometry } from './dsh/style-mapping/whale-shell.ts'
import { createExploreWhaleSkin } from './index.ts'

type Snapshot = { active: { colorScheme: 'light' | 'dark' } }
type Client = {
  theme: {
    getTheme(): Snapshot
    overrideTokens(source: string, values: ReturnType<typeof projectPublicTheme>['overrides']): () => void
  }
  on(event: 'theme/change', listener: (snapshot: Snapshot) => void): unknown
  effect(mount: () => () => void): unknown
}

export default function createClient() {
  return {
    inject: ['theme'],
    apply(ctx: Client) {
      const whale = createExploreWhaleSkin()
      if (!whale.ok) throw new Error(whale.error)
      const { overrides } = projectPublicTheme(whale.skin, whale.material)
      ctx.effect(() => ctx.theme.overrideTokens('dsh-skin-explore-whale', overrides))
      ctx.effect(() => {
        const style = document.createElement('style')
        style.textContent = exploreWhaleWindowStyles(whale.material)
        document.head.appendChild(style)
        return () => style.remove()
      })
      const root = document.body
      const attribute = 'data-dss-whale-scheme'
      const update = (snapshot: Snapshot) => root.setAttribute(attribute, snapshot.active.colorScheme)
      ctx.effect(() => {
        const previous = root.getAttribute(attribute)
        update(ctx.theme.getTheme())
        return () => (previous === null ? root.removeAttribute(attribute) : root.setAttribute(attribute, previous))
      })
      ctx.on('theme/change', update)
      ctx.effect(installWhaleShellGeometry)
      ctx.effect(() => mountWhaleScrollbars(root, whaleHostScrollbars) ?? (() => {}))
    }
  }
}
