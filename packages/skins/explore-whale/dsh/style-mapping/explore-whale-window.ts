import { renderSurfaceRules, type HostBindings, type SurfaceBindings } from '../../../../ui/index.ts'
import { whalePaint, type ExploreWhaleMaterial } from '../../explore-whale.ts'
import { renderWhaleSelectionStyles, whaleMotionRules, whaleToolBindings } from '../../motion/surfaces.ts'
import { renderWhaleButtonStyles } from '../../whale-button.ts'
import { whaleControlRules } from '../../whale-controls.ts'
import { whaleConversationRules } from '../../whale-conversation.ts'
import { whalePrimitiveRules } from '../../whale-primitives.ts'
import { whaleShellRules } from '../../whale-shell.ts'
import { renderWhaleSurfaceBindings } from '../../whale-surfaces.ts'
import { createWhaleMenuPortal } from '../menu-motion.ts'
import { staticToolTitles } from '../tool-motion.ts'
import { createWhaleSettings } from './settings-menu-anchor.ts'
import { createWhaleConversation, whaleConversationProjection, whaleTreeEdgeBindings } from './whale-conversation.ts'
import { createWhaleOverlays } from './whale-overlays.ts'
import { createWhalePrimitives, hostButtonAttribute, whalePrimitiveProjection } from './whale-primitives.ts'
import { createWhaleShell } from './whale-shell.ts'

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
// 三条行序规则只随过程树挂载，关闭时不让它们参与窗口样式匹配。
export const whaleTreeEdgeStyles = renderSurfaceRules(whaleConversationRules, whaleTreeEdgeBindings, scopes)

/** 窗口和按需挂载的浮层复用同一份部位与主题数据。每次构造的缓存只属于这次映射。 */
export function createWhaleWindow(host?: HostBindings) {
  const primitives = createWhalePrimitives(host)
  const {
    whaleHostStatus,
    whaleHostConnection,
    whaleNativeSwitchBindings,
    whaleHostInlineActions,
    confirmationMask,
    whaleHostButtons,
    modelPane,
    modelTrigger,
    whaleHostModelSelect,
    whaleHostFields,
    whalePrimitiveBindings
  } = primitives
  const { whalePanelBindings, whaleOverlayBindings } = createWhaleOverlays(host)
  const { whaleShellBindings, whaleWorkspaceSearch, mountWhaleShellGeometry } = createWhaleShell(host)
  const { settingsFieldBindings, settingsMenuAnchorStyles } = createWhaleSettings(host)
  const { whaleCompactToolbarBindings, whaleConversationBindings } = createWhaleConversation(host)
  const hostBindings = { ...whalePrimitiveBindings, ...whaleShellBindings, ...whaleOverlayBindings, ...whaleConversationBindings }

  /** 只过滤鲸影对宿主变量的赋值，保留设计变量、媒体条件及其他声明。 */
  const project = (css: string) =>
    host ? css.replace(/(?<=[;{])\s*(--dsw-[\w-]+)\s*:[^;{}]+;?/gu, (text, token: string) => (host.token(token) ? text : '')) : css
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
  const editorFocus = whaleConversationBindings['chat.editor-focus']
  const panels =
    renderWhaleSurfaceBindings(whalePanelBindings, scopes) +
    renderWhaleSurfaceBindings(whaleWorkspaceSearch, scopes) +
    renderWhaleSurfaceBindings(editorFocus ? { ...whaleHostFields, 'field.system-focus': editorFocus } : whaleHostFields, scopes)
  const modelSelect = renderWhaleSurfaceBindings(whaleHostModelSelect, scopes)
  const signals = renderWhaleSurfaceBindings(whaleHostStatus, scopes) + renderWhaleSurfaceBindings(whaleHostConnection, scopes)
  const modelEdges = !modelPane
    ? ''
    : `${renderSurfaceRules(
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
  const chevron = host ? host.selector(host.part('ModelSelect.chevron')) : '._9r0rkG_chevron'
  const quietPanels = (scope: string) =>
    [
      modelTrigger && chevron ? `\n  ${scope} ${modelTrigger} ${chevron} {transition:none;}` : '',
      confirmationMask ? `\n  ${scope} ${confirmationMask} {animation-name:none;}` : ''
    ].join('')
  const dialogs = [whalePrimitiveBindings['modal.confirmation'], whalePrimitiveBindings['modal.content-inset']].filter(Boolean).join(',')
  const panelPolicy = `${quietPanels(scopes.lite)}
  @media (prefers-reduced-motion:reduce),(forced-colors:active){${quietPanels(base)}}
  ${dialogs ? `@media (forced-colors:active){${base} :is(${dialogs}){animation-name:none;}}` : ''}`
  const settingsFields = renderWhaleSurfaceBindings(settingsFieldBindings, scopes)
  const hostButton = (role: string) => `button[${hostButtonAttribute}~="${role}"]`
  const buttons = !whaleHostButtons.button
    ? ''
    : renderWhaleButtonStyles(scopes, {
        button: hostButton('button'),
        compact: whaleHostButtons.compact && hostButton('compact'),
        primary: whaleHostButtons.primary && hostButton('primary'),
        outline: whaleHostButtons.outline && hostButton('outline'),
        toolbar: whaleHostButtons.toolbar && hostButton('toolbar'),
        danger: whaleHostButtons.danger && `${hostButton('danger')}[${hostButtonAttribute}~="button"]`
      })
  const switches = renderSurfaceRules(whaleControlRules, whaleNativeSwitchBindings, scopes)
  // 触发器留在主表，开关与模型菜单不依赖设置弹窗是否存在。
  const whaleNoticeStyles = renderSurfaceRules(
    whalePrimitiveRules.filter(({ part }) => part.startsWith('account.notice')),
    hostBindings,
    scopes
  )
  const whaleDialogStyles = renderSurfaceRules(
    allRules.filter(({ part }) => part.startsWith('modal.')),
    hostBindings,
    scopes
  )
  const whaleSettingsStyles = [
    renderSurfaceRules(
      allRules.filter(({ part }) => part.startsWith('settings.')),
      hostBindings,
      scopes
    ),
    settingsMenuAnchorStyles,
    settingsFields
  ].join('\n')
  const portal = host ? createWhaleMenuPortal(host) : ''
  const menuPhases = host
    ? portal
      ? `${base}${portal.slice(':scope'.length)}[data-dss-whale-menu-motion] > * {animation-name:none;}`
      : ''
    : `${base} > ._surface_1w4el_1[data-dss-whale-menu-motion][data-menu-phase] > * {animation-name:none;}`
  const center = host ? host.selector(host.part('AppFrame.centerCol')) : '[class*="_centerCol_"]'
  const drag = `${base} [data-dragging]`
  const dragRelief = [
    `${drag} {background-image:none;}`,
    center ? `${drag} > div${center} {background-color:var(--dss-chat-frame);}` : '',
    `${center ? `${drag} > div${center}::before, ` : ''}${drag} div[data-phase]::after {content:none;}`,
    `${drag} [data-composer-card] {transform:none;}`,
    `${drag} [data-step-process-content] * {animation-play-state:paused;}`,
    `${drag} [data-step-process-content] [data-chat-node-key] {anchor-scope:none;}`,
    `${drag} [data-step-process-content] [data-subcalls] {anchor-name:none;}`
  ].join('\n')

  const rest = project(
    `${scrollFallback}\n${selections}\n${tools}\n${menuPhases}\n${dragRelief}\n${buttons}\n${switches}\n${panels}\n${modelSelect}\n${modelEdges}\n${panelPolicy}\n${compactToolbar}\n${signals}`
  )

  /** 额外绑定只来自消费端源码，不接受用户偏好中的选择器。 */
  function exploreWhaleWindowStyles(material: ExploreWhaleMaterial, extraBindings?: SurfaceBindings) {
    const surfaces = extraBindings
      ? project(renderSurfaceRules(rules, { ...extraBindings, ...hostBindings }, scopes))
      : (hostSurfaces ??= project(renderSurfaceRules(rules, hostBindings, scopes)))
    const paint = (mode: 'light' | 'dark') => `${scopes[mode]} {${whalePaint(material, mode)}}`
    return `@media (forced-colors: none) {${paint('light')}\n${paint('dark')}}\n${surfaces}\n${rest}`
  }

  return {
    host,
    primitives,
    mountWhaleShellGeometry,
    exploreWhaleWindowStyles,
    whaleDialogStyles: project(whaleDialogStyles),
    whaleNoticeStyles: project(whaleNoticeStyles),
    whaleSettingsStyles: project(whaleSettingsStyles)
  }
}

export const defaultWhaleWindow = createWhaleWindow()
export const { exploreWhaleWindowStyles, whaleDialogStyles, whaleNoticeStyles, whaleSettingsStyles } = defaultWhaleWindow
