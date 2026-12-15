import { renderSurfaceRules, type SurfaceBindings } from '../../../../ui/index.ts'
import { whalePaint, type ExploreWhaleMaterial } from '../../explore-whale.ts'
import { renderWhaleSelectionStyles, whaleMotionRules, whaleToolBindings } from '../../motion/surfaces.ts'
import { renderWhaleButtonStyles } from '../../whale-button.ts'
import { whaleControlRules } from '../../whale-controls.ts'
import { whaleConversationRules } from '../../whale-conversation.ts'
import { whalePrimitiveRules } from '../../whale-primitives.ts'
import { whaleShellRules } from '../../whale-shell.ts'
import { renderWhaleSurfaceBindings } from '../../whale-surfaces.ts'
import { staticToolTitles } from '../tool-motion.ts'
import { settingsFieldBindings, settingsMenuAnchorStyles } from './settings-menu-anchor.ts'
import { whaleCompactToolbarBindings, whaleConversationBindings, whaleConversationProjection, whaleTreeEdgeBindings } from './whale-conversation.ts'
import { whaleOverlayBindings, whalePanelBindings } from './whale-overlays.ts'
import {
  confirmationMask,
  hostButtonAttribute,
  modelPane,
  modelTrigger,
  whaleHostConnection,
  whaleHostFields,
  whaleHostInlineActions,
  whaleHostModelSelect,
  whaleHostStatus,
  whaleNativeSwitchBindings,
  whalePrimitiveBindings,
  whalePrimitiveProjection
} from './whale-primitives.ts'
import { whaleShellBindings, whaleWorkspaceSearch } from './whale-shell.ts'

// 作用域仅随本引擎的有效皮肤存在。用 DSH 的实际明暗偏好，不以 OS 媒体查询覆盖手动选择。
const base = 'html:root body[data-dss-whale-scheme]'
const scopes = {
  base,
  light: `${base}[data-dss-whale-scheme="light"]`,
  dark: `${base}[data-dss-whale-scheme="dark"]`,
  lite: `${base}[data-dss-hud-lite="true"]`,
  motion: `${base}:not([data-dss-hud-lite="true"])`
}
const allRules = [...whalePrimitiveRules, ...whalePrimitiveProjection, ...whaleShellRules, ...whaleConversationRules, ...whaleConversationProjection]
const standardScroll = (part: string) => part === 'scrollbar.viewport' || part === 'scrollbar.standard'
const rules = allRules.filter(
  ({ part }) => !standardScroll(part) && !part.startsWith('account.notice') && !part.startsWith('modal.') && !part.startsWith('settings.')
)
const hostBindings = { ...whalePrimitiveBindings, ...whaleShellBindings, ...whaleOverlayBindings, ...whaleConversationBindings }
// 三条行序规则只随过程树挂载，关闭时不让它们参与窗口样式匹配。
export const whaleTreeEdgeStyles = renderSurfaceRules(whaleConversationRules, whaleTreeEdgeBindings, scopes)
// 先判定引擎，再匹配滚动区。Chromium 不需要将标准颜色回退的通配选择器加入会话节点的匹配。
const scrollFallback = `@supports not selector(::-webkit-scrollbar) {${renderSurfaceRules(
  whalePrimitiveRules.filter(({ part }) => standardScroll(part)),
  hostBindings,
  scopes
)}}`
let hostSurfaces: string | undefined

// 单独渲染控件族，避免把终端 settings.panel 混入宿主同名窗口部位。
const selections = renderWhaleSelectionStyles(hostBindings, scopes)
const tools = renderSurfaceRules(whaleMotionRules, whaleToolBindings, scopes) + staticToolTitles(`${base} [data-chat-flow]`)
const compactToolbar = renderWhaleSurfaceBindings(whaleCompactToolbarBindings, scopes) + renderWhaleSurfaceBindings(whaleHostInlineActions, scopes)
const panels =
  renderWhaleSurfaceBindings(whalePanelBindings, scopes) +
  renderWhaleSurfaceBindings(whaleWorkspaceSearch, scopes) +
  renderWhaleSurfaceBindings({ ...whaleHostFields, 'field.system-focus': whaleConversationBindings['chat.editor-focus'] }, scopes)
const modelSelect = renderWhaleSurfaceBindings(whaleHostModelSelect, scopes)
const signals = renderWhaleSurfaceBindings(whaleHostStatus, scopes) + renderWhaleSurfaceBindings(whaleHostConnection, scopes)
const modelEdges = `${renderSurfaceRules(
  whaleMotionRules,
  {
    'motion.palette': modelPane,
    'motion.menu.edge-x': `${modelPane}::before`,
    'motion.menu.edge-y': `${modelPane}::after`
  },
  scopes
)}@media (forced-colors:none) {
  ${base} ${modelPane}::before, ${base} ${modelPane}::after {content:"";z-index:1;}
}`
const quietPanels = (scope: string) => `
  ${scope} ${modelTrigger} ._9r0rkG_chevron {transition:none;}
  ${scope} ${confirmationMask} {animation-name:none;}`
const panelPolicy = `${quietPanels(scopes.lite)}
  @media (prefers-reduced-motion:reduce),(forced-colors:active){${quietPanels(base)}}
  @media (forced-colors:active){${base} :is(${whalePrimitiveBindings['modal.confirmation']},${whalePrimitiveBindings['modal.content-inset']}){animation-name:none;}}`
const settingsFields = renderWhaleSurfaceBindings(settingsFieldBindings, scopes)
const hostButton = (role: string) => `button[${hostButtonAttribute}~="${role}"]`
const buttons = renderWhaleButtonStyles(scopes, {
  button: hostButton('button'),
  compact: hostButton('compact'),
  primary: hostButton('primary'),
  outline: hostButton('outline'),
  toolbar: hostButton('toolbar'),
  danger: `${hostButton('danger')}[${hostButtonAttribute}~="button"]`
})
const switches = renderSurfaceRules(whaleControlRules, whaleNativeSwitchBindings, scopes)
// 触发器留在主表，开关与模型菜单不依赖设置弹窗是否存在。
export const whaleNoticeStyles = renderSurfaceRules(
  whalePrimitiveRules.filter(({ part }) => part.startsWith('account.notice')),
  hostBindings,
  scopes
)
export const whaleDialogStyles = renderSurfaceRules(
  allRules.filter(({ part }) => part.startsWith('modal.')),
  hostBindings,
  scopes
)
export const whaleSettingsStyles = [
  renderSurfaceRules(
    allRules.filter(({ part }) => part.startsWith('settings.')),
    hostBindings,
    scopes
  ),
  settingsMenuAnchorStyles,
  settingsFields
].join('\n')
const menuPhases = `${base} > ._surface_1w4el_1[data-dss-whale-menu-motion][data-menu-phase] > * {animation-name:none;}`
const drag = `${base} [data-dragging]`
const dragRelief = [
  `${drag} {background-image:none;}`,
  `${drag} > div[class*="_centerCol_"] {background-color:var(--dss-chat-frame);}`,
  `${drag} > div[class*="_centerCol_"]::before, ${drag} div[data-phase]::after {content:none;}`,
  `${drag} [data-composer-card] {transform:none;}`,
  `${drag} [data-step-process-content] * {animation-play-state:paused;}`,
  `${drag} [data-step-process-content] [data-chat-node-key] {anchor-scope:none;}`,
  `${drag} [data-step-process-content] [data-subcalls] {anchor-name:none;}`
].join('\n')

/** 额外绑定只来自消费端源码，不接受用户偏好中的选择器。 */
export function exploreWhaleWindowStyles(material: ExploreWhaleMaterial, extraBindings?: SurfaceBindings) {
  const surfaces = extraBindings
    ? renderSurfaceRules(rules, { ...extraBindings, ...hostBindings }, scopes)
    : (hostSurfaces ??= renderSurfaceRules(rules, hostBindings, scopes))
  const paint = (mode: 'light' | 'dark') => `${scopes[mode]} {${whalePaint(material, mode)}}`
  return `@media (forced-colors: none) {${paint('light')}\n${paint('dark')}}\n${surfaces}\n${scrollFallback}\n${selections}\n${tools}\n${menuPhases}\n${dragRelief}\n${buttons}\n${switches}\n${panels}\n${modelSelect}\n${modelEdges}\n${panelPolicy}\n${compactToolbar}\n${signals}`
}
