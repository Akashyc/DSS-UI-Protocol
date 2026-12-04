import { renderSurfaceRules } from '../../../ui/index.ts'
import { staticSurfaces, whalePaint, type ExploreWhaleMaterial } from '../../explore-whale.ts'
import { whaleControlRules } from '../../whale-controls.ts'
import { whaleConversationRules } from '../../whale-conversation.ts'
import { whaleMotion } from '../../whale-motion.ts'
import { whalePrimitiveRules } from '../../whale-primitives.ts'
import { whaleShellRules } from '../../whale-shell.ts'
import { settingsMenuAnchorStyles } from './settings-menu-anchor.ts'
import { whaleConversationBindings, whaleConversationProjection } from './whale-conversation.ts'
import { whaleNativeSwitchBindings, whalePrimitiveBindings, whalePrimitiveProjection } from './whale-primitives.ts'
import { whaleShellBindings } from './whale-shell.ts'

// 作用域仅随本引擎的有效皮肤存在。用 DSH 的实际明暗偏好，不以 OS 媒体查询覆盖手动选择。
const base = 'html:root body[data-dss-whale-scheme]'
const scopes = {
  base,
  light: `${base}[data-dss-whale-scheme="light"]`,
  dark: `${base}[data-dss-whale-scheme="dark"]`,
  lite: `${base}[data-dss-hud-lite="true"]`,
  motion: `${base}:not([data-dss-hud-lite="true"])`
}
const surfaces = renderSurfaceRules(
  [...whalePrimitiveRules, ...whalePrimitiveProjection, ...whaleShellRules, ...whaleConversationRules, ...whaleConversationProjection],
  { ...whalePrimitiveBindings, ...whaleShellBindings, ...whaleConversationBindings },
  scopes
)

// 单独渲染控件族，避免把终端 settings.panel 混入宿主同名窗口部位。
const switches = renderSurfaceRules(whaleControlRules, whaleNativeSwitchBindings, scopes)

export function exploreWhaleWindowStyles(material: ExploreWhaleMaterial) {
  const paint = (mode: 'light' | 'dark') =>
    `${scopes[mode]} {${whalePaint(material, mode)}}\n${scopes[mode]}:not(:has(> [data-dss-global-sonar-owner])) {background-color:${staticSurfaces[mode]};}`
  return `@media (forced-colors: none) {${paint('light')}\n${paint('dark')}}\n${whaleMotion}\n${surfaces}\n${settingsMenuAnchorStyles}\n${switches}`
}
