import { renderSurfaceRules, type DrawingTargets, type SkinDrawing } from '../../../ui/index.ts'
import { whalePaint, whaleMaterial, exploreWhalePalette, exploreWhaleColors, parseExploreWhaleAccent } from '../material.ts'
import { mountWhaleScrollbars } from '../motion/scrollbars.ts'
import { renderWhaleSelectionStyles, whaleMotionRules, whaleToolBindings } from '../motion/surfaces.ts'
import { renderWhaleButtonStyles } from '../whale-button.ts'
import { whaleControlRules } from '../whale-controls.ts'
import { whaleConversationRules } from '../whale-conversation.ts'
import { whalePrimitiveRules } from '../whale-primitives.ts'
import { whaleShellRules } from '../whale-shell.ts'
import { renderWhaleSurfaceBindings } from '../whale-surfaces.ts'
import { controlTargets, watchWhaleHostControls } from './host-controls.ts'
import { createWhaleSettings } from './settings-menu-anchor.ts'
import { staticToolTitles } from './tool-motion.ts'
import { createWhaleConversation, whaleConversationProjection, whaleTreeEdgeBindings } from './whale-conversation.ts'
import { createWhaleOverlays } from './whale-overlays.ts'
import { createWhalePrimitives, hostButtonAttribute, whalePrimitiveProjection } from './whale-primitives.ts'
import { createWhaleShell } from './whale-shell.ts'

const base = 'html:root body'
const scopes = {
  base,
  light: `${base}:not([data-ds-dark-theme])`,
  dark: `${base}[data-ds-dark-theme]`,
  lite: `${base}[data-dss-hud-lite="true"]`,
  motion: `${base}:not([data-dss-hud-lite="true"])`
}
const allRules = [...whalePrimitiveRules, ...whalePrimitiveProjection, ...whaleShellRules, ...whaleConversationRules, ...whaleConversationProjection]
const standardScroll = (part: string) => part === 'scrollbar.viewport' || part === 'scrollbar.standard'
// 深度配色供设置窗和普通弹窗共用，不能等打开设置窗时才加载。
const settingsOnly = (part: string) => part.startsWith('settings.') && part !== 'settings.depth'
const rules = allRules.filter(({ part }) => !standardScroll(part) && !part.startsWith('account.notice') && !part.startsWith('modal.') && !settingsOnly(part))
// 三条行序规则只随过程树挂载，关闭时不让它们参与窗口样式匹配。
const whaleTreeEdgeStyles = renderSurfaceRules(whaleConversationRules, whaleTreeEdgeBindings, scopes)

/** 窗口和按需挂载的浮层复用同一份部位与主题数据。每次构造的缓存只属于这次映射。 */
export function createWhaleWindow(host: DrawingTargets) {
  const settings = createWhaleSettings(host)
  const primitives = createWhalePrimitives(host, settings)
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
  const { projectedPanels, whalePanelBindings, whaleOverlayBindings } = createWhaleOverlays(host)
  const { settingsFieldBindings, syncSettingsSelectionMenus } = settings
  const { whaleCompactToolbarBindings, whaleConversationBindings, dockTab } = createWhaleConversation(host)
  const dialogPanels = [whalePrimitiveBindings['modal.plane'], whalePrimitiveBindings['modal.shortcut-plane']].filter(Boolean).join(',')
  const { whaleShellBindings, whaleWorkspaceSearch, mountWhaleShellGeometry } = createWhaleShell(host, {
    dockTab,
    modelPane,
    syncSettingsSelectionMenus,
    projectedPanels,
    dialogPanels
  })
  const hostBindings = { 'modal.depth': dialogPanels, ...whalePrimitiveBindings, ...whaleShellBindings, ...whaleOverlayBindings, ...whaleConversationBindings }

  /** 只过滤鲸影对宿主变量的赋值，保留设计变量、媒体条件及其他声明。 */
  const project = (css: string) => css.replace(/(?<=[;{])\s*(--dsw-[\w-]+)\s*:[^;{}]+;?/gu, (text, token: string) => (host.token(token) ? text : ''))
  // 先判定引擎，再匹配滚动区。Chromium 不需要将标准颜色回退的通配选择器加入会话节点的匹配。
  const scrollFallback = `@supports not selector(::-webkit-scrollbar) {${renderSurfaceRules(
    whalePrimitiveRules.filter(({ part }) => standardScroll(part)),
    hostBindings,
    scopes
  )}}`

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
  const chevron = host.selector(host.part('ModelSelect.chevron'))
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
      allRules.filter(({ part }) => settingsOnly(part)),
      hostBindings,
      scopes
    ),
    settingsFields
  ].join('\n')
  const center = host.selector(host.part('AppFrame.centerCol'))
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
    `${scrollFallback}\n${selections}\n${tools}\n${dragRelief}\n${buttons}\n${switches}\n${panels}\n${modelSelect}\n${modelEdges}\n${panelPolicy}\n${compactToolbar}\n${signals}`
  )

  const controls = {
    ...controlTargets(host),
    primitives,
    whaleTreeEdgeStyles,
    whaleDialogStyles: project(whaleDialogStyles),
    whaleSettingsStyles: project(whaleSettingsStyles),
    whaleNoticeStyles: project(whaleNoticeStyles)
  }
  const surfaces = project(renderSurfaceRules(rules, hostBindings, scopes))
  return {
    css: `${theme(host)}\n${surfaces}\n${rest}`,
    mount(body: HTMLElement) {
      const geometry = mountWhaleShellGeometry()
      let stop: (() => void) | undefined
      let scrollbars: (() => void) | undefined
      function dispose() {
        scrollbars?.()
        stop?.()
        geometry()
      }
      try {
        stop = watchWhaleHostControls(body, controls)
        if (primitives.whaleHostScrollbars) scrollbars = mountWhaleScrollbars(body, primitives.whaleHostScrollbars)
      } catch (error) {
        dispose()
        throw error
      }
      return dispose
    }
  }
}

const colors = {
  '--dsw-alias-bg-layer-1': exploreWhaleColors.layer1,
  '--dsw-alias-bg-layer-2': exploreWhaleColors.layer2,
  '--dsw-alias-bg-overlay': exploreWhaleColors.overlay,
  '--dsw-alias-border-l1': exploreWhaleColors.edge1,
  '--dsw-alias-border-l2': exploreWhaleColors.edge2,
  '--dsw-alias-brand-primary': { light: 'var(--dss-whale-accent)', dark: 'var(--dss-whale-accent)' },
  '--dsw-alias-label-secondary': exploreWhaleColors.secondary,
  '--dsw-alias-state-error-primary': exploreWhaleColors.error,
  '--dsw-alias-state-idle-primary': exploreWhaleColors.idle,
  '--dsw-alias-state-success-primary': exploreWhaleColors.success,
  '--dsw-alias-state-warn-primary': exploreWhaleColors.warning,
  '--dsw-specific-sidebar-fill': exploreWhaleColors.sidebar
}
function theme(host: DrawingTargets) {
  const available = Object.entries(colors).filter(([name]) => host.token(name))
  const sheet = (mode: 'light' | 'dark') => `${scopes[mode]}{${available.map(([name, value]) => `${name}:${value[mode]};`).join('')}}`
  return `@media (forced-colors:none){${sheet('light')}${sheet('dark')}}`
}

export const whaleDrawing: SkinDrawing = {
  render: createWhaleWindow,
  colors(values) {
    const parsed = parseExploreWhaleAccent(values.accent)
    const material = whaleMaterial(parsed.ok ? parsed.options.accent : exploreWhalePalette[0].accent)
    const mode = values.settingsMotion === 'drag' || values.settingsMotion === 'still' ? values.settingsMotion : 'follow'
    return `${base}{--dss-whale-settings-motion:${mode}}@media (forced-colors:none){${scopes.light}{${whalePaint(material, 'light')}}${scopes.dark}{${whalePaint(material, 'dark')}}}`
  }
}
