import { createHostBindings, type HostMapping } from '../../../ui/index.ts'

type Delivery = Readonly<{
  schemaVersion: 1
  hostKey: string
  fingerprint: string
  mappingVersion: string
  skinVersion: string
  mapping: HostMapping
}>

// 由组件库和独立插件的同一构建入口填入。直接导入源码或只构建图鉴时允许没有映射。
declare const __DSS_SKIN_DELIVERY__: Delivery | undefined
const digest = (value: unknown) => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value)

/** 交付清单与映射必须同批。无效输入不能让 DSS 的本地界面或未启用的可选模块加载失败。 */
function verified(data?: Delivery) {
  if (!data || data.schemaVersion !== 1) return
  const { hostKey, fingerprint, mappingVersion, skinVersion, mapping } = data
  if (!digest(hostKey) || !digest(mappingVersion) || mapping?.fingerprint !== fingerprint || mapping?.skinVersion !== skinVersion) return
  try {
    createHostBindings(mapping, 'explore-whale', mappingVersion)
  } catch {
    return
  }
  Object.freeze(mapping.parts)
  Object.freeze(mapping.tokens)
  const target = Object.freeze({ hostKey, fingerprint, mappingVersion, skinVersion })
  return {
    target,
    delivery: Object.freeze({
      fingerprint,
      mappingVersion,
      skinVersion,
      version: `${fingerprint}/${mappingVersion}/${skinVersion}`,
      mapping: Object.freeze(mapping)
    })
  }
}

const bound = verified(typeof __DSS_SKIN_DELIVERY__ === 'undefined' ? undefined : __DSS_SKIN_DELIVERY__)

/** 随包目标供构建核对。正在运行的窗口需另外核验宿主提供的清单摘要。 */
export const whaleTarget = bound?.target

/** 只读取 Host 在该页面初始化时注入的摘要。未知构建不能沿用图鉴选择器。 */
export function getWhaleDelivery() {
  const key = (globalThis as { __DSS_DSH_BUILD__?: unknown }).__DSS_DSH_BUILD__
  return bound && bound.target.hostKey === key ? bound.delivery : undefined
}
