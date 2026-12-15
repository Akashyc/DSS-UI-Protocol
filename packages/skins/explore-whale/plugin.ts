import { createWhaleHost, getWhaleDelivery, mountWhaleScheme, type projectPublicTheme } from './dsh/index.ts'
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

/** 每次激活按当前页面核对随包映射。所有覆盖由本插件的 effect 持有和释放。 */
export default function createClient() {
  return {
    inject: ['theme'],
    apply(ctx: Client) {
      const delivery = getWhaleDelivery()
      if (!delivery) return
      const host = createWhaleHost(delivery.mapping, delivery.mappingVersion)
      const whale = createExploreWhaleSkin()
      if (!whale.ok) throw new Error(whale.error)
      const { overrides } = host.projectPublicTheme(whale.skin, whale.material)
      if (Object.keys(overrides).length) ctx.effect(() => ctx.theme.overrideTokens('dsh-skin-explore-whale', overrides))
      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-dss-skin-build', delivery.fingerprint)
        style.setAttribute('data-dss-skin-mapping', delivery.mappingVersion)
        style.setAttribute('data-dss-skin-version', delivery.skinVersion)
        style.textContent = host.exploreWhaleWindowStyles(whale.material)
        document.head.appendChild(style)
        return () => style.remove()
      })
      let scheme: ReturnType<typeof mountWhaleScheme> | undefined
      ctx.effect(() => {
        scheme = mountWhaleScheme(document.body, ctx.theme.getTheme().active.colorScheme)
        return scheme.dispose
      })
      ctx.on('theme/change', (snapshot) => scheme?.update(snapshot.active.colorScheme))
      ctx.effect(host.installWhaleShellGeometry)
    }
  }
}
