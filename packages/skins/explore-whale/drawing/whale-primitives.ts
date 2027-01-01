import type { DrawingTargets, SurfaceBindings, SurfaceRule } from '../../../ui/index.ts'
// DSS-Operation-UI/src/material.css · MIT · Copyright (c) 2026 Paper Skin contributors; 2026 Yuu (Akashyc) (DSS-Operation-UI changes).
import { whaleScrollbarBindings } from '../whale-primitives.ts'
import { whaleConnectionBindings, whaleInlineActionBindings, whaleModelSelectBindings } from '../whale-surfaces.ts'
import type { createWhaleSettings } from './settings-menu-anchor.ts'

// 只向当前宿主仍提供的变量投影材质，基础配色由窗口统一声明。
const privateTokens: Readonly<Record<string, string>> = {
  'alias-bg-layer-3': 'layer-3',
  'alias-border-l3': 'edge-3',
  'alias-border-l4': 'edge-4',
  'specific-input-major': 'input-major',
  'specific-bubble': 'bubble',
  'specific-bubble-highlight': 'bubble-highlight',
  'specific-menu': 'menu',
  'specific-tip': 'tip',
  'specific-selector': 'selector',
  'specific-sidebar-nav-item-active': 'nav-active',
  'specific-sidebar-nav-item-active-accent': 'nav-active-accent',
  'alias-interactive-bg-hover': 'hover',
  'alias-interactive-bg-active': 'active',
  'alias-button-primary-fill': 'accent',
  'alias-button-primary-hover': 'button-tint-hover',
  'alias-button-primary-dimmed': 'button-dim',
  'alias-button-tool-bar-fill': 'layer-3',
  'alias-button-tool-bar-hover': 'control-hover',
  'alias-button-info-fill': 'accent',
  'alias-button-info-hover': 'button-tint-hover',
  'alias-label-deep-diving': 'accent-text',
  'alias-label-deep-diving-shimmer': 'shimmer',
  'alias-label-shimmer': 'shimmer',
  'alias-link': 'accent-text',
  'alias-state-business-primary': 'accent',
  'alias-state-business-tertiary': 'selection',
  'alias-interactive-bg-hover-accent': 'hover-accent',
  'alias-markdown-code-block': 'code-block',
  'alias-markdown-inline-code': 'inline-code',
  'alias-menu-group-header-fill': 'menu-heading',
  'alias-settings-card-fill': 'settings-card',
  'alias-settings-card-stroke': 'settings-stroke',
  'alias-scrollbar-bg-l1': 'scroll-thumb',
  'alias-scrollbar-bg-l2': 'scroll-thumb',
  'alias-scrollbar-hover-l1': 'scroll-hover',
  'alias-scrollbar-hover-l2': 'scroll-hover',
  'alias-tooltip-bg': 'tooltip',
  'alias-tooltip-key-bg': 'tooltip-key',
  'alias-turn-trigger-bg': 'turn-trigger',
  'alias-turn-trigger-bg-hover': 'turn-trigger-hover',
  'radius-panel': 'radius-panel',
  'radius-xl': 'radius-xl',
  'radius-lg': 'radius-lg',
  'radius-md': 'radius-md',
  'radius-sm': 'radius-sm',
  'radius-xs': 'radius-xs',
  'elevation-stroke-color': 'elevation-ink',
  'shadow-lv1': 'shadow-1',
  'shadow-lv2': 'shadow-2',
  'shadow-lv3': 'shadow-3',
  'menu-backdrop-filter': 'menu-filter'
}

/** 只给宿主适配层：DSH 私有词元、公开颜色的只读别名、本地投影重绑；与皮肤层随同一 style 撤下。 */
export const whalePrimitiveProjection: readonly SurfaceRule[] = [
  { part: 'modal.layout', css: 'display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr);max-block-size:calc(100dvh - 32px);overflow:hidden;' },
  { part: 'modal.content', css: 'display:grid;grid-template:auto minmax(0,1fr)/minmax(0,1fr);min-block-size:0;overflow:hidden;' },
  { part: 'modal.scroll', css: 'min-block-size:0;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;& > * {flex-shrink:0;}' },
  {
    part: 'host.material.tokens',
    css: `${Object.entries(privateTokens)
      .map(([host, design]) => `--dsw-${host}:var(--dss-whale-${design});`)
      .join('\n')}
    --dss-whale-host-ink:var(--dsw-alias-label-primary); --dss-whale-host-secondary:var(--dsw-alias-label-secondary);
    --dss-whale-host-danger:var(--dsw-alias-state-error-primary); --dss-whale-host-success:var(--dsw-alias-state-success-primary);
    --dss-whale-host-warning:var(--dsw-alias-state-warn-primary); --dss-whale-host-idle:var(--dsw-alias-state-idle-primary);
    --dsh-scrollbar-width:var(--dss-whale-rail-size);`
  },
  { part: 'host.plugins.scrolled', css: 'background-color:var(--dss-whale-overlay-solid);' },
  { part: 'host.plugins.market', css: '--dshm-stuck-bg:var(--dss-whale-overlay-solid);' },
  // 底色和细线向两侧铺满滚动口。仅底色向上多画 1px，盖住缩放时的像素缝，不改变布局或点击区。
  { part: 'host.plugins.pinned', css: 'border-image:linear-gradient(var(--dshm-stuck-bg),var(--dshm-stuck-bg)) 0 fill / 0 / 1px 50vw 0;' },
  {
    part: 'host.plugins.divider',
    css: `content:"";position:absolute;inset:auto 0 0;height:1px;pointer-events:none;
    border-image:linear-gradient(var(--dsw-alias-border-l3),var(--dsw-alias-border-l3)) 0 fill / 0 / 0 50vw;`
  },
  { part: 'host.plugins.inner-divider', css: 'content:none;' },
  // 两页工具条原高 32px。组合操作只在外角画钉，中缝由主键绘制，两个按钮各保留自己的焦点框。
  { part: 'host.button.header', css: '--dss-whale-button-height:32px;' },
  { part: 'host.button.split-start', css: 'border-top-right-radius:0;border-bottom-right-radius:0;background-size:3px 3px,3px 3px,0 0,0 0;' },
  {
    part: 'host.button.split-end',
    css: 'inline-size:32px;padding-inline:0;border-left-width:0;border-top-left-radius:0;border-bottom-left-radius:0;background-size:0 0,0 0,3px 3px,3px 3px;'
  },
  { part: 'host.button.plugin-label', css: '@container plugin-page-bar (width < 600px) {padding-inline:0;}' },
  { part: 'host.button.detail-more', css: 'padding-inline:0;background-image:none;' },
  { part: 'host.switch.thumb', css: 'display:none;' },
  { part: 'host.scrollbar.standard', css: '@supports selector(::-webkit-scrollbar) {scrollbar-width:auto;scrollbar-color:auto;}' },
  // 每个滑块自行取色，嵌套滚动口不会继承父层状态。原生 :hover / :active 仍直接控制背景图。
  { part: 'scrollbar.thumb', css: '--dss-whale-scroll-x:transparent;--dss-whale-scroll-y:transparent;' },
  {
    part: 'host.scrollbar.scrolling',
    css: '--dss-whale-scroll-x:var(--dss-whale-scroll-thumb);--dss-whale-scroll-y:var(--dss-whale-scroll-thumb);'
  },
  { part: 'host.scrollbar.rail-x', css: '--dss-whale-scroll-x:var(--dss-whale-scroll-hover);' },
  { part: 'host.scrollbar.rail-y', css: '--dss-whale-scroll-y:var(--dss-whale-scroll-hover);' },
  // 宿主在元素上重新声明派生阴影，保留菜单等部件自己的 stroke 色，不能从 body 传已求值的整条阴影。
  {
    part: 'material.elevation',
    css: `--dss-whale-local-stroke-ink:var(--dsw-elevation-stroke-color);
    --dsw-elevation-stroke:var(--dss-whale-elevation-stroke); --dsw-elevation-panel:var(--dss-whale-elevation-panel);
    --dsw-elevation-prominent:var(--dss-whale-elevation-prominent); --dsw-elevation-soft:var(--dss-whale-elevation-soft);`
  },
  {
    part: 'host.feedback.selected',
    css: 'background-color:transparent;border-color:transparent;color:var(--dss-whale-accent-text);box-shadow:inset 0 0 0 var(--dsh-hairline-width,.5px) var(--dsh-button-outline-color,var(--dsw-alias-border-l3));'
  }
]

export const hostButtonAttribute = 'data-dss-whale-host-button'
export const scrollPortAttribute = 'data-dss-whale-scrollport'
export const modelPortal = 'div[data-document-portal][data-plugin="@deepseek-ai/dsh-client-ui-model-selection"]'

/** 同一份解析结果同时生成控件样式、按钮识别和滚动区排除条件。 */
export function createWhalePrimitives(host: DrawingTargets, settingsTargets: ReturnType<typeof createWhaleSettings>) {
  const { settingsSaveButton, settingsResetButton, settingsOutlineButton, overrideTag } = settingsTargets

  const { bindings: table } = host
  const { selector } = host
  const outsideLocal = ':not(:where(.dss-terminal,.dss-terminal *,[class^="dss-"],[class*=" dss-"]))'
  const outsideComposer = ':not(:where([data-slot="conversation.composer"] *,[data-composer-card] *))'
  const outsideNavigation = ':not(:where(nav *,[data-sidebar-scrollport] *,[data-slot^="sidebar."] *,[role="tablist"] *))'
  const outsidePlugin = ':not(:where([data-plugin]:not([data-plugin^="@deepseek-ai/"]) *))'
  // 仅匹配宿主自己的控件，保留第三方插件与本地组件的外观。
  const statusScope = `${outsideLocal}${outsidePlugin}`
  const mark = `span:is(${host.part('StateDot.step')},${host.part('StateDot.dot')})${statusScope}`
  const connection = `${host.part('ConnectionIndicator.indicator')}${statusScope}`
  const tag = `span${host.part('Tag.tag')}[data-tone]${statusScope}`
  const pill = `:is(button,span)${host.part('Pill.pill')}:not([role="tab"])${statusScope}`
  const activePill = host.part('Pill.active')
  const preparation = `section[data-speech-provider]${host.part('VoiceInput.preparation')}`
  // 反馈与任务示例用原生 progress，宿主只接管语音准备卡里的确定进度。
  const nativeProgress = `:is([data-preview-pane] progress[value],${preparation} progress[value][max]${host.part('VoiceInput.progress')})${statusScope}`
  const toast = `div${host.part('Toast.toast')}[role="alert"]${statusScope}`
  const range = `:is([data-preview-pane] progress[value] + input[type="range"])${statusScope}`
  const whaleHostStatus: SurfaceBindings = {
    // 通知底色与文字色只在原生通知内成对覆盖，避免其他浮层继承浅底通知的深色文字。
    'toast.tokens': host.token('--dsw-alias-toast-bg') && host.token('--dsw-alias-toast-label') ? toast : '',
    'toast.surface': toast,
    'toast.action': `${toast} button`,
    'toast.action.hot': `${toast} button:hover`,
    'field.override': overrideTag,
    'link.action': `:is([data-preview-pane] .examples > a[href])${statusScope}`,
    'progress.slider': range,
    'label.tag': `${tag}, ${pill}`,
    'label.tag.outline': `${tag}[data-tone="outline"]`,
    'label.tag.solid': `${tag}[data-tone="solid"]`,
    'label.tag.quiet': `${tag}[data-tone="quiet"]`,
    'choice.pill.hover': `${pill}${host.part('Pill.interactive')}:enabled:hover:not(${activePill})`,
    'choice.pill.active': `${pill}${activePill}`,
    'panel.edge': `${preparation}${statusScope}, ${preparation} > div${host.part('VoiceInput.setupEstimate')}${statusScope}`,
    'control.edge': `button${host.part('TurnNavigator.mark')}[data-index]${statusScope},
      span${host.part('HeroShell.previewBadge')}${statusScope},
      ${host.part('QuotePreview.quote')}[data-quote-preview][data-removable]${statusScope} > button[type="button"][aria-label]`,
    'progress.native': nativeProgress,
    'progress.native.track': `${nativeProgress}::-webkit-progress-bar`,
    'progress.native.fill.webkit': `${nativeProgress}::-webkit-progress-value`,
    'progress.native.fill.moz': `${nativeProgress}::-moz-progress-bar`,
    'label.dot-badge': `span${host.part('ToolDetails.badge')}${statusScope}:is([data-tone="success"],[data-tone="info"],[data-tone="warning"],[data-tone="error"])`,
    'status.step': `span${host.part('StateDot.step')}${statusScope}[data-state]`,
    'status.dot': `span${host.part('StateDot.dot')}${statusScope}:is([data-state="done"],[data-state="warning"],[data-state="error"],[data-state="idle"])`,
    'status.done': `${mark}[data-state="done"]`,
    'status.warning': `${mark}[data-state="warning"]`,
    'status.error': `${mark}[data-state="error"]`,
    'status.idle': `${mark}[data-state="idle"]`
  }
  const whaleHostConnection = whaleConnectionBindings(
    `button${connection}${host.part('ConnectionIndicator.warning')}`,
    `${connection}${host.part('ConnectionIndicator.success')}[role="status"]`,
    host.part('ConnectionIndicator.icon')
  )

  const ordinary = `${outsideLocal}${outsideComposer}${outsideNavigation}`
  const enabled = ':not(:disabled):not([aria-disabled="true"])'
  const settings = '[role="dialog"][data-shortcut-modal="settings"]'
  const settingsBody = `${settings} > ${host.part('SettingsRoot.options')}`
  const pluginBody = '[data-plugin-panel] > [data-plugin-body]'
  const pluginBar = '[data-plugin-bar][data-natural]'
  const embeddedMarket = '[data-dsh-market-plugins-tab="true"]:not([data-dsh-market-fullscreen="true"])'
  const pinned = '[data-dshm-stuck="true"]'
  const pluginRow = '[data-slot="main"] [data-plugin-rows] > ul > li[data-plugin-row]'
  const subagentConfig = '[data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] [data-slot="plugins.item"]'
  // 轨道和唯一的直系滑块共同决定开关是否接管。
  const switchThumb = `span${host.part('Switch.thumb')}`
  const switchPair = `${host.part('Switch.switch')}:has(> ${switchThumb}:only-child)`
  const nativeSwitch = `button${switchPair}[role="switch"]:is([aria-checked="false"],[aria-checked="true"])${outsideLocal}${outsidePlugin}`
  // 通用设置既有直挂行，也有分组插槽。分组中的行只匹配各自的插件容器。
  const toolsRow = host.part('DeveloperToolsRow.row')
  const uploadRow = host.part('UploadRow.row')
  const directRow = `:is(${toolsRow},${uploadRow})`
  const generalSwitch = `${settings} :is(
    [data-slot="settings.general.item"] > ${directRow},
    [data-slot="settings.general.group.display.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-general"] > div${toolsRow},
    [data-slot="settings.general.group.data.item"] > [data-slot-item][data-plugin="@deepseek-ai/dsh-client-ui-settings-session-log"] > div${uploadRow}
  ) > ${nativeSwitch}`
  const switchStuds = `:is(${generalSwitch},
  ${settingsBody} ${host.part('ModelsSection.modelReasoningHead')} > ${nativeSwitch},
  ${subagentConfig} ${host.part('SubagentModelSelectionFields.toggleRow')}:has(> ${host.part('SubagentModelSelectionFields.toggleLabel')}) > ${nativeSwitch},
  ${pluginRow} ${nativeSwitch},
  [data-slot="main"] :is([data-plugin-package], [data-plugin-detail]) span${host.part('PluginManagerPage.bundleToggle')} > ${nativeSwitch})`
  const whaleNativeSwitchBindings: SurfaceBindings = {
    'control.palette': nativeSwitch,
    'switch.face': nativeSwitch,
    'switch.face.studs': switchStuds,
    'switch.caption': `${nativeSwitch}::before`,
    'switch.caption.centered': `${generalSwitch}::before`,
    'switch.face.hover': `${nativeSwitch}[aria-checked="false"]:hover:not(:active)${enabled}`,
    'switch.face.pressed': `${nativeSwitch}:active${enabled}`,
    'switch.face.checked': `${nativeSwitch}[aria-checked="true"]`,
    'switch.face.checked.centered': `${generalSwitch}[aria-checked="true"]`,
    'control.focus.inset': `${nativeSwitch}:focus-visible`,
    'control.disabled': `${nativeSwitch}:is(:disabled,[aria-disabled="true"])`
  }
  const modal = `${host.part('Modal.mask')} + ${host.part('Modal.dialog')}`
  const dialogCard = ':is([role="dialog"],[role="alertdialog"])[aria-modal="true"]'

  // 只给相邻的宿主面板按内容识别部位，排除第三方插件容器。
  const modalMask = `[role="presentation"] > [aria-hidden="true"]${host.part('Modal.mask')}`
  const hostStep = `${outsideLocal}${outsidePlugin}`
  const stepPanel = `${modalMask} + ${host.part('Modal.dialog')}`
  // 手动首启聚焦输入框，只有预览版说明要求标题能接收焦点。
  const stepTitle = `> div${host.part('OnboardingModal.content')} > h2`
  const stepBody = `+ div${host.part('OnboardingModal.body')}`
  const onboardingPanel = `:is(${modal}, ${stepPanel})${dialogCard}[aria-label]:not([data-shortcut-modal])${hostStep}:has(
  ${stepTitle} ${stepBody} ${host.part('ModelsSection.editorActions')} > button${host.part('ModelsSection.primaryButton')},
  ${stepTitle}[tabindex="-1"] ${stepBody} > div${host.part('WelcomeNotice.copy')} ~ div${host.part('WelcomeNotice.actions')} > button)`
  const shortcutsPanel = `${dialogCard}[data-shortcut-modal="shortcuts"]`
  const shortcutReference = `${shortcutsPanel}${hostStep}:has(> div > footer > button)`

  // 模型页可直接挂在设置插槽下，也可由宿主包一层。两种结构都用模型页自己的尾槽确认归属。
  const section = `${settings} [data-slot="settings.section"] > div`
  const modelSection = `${section}[data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] > div${host.part('ModelsSection.section')}`
  const models = `:is(${section},${modelSection}):has(> [data-slot="settings.models.footer"])`
  const editorFooter = `div${host.part('ModelsSection.editorActions')}${outsidePlugin}:not(:where([data-slot^="settings.models."] *))`
  const providerRowActions = `${models} > ul > li > div > span${host.part('ModelsSection.rowActions')}`
  const modelSubmit = `${editorFooter} > button${host.part('ModelsSection.primaryButton')}${ordinary}`
  const modelRemove = `${providerRowActions} > button${host.part('ModelsSection.dangerButton')}${ordinary}`
  const modelSecondary = `button${host.part('ModelsSection.secondaryButton')}${ordinary}`
  const modelEdit = `${providerRowActions} > ${modelSecondary}`
  const modelFold = `div${host.part('ModelsSection.editor')} > section${host.part('ModelsSection.fold')} > div${host.part('ModelsSection.foldBody')}`
  const modelAdd = `${models} ${modelFold}:not(:where([data-slot^="settings.models."] *))
  > button${host.part('ModelsSection.addModelButton')}${ordinary}`
  const providerActions = `${models} > div${host.part('ModelsSection.addBlock')} > div${host.part('ModelsSection.addActions')}`
  const providerAdd = `:is(${models},${providerActions}) > button${host.part('ModelsSection.addButton')}${ordinary}`

  // 菜单给下拉键包一层锚点。仅在对应组里放行紧邻主键的菜单操作。
  const createGroup = `[data-testid="task-manager-page"] span${host.part('TaskManagerPage.createGroup')}[role="group"]`
  const addGroup = `[data-plugin-toolbar] > span${host.part('PluginManagerPage.addGroup')}[role="group"]`
  const baseButton = host.part('Button.button')
  const primary = host.part('Button.primary')
  const small = host.part('Button.sm')
  const splitButton = `button${baseButton}${primary}${small}`
  const createStart = `${createGroup} > ${splitButton}${host.part('TaskManagerPage.createPrimary')}`
  const addStart = `${addGroup} > ${splitButton}${host.part('PluginManagerPage.addPrimary')}`
  const pluginAction = `[data-plugin-toolbar] > button${host.part('PluginManagerPage.addButton')}`
  const moreButton = `${splitButton}[aria-label][aria-haspopup="menu"]:is([aria-expanded="false"],[aria-expanded="true"])`
  const createEnd = `${moreButton}${host.part('TaskManagerPage.createMore')}`
  const addEnd = `${moreButton}${host.part('PluginManagerPage.addMore')}`
  const splitEnd = `:is(${createStart} + span > ${createEnd},${addStart} + span > ${addEnd})`
  const splitStart = `:is(${createStart}:has(+ span > ${createEnd}),${addStart}:has(+ span > ${addEnd}))`

  /** 某项排除条件失效时，普通按钮仅在所属区域退让。区域条件绝不用于认领新按钮。 */
  const exclude = (target: string, region: string) => (!host.selector(`:not(${target})`) ? region : target)
  // 推荐卡和任务行都在列表项内带独立说明。缺少类名时仅排除这些列表，保留工具条。
  const recommendation = exclude(host.part('TaskManagerPage.recommendation'), '[data-testid="schedule-recommendations"] *,li > button[aria-describedby]')
  const taskRow = exclude(host.part('TaskManagerPage.row'), 'ul[aria-busy] > li > button,li > button[aria-describedby]')
  const taskExclusion = `[data-testid="task-manager-page"] :is(${recommendation},${taskRow})`
  const zoom = `[data-document-zoom-controls][role="toolbar"] button:is(${host.part('ZoomControls.percent')}[aria-expanded],[aria-label]:has(> svg:only-child))`
  const market = `${host.part('DiscoverSection.toolbar')}[data-discover-toolbar] button${host.part('Button.ghost')}[aria-haspopup="menu"][aria-expanded]`
  const translation = `${host.part('Translation.toolbar')} > button${host.part('Translation.viewToggle')}`
  const inlineAction = `:is(${zoom},
  ${market},
  ${translation})`
  const inlineExclusion = `:is(${exclude(zoom, '[data-document-zoom-controls] *')},${exclude(market, '[data-discover-toolbar] *')},${exclude(translation, '[data-cot-translation] *')})`
  const whaleHostInlineActions = whaleInlineActionBindings(`button${baseButton}${inlineAction}${outsideLocal}${outsidePlugin}`)
  // 会话面板入口内还有隐藏说明与状态层，保留它和相邻图标同样的工具栏尺寸。
  const guideClose = exclude(host.part('PresetGuideDialog.guideClose'), `${dialogCard} button[aria-label]`)
  const reject = host.part('ApprovalPanel.reject')
  const buttonScope = `button${ordinary}:not(${reject})${outsidePlugin}:not([class~="danger"],[role],[aria-pressed],[aria-checked],[data-session-panel-toggle],[data-plugin-row] *,${guideClose},${taskExclusion},${inlineExclusion},:is(button,[role="button"]) *)`
  const mainButton = `:is(${modal},${dialogCard},[data-slot="main"]) ${buttonScope}`
  // 按钮变体与基类同源，图标按钮在挂载时结合子节点与文字识别。

  const sharedButton = `${buttonScope}${baseButton}`
  const primaryButton = `${buttonScope}${baseButton + primary}`
  const compactButton = `${mainButton}${baseButton + small}`
  const ghostPart = baseButton + host.part('Button.ghost')
  const outlinePart = baseButton + host.part('Button.outline')
  const toolbarPart = baseButton + host.part('Button.toolbar')
  const secondary = `${mainButton}:is(${ghostPart},${outlinePart},${toolbarPart})`
  const outline = `${mainButton}${outlinePart}`
  // Menu 用描边 Button 显示当前值。只认带下拉箭头的选值入口，保留普通操作和分拆按钮。
  const menuRoot = `span${host.part('Menu.root')}`
  const valuePart = `${outlinePart}[aria-haspopup="menu"][aria-expanded]`
  const chevron = 'svg[data-icon="dsw-icon-chevron-down-outline-regular"]:last-child'
  const menuSelect = `${menuRoot} > ${buttonScope}${valuePart}:has(> ${chevron})`
  const valueButton = selector(menuSelect)
  // 插件详情把文字启停键标为开关，「更多」则是独立的方形图标键。只认领宿主标题下的操作区。
  const detail = '[data-plugin-panel] [data-plugin-detail] > [data-has-preview] > div > div'
  const detailToggle = `${detail} > button${ordinary}${outsidePlugin}${baseButton}[role="switch"][aria-checked][aria-label]`
  const detailPrimary = detailToggle + primary
  const detailOutline = detailToggle + host.part('Button.outline')
  const detailMore = `${detail} > span > ${menuRoot} > button${ordinary}${outsidePlugin}${valuePart}[aria-label]:has(> svg:only-child)`
  const iconOwner = selector(baseButton)
  const icon = selector(`svg,${host.part('Button.icon')}`)
  const framedIcon = selector(`:is(${splitEnd},${detailMore})`)
  // 两个操作目标需要同时成立。仅撤掉组合外观还会让主键被普通 Button 重新认领。
  const invalidGroups = [
    !selector(`${createStart} + span > ${createEnd}`) && (selector(createGroup) || '[data-testid="task-manager-page"] span[role="group"]'),
    !selector(`${addStart} + span > ${addEnd}`) && (selector(addGroup) || '[data-plugin-toolbar] > span[role="group"]')
  ]
    .filter(Boolean)
    .join(',')
  /** 过滤证据不完整的组合操作，独立按钮沿用自己的范围。 */
  function skipButton(button: Element) {
    return Boolean(invalidGroups && button.closest(invalidGroups)) || Boolean(valueButton && button.matches(valueButton)) || isHostIconButton(button)
  }

  /** :only-child 忽略裸文字。只在唯一子元素是图标时检查其同级文字，不读取布局或把 SVG 的 title 当文案。 */
  function isHostIconButton(button: Element) {
    if (!iconOwner || button.childElementCount !== 1 || !button.matches(iconOwner)) return false
    if (!button.firstElementChild?.matches(icon)) return false
    if ([...button.childNodes].some((node) => node.nodeType === 3 && node.nodeValue?.trim())) return false
    return !framedIcon || !button.matches(framedIcon)
  }

  const documentAction = `${settings} ${host.part('SettingsDocumentAction.action')} > button`
  const modelCancel = `${editorFooter} > ${modelSecondary}`
  const dangerAction = `:is([data-preview-pane] .examples > button${baseButton}.danger)${statusScope}`
  const danger = `${modal} ${primaryButton}${host.part('CustomServers.dangerButton', 'PluginManagerPage.dangerButton')}`
  const uninstall = `${outline}${host.part('PluginManagerPage.danger')}:is([data-plugin-panel] ${host.part('PluginManagerPage.detailActions')} *)`
  const destructiveOutline = `${outline}${host.part('WorkspaceBrowser.deleteAction', 'TaskManagerPage.deleteButton', 'CustomServers.danger')}`
  // 批量清理没有单项任务的提示段。只有单项确认才通过相邻按钮补充识别。
  const taskDialog = `${modal}${dialogCard}${host.part('TaskManagerPage.confirmDialog')}:has(> div${host.part('TaskManagerPage.confirmContent')} p${host.part('TaskManagerPage.confirmPrompt')})`
  const taskActions = `${taskDialog} > ${host.part('Modal.footer')} > div${host.part('TaskManagerPage.confirmActions')}`
  const taskDelete = `${taskActions} > button[data-modal-autofocus]:first-child + ${sharedButton}:last-child`
  // 只在相邻模态框内有归档活动列表时接入。
  const archiveActivity = `ul${host.part('WorkspaceBrowser.archiveActivity')}`
  const archiveCard = `${dialogCard}${host.part('Modal.dialog')}:not([data-shortcut-modal])${outsideLocal}`
  const archiveDialog = `${modalMask} + ${archiveCard}:has(${archiveActivity})`
  const confirmationDialogMask = `${host.part('Modal.mask')}:has(+ ${dialogCard} ${archiveActivity},
  + ${dialogCard}${host.part('TaskManagerPage.confirmDialog')} p${host.part('TaskManagerPage.confirmPrompt')})`
  const confirmationMask = `:is(${confirmationDialogMask}, ${modalMask}:has(+ ${archiveCard} ${archiveActivity}))::after`

  // 宿主适配只在按钮挂入或结构变化时识别形态。悬停、按下、焦点、禁用仍交给 CSS。

  const markedButton = `[${hostButtonAttribute}~="button"]`
  const whaleHostButtons = {
    button: `:where(button):is(${primaryButton},${secondary},${detailPrimary},${detailOutline},${detailMore},${documentAction},${settingsOutlineButton},${settingsSaveButton},
    ${settingsResetButton},${dangerAction},${modelSubmit},${modelCancel},${modelEdit},${modelRemove},${modelAdd},${providerAdd})`,
    compact: `:where(button):is(${compactButton},${documentAction},${settingsResetButton},${modelEdit},${modelRemove},${modelAdd})`,
    primary: `:where(button):is(${primaryButton},${detailPrimary},${modelSubmit},${settingsSaveButton})`,
    outline: `:where(button):is(${outline},${detailOutline},${detailMore},${documentAction},${settingsOutlineButton},${modelAdd},${providerAdd})`,
    toolbar: `${mainButton}${toolbarPart}`,
    danger: `:where(button):is(${danger},${dangerAction},${modelRemove},${destructiveOutline},${taskDelete},${uninstall})`
  }

  // 反馈类别仍是可选标签，不服从文字操作按钮的尺寸与描边。

  const feedbackContent = `:where(div${host.part('Modal.root')}[role="presentation"] > div${host.part('Modal.mask')}[aria-hidden="true"]
  + div${host.part('Modal.dialog')}${host.part('FeedbackDialog.dialog')}[role="dialog"][aria-modal="true"] > div${host.part('Modal.content')})`
  const feedbackButton = `${feedbackContent} > div${host.part('Modal.body')} > div${host.part('FeedbackDialog.categories')}[role="group"] > button${host.part('FeedbackDialog.chip')}[type="button"]${outsidePlugin}`
  const feedbackChip = `${feedbackButton}[aria-pressed]${ordinary}`

  // MenuSurface 由 whale-overlays 绑定实际背板。外壳只管理尺寸、阴影和操作。
  // 两级菜单共用模型插件专属容器。保留直接挂入 body 的入口。

  const modelMenu = `div${host.part('ModelSelect.menu')}[data-menu-material="translucent"]:is([role="group"],[role="menu"])`
  const modelSurface = `:where([data-model-menu])${host.part('MenuSurface.surface')}:is(body > div,body > :where(${modelPortal}) > div)`
  const modelPane = `${modelMenu}:is(${host.part('MenuSurface.surface')}:is(body > div),${modelSurface})`
  const modelTrigger = `[data-composer-card] ${host.part('ModelSelect.root')} > button${host.part('ModelSelect.trigger')}[aria-haspopup="menu"]`
  const modelBindings = whaleModelSelectBindings(
    modelTrigger,
    modelPane,
    (key) => host.part(`ModelSelect.${key}`),
    host.part('MenuSurface.material'),
    'svg[data-icon="dsw-icon-check-outline-regular"]'
  )
  const whaleHostModelSelect: SurfaceBindings = {
    ...modelBindings,
    'popover.plate': `${modelBindings['popover.plate']}, ${modelMenu}${modelSurface} > div[aria-hidden="true"]${host.part('MenuSurface.material')}`
  }
  // 菜单按同一构建配对状态类。仅带勾的 selected 行保留宿主标记。
  const menuItem = (parts: string) => `button:is(${parts})[role="menuitem"]${outsideLocal}`

  const itemClass = host.part('Menu.item')
  const item = menuItem(itemClass)
  const menuDanger = itemClass + host.part('Menu.danger')
  const menuFill = itemClass + host.part('Menu.selectedFill')
  const ordinaryItem = `${item}${enabled}:not(${menuDanger},${menuFill})`
  const openSubmenu = '[aria-haspopup="menu"][aria-expanded="true"]'
  const dangerItem = `${menuItem(menuDanger)}${enabled}`
  const disabled = ':is(:disabled,[aria-disabled="true"])'
  // 菜单保留滚动能力，隐藏轨道并排除共用滚动反馈。
  const menuScrollports = [host.part('Menu.list'), host.part('Menu.submenu'), host.part('Menu.viewport')].join(',')
  const viewport = `:is(${menuScrollports})${outsideLocal}`
  const whaleHostScrollbars = `*:not(:where(.dss-terminal,.dss-terminal *,${menuScrollports}))`
  // 静止时保留全部宿主轨道的占位和透明滑块。已标记滚动区直接取色，未知滚动区依赖滚动或指针命中标记。

  const scrollTargets = [
    `:where([${scrollPortAttribute}])`,
    `${whaleHostScrollbars}:where([data-dss-whale-scrolling])`,
    `${whaleHostScrollbars}:where([data-dss-whale-rail])`
  ]
  const scrollFeedback = (suffix: string) => scrollTargets.map((target) => target + suffix).join(',')
  const scrollThumb = (state: string) => `${whaleHostScrollbars}[${state}]::-webkit-scrollbar-thumb`

  // 设置正文，不跨到设置导航、外观分段、共享 Modal 按钮或系统弹出的 <option>。
  const keyFrame = `${settingsBody} div${host.part('ModelsSection.keyInput')}:has(> input[autocomplete="new-password"])`
  // 搜索框带清空键或图标时只绘制一层外框。任务页另包了一层搜索框，清空键单独保留键盘反馈。
  const taskPage = '[data-testid="task-manager-page"]'
  const taskSearch = `${taskPage} div${host.part('TaskManagerPage.searchField')}`
  // 原生 Input 也用于任务名称、连接器参数和插件来源。未指定 type 的文本输入同样由外框绘制。
  const wrappedInput = `span${host.part('Input.wrap')}:has(> input${host.part('Input.input')}):not(${taskSearch} > span)`
  const fieldDialog = `:is(${modal},${stepPanel})${dialogCard}`
  const searchFields = `:is(
  ${taskSearch}:has(> span > input[type="search"]),
  ${fieldDialog} input${host.part('ModelsSection.candidateSearch')}[type="search"],
  ${shortcutsPanel} [role="search"]${host.part('Reference.searchField')}:has(> input[type="search"]),
  [role="toolbar"]${host.part('TrajectoryToolbar.root')} div${host.part('TrajectoryToolbar.search')}:has(> input${host.part('TrajectoryToolbar.searchInput')}[type="search"])
)${ordinary}${outsidePlugin}`
  const taskDetail = `${taskPage} aside${host.part('TaskManagerPage.detail')}`
  const textFields = `:is(
  ${wrappedInput},
  ${fieldDialog} :is(
    input[data-modal-autofocus]:is(${host.part('WorkspaceBrowser.renameInput')},${host.part('DirectoryBrowser.createInput')}),
    div${host.part('DirectoryBrowser.crumbBar')}:has(> input${host.part('DirectoryBrowser.pathInput')}),
    [role="group"]${host.part('FeedbackDialog.categories')} + textarea${host.part('FeedbackDialog.detail')},
    div${host.part('ModelsSection.keyInput')} > input${host.part('ModelsSection.input')}[autocomplete="new-password"]
  ),
  ${taskDetail} header${host.part('TaskManagerPage.detailHeader')} > input[aria-label],
  ${taskDetail} textarea${host.part('TaskManagerPage.instruction')},
  ${taskDetail} span${host.part('TaskManagerPage.ruleIntervalStepper')}:has(> input[type="number"]),
  form${host.part('Browser.toolbar')} > div${host.part('Browser.addressBox')} > input${host.part('Browser.address')},
  [role="dialog"][data-menu-material] input[role="combobox"]${host.part('Inspector.typeFilterInput')}
)${hostStep}`
  const whaleHostFields: SurfaceBindings = {
    'size.control': `${menuSelect}, :has(> ${menuRoot} > button${valuePart} > ${chevron}) > ${wrappedInput}${ordinary}${outsidePlugin}`,
    'field.select': menuSelect,
    'search.field': searchFields,
    'field.text': textFields,
    'field.disabled': `${textFields}:is(:disabled,:has(> input:disabled)), ${menuSelect}:disabled`,
    'field.invalid': `${textFields}:is([aria-invalid="true"],:has(> input[aria-invalid="true"]))`
  }
  const toggleRow = `${settingsBody} ${host.part('SubagentModelSelectionFields.toggleRow')}:has(> button[role="switch"])${outsideLocal}`
  // 运行限制位于子智能体插件详情。保留设置面板入口，不扩展到其他插件的表单。
  const limitsField = `${subagentConfig} ${host.part('SubagentLimitsFields.limits')} > ${host.part('SubagentLimitsFields.limit')} > ${host.part('fields.field')}`
  const fieldButton = `:is(${settingsBody} ${host.part('fields.field')} button:is(${host.part('fields.helpButton')},${host.part('fields.reset')}),
  ${limitsField} button:is(${host.part('fields.helpButton')},${host.part('fields.reset')}))${ordinary}`
  const depthLabel = `:is(${settingsBody},${subagentConfig}) [role="region"][id="plugin-config-subagent-depth-help"] table th[scope="row"]${outsideLocal}`
  // 账户通知的可选操作区与正文同层，后层卡片只保留外壳。
  const noticeActions = `div${host.part('AccountNotifications.actions')}`
  const accountNotice = `aside[data-front][style*="--notice-depth"][style*="--notice-scale"]:has(
  > [role="status"] + button[aria-label], > [role="status"] + ${noticeActions} + button[aria-label])${outsideLocal}`
  const installOptions = `${modal} ${host.part('PluginManagerPage.optionsRow')}:has(> button[aria-haspopup="dialog"][aria-expanded])`
  const action = `:is(${fieldButton},${toggleRow},${pluginRow})`

  const contextBreakdown = `div[role="dialog"]${host.part('ContextMeter.panel')}:has(> dl${host.part('ContextMeter.rows')} dt > span${host.part('ContextMeter.colorSystem')}) > div${host.part('ContextMeter.bar')}`

  /** 仅绑定静态有证的宿主元素；所用 CSS Module 类属于此版适配器，不是皮肤或公开接口。 */
  const whalePrimitiveBindings: SurfaceBindings = {
    'material.palette': ':scope',
    'host.material.tokens': ':scope',
    'label.reading': ':scope',
    'host.plugins.scrolled': `${pluginBody} > ${pluginBar}[data-scrolled]::before`,
    'host.plugins.market': `${pluginBody} ${embeddedMarket}`,
    'host.plugins.pinned': `${pluginBody} ${embeddedMarket} ${pinned}`,
    'host.plugins.divider': `${pluginBody} ${embeddedMarket} ${pinned}::after`,
    // 市场导航是根的直接子项，分类栏在正文内。下一栏吸顶后撤掉上一栏的分隔线。
    'host.plugins.inner-divider': `${pluginBody}:has(${embeddedMarket} ${pinned}) > ${pluginBar}[data-compact]::after,
    ${pluginBody} ${embeddedMarket}:has(> * ${pinned}) > ${pinned}::after`,
    'host.button.header': `:is(${splitStart},${splitEnd},${pluginAction})${markedButton}`,
    'host.button.split-start': `${splitStart}${markedButton}`,
    'host.button.split-end': `${splitEnd}${markedButton}`,
    'host.button.plugin-label': `:is(${addStart},${pluginAction})${markedButton}`,
    'host.button.detail-more': `${detailMore}${markedButton}`,
    'progress.grid': `${contextBreakdown}, ${nativeProgress}`,
    'progress.breakdown': contextBreakdown,
    'host.switch.thumb': `${nativeSwitch} > ${switchThumb}`,
    'material.elevation': ':scope',
    'typography.prose': ':scope',
    'typography.monospace': `:is(code,pre,kbd,samp)${outsideLocal}`,
    'menu.viewport': viewport,
    'menu.viewport.scrollbar': `${viewport}::-webkit-scrollbar`,
    'menu.item': item,
    'menu.item.edge': item,
    'menu.item.idle': `${ordinaryItem}:not(:hover,:focus-visible,:active,${openSubmenu})`,
    'menu.item.hover': `${ordinaryItem}:is(:hover,${openSubmenu}):not(:active)`,
    'menu.item.pressed': `${item}:active${enabled}:not(${menuDanger})`,
    'menu.item.focus': `${item}:focus-visible`,
    'menu.item.danger': `${dangerItem}, ${dangerItem} > span${host.part('Menu.itemIcon')}`,
    'menu.item.danger.hot': `${dangerItem}:is(:hover,:focus-visible,:active)`,
    'menu.item.disabled': `${item}${disabled},

    ${item}${disabled} > span${host.part('Menu.itemIcon')}`,
    'menu.item.selected.fill': `${menuItem(menuFill)}${enabled}`,
    'menu.item.pointer': `${item}:is(:hover,:active)`,
    ...whaleScrollbarBindings(whaleHostScrollbars),
    'scrollbar.thumb.x': scrollFeedback('::-webkit-scrollbar-thumb:horizontal'),
    'scrollbar.thumb.y': scrollFeedback('::-webkit-scrollbar-thumb:vertical'),
    'host.scrollbar.standard': scrollTargets.join(','),
    'host.scrollbar.scrolling': scrollThumb('data-dss-whale-scrolling'),
    'host.scrollbar.rail-x': scrollThumb('data-dss-whale-rail="x"'),
    'host.scrollbar.rail-y': scrollThumb('data-dss-whale-rail="y"'),
    'account.notice': accountNotice,
    'account.notice.covered': `${accountNotice}[data-front="false"][aria-hidden="true"] > :is([role="status"],${noticeActions},button[aria-label])`,
    'limits.depth-label': depthLabel,
    'limits.depth-value': `${depthLabel} + td`,
    'modal.panel': `${modal}, ${archiveDialog}, ${onboardingPanel}, ${stepPanel}${shortcutReference}`,
    'modal.confirmation': `${taskDialog}, ${modal}${dialogCard}:has(${archiveActivity}), ${archiveDialog}`,
    'modal.content-inset': `${onboardingPanel}, ${shortcutReference}`,
    'modal.plane': `${modal}${dialogCard}:not([data-shortcut-modal])${hostStep}`,
    'modal.shortcut-plane': `${shortcutsPanel}${hostStep}`,
    'host.feedback.selected': `${feedbackChip}[aria-pressed="true"]`,
    'button.disabled': `${feedbackChip}${disabled}`,
    'button.studs': `${feedbackChip}${enabled}, ${feedbackChip}:hover${enabled}`,
    'button.studs.focus': `${feedbackChip}:focus-visible`,
    'credential.frame': keyFrame,
    'credential.field': `${keyFrame} > input[autocomplete="new-password"]`,
    'credential.reveal': `${keyFrame} > button${host.part('ModelsSection.keyToggle')}[aria-pressed]`,
    'form.action': action,
    'form.action.hover': `${action}:hover:not(:active)${enabled}`,
    'form.action.press': `${fieldButton}:active${enabled}`,
    'form.row.idle': `:is(${toggleRow},${installOptions}):not(:hover)`,
    'form.row.corners': `${toggleRow}::before`
  }

  return {
    whaleHostStatus: table(whaleHostStatus),
    whaleHostConnection: table(whaleHostConnection),
    whaleNativeSwitchBindings: table(whaleNativeSwitchBindings),
    whaleHostInlineActions: table(whaleHostInlineActions),

    skipButton,
    confirmationMask: selector(confirmationMask),
    whaleHostButtons: table(whaleHostButtons),
    modelPane: selector(modelPane),
    modelTrigger: selector(modelTrigger),
    whaleHostModelSelect: table(whaleHostModelSelect),
    whaleHostScrollbars: selector(whaleHostScrollbars),
    whaleHostFields: table(whaleHostFields),
    whalePrimitiveBindings: table(whalePrimitiveBindings)
  }
}
