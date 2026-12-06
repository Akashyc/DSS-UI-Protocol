import { exploreWhaleWindowStyles, installWhaleShellGeometry, mountWhaleScheme, projectPublicTheme } from './dsh/index.ts'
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
      let scheme: ReturnType<typeof mountWhaleScheme> | undefined
      ctx.effect(() => {
        scheme = mountWhaleScheme(document.body, ctx.theme.getTheme().active.colorScheme)
        return scheme.dispose
      })
      ctx.on('theme/change', (snapshot) => scheme?.update(snapshot.active.colorScheme))
      ctx.effect(installWhaleShellGeometry)
    }
  }
}
