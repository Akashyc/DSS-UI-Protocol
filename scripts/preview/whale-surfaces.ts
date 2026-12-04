import { mountWhaleScrollbars } from '../../packages/appearance/dsh/style-mapping/whale-primitives.ts'
import { whalePaint, type ExploreWhaleMaterial } from '../../packages/appearance/explore-whale.ts'
import { selectionMenuGapPx } from '../../packages/appearance/selection-menu.ts'
import { whaleControlRules } from '../../packages/appearance/whale-controls.ts'
import { whaleConversationRules } from '../../packages/appearance/whale-conversation.ts'
import { whaleMotion } from '../../packages/appearance/whale-motion.ts'
import { whalePrimitiveRules, whaleScrollbarBindings } from '../../packages/appearance/whale-primitives.ts'
import { whaleShellRules } from '../../packages/appearance/whale-shell.ts'
import { renderSurfaceRules, type SurfaceRule } from '../../packages/ui/index.ts'
import type { GalleryPack } from './gallery-types.ts'

// 只把皮肤接到既有标本的 DOM；不拿图库导航、演示状态按钮或宿主 CSS 哈希充当标本。
type Seat = { card: string; selector: string; witness: string }
function seats(card: string, entries: Record<string, string>, witness?: string): Record<string, Seat> {
  return Object.fromEntries(
    Object.entries(entries).map(([key, selector]) => {
      const token = witness ?? /\.([\w-]+)/u.exec(selector)?.[1]
      if (!token) throw new Error(`缺少图库定位类：${key}`)
      return [key, { card, selector, witness: token }]
    })
  )
}
const menu = '.fnd-menu-item:not(:disabled,[aria-disabled="true"])'
const scrolling = '.dsh-conv-flow, .gallery-nav'
const row = '.dsh-settings-developer'
const action = '.dsh-settings-choice:not(:disabled)'
const available = ':not(:disabled,[aria-disabled="true"],[data-dsh-state="disabled"])'
const primary = `.dsh-button-primary${available}`
const bindings: Record<string, Seat> = {
  ...seats('fnd-menu', { 'material.palette': ':scope', 'material.elevation': ':scope' }, 'fnd-menu'),
  ...seats('fnd-markdown', { 'typography.prose': '.shared-markdown', 'typography.monospace': '.shared-markdown :is(pre,code,kbd)' }),
  ...seats('fnd-menu', {
    'menu.surface': '.fnd-material',
    'menu.viewport': '.fnd-menu > ul',
    'menu.viewport.scrollbar': '.fnd-menu > ul::-webkit-scrollbar',
    'menu.item': '.fnd-menu-item',
    'menu.item.idle': `${menu}:not(:hover,:focus-visible,.fnd-danger,.fnd-chosen,[aria-current])`,
    'menu.item.hover': `${menu}:not(.fnd-danger):is(:hover,:focus-visible)`,
    'menu.item.pointer': `${menu}:is(:hover,:active)`,
    'menu.item.marker': '.fnd-menu-item::after',
    'menu.item.marker.hover': `${menu}:is(:hover,:focus-visible)::after`
  }),
  ...seats('set-plugins', { 'button.danger.label': '.dsh-plugin-danger' }),
  ...seats('conv-message-flow', whaleScrollbarBindings(scrolling)),
  ...seats('fnd-modal', { 'modal.panel': '.dsh-modal:has(> .dsh-modal-content > .dsh-modal-header)' }),
  ...seats('fnd-button', {
    'button.primary.outline': '.dsh-button-primary',
    'button.primary.outline.hover': `${primary}:is(:hover,[data-dsh-state="hover"])`,
    'page.action.hover': `button.dsh-button${available}:not(.dsh-modal *,[data-demo-controls] *):hover`
  }),
  ...seats('tool-file-tree', { 'search.field': '.dsh-files-page-search input[type="search"]' }),
  ...seats('set-models', {
    'credential.frame': '.dsh-model-secret',
    'credential.field': '.dsh-model-secret > input',
    'credential.reveal': '.dsh-model-key-toggle'
  }),
  ...seats('set-general', {
    'form.action': `${row},${action}`,
    'form.action.marker': `${row}::after,${action}::after`,
    'form.action.marker.hover': `${row}:is(:hover,:focus-within)::after,${action}:is(:hover,:focus-visible)::after`,
    'form.action.lift': action,
    'form.action.lift.hover': `${action}:hover`,
    'form.action.press': `${action}:active`,
    'form.row.idle': `${row}:not(:hover)`,
    'form.row.corners': `${row}::before`
  })
}
const shellSeats: Record<string, Seat> = {
  ...seats('fnd-shell-frame', {
    'shell.frame': '.fnd-shell:has(> .fnd-columns)',
    'shell.frame-wide': '.fnd-shell:has(> .fnd-columns > .fnd-side)',
    'shell.caption-band': '.fnd-caption-band',
    'shell.left': '.fnd-columns > .fnd-side',
    'shell.left-tilt': '.fnd-columns > .fnd-side',
    'shell.center': '.fnd-columns > .fnd-center',
    'shell.corner-marks': '.fnd-columns > .fnd-center::before',
    'shell.moving-edge': '.fnd-columns > .fnd-side::after',
    'shell.left-edge': '.fnd-columns > .fnd-side::after',
    'shell.new-session': '.dsh-app-icon-shell[aria-label="新会话"]'
  }),
  ...seats('fnd-shell-frame', { 'shell.palette': ':scope' }, 'fnd-columns'),
  ...seats('fnd-right-sidebar', {
    'shell.right': '.dsh-app-right-frame-panel .dsh-app-right-pane',
    'shell.right-sheet': '.dsh-app-right-frame-panel .dsh-app-right-pane::before',
    'shell.fullscreen-sheet': '.dsh-app-right-frame-fullscreen .dsh-app-right-pane'
  }),
  ...seats('fnd-home', { 'shell.brand-mark': '.dsh-app-home-brand', 'shell.brand-name': '.dsh-app-home-title > span:first-child' }),
  ...seats('fnd-workspace-tree', {
    'shell.workspace': '.dsh-app-workspace-group',
    'shell.session': '.dsh-app-session',
    'shell.row-current': '.dsh-app-session-selected,.dsh-app-navigation-current',
    'shell.row-motion': ':is(.dsh-app-session,.dsh-app-navigation-row)',
    'shell.row-hover': ':is(.dsh-app-session,.dsh-app-navigation-row):is(:hover,:focus-within)',
    'shell.hover-lift': '.dsh-app-session:hover'
  }),
  ...seats('fnd-sidebar-navigation', { 'shell.navigation': '.dsh-app-navigation-row', 'shell.row-glyph': '.dsh-app-navigation-row:hover > svg' }),
  ...seats('set-account', { 'shell.account': '.dsh-settings-account-trigger' }),
  ...seats('fnd-dock-tabs', { 'shell.dock-clear': '.dsh-app-dock-pane,.dsh-app-dock-empty' }),
  ...seats('fnd-dock-float', { 'overlay.dock-float': '.dsh-app-dock-float' }),
  ...seats('set-general', {
    'settings.mask': '.dsh-settings-scrim',
    'settings.panel': '.dsh-settings-panel',
    'settings.title': '.dsh-settings-title',
    'settings.header': '.dsh-settings-header',
    'settings.clear': '.dsh-settings-content,.dsh-settings-nav',
    'settings.nav': '.dsh-settings-nav-cell',
    'settings.cube': '.dsh-settings-cubes > button',
    'settings.choice-active': '.dsh-settings-cubes > button[aria-pressed="true"],.dsh-settings-nav-cell[aria-current]',
    'settings.choice-hover': ':is(.dsh-settings-nav-cell,.dsh-settings-cubes > button):hover',
    'settings.choice-highlight': ':is(.dsh-settings-nav-cell[aria-current],.dsh-settings-cubes > button[aria-pressed="true"])',
    'settings.choice-motion': ':is(.dsh-settings-nav-cell,.dsh-settings-cubes > button)'
  })
}
const chatSeats: Record<string, Seat> = {
  ...seats('conv-user-message', { 'chat.palette': ':scope' }, 'dsh-conv-user'),
  ...seats('conv-user-message', { 'chat.user-turn': '.dsh-conv-user', 'chat.user-tick': '.dsh-conv-user::before', 'chat.user-bubble': '.dsh-conv-bubble' }),
  ...seats('conv-question', {
    'chat.reply-bubble': '.dsh-question-reply-bubble',
    'chat.question-card': '.dsh-question-panel',
    'chat.question-choice': '.dsh-question-choice:has(> input:checked)',
    'chat.editor': '.dsh-question-custom-block textarea',
    'chat.editor-focus': '.dsh-question-custom-block textarea:not(:disabled):focus'
  }),
  ...seats('conv-assistant-message', {
    'chat.prose': '.dsh-conv-assistant-body .shared-markdown',
    'chat.streaming': '.dsh-conv-assistant:has(.gallery-conv-spinner)',
    'chat.answer-cursor': '.dsh-conv-assistant-body:has(.gallery-conv-spinner) > .shared-markdown:last-child > p:last-child::after'
  }),
  ...seats('fnd-markdown', {
    'chat.inline-code': '.shared-markdown :not(pre) > code:not(pre *, .shared-code-block *)',
    'chat.monospace': '.shared-markdown :is(code,kbd,pre)'
  }),
  ...seats('fnd-code-block', {
    'chat.code-block': '.shared-code-block:not(.shared-markdown-diff) pre',
    'chat.code-text': '.shared-code-block:not(.shared-markdown-diff) pre > code'
  }),
  ...seats('conv-reasoning', {
    'chat.reasoning': '.dsh-conv-reason[open] .dsh-conv-disclosure-body',
    'chat.reasoning-active': '.dsh-conv-reason > summary:has(.dsh-conv-spinner)'
  }),
  ...seats('conv-composer', {
    'chat.draft': '.dsh-composer-editor:not(:read-only,:disabled)',
    'chat.composer': '.dsh-composer-frame',
    'chat.composer-plate': '.dsh-composer-frame::before',
    'chat.composer-focus': '.dsh-composer-frame:focus-within',
    'chat.composer-active': '.gallery-conv-send-example:has([data-panel="sending"]:not([hidden]),[data-panel="streaming"]:not([hidden]))',
    'chat.send': '.dsh-composer-primary',
    'chat.send-pressed': '.dsh-composer-primary:not(:disabled):active',
    'chat.send-ripple': '.dsh-composer-primary:not(:disabled):active::after'
  }),
  ...seats('fnd-home', { 'chat.composer-tilted': '.fnd-hero > .dsh-composer-frame::before' }, 'fnd-hero&dsh-composer-frame'),
  ...seats('conv-input-suggestion', {
    'chat.suggestions': '.dsh-input-suggestion .fnd-menu:has([role="listbox"])',
    'chat.suggestion-scroll': '.dsh-conv-suggestion-listbox',
    'chat.option': '.dsh-conv-suggestion-option',
    'chat.option-hover-child': '.dsh-conv-suggestion-option:hover > :is(span,small)',
    'chat.option-idle': '.dsh-conv-suggestion-option[aria-selected="false"]',
    'chat.option-active': '.dsh-conv-suggestion-option[aria-selected="true"]',
    'chat.option-line': '.dsh-conv-suggestion-option[aria-selected="true"]::after'
  }),
  ...seats('fnd-dock-tabs', {
    'dock.tab': '.dsh-app-dock-tab',
    'dock.tab-active': '.dsh-app-dock-tab-active',
    'dock.tab-hover': '.dsh-app-dock-tab:is(:hover,:focus-within)',
    'dock.tab-line': '.dsh-app-dock-tab:is(:hover,:focus-within,.dsh-app-dock-tab-active)::after'
  }),
  ...seats('fnd-right-sidebar', {
    'dock.guide-entry': '.dsh-app-guide-entry',
    'dock.guide-hover': '.dsh-app-guide-entry:is(:hover,:focus-visible)',
    'dock.guide-corners': '.dsh-app-guide-entry::before',
    'dock.guide-hover-corners': '.dsh-app-guide-entry:is(:hover,:focus-visible)::before',
    'dock.guide-line': '.dsh-app-guide-entry:is(:hover,:focus-visible)::after'
  }),
  ...seats('tool-file-tree', {
    'dock.file': '.gt-tree .dsh-file-row:has(> button[data-select])',
    'dock.file-hover': '.gt-tree .dsh-file-row:has(> button[data-select]):is(:hover,:focus-within)',
    'dock.file-current': '.gt-tree .dsh-file-row:has(> button[aria-pressed="true"])',
    'dock.file-line': '.gt-tree .dsh-file-row:has(> button[data-select]):is(:hover,:focus-within,:has(> button[aria-pressed="true"]))::after'
  })
}
const controlSeats: Record<string, Seat> = {
  ...seats('fnd-input', { 'control.palette': ':scope' }, 'dsh-input'),
  ...seats('fnd-segmented-tabs', {
    'navigation.tabs': '.dsh-segment-tabs',
    'navigation.tab': '.dsh-segment-tabs > button',
    'navigation.tab.selected': '.dsh-segment-tabs > button[aria-pressed="true"]',
    'navigation.tab.hover': '.dsh-segment-tabs > button:not(:disabled):hover',
    'navigation.tab.marker': '.dsh-segment-tabs > button::before',
    'navigation.tab.marker.visible': '.dsh-segment-tabs > button[aria-pressed="true"]::before'
  }),
  ...seats('fnd-segmented-control', {
    'parameter.options': '.dsh-segment-control',
    'parameter.choice': '.dsh-segment-control > button',
    'parameter.choice.hover': '.dsh-segment-control > button:not(:disabled):hover',
    'parameter.choice.selected': '.dsh-segment-control > button[aria-pressed="true"]',
    'field.select': '.dsh-model-select'
  }),
  ...seats('set-general', {
    'switch.row': `${row}:not([hidden]), .fnd-stack > .dsh-switch:not(:has(> input[aria-label]))`,
    'switch.control': `${row} > .dsh-switch`,
    'settings.row': '.dsh-settings-choice-row',
    'settings.row.hover': '.dsh-settings-choice-row:hover',
    'settings.row.label': '.dsh-settings-row-text',
    'settings.hint': '.dsh-field-hint',
    'field.surface': '.dsh-settings-field,.dsh-model-input',
    'field.text': '.dsh-settings-field,input.dsh-model-input',
    'field.focus': ':is(.dsh-settings-field,.dsh-model-input):focus',
    'field.invalid': '.dsh-settings-field[aria-invalid="true"]'
  }),
  ...seats('fnd-switch', {
    'switch.input': '.dsh-switch:not(.fnd-team-row .dsh-switch) > input[role="switch"]',
    'switch.face': '.dsh-switch-track',
    'switch.caption': '.dsh-switch-track::before',
    'switch.face.checked': '.dsh-switch > input:checked + .dsh-switch-track',
    'switch.face.hover': '.dsh-switch:hover > input:enabled:not(:checked) + .dsh-switch-track'
  }),
  ...seats('fnd-button', {
    'control.disabled': ':is(.dsh-button,.dsh-settings-field,.dsh-model-input):disabled, .dsh-switch > input:disabled + .dsh-switch-track',
    'control.focus': ':is(.dsh-button,.dsh-settings-field,.dsh-model-input):focus-visible,.dsh-switch > input:focus-visible + .dsh-switch-track'
  }),
  ...seats(
    'fnd-modal',
    {
      'action.group': '.dsh-modal-footer',
      'action.button': '.dsh-modal-footer .dsh-button',
      'action.button.hover': `.dsh-modal-footer .dsh-button${available}:hover`,
      'action.button.primary': '.dsh-modal-footer .dsh-button-primary'
    },
    'dsh-modal-footer&dsh-button'
  ),
  ...seats('set-plugins', { 'action.button.danger': '.dsh-plugin-danger' })
}

// 族内命名空间必须保留：宿主设置窗口和终端设置板都有 settings.panel，但不是一张面。
const families: readonly (readonly [string, readonly SurfaceRule[], Record<string, Seat>])[] = [
  ['whale-primitives', whalePrimitiveRules, bindings],
  ['whale-shell', whaleShellRules, shellSeats],
  ['whale-conversation', whaleConversationRules, chatSeats],
  ['whale-controls', whaleControlRules, controlSeats]
]
const themedRoot = 'html:root[data-dss-example-skin]'
const samples = ':is([data-demo],[data-thumbnail],.gallery-top,.gallery-nav,.gallery-filters,.gallery-main)'
const scopes = {
  base: `${themedRoot} ${samples}`,
  light: `${themedRoot}[data-theme="light"] ${samples}`,
  dark: `${themedRoot}[data-theme="dark"] ${samples}`,
  lite: `${themedRoot}[data-dss-hud-lite="true"] ${samples}`
}
const file = 'DSS-探索鲸影-深海蓝.html'
const modes = { default: '常态', light: '浅色', dark: '深色', lite: '轻量', motion: '允许动态', compact: '窄窗' }
const cell = (text: string) => text.replaceAll('|', '\\|').replaceAll('\n', ' ')
function colors(material: ExploreWhaleMaterial, mode: 'light' | 'dark') {
  const c = (key: 'label' | 'secondary' | 'error' | 'edge1' | 'edge2' | 'layer1' | 'layer2' | 'brand' | 'warning') => material[key][mode]
  return `${whalePaint(material, mode)}--dss-whale-host-ink:${c('label')};--dss-whale-host-secondary:${c('secondary')};--dss-whale-host-danger:${c('error')};
    --primary:${c('label')};--secondary:${c('secondary')};--error:${c('error')};--warning:${c('warning')};--brand:${c('brand')};--on-brand:${material.onAccent};
    --layer-1:${c('layer1')};--layer-2:${c('layer2')};--edge-1:${c('edge1')};--edge-2:${c('edge2')};
    --dsw-alias-label-primary:${c('label')};--dsw-alias-label-secondary:${c('secondary')};--dsw-alias-border-l1:${c('edge1')};--dsw-alias-border-l2:${c('edge2')};
    --dsw-specific-sidebar-fill:${material.sidebar[mode]};--dsw-specific-menu:var(--dss-whale-menu);--dsw-elevation-panel:var(--dss-whale-elevation-panel);`
}

/** 报告与 CSS 共用同一部位联结。代表锚点仅定位已有标本，不是 DOM 命中计数或宿主覆盖证明。 */
export function buildWhaleGallerySurfaces(material: ExploreWhaleMaterial, packs: readonly GalleryPack[], portableSkinCss: string) {
  const cards = new Map(packs.flatMap((pack) => pack.cards.map((card) => [card.id, card] as const)))
  // 补离线 DOM 与共享声明之间的薄层：装饰背板不遮住操作，开关文字复用同一颗原生 input 的 checked。
  // renderSkinCss 只产生 :root、:root:not([data-theme="dark"])、:root[data-theme="dark"] 三种根；图库工具栏仍用原生基准。
  const localSkin = portableSkinCss
    .replaceAll(':root:not([data-theme="dark"])', scopes.light)
    .replaceAll(':root[data-theme="dark"]', scopes.dark)
    .replace(/^:root(?=\s*\{)/gmu, scopes.base)
  const css = [
    whaleMotion,
    `@media (forced-colors: none) {
    ${localSkin}
    ${themedRoot}[data-theme="light"] body,${scopes.light}{${colors(material, 'light')}}
    ${themedRoot}[data-theme="dark"] body,${scopes.dark}{${colors(material, 'dark')}}
    ${scopes.base} .dsh-settings-choice-row > .dsh-settings-options > .dsh-settings-menu { inset-block-start:calc(100% + ${selectionMenuGapPx}px) }
    ${scopes.base} .dsh-app-right-frame-panel .dsh-app-right-pane { position:relative; isolation:isolate }
    ${scopes.base} .dsh-app-right-frame-panel .dsh-app-right-pane::before { z-index:-1 }
    ${scopes.base} .dsh-switch:not(.fnd-team-row .dsh-switch) > input[role="switch"] { clip-path:none }
    ${scopes.base} .fnd-stack > .dsh-switch:not(:has(> input[aria-label])) { justify-self:stretch }
    ${scopes.base} .fnd-stack > .dsh-switch > .dsh-switch-track { grid-area:1 / 2 }
    ${scopes.base} .dsh-switch .dsh-switch-track::before { inline-size:auto; block-size:auto; background:none; transform:none; transition:none }
    ${scopes.base} .dsh-switch > input:disabled { cursor:not-allowed }
    ${scopes.base} .dsh-composer-primary { background-color:var(--dss-chat-send-fill); color:var(--dss-chat-send-ink) }
    ${scopes.base} .dsh-composer-primary:not(:disabled):hover { background-color:var(--dss-chat-send-hover) }
    ${scopes.base} .dsh-input { border-radius:var(--dsw-radius-sm, 6px); background:var(--layer-1); border-color:var(--edge-2); transition:border-color 140ms ease, box-shadow 140ms ease }
    ${scopes.base} .dsh-input:focus-within { border-color:var(--dss-whale-line); box-shadow:0 0 0 1px color-mix(in srgb, var(--dss-whale-line) 28%, transparent) }
    ${scopes.base} .dsh-button:not(.dsh-button-primary,.dsh-plugin-danger,[data-gallery-filter]) { border-radius:var(--dsw-radius-sm, 6px); border-color:var(--edge-2); background:var(--layer-1); transition:border-color 140ms ease, color 140ms ease, background-color 140ms ease }
    ${scopes.base} .dsh-button:not(.dsh-button-primary,.dsh-plugin-danger,[data-gallery-filter]):not(:disabled):hover { border-color:var(--dss-whale-line); color:var(--dss-whale-accent-text) }
    ${scopes.base} .dsh-checkbox > input { accent-color:var(--dss-whale-accent) }
    ${scopes.base} .dsh-checkbox-pill > input:checked + .dsh-preview-pill, ${scopes.base} .dsh-preview-pill.is-selected { border-color:var(--dss-whale-line); color:var(--dss-whale-accent-text); background:color-mix(in srgb, var(--dss-whale-accent) 14%, transparent) }
    ${scopes.base} .dsh-preview-pill { border-radius:var(--dsw-radius-xs, 4px); border-color:var(--edge-2) }
    ${scopes.base} .dsh-progress-fill { background:var(--dss-whale-accent) }
  }`
  ]
  const mapped: string[] = [],
    missing: string[] = []
  for (const [family, rules, seatsByPart] of families) {
    const selectors: Record<string, string> = {}
    const active: SurfaceRule[] = []
    const conditions = new Map<string, Set<NonNullable<SurfaceRule['when']>>>()
    for (const rule of rules) {
      const states = conditions.get(rule.part) ?? new Set<NonNullable<SurfaceRule['when']>>()
      states.add(rule.when ?? 'default')
      conditions.set(rule.part, states)
    }
    for (const [part, states] of conditions) {
      const seat = seatsByPart[part],
        card = seat && cards.get(seat.card)
      const index =
        card?.examples.findIndex((example) => {
          const tokens = new Set(Array.from(example.markup.matchAll(/\bclass="([^"]*)"/gu), (match) => match[1].split(/\s+/u)).flat())
          return seat.witness.split('&').every((token) => tokens.has(token))
        }) ?? -1
      const source = `[${family}](../../packages/appearance/${family}.ts) · \`${part}\``
      if (!card || index === -1) {
        const reason = seat ? `指定锚点 ${seat.card} 缺少类 ${seat.witness}；不生成此规则。` : whyMissing(family, part)
        missing.push(`| ${source} | ${[...states].map((s) => modes[s]).join('、')} | ${cell(reason)} |`)
        continue
      }
      selectors[part] = seat.selector
      const example = card.examples[index],
        link = `[${cell(`${card.title}／${example.title}`)}](${file}#${card.id}-demo-${index + 1})`
      if (states.has('lite')) missing.push(`| ${source} | 轻量 | ${link} 有载体，图库没有独立轻量开关；不把减少动态当作轻量验收。 |`)
      const projected = [...states].filter((s) => s !== 'lite')
      if (projected.length) mapped.push(`| ${source} | ${projected.map((s) => modes[s]).join('、')} | ${link} | \`${cell(seat.selector)}\` |`)
    }
    for (const rule of rules) if (selectors[rule.part] && rule.when !== 'lite') active.push(rule)
    css.push(renderSurfaceRules(active, selectors, scopes))
  }
  const report =
    `# 探索鲸影 · 深海蓝：离线材质部位对照\n\n[打开组件图库](${file})\n\n本表按共享规则文件、部位和条件登记；同一部位的多条声明不重复计数。样本链接沿用图库原有用点。\n\n` +
    `## 离线未绑定的部位或条件（${missing.length} 项）\n\n| 库规则／部位 | 条件 | 没有绑定的原因 |\n| --- | --- | --- |\n${missing.join('\n') || '| — | — | 无 |'}\n\n` +
    `## 可定位的离线映射（${mapped.length} 项）\n\n| 库规则／部位 | 条件 | 代表用点（内含原始依据） | 标本选择器 |\n| --- | --- | --- | --- |\n${mapped.join('\n')}\n\n` +
    '## 证据边界\n\n- 代表用点来自现有合成标本。类标记只定位载体，不证明伪类可触发、伪元素肉眼可见、CSS 层叠结果、动画播放或跨浏览器一致。\n' +
    '- 明暗跟随图库开关；窄窗依真实视口，允许动态依系统偏好，强制配色不投影材质。缩略图只复用可复制的局部，不含 dialog、表单或真实 portal。\n' +
    '- 身份标记只用图库已有的合成占位；不会加载身份卡或鲸尾素材。CSS 只绘制本页能选取的节点；系统展开的 select 内部、浏览器实际滚动条与真实对话运行状态不在证据内。\n' +
    '- 此表不读取 DSH，不检查宿主选择器、Slot、安装版本或用户身份。已映射与离线未绑定两表都不是宿主通过清单；原始图库对账和迁库基线不变。\n'
  const scrollbarClient = `;(${mountWhaleScrollbars.toString()})(document.documentElement, ${JSON.stringify(scrolling)})`
  const mappedCardIds = new Set<string>(['fnd-checkbox', 'fnd-pill', 'fnd-progress'])
  for (const [, , seatMap] of families) {
    for (const seat of Object.values(seatMap)) mappedCardIds.add(seat.card)
  }
  return { css: css.join('\n'), report, missingCount: missing.length, scrollbarClient, mappedCardIds }
}

function whyMissing(family: string, part: string): string {
  if (part === 'dock.file-hover-label') return '文件行按钮直接含图标和文本，没有独立名称节点；不缩放整颗按钮。'
  if (['shell.left-sheet', 'shell.left-track', 'shell.left-inner', 'shell.right-rim', 'shell.right-face', 'shell.right-label'].includes(part))
    return '缩尺标本没有主窗口实测列宽、停靠面和独立图文层；不对整列或浮窗套宿主透视。'
  if (part === 'shell.search') return '左栏标本没有侧栏搜索输入；右侧文件导航器的搜索框不是同一部位。'
  if (part === 'overlay.dock-float-active') return '浮窗标本支持展示、停靠和关闭，没有独立的置顶／激活标记。'
  if (part.startsWith('menu.item.content')) return '标准菜单行是直接文本、勾标或键帽，没有独立包裹整行文字的可缩放内容节点。'
  if (/^chat\.(header|tab)/u.test(part)) return '图库没有完整会话顶栏或会话页签席；Dockkit 页签和图库路由不是会话页签。'
  if (part === 'chat.tool-running') return '工具标本用摘要文案区分准备、运行与结束，没有独立运行状态属性；不按文字或第几个元素染色。'
  if (/^chat\.composer-(?:seat|aligned|tilted)$/u.test(part)) return '样本拆开呈现输入卡、待办和目标，不具备主会话停靠、嵌入或首页输入容器的环境。'
  if (part.startsWith('palette.')) return '图库没有终端强调色面板的二维选色面、色相带和通道编辑组合，不拿系统色控件冒充。'
  if (/^shell\.(?:.*handle|instant-tracks|caption-inset|edge-lit|right-edge)$/u.test(part))
    return '标本是缩尺的列布局，没有真实标题栏度量、拖柄或拖动中的状态；不按 hover 伪造拖动。'
  if (part.startsWith('overlay.account-') || part === 'shell.account-anchor')
    return '账户标本是原地 details，不是相对宿主整列定位的浮层；不套 anchor 偏移或跨列装饰。'
  if (part === 'shell.session-flash') return '静态选中行不能证明刚发生切换；不以初次出现代替会话切换。'
  if (part === 'shell.brand-tail' || part === 'shell.brand-idle') return '没有可独立旋转且可核对的鲸尾 path 或对应暂停态；不旋转整个品牌标记。'
  if (family === 'whale-controls' && /^(?:terminal\.|station\.|directory\.path|settings\.|action\.confirmation|dialog\.)/u.test(part))
    return '未登记相同职责的终端面板／节点；DSH 设置窗口、通用对话框和系统目录选择不当作终端同一部位。'
  return '尚无已登记且语义相符的离线选择器；不从宿主选择器、文案或邻接 DOM 反推。'
}
