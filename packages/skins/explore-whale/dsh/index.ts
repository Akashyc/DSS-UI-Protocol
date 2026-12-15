import { createHostBindings, type HostMapping, type SkinDefinition } from '../../../ui/index.ts'
import type { ExploreWhaleMaterial } from '../explore-whale.ts'
import { installWhaleWindow } from './host-layers.ts'
import { createWhaleWindow } from './style-mapping/explore-whale-window.ts'
import { projectPublicTheme } from './style-mapping/rc5-windows.ts'

export { exploreWhaleWindowStyles } from './style-mapping/explore-whale-window.ts'
export { projectPublicTheme } from './style-mapping/rc5-windows.ts'
export { mountWhaleScrollbars, whaleHostScrollbars } from './style-mapping/whale-primitives.ts'
export { installWhaleShellGeometry, mountWhaleScheme } from './host-layers.ts'
export { getWhaleDelivery, whaleTarget } from './delivery.ts'

/** 绑定一次，在同一构建上共用主题、窗口样式和交互识别，不读磁盘或修改宿主。 */
export function createWhaleHost(mapping: HostMapping, mappingVersion?: string) {
  const host = createHostBindings(mapping, 'explore-whale', mappingVersion)
  const window = createWhaleWindow(host)
  return {
    exploreWhaleWindowStyles: window.exploreWhaleWindowStyles,
    projectPublicTheme: (skin: SkinDefinition, material?: ExploreWhaleMaterial) => projectPublicTheme(skin, material, host),
    installWhaleShellGeometry: () => installWhaleWindow(window),
    whaleHostScrollbars: window.primitives.whaleHostScrollbars
  }
}
