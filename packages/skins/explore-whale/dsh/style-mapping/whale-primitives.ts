import type { SurfaceBindings, SurfaceRule } from '../../../../ui/component-surfaces.ts'
// DSS-Operation-UI/src/material.css · MIT · Copyright (c) 2026 Paper Skin contributors; 2026 Yuu (Akashyc) (DSS-Operation-UI changes).
import { whaleScrollbarBindings } from '../../whale-primitives.ts'
import { whaleConnectionBindings, whaleInlineActionBindings, whaleModelSelectBindings } from '../../whale-surfaces.ts'
import { settingsSaveButton, settingsShortcutButton } from './settings-menu-anchor.ts'

// rc.5 Win 3f85d888：私有变量取自随包 design-platform/base/gradient-shadow-text/scrollbar.css；公开的 14 色只读、不在这里重写。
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
  'specific-sidebar-nav-item-hover': 'hover',
  'alias-interactive-bg-hover': 'hover',
  'alias-interactive-bg-active': 'active',
  'alias-button-primary-fill': 'accent',
  'alias-button-primary-hover': 'button-tint-hover',
  'alias-button-primary-dimmed': 'button-dim',
  'alias-button-info-fill': 'accent',
  'alias-button-info-hover': 'button-tint-hover',
  'alias-label-deep-diving': 'accent-text',
  'alias-label-deep-diving-shimmer': 'shimmer',
  'alias-label-shimmer': 'shimmer',
  'alias-link': 'accent-text',
  'alias-state-business-primary': 'accent',
  'alias-state-business-tertiary': 'selection',
  'alias-interactive-bg-hover-accent': 'hover-accent',
  'focus-ring-color': 'focus',
  'alias-markdown-code-block': 'code-block',
  'alias-markdown-inline-code': 'inline-code',
  'alias-menu-group-header-fill': 'menu-heading',
  'alias-settings-card-fill': 'settings-card',
  'alias-settings-card-stroke': 'settings-stroke',
  'alias-scrollbar-bg-l1': 'scroll-thumb',
  'alias-scrollbar-bg-l2': 'scroll-thumb',
  'alias-scrollbar-hover-l1': 'scroll-hover',
  'alias-scrollbar-hover-l2': 'scroll-hover',
  'alias-toast-bg': 'toast',
  'alias-toast-label': 'toast-text',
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
  // rc.5 在每个元素重新声明派生 elevation；保留菜单等部件自己的 stroke 色，不能从 body 传已求值的整条阴影。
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

const outsideLocal = ':not(:where(.dss-terminal,.dss-terminal *,[class^="dss-"],[class*=" dss-"]))'
const outsideComposer = ':not(:where([data-slot="conversation.composer"] *,[data-composer-card] *))'
const outsideNavigation = ':not(:where(nav *,[data-sidebar-scrollport] *,[data-slot^="sidebar."] *,[role="tablist"] *))'
const outsidePlugin = ':not(:where([data-plugin]:not([data-plugin^="@deepseek-ai/"]) *))'
// 只接管有明确语义的状态。普通徽标和加载环保留各自的样式。
const statusScope = `${outsideLocal}${outsidePlugin}`
const mark = `span:is(._2Bcuda_step,._2Bcuda_dot)${statusScope}`
const connection = `.FJELTW_indicator${statusScope}`
export const whaleHostStatus: SurfaceBindings = {
  'label.tag': `span.FywRda_tag${statusScope}:is([data-tone="success"],[data-tone="info"],[data-tone="warning"],[data-tone="danger"])`,
  'label.dot-badge': `span._1h1PMq_badge${statusScope}:is([data-tone="success"],[data-tone="info"],[data-tone="warning"],[data-tone="error"])`,
  'status.step': `span._2Bcuda_step${statusScope}[data-state]`,
  'status.dot': `span._2Bcuda_dot${statusScope}:is([data-state="done"],[data-state="warning"],[data-state="error"],[data-state="idle"])`,
  'status.done': `${mark}[data-state="done"]`,
  'status.warning': `${mark}[data-state="warning"]`,
  'status.error': `${mark}[data-state="error"]`,
  'status.idle': `${mark}[data-state="idle"]`
}
export const whaleHostConnection = whaleConnectionBindings(`button${connection}.FJELTW_warning`, `${connection}.FJELTW_success[role="status"]`, '.FJELTW_icon')

const ordinary = `${outsideLocal}${outsideComposer}${outsideNavigation}`
const enabled = ':not(:disabled):not([aria-disabled="true"])'
const settings = '[role="dialog"][data-shortcut-modal="settings"]'
const settingsBody = `${settings} > [class*="_options"]`
const pluginBody = '[data-plugin-panel] > [data-plugin-body]'
const pluginBar = '[data-plugin-bar][data-natural]'
const embeddedMarket = '[data-dsh-market-plugins-tab="true"]:not([data-dsh-market-fullscreen="true"])'
const pinned = '[data-dshm-stuck="true"]'
const pluginRow = '[data-slot="main"] [data-plugin-rows] > ul > li[data-plugin-row]'
const subagentConfig = '[data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] [data-slot="plugins.item"]'
// Windows 0.2.2-rc.5 与 0.3.0-rc.1 的开关和直系滑块按构建配对。团队模式仍可用 ::after 扩展点击区。
const switchThumb = 'span:is(._thumb_1ik0f_33,.PoE2lq_thumb)'
const switchPair = ':is(._switch_1ik0f_5:has(> span._thumb_1ik0f_33:only-child),.PoE2lq_switch:has(> span.PoE2lq_thumb:only-child))'
const nativeSwitch = `button${switchPair}[role="switch"]:is([aria-checked="false"],[aria-checked="true"])${outsideLocal}${outsidePlugin}`
// list 槽不包装单项 ID；四个行 class 分别来自 Windows 随包与 rc.5 npm 的这两个 Client。
const generalSwitch = `${settings} [data-slot="settings.general.item"] > :is(.uYSObG_row,.jxYm2G_row,.Pt1bsG_row,.gi5gtW_row) > ${nativeSwitch}`
const switchStuds = `:is(${generalSwitch},
  ${settingsBody} [class*="_modelReasoningHead_"] > ${nativeSwitch},
  ${subagentConfig} [class*="_toggleRow_"]:has(> [class*="_toggleLabel_"]) > ${nativeSwitch},
  ${pluginRow} ${nativeSwitch},
  [data-slot="main"] :is([data-plugin-package], [data-plugin-detail]) span:is([class*="_bundleToggle_"],.V7pFBG_bundleToggle) > ${nativeSwitch})`
export const whaleNativeSwitchBindings: SurfaceBindings = {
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
const modal = '._mask_1ytzq_18 + ._dialog_1ytzq_33'
const dialogCard = ':is([role="dialog"],[role="alertdialog"])[aria-modal="true"]'

// 动态 Client 的模型类用「hash_部位」，同版的 Windows 与 npm 哈希也不同。用模型页独有的尾槽锁定部位。
const modelPart = (part: string) => `:is([class*="_${part}_"],[class$="_${part}"],[class*="_${part} "])`
// 0.3.0-rc.1 的遮罩和面板改用哈希前缀。只给相邻的宿主面板按内容识别部位，排除第三方插件容器。
const modalMask = `[role="presentation"] > [aria-hidden="true"]${modelPart('mask')}`
const hostStep = `${outsideLocal}${outsidePlugin}`
const stepPanel = `${modalMask} + ${modelPart('dialog')}`
// 手动首启聚焦输入框，只有预览版说明要求标题能接收焦点。
const stepTitle = `> div${modelPart('content')} > h2`
const stepBody = `+ div${modelPart('body')}`
const onboardingPanel = `:is(${modal}, ${stepPanel})${dialogCard}[aria-label]:not([data-shortcut-modal])${hostStep}:has(
  ${stepTitle} ${stepBody} ${modelPart('editorActions')} > button${modelPart('primaryButton')},
  ${stepTitle}[tabindex="-1"] ${stepBody} > div${modelPart('copy')} ~ div${modelPart('actions')} > button)`
const shortcutsPanel = `${dialogCard}[data-shortcut-modal="shortcuts"]`
const shortcutReference = `${shortcutsPanel}${hostStep}:has(> div > footer > button)`

// 模型页可直接挂在设置插槽下，也可由宿主包一层。两种结构都用模型页自己的尾槽确认归属。
const section = `${settings} [data-slot="settings.section"] > div`
const modelSection = `${section}[data-plugin="@deepseek-ai/dsh-client-ui-settings-models"] > div${modelPart('section')}`
const models = `:is(${section},${modelSection}):has(> [data-slot="settings.models.footer"])`
const editorFooter = `${models} div${modelPart('editorActions')}:not(:where([data-slot^="settings.models."] *))`
const providerRowActions = `${models} > ul > li > div > span${modelPart('rowActions')}`
const modelSubmit = `${editorFooter} > button${modelPart('primaryButton')}${ordinary}`
const modelRemove = `${providerRowActions} > button${modelPart('dangerButton')}${ordinary}`
const modelSecondary = `button${modelPart('secondaryButton')}${ordinary}`
const modelEdit = `${providerRowActions} > ${modelSecondary}`
const modelFold = `div${modelPart('editor')} > section${modelPart('fold')} > div${modelPart('foldBody')}`
const modelAdd = `${models} :is(${modelPart('modelCatalog')},${modelFold}):not(:where([data-slot^="settings.models."] *))
  > button${modelPart('addModelButton')}${ordinary}`
const providerActions = `${models} > div${modelPart('addBlock')} > div${modelPart('addActions')}`
const providerAdd = `:is(${models},${providerActions}) > button${modelPart('addButton')}${ordinary}`

// 0.3.0-rc.1 的 Menu 给下拉键包一层锚点。仅在对应组里放行紧邻主键的菜单操作。
const createGroup = '[data-testid="task-manager-page"] span.olCj9W_createGroup[role="group"]'
const addGroup = '[data-plugin-toolbar] > span.V7pFBG_addGroup[role="group"]'
const splitButton = 'button.O0EOaW_button.O0EOaW_primary.O0EOaW_sm'
const createStart = `${createGroup} > ${splitButton}.olCj9W_createPrimary`
const addStart = `${addGroup} > ${splitButton}.V7pFBG_addPrimary`
const pluginAction = '[data-plugin-toolbar] > button.V7pFBG_addButton'
const moreButton = `${splitButton}[aria-label][aria-haspopup="menu"]:is([aria-expanded="false"],[aria-expanded="true"])`
const createEnd = `${moreButton}.olCj9W_createMore`
const addEnd = `${moreButton}.V7pFBG_addMore`
const splitEnd = `:is(${createStart} + span > ${createEnd},${addStart} + span > ${addEnd})`
const splitStart = `:is(${createStart}:has(+ span > ${createEnd}),${addStart}:has(+ span > ${addEnd}))`

// 自动化任务用次要按钮承载整张推荐卡和任务行，图标、说明与时间共同决定高度。
const taskItem = '[data-testid="task-manager-page"] :is(.olCj9W_recommendation,.olCj9W_row)'
const inlineAction = `:is([data-document-zoom-controls][role="toolbar"] button._7W63OG_percent[aria-expanded],
  .m2i3Fa_toolbar[data-discover-toolbar] button.O0EOaW_ghost[aria-haspopup="menu"][aria-expanded],
  .iy1EbG_toolbar > button.iy1EbG_viewToggle)`
export const whaleHostInlineActions = whaleInlineActionBindings(`button.O0EOaW_button${inlineAction}${outsideLocal}${outsidePlugin}`)
// 会话面板入口内还有隐藏说明与状态层，保留它和相邻图标同样的工具栏尺寸。
const buttonScope = `button${ordinary}${outsidePlugin}:not([role],[aria-checked],[data-session-panel-toggle],[data-plugin-row] *,[class*="_guideClose"],${taskItem},${inlineAction},:is(button,[role="button"]) *)`
const mainButton = `:is(${modal},${dialogCard},[data-slot="main"]) ${buttonScope}`
// 两个构建的共用 Button 各自配对基类与变体，纯图标由挂载时的节点检查排除。
const buttonPart = (rc5: string, rc1: string) => `:is(._button_1ulci_2${rc5},.O0EOaW_button${rc1})`
const sharedButton = `${buttonScope}${buttonPart('', '')}`
const primaryButton = `${buttonScope}${buttonPart('._primary_1ulci_36', '.O0EOaW_primary')}`
const compactButton = `${mainButton}${buttonPart('[class*="_sm_1ulci_"]', '.O0EOaW_sm')}`
const ghostPart = buttonPart('[class*="_ghost_1ulci_"]', '.O0EOaW_ghost')
const outlinePart = buttonPart('[class*="_outline_1ulci_"]', '.O0EOaW_outline')
const toolbarPart = buttonPart('[class*="_toolbar_1ulci_"]', '.O0EOaW_toolbar')
const secondary = `${mainButton}:is(${ghostPart},${outlinePart},${toolbarPart})`
const outline = `${mainButton}${outlinePart}`

/** :only-child 忽略裸文字。只在唯一子元素是图标时检查其同级文字，不读取布局或把 SVG 的 title 当文案。 */
export function isHostIconButton(button: Element) {
  if (button.childElementCount !== 1 || !button.matches('._button_1ulci_2,.O0EOaW_button')) return false
  if (!button.firstElementChild?.matches('svg,[class*="_icon_1ulci_"],.O0EOaW_icon')) return false
  if ([...button.childNodes].some((node) => node.nodeType === 3 && node.nodeValue?.trim())) return false
  return !button.matches(splitEnd)
}

const documentAction = `${settings} .yHUiNq_action > button`
const modelCancel = `${editorFooter} > ${modelSecondary}`
const danger = `${modal} ${primaryButton}[class*="_dangerButton"]`
const uninstall = `${outline}.V7pFBG_danger:is([data-plugin-panel] .V7pFBG_detailActions *)`
const archive = `${outline}${modelPart('deleteAction')}`
// 只识别单项任务确认框。保留规则页的取消、保存和任务管理页的批量清理语义。
const taskDialog = `${modal}${dialogCard}${modelPart('confirmDialog')}:has(> div${modelPart('confirmContent')} p:is(${modelPart('confirmPrompt')},${modelPart('confirmTitle')}))`
const taskActions = `${taskDialog} > ${modelPart('footer')} > div${modelPart('confirmActions')}`
const taskDelete = `${taskActions} > ${sharedButton}${modelPart('deleteButton')},
  ${taskActions} > button[data-modal-autofocus]:first-child + ${sharedButton}:last-child`
// 只在相邻模态框内有归档活动列表时接入。
const archiveActivity = `ul${modelPart('archiveActivity')}`
const archiveCard = `${dialogCard}${modelPart('dialog')}:not([data-shortcut-modal])${outsideLocal}`
const archiveDialog = `${modalMask} + ${archiveCard}:has(${archiveActivity})`
const rc5ConfirmationMask = `._mask_1ytzq_18:has(+ ${dialogCard} ${archiveActivity},
  + ${dialogCard}${modelPart('confirmDialog')} p:is(${modelPart('confirmPrompt')},${modelPart('confirmTitle')}))`
export const confirmationMask = `:is(${rc5ConfirmationMask}, ${modalMask}:has(+ ${archiveCard} ${archiveActivity}))::after`

// 宿主适配只在按钮挂入或结构变化时识别形态。悬停、按下、焦点、禁用仍交给 CSS。
export const hostButtonAttribute = 'data-dss-whale-host-button'
const markedButton = `[${hostButtonAttribute}~="button"]`
export const whaleHostButtons = {
  button: `:where(button):is(${primaryButton},${secondary},${documentAction},${settingsShortcutButton},${settingsSaveButton},
    ${modelSubmit},${modelCancel},${modelEdit},${modelRemove},${modelAdd},${providerAdd})`,
  compact: `:where(button):is(${compactButton},${documentAction},${modelEdit},${modelRemove},${modelAdd})`,
  primary: `:where(button):is(${primaryButton},${modelSubmit},${settingsSaveButton})`,
  outline: `:where(button):is(${outline},${documentAction},${settingsShortcutButton},${modelAdd},${providerAdd})`,
  toolbar: `${mainButton}${toolbarPart}`,
  danger: `:where(button):is(${danger},${modelRemove},${archive},${taskDelete},${uninstall})`
}

// 反馈类别仍是可选标签，不服从文字操作按钮的尺寸与描边。
const rc5FeedbackChip = `${modal} ._body_1ytzq_99 > [role="group"][class*="_categories_"] > button[class*="_chip_"]`
// rc.2 由通用弹窗承载反馈正文。外壳只约束结构，避免提高旧分支的选择器权重。
const rc2FeedbackContent = `:where(div.YND1Ca_root[role="presentation"] > div.YND1Ca_mask[aria-hidden="true"]
  + div.YND1Ca_dialog.cS6V_W_dialog[role="dialog"][aria-modal="true"] > div.YND1Ca_content)`
const rc2FeedbackChip = `${rc2FeedbackContent} > div.YND1Ca_body > div.cS6V_W_categories[role="group"] > button.cS6V_W_chip[type="button"]${outsidePlugin}`
const feedbackChip = `:is(${rc5FeedbackChip},${rc2FeedbackChip})[aria-pressed]${ordinary}`

// MenuSurface 由 whale-overlays 绑定实际背板。外壳只管理尺寸、阴影和操作。
// 0.3.0-rc.1 的两级菜单共用模型插件专属容器。保留直接挂入 body 的入口。
export const modelPortal = 'div[data-document-portal][data-plugin="@deepseek-ai/dsh-client-ui-model-selection"]'
const modelMenu = 'div._9r0rkG_menu[data-menu-material="translucent"]:is([role="group"],[role="menu"])'
const modelSurface = `:where([data-model-menu])${modelPart('surface')}:is(body > div,body > :where(${modelPortal}) > div)`
export const modelPane = `${modelMenu}:is(._surface_1w4el_1:is(body > div),${modelSurface})`
export const modelTrigger = '[data-composer-card] ._9r0rkG_root > button._9r0rkG_trigger[aria-haspopup="menu"]'
const modelBindings = whaleModelSelectBindings(modelTrigger, modelPane, '_9r0rkG_', '_material_1w4el_21', 'svg[data-icon="dsw-icon-check-outline-regular"]')
export const whaleHostModelSelect: SurfaceBindings = {
  ...modelBindings,
  'popover.plate': `${modelBindings['popover.plate']}, ${modelMenu}${modelSurface} > div[aria-hidden="true"]${modelPart('material')}`
}
// 两版共用菜单按构建配对状态类。仅带勾的 selected 行保留宿主标记。
const menuItem = (parts: string) => `button:is(${parts})[role="menuitem"]${outsideLocal}`
const rc5Item = '._item_70kcw_173'
const rc2Item = '.i9XceG_item'
const item = menuItem(`${rc5Item},${rc2Item}`)
const menuDanger = `${rc5Item}._danger_70kcw_318,${rc2Item}.i9XceG_danger`
const menuFill = `${rc5Item}._selectedFill_70kcw_313,${rc2Item}.i9XceG_selectedFill`
const ordinaryItem = `${item}${enabled}:not(${menuDanger},${menuFill})`
const openSubmenu = '[aria-haspopup="menu"][aria-expanded="true"]'
const dangerItem = `${menuItem(menuDanger)}${enabled}`
const disabled = ':is(:disabled,[aria-disabled="true"])'
// 菜单保留滚动能力，隐藏轨道并排除共用滚动反馈。
const menuScrollports = '._list_70kcw_7,._submenu_70kcw_8,._viewport_70kcw_19,.i9XceG_list,.i9XceG_submenu,.i9XceG_viewport'
const viewport = `:is(${menuScrollports})${outsideLocal}`
export const whaleHostScrollbars = `*:not(:where(.dss-terminal,.dss-terminal *,${menuScrollports}))`
// 静止时保留全部宿主轨道的占位和透明滑块。已标记滚动区直接取色，未知滚动区依赖滚动或指针命中标记。
export const scrollPortAttribute = 'data-dss-whale-scrollport'
const scrollTargets = [
  `:where([${scrollPortAttribute}])`,
  `${whaleHostScrollbars}:where([data-dss-whale-scrolling])`,
  `${whaleHostScrollbars}:where([data-dss-whale-rail])`
]
const scrollFeedback = (suffix: string) => scrollTargets.map((target) => target + suffix).join(',')
const scrollThumb = (state: string) => `${whaleHostScrollbars}[${state}]::-webkit-scrollbar-thumb`

// 设置正文，不跨到设置导航、外观分段、共享 Modal 按钮或系统弹出的 <option>。
const keyFrame = `${settingsBody} div[class*="_keyInput"]:has(> input[autocomplete="new-password"])`
// 搜索框带清空键或图标时只绘制一层外框。任务页另包了一层搜索框，清空键单独保留键盘反馈。
const taskPage = '[data-testid="task-manager-page"]'
const taskSearch = `${taskPage} div${modelPart('searchField')}`
// 原生 Input 也用于任务名称、连接器参数和插件来源。未指定 type 的文本输入同样由外框绘制。
const wrappedInput = `span:is(.dqzJAG_wrap,._wrap_14sgc_1):has(> input${modelPart('input')}):not(${taskSearch} > span)`
const fieldDialog = `:is(${modal},${stepPanel})${dialogCard}`
const searchFields = `:is(
  ${taskSearch}:has(> span > input[type="search"]),
  ${fieldDialog} input${modelPart('candidateSearch')}[type="search"],
  ${shortcutsPanel} [role="search"]${modelPart('searchField')}:has(> input[type="search"]),
  [role="toolbar"]${modelPart('root')} div${modelPart('search')}:has(> input${modelPart('searchInput')}[type="search"])
)${ordinary}${outsidePlugin}`
const taskDetail = `${taskPage} aside${modelPart('detail')}`
const textFields = `:is(
  ${wrappedInput},
  ${fieldDialog} :is(
    input[data-modal-autofocus]:is(${modelPart('renameInput')},${modelPart('createInput')}),
    div${modelPart('crumbBar')}:has(> input${modelPart('pathInput')}),
    [role="group"]${modelPart('categories')} + textarea${modelPart('detail')},
    div${modelPart('keyInput')} > input${modelPart('input')}[autocomplete="new-password"]
  ),
  ${taskDetail} header${modelPart('detailHeader')} > input[aria-label],
  ${taskDetail} textarea${modelPart('instruction')},
  ${taskDetail} span${modelPart('ruleIntervalStepper')}:has(> input[type="number"]),
  form${modelPart('toolbar')} > div${modelPart('addressBox')} > input${modelPart('address')},
  [role="dialog"][data-menu-material] input[role="combobox"]${modelPart('typeFilterInput')}
)${hostStep}`
export const whaleHostFields: SurfaceBindings = {
  'search.field': searchFields,
  'field.text': textFields,
  'field.disabled': `${textFields}:is(:disabled,:has(> input:disabled))`,
  'field.invalid': `${textFields}:is([aria-invalid="true"],:has(> input[aria-invalid="true"]))`
}
const toggleRow = `${settingsBody} [class*="_toggleRow"]:has(> button[role="switch"])${outsideLocal}`
// 0.3.0-rc.1 将运行限制放在子智能体插件详情。保留设置面板入口，不扩展到其他插件的表单。
const limitsField = `${subagentConfig} ${modelPart('limits')} > ${modelPart('limit')} > ${modelPart('field')}`
const fieldButton = `:is(${settingsBody} ._field_181ew_3 button:is(._helpButton_181ew_41,._reset_181ew_94),
  ${limitsField} button:is(${modelPart('helpButton')},${modelPart('reset')}))${ordinary}`
const depthLabel = `:is(${settingsBody},${subagentConfig}) [role="region"][id="plugin-config-subagent-depth-help"] table th[scope="row"]${outsideLocal}`
// 账户通知的可选操作区与正文同层，后层卡片只保留外壳。
const noticeActions = `div${modelPart('actions')}`
const accountNotice = `aside[data-front][style*="--notice-depth"][style*="--notice-scale"]:has(
  > [role="status"] + button[aria-label], > [role="status"] + ${noticeActions} + button[aria-label])${outsideLocal}`
const installOptions = `${modal} [class*="_optionsRow"]:has(> button[aria-haspopup="dialog"][aria-expanded])`
const action = `:is(${fieldButton},${toggleRow},${pluginRow})`

const contextBreakdown = `div[role="dialog"]${modelPart('panel')}:has(> dl${modelPart('rows')} dt > span${modelPart('colorSystem')}) > div${modelPart('bar')}`
const fileProgress = `div[title]${modelPart('card')} > span[aria-hidden="true"]${modelPart('progressTrack')}:has(> span${modelPart('progressBar')})`
const preparationProgress = `section[data-speech-provider] [data-step][data-step-state] progress[value][max]${modelPart('progress')}`

/** 仅绑定静态有证的宿主元素；所用 CSS Module 类属于此版适配器，不是皮肤或公开接口。 */
export const whalePrimitiveBindings: SurfaceBindings = {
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
  'progress.grid': `${contextBreakdown}, ${fileProgress}, ${preparationProgress}`,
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
  'menu.item.danger': dangerItem,
  'menu.item.danger.hot': `${dangerItem}:is(:hover,:focus-visible,:active)`,
  'menu.item.disabled': `${item}${disabled},
    ${menuItem(rc5Item)}${disabled} > span._itemIcon_70kcw_233,
    ${menuItem(rc2Item)}${disabled} > span.i9XceG_itemIcon`,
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
  'modal.plane': `${modal}:not([data-shortcut-modal]), [role="presentation"] > [aria-hidden="true"] + ${dialogCard}:not([data-shortcut-modal])`,
  'modal.shortcut-plane': shortcutsPanel,
  'host.feedback.selected': `${feedbackChip}[aria-pressed="true"]`,
  'button.disabled': `${feedbackChip}${disabled}`,
  'button.studs': `${feedbackChip}${enabled}, ${feedbackChip}:hover${enabled}`,
  'button.studs.focus': `${feedbackChip}:focus-visible`,
  'credential.frame': keyFrame,
  'credential.field': `${keyFrame} > input[autocomplete="new-password"]`,
  'credential.reveal': `${keyFrame} > button[class*="_keyToggle"][aria-pressed]`,
  'form.action': action,
  'form.action.hover': `${action}:hover:not(:active)${enabled}`,
  'form.action.press': `${fieldButton}:active${enabled}`,
  'form.row.idle': `:is(${toggleRow},${installOptions}):not(:hover)`,
  'form.row.corners': `${toggleRow}::before`
}

export { mountWhaleScrollbars } from '../../motion/scrollbars.ts'
