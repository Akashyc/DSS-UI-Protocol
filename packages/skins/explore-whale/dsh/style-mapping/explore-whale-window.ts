import { renderSurfaceRules, type SurfaceBindings } from '../../../../ui/index.ts'
import { whalePaint, type ExploreWhaleMaterial } from '../../explore-whale.ts'
import { renderWhaleButtonStyles } from '../../whale-button.ts'
import { whaleControlRules } from '../../whale-controls.ts'
import { whaleConversationRules } from '../../whale-conversation.ts'
import { whalePrimitiveRules } from '../../whale-primitives.ts'
import { whaleShellRules } from '../../whale-shell.ts'
import { renderWhaleSurfaceBindings, whaleSurfaceRules } from '../../whale-surfaces.ts'
import { settingsFieldBindings, settingsMenuAnchorStyles } from './settings-menu-anchor.ts'
import { whaleCompactToolbarBindings, whaleConversationBindings, whaleConversationProjection } from './whale-conversation.ts'
import { whaleHostModelSelect, whaleNativeSwitchBindings, whalePrimitiveBindings, whalePrimitiveProjection } from './whale-primitives.ts'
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
const rules = [...whalePrimitiveRules, ...whalePrimitiveProjection, ...whaleShellRules, ...whaleConversationRules, ...whaleConversationProjection]
const hostBindings = { ...whalePrimitiveBindings, ...whaleShellBindings, ...whaleConversationBindings }
let hostSurfaces: string | undefined

// 单独渲染控件族，避免把终端 settings.panel 混入宿主同名窗口部位。
const compactToolbar = renderWhaleSurfaceBindings(whaleCompactToolbarBindings, scopes)
const modelSelect = renderSurfaceRules(whaleSurfaceRules, whaleHostModelSelect, scopes)
const settingsFields = renderWhaleSurfaceBindings(settingsFieldBindings, scopes)
const documentAction = renderWhaleButtonStyles(scopes, '[role="dialog"][data-shortcut-modal="settings"] .yHUiNq_action > button')
const switches = renderSurfaceRules(whaleControlRules, whaleNativeSwitchBindings, scopes)
const menuPhases = `${base} > ._surface_1w4el_1[data-dss-whale-menu-motion][data-menu-phase] > * {animation-name:none;}`

/** 额外绑定只来自消费端源码，不接受用户偏好中的选择器。 */
export function exploreWhaleWindowStyles(material: ExploreWhaleMaterial, extraBindings?: SurfaceBindings) {
  const surfaces = extraBindings
    ? renderSurfaceRules(rules, { ...extraBindings, ...hostBindings }, scopes)
    : (hostSurfaces ??= renderSurfaceRules(rules, hostBindings, scopes))
  const paint = (mode: 'light' | 'dark') => `${scopes[mode]} {${whalePaint(material, mode)}}`
  return `@media (forced-colors: none) {${paint('light')}\n${paint('dark')}}\n${surfaces}\n${menuPhases}\n${settingsMenuAnchorStyles}\n${settingsFields}\n${documentAction}\n${switches}\n${modelSelect}\n${compactToolbar}`
}
