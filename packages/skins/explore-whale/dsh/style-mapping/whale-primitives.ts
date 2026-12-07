import type { SurfaceBindings, SurfaceRule } from '../../../../ui/component-surfaces.ts'
// DSS-Operation-UI/src/material.css · MIT · Copyright (c) 2026 Paper Skin contributors; 2026 Yuu (Akashyc) (DSS-Operation-UI changes).
import { whaleScrollbarBindings } from '../../whale-primitives.ts'
import { whaleModelSelectBindings } from '../../whale-surfaces.ts'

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

/** 只给宿主适配层：DSH 私有词元、公开颜色的只读别名、本地描边重绑；与皮肤层随同一 style 撤下。 */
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
  { part: 'host.material.tokens', when: 'dark', css: '--dsw-alias-label-tertiary:var(--dss-whale-tertiary);' },
  { part: 'host.switch.thumb', css: 'display:none;' },
  { part: 'host.scrollbar.inset', css: '--dss-whale-scroll-track-inset:2px;--dss-whale-scroll-idle:70%;' },
  // rc.5 在每个元素重新声明派生 elevation；保留菜单等部件自己的 stroke 色，不能从 body 传已求值的整条阴影。
  {
    part: 'material.elevation',
    css: `--dss-whale-local-stroke-ink:var(--dsw-elevation-stroke-color);
    --dsw-elevation-stroke:var(--dss-whale-elevation-stroke); --dsw-elevation-panel:var(--dss-whale-elevation-panel);
    --dsw-elevation-prominent:var(--dss-whale-elevation-prominent); --dsw-elevation-soft:var(--dss-whale-elevation-soft);`
  },
  {
    part: 'button.primary.outline',
    css: `--dss-whale-button-width:var(--dsh-hairline-width,.5px);
    --dss-whale-button-edge:var(--dsh-button-outline-color,var(--dsw-alias-border-l3));`
  }
]

const outsideLocal = ':not(:where(.dss-terminal,.dss-terminal *,[class^="dss-"],[class*=" dss-"]))'
const outsideComposer = ':not(:where([data-slot="conversation.composer"] *,[data-composer-card] *))'
const outsideNavigation = ':not(:where(nav *,[data-sidebar-scrollport] *,[data-slot^="sidebar."] *,[role="tablist"] *))'
const ordinary = `${outsideLocal}${outsideComposer}${outsideNavigation}`
const enabled = ':not(:disabled):not([aria-disabled="true"])'
const settings = '[role="dialog"][data-shortcut-modal="settings"]'
const settingsBody = `${settings} > [class*="_options"]`
const pluginRow = '[data-slot="main"] [data-plugin-rows] > ul > li[data-plugin-row]'
// rc.5 共用 Switch（1ik0f）：不占用 ::after，团队模式用它把宿主点击区延伸至整行。
const switchThumb = 'span._thumb_1ik0f_33'
const nativeSwitch = `button._switch_1ik0f_5[role="switch"]:is([aria-checked="false"],[aria-checked="true"]):has(> ${switchThumb})${outsideLocal}`
// list 槽不包装单项 ID；四个行 class 分别来自 Windows 随包与 rc.5 npm 的这两个 Client。
const generalSwitch = `${settings} [data-slot="settings.general.item"] > :is(.uYSObG_row,.jxYm2G_row,.Pt1bsG_row,.gi5gtW_row) > ${nativeSwitch}`
const switchStuds = `:is(${generalSwitch},
  ${settingsBody} [class*="_modelReasoningHead_"] > ${nativeSwitch},
  [data-slot="main"] [data-plugin-item-detail="subagent"] [data-plugin-config] [data-slot="plugins.item"]
    [class*="_toggleRow_"]:has(> [class*="_toggleLabel_"]) > ${nativeSwitch},
  ${pluginRow} ${nativeSwitch},
  [data-slot="main"] :is([data-plugin-package], [data-plugin-detail]) span[class*="_bundleToggle_"] > ${nativeSwitch})`
export const whaleNativeSwitchBindings: SurfaceBindings = {
  'control.palette': nativeSwitch,
  'switch.face': nativeSwitch,
  'switch.face.studs': switchStuds,
  'switch.caption': `${nativeSwitch}::before`,
  'switch.caption.centered': `${generalSwitch}::before`,
  'switch.face.hover': `${nativeSwitch}[aria-checked="false"]:hover${enabled}`,
  'switch.face.checked': `${nativeSwitch}[aria-checked="true"]`,
  'switch.face.checked.centered': `${generalSwitch}[aria-checked="true"]`,
  'control.focus': `${nativeSwitch}:focus-visible`,
  'control.disabled': `${nativeSwitch}:is(:disabled,[aria-disabled="true"])`
}
const modal = '._mask_1ytzq_18 + ._dialog_1ytzq_33'
const dialogCard = ':is([role="dialog"],[role="alertdialog"])[aria-modal="true"]'
const lightboxImage = '[role="dialog"][aria-modal="true"] > div > [aria-hidden="true"] + img:has(+ button[aria-label])'

// 动态 Client 的模型类用「hash_部位」，同版的 Windows 与 npm 哈希也不同。用模型页独有的尾槽锁定部位。
const modelPart = (part: string) => `:is([class*="_${part}_"],[class$="_${part}"],[class*="_${part} "])`
const models = `${settings} [data-slot="settings.section"] > div:has(> [data-slot="settings.models.footer"])`
const editorFooter = `${models} div${modelPart('editorActions')}:not(:where([data-slot^="settings.models."] *))`
const providerRowActions = `${models} > ul > li > div > span${modelPart('rowActions')}`
const modelSubmit = `${editorFooter} > button${modelPart('primaryButton')}${ordinary}`
const modelRemove = `${providerRowActions} > button${modelPart('dangerButton')}${ordinary}`
const modelSecondary = `button${modelPart('secondaryButton')}${ordinary}`
const modelButtonStuds = `:is(${modelSubmit},${editorFooter} > ${modelSecondary},${providerRowActions} > ${modelSecondary},${modelRemove})`

// 1ulci（主包 Button）及 FeedbackDialog 中有真实状态的用点。不能选全体 [aria-pressed]。
const primaryButton = 'button._button_1ulci_2._primary_1ulci_36'
const primary = `:is(${primaryButton},
  ${modal} [role="group"][class*="_categories"] > button[class*="_chipActive"][aria-pressed="true"])${ordinary}`
const danger = `${modal} ${primaryButton}[class*="_dangerButton"]${ordinary}`

// 只给有源码证据的文字面加钉；共用 Button class 不是第一方或文字按钮的证明。
const feedbackCategories = '[role="group"][class*="_categories_"]'
const feedbackButtonStuds = `:is(${modal} ._body_1ytzq_99 > ${feedbackCategories} > button[class*="_chip_"][aria-pressed],
  ${modal}:has(._body_1ytzq_99 > ${feedbackCategories}) ._footer_1ytzq_141 > ${primaryButton}[class*="_submit_"])${ordinary}`

// Menu / MenuSurface (70kcw, 1w4el)：独立打开的 portal 也在 body 作用域内；不推测其触发者，不挪 Darwin 的独立背板。
const menu = `._surface_1w4el_1[data-menu-material]:not(._9r0rkG_menu)${outsideLocal}`
// rc.5 ModelSelect portals directly to body, separately from MenuSurface's Darwin backing.
const modelPane = 'div._surface_1w4el_1._9r0rkG_menu[data-menu-material="translucent"]:is(body > div):is([role="group"],[role="menu"])'
export const whaleHostModelSelect = whaleModelSelectBindings(
  '[data-composer-card] ._9r0rkG_root > button._9r0rkG_trigger[aria-haspopup="menu"]',
  modelPane,
  '_9r0rkG_',
  '_material_1w4el_21',
  'svg[data-icon="dsw-icon-check-outline-regular"]'
)
const item = `button._item_70kcw_173[role="menuitem"]${outsideLocal}`
const hotItem = `${item}:hover${enabled}`
const viewport = `:is(._list_70kcw_7,._submenu_70kcw_8,._viewport_70kcw_19)${outsideLocal}`
// ChatView 的内滚动口只在独立挂载时持有 overflow；嵌入时由 conversation-scroll 接管。
export const whaleHostScrollbars = `:is([data-conversation-scroll], :is([class$="_scroll"],[class*="_scroll_"]):has(> [data-chat-flow]):not([data-conversation-scroll] *),
  [data-step-process]:not([data-group-expanded-mode]) > [data-step-process-body]:not([hidden]),
  ${modelPane} > ._9r0rkG_groups.scrollable, [data-context-injection-body], [data-input-scroll], [data-question-scroll], [data-approval-scroll],
  [data-document-zoom-scrollport], [data-textpreview-body], [data-trajectory-scroll], ${settingsBody},
  [data-sidebar-list-area], [data-files-body], ._4EiRdG_rules, [data-plugin-body], [data-install-registry],
  .V7pFBG_installContent, .V7pFBG_wizardScroll, pre.V7pFBG_updateOutput,
  .olCj9W_pageScroll, .olCj9W_detailScroll, .olCj9W_confirmContent, .LyoXsq_sourcePanel[role="tabpanel"])${outsideLocal}`

// 设置正文，不跨到设置导航、外观分段、共享 Modal 按钮或系统弹出的 <option>。
const keyFrame = `${settingsBody} div[class*="_keyInput"]:has(> input[autocomplete="new-password"])`
const toggleRow = `${settingsBody} [class*="_toggleRow"]:has(> button[role="switch"])${outsideLocal}`
const fieldButton = `:is(${settingsBody} ._field_181ew_3 button:is(._helpButton_181ew_41,._reset_181ew_94),
  ${settingsBody} [class*="_editorActions"] > button, ${settingsBody} [class*="_rowActions"] > button)${ordinary}`
const installOptions = `${modal} [class*="_optionsRow"]:has(> button[aria-haspopup="dialog"][aria-expanded])`
const action = `:is(${fieldButton},${toggleRow},${pluginRow})`
const mainButton =
  `[data-slot="main"] button._button_1ulci_2${ordinary}:not([aria-checked]):not([role="switch"]):not([data-plugin-row] *)` +
  `:not(:is(button,[role="button"]) *):not(:where(${feedbackButtonStuds},${modelButtonStuds}))`

const contextBreakdown = `div[role="dialog"]${modelPart('panel')}:has(> dl${modelPart('rows')} dt > span${modelPart('colorSystem')}) > div${modelPart('bar')}`
const fileProgress = `div[title]${modelPart('card')} > span[aria-hidden="true"]${modelPart('progressTrack')}:has(> span${modelPart('progressBar')})`
const preparationProgress = `section[data-speech-provider] [data-step][data-step-state] progress[value][max]${modelPart('progress')}`

/** 仅绑定静态有证的宿主元素；所用 CSS Module 类属于此版适配器，不是皮肤或公开接口。 */
export const whalePrimitiveBindings: SurfaceBindings = {
  'material.palette': ':scope',
  'host.material.tokens': ':scope',
  'progress.grid': `${contextBreakdown}, ${fileProgress}, ${preparationProgress}`,
  'progress.breakdown': contextBreakdown,
  'host.switch.thumb': `${nativeSwitch} > ${switchThumb}`,
  'material.elevation': ':scope',
  'typography.prose': ':scope',
  'typography.monospace': `:is(code,pre,kbd,samp)${outsideLocal}`,
  'menu.surface': menu,
  'menu.viewport': viewport,
  'menu.viewport.scrollbar': `${viewport}::-webkit-scrollbar`,
  'menu.item': item,
  'menu.item.idle': `${item}:not(:hover):not(:focus-visible):not(._danger_70kcw_318):not(._selectedFill_70kcw_313)`,
  'menu.item.hover': `${hotItem}:not(._danger_70kcw_318)`,
  'menu.item.pointer': `${item}:is(:hover,:active)`,
  'menu.item.content': `${item} > *`,
  'menu.item.content.hover': `${hotItem} > *`,
  'menu.item.marker': `${item}::after`,
  'menu.item.marker.hover': `${hotItem}::after`,
  ...whaleScrollbarBindings(whaleHostScrollbars),
  'host.scrollbar.inset': `[data-conversation-content] [data-conversation-scroll]${outsideLocal}`,
  'modal.panel': modal,
  'modal.plane': `${modal}:not([data-shortcut-modal]), [role="presentation"] > [aria-hidden="true"] + ${dialogCard}:not([data-shortcut-modal]), ${lightboxImage}`,
  'modal.shortcut-plane': `${dialogCard}[data-shortcut-modal="shortcuts"]`,
  'button.primary.outline': `${primary}, ${modelSubmit}`,
  'button.primary.outline.hover': `${primary}:hover${enabled}, ${modelSubmit}:hover${enabled}`,
  'button.danger.label': `${danger}, ${danger}:hover${enabled}, ${modelRemove}, ${modelRemove}:hover${enabled}`,
  'button.studs': `${feedbackButtonStuds}, ${feedbackButtonStuds}:hover${enabled},
    ${modelButtonStuds}, ${modelButtonStuds}:hover${enabled}`,
  // 模型编辑主按钮的原焦点用 box-shadow，与鲸影描边冲突；只在此用点把可见环移到 outline。
  'button.studs.focus': `${modelSubmit}:focus-visible`,
  'search.field': `:is(input._input_14sgc_25[type="search"], ${settingsBody} label[class*="_search"] > input[type="search"],
    ${modal} input[class*="_candidateSearch"][type="search"])${ordinary}`,
  'credential.frame': keyFrame,
  'credential.field': `${keyFrame} > input[autocomplete="new-password"]`,
  'credential.reveal': `${keyFrame} > button[class*="_keyToggle"][aria-pressed]`,
  'form.action': action,
  'form.action.marker': `${action}::after`,
  'form.action.marker.hover': `${action}:hover${enabled}::after`,
  'form.action.lift': `:is(${fieldButton},${pluginRow})`,
  'form.action.lift.hover': `:is(${fieldButton},${pluginRow}):hover${enabled}`,
  'form.action.press': `${fieldButton}:active${enabled}`,
  'form.row.idle': `:is(${toggleRow},${installOptions}):not(:hover)`,
  'form.row.corners': `${toggleRow}::before`,
  'page.action.hover': `${mainButton}:hover${enabled}`
}

/** 只观察原生滚动条；不捕获指针、不重放滚动，也不增加命中层。图库内联同一个函数。 */
export function mountWhaleScrollbars(root: HTMLElement, selector: string) {
  const doc = root.ownerDocument
  const owner = doc.defaultView
  if (!owner?.CSS.supports('selector(::-webkit-scrollbar)') || !owner.CSS.supports('background-color', 'color-mix(in srgb, black, transparent)')) return
  const view = owner

  type Hit = { node: HTMLElement; axis: 0 | 1 }
  const props = ['--dss-whale-scroll-x', '--dss-whale-scroll-y']
  const idle = '--dss-whale-scroll-idle'
  const scrollDelay = 170
  const active = new Map<HTMLElement, Map<string, () => void>>()
  const scrolling = new Map<HTMLElement, number>()
  const controller = new view.AbortController()
  const options = { capture: true, passive: true, signal: controller.signal }
  const forced = view.matchMedia('(forced-colors: active)')
  let hovered: Hit | undefined
  let pressed: Hit | undefined
  let focused: HTMLElement | undefined
  function override(node: HTMLElement, prop: string, value: string) {
    const previous = node.style.getPropertyValue(prop)
    const priority = node.style.getPropertyPriority(prop)
    node.style.setProperty(prop, value, priority)
    return () => node.style.setProperty(prop, previous, priority)
  }
  const restoreIdle = override(root, idle, '0%')

  const scrollerFor = (target: EventTarget | null) =>
    !forced.matches &&
    target instanceof view.HTMLElement &&
    target !== root &&
    root.contains(target) &&
    !target.hasAttribute('data-conversation-scroll') &&
    target.matches(selector)
      ? target
      : undefined

  function hitTrack(node: HTMLElement | undefined, x: number, y: number): Hit | undefined {
    if (!node) return
    const { offsetWidth, offsetHeight, clientLeft, clientTop, clientWidth, clientHeight } = node
    if (offsetWidth - clientWidth <= 1 && offsetHeight - clientHeight <= 1) return
    const style = view.getComputedStyle(node)
    const width = style.getPropertyValue('scrollbar-width')
    const color = style.getPropertyValue('scrollbar-color')
    if ((width && width !== 'auto') || (color && color !== 'auto')) return
    const pixel = (value: string) => Math.round(Number.parseFloat(value)) || 0
    const left = pixel(style.borderLeftWidth)
    const right = offsetWidth - pixel(style.borderRightWidth),
      bottom = offsetHeight - pixel(style.borderBottomWidth)
    const clientRight = clientLeft + clientWidth,
      clientBottom = clientTop + clientHeight
    const leftGutter = clientLeft - left,
      rightGutter = right - clientRight,
      bottomGutter = bottom - clientBottom
    if (Math.max(leftGutter, rightGutter, bottomGutter) <= 1) return
    const rect = node.getBoundingClientRect()
    const px = ((x - rect.left) * offsetWidth) / rect.width,
      py = ((y - rect.top) * offsetHeight) / rect.height
    const inset =
      Number.parseFloat(style.getPropertyValue('--dss-whale-scroll-track-inset')) ||
      Number.parseFloat(style.getPropertyValue('--dsh-scrollbar-track-margin')) ||
      0
    const overflows = (overflow: string, size: number, client: number) => overflow === 'scroll' || (overflow === 'auto' && size > client)
    // 两侧都留 gutter 时，只有方向对应的一侧有真实滚动条。
    const gutterOnLeft = clientLeft > left && (right <= clientRight || style.direction === 'rtl')
    if (
      overflows(style.overflowY, node.scrollHeight, clientHeight) &&
      py >= clientTop + inset &&
      py < clientBottom - inset &&
      (gutterOnLeft ? px >= left && px < clientLeft : px >= clientRight && px < right)
    )
      return { node, axis: 1 }
    if (overflows(style.overflowX, node.scrollWidth, clientWidth) && py >= clientBottom && py < bottom && px >= clientLeft + inset && px < clientRight - inset)
      return { node, axis: 0 }
  }

  function update(node?: HTMLElement) {
    if (!node) return
    const state = active.get(node) ?? new Map<string, () => void>()
    props.forEach((prop, axis) => {
      const reveal =
        focused === node || scrolling.has(node) || (hovered?.node === node && hovered.axis === axis) || (pressed?.node === node && pressed.axis === axis)
      if (state.has(prop) === reveal) return
      if (reveal) state.set(prop, override(node, prop, '100%'))
      else {
        state.get(prop)?.()
        state.delete(prop)
      }
    })
    if (state.size) active.set(node, state)
    else active.delete(node)
  }

  function setHover(next?: Hit) {
    const previous = hovered
    if (previous?.node === next?.node && previous?.axis === next?.axis) return
    hovered = next
    update(previous?.node)
    update(next?.node)
  }

  function release() {
    const previous = pressed
    pressed = undefined
    update(previous?.node)
  }

  function stopScroll(node: HTMLElement) {
    view.clearTimeout(scrolling.get(node))
    if (scrolling.delete(node)) update(node)
  }

  function trackMouse(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    if (!(event.buttons & 1)) release()
    setHover(hitTrack(scrollerFor(event.target), event.clientX, event.clientY))
  }

  function clearActivity() {
    hovered = pressed = focused = undefined
    for (const timer of scrolling.values()) view.clearTimeout(timer)
    for (const state of active.values()) for (const restore of state.values()) restore()
    scrolling.clear()
    active.clear()
  }

  function syncFocus() {
    const previous = focused
    const next = scrollerFor(doc.activeElement)
    focused = next?.matches(':focus-visible') ? next : undefined
    update(previous)
    update(focused)
  }
  doc.addEventListener('focusin', syncFocus, options)
  doc.addEventListener(
    'focusout',
    () => {
      const previous = focused
      focused = undefined
      update(previous)
    },
    options
  )
  syncFocus()
  doc.addEventListener('pointermove', trackMouse, options)
  doc.addEventListener('pointerover', trackMouse, options)
  doc.addEventListener(
    'pointerdown',
    (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      pressed = hitTrack(scrollerFor(event.target), event.clientX, event.clientY)
      update(pressed?.node)
    },
    options
  )
  doc.addEventListener(
    'pointerup',
    (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      if (pressed) setHover(hitTrack(scrollerFor(doc.elementFromPoint(event.clientX, event.clientY)), event.clientX, event.clientY))
      release()
    },
    options
  )
  doc.addEventListener(
    'pointerout',
    (event) => {
      if (event.pointerType === 'mouse' && !event.relatedTarget) setHover()
    },
    options
  )
  doc.addEventListener(
    'pointercancel',
    (event) => {
      if (event.pointerType === 'mouse') {
        setHover()
        release()
      }
    },
    options
  )
  view.addEventListener('blur', clearActivity, options)
  view.addEventListener('focus', syncFocus, options)
  forced.addEventListener(
    'change',
    () => {
      clearActivity()
      syncFocus()
    },
    options
  )
  doc.addEventListener(
    'scroll',
    (event) => {
      const node = scrollerFor(event.target)
      if (!node) return
      view.clearTimeout(scrolling.get(node))
      scrolling.set(
        node,
        view.setTimeout(() => stopScroll(node), scrollDelay)
      )
      update(node)
    },
    options
  )
  doc.addEventListener(
    'scrollend',
    (event) => {
      const node = scrollerFor(event.target)
      if (node) stopScroll(node)
    },
    options
  )

  return () => {
    controller.abort()
    clearActivity()
    restoreIdle()
  }
}
