import { renderSurfaceRules, type SurfaceBindings, type SurfaceRule, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import { whaleFloatPlane } from './material.ts'
import { renderWhaleSelectionStyles, whaleMotionRules } from './motion/surfaces.ts'
import { renderSelectionPickerCss } from './selection-menu.ts'
import { whaleControlRules } from './whale-controls.ts'
import { whaleConversationRules } from './whale-conversation.ts'
import { whalePrimitiveRules, whaleTextFocus } from './whale-primitives.ts'
import { whaleShellRules } from './whale-shell.ts'

const touchTarget =
  'min-block-size:44px;&:is(button,input,select,[role="button"],[role="switch"],a[href]) {min-inline-size:max(44px,var(--dss-whale-context-min-inline,0px));}'

// 仅状态徽标有同色底。图标、提示和差异计数仍可单独取文字色。
const infoBadge = 'color:var(--dss-whale-tag-info-text);background-color:var(--dss-whale-tag-info);'
const badgeTones = `
  &[data-tone="success"] {color:var(--dss-whale-tag-success-text);background-color:var(--dss-whale-tag-success);}
  &[data-tone="info"] {${infoBadge}}
  &[data-tone="warning"] {color:var(--dss-whale-tag-warning-text);background-color:var(--dss-whale-tag-warning);}
  &:is([data-tone="danger"],[data-tone="error"]) {color:var(--dss-whale-tag-danger-text);background-color:var(--dss-whale-tag-danger);}`

const sliderThumb = `box-sizing:border-box;width:12px;height:12px;border-radius:0;
  border:1px solid var(--dss-whale-line);background:var(--dss-whale-accent);box-shadow:inset 0 0 0 2px var(--dss-whale-disabled-surface);`

export const whaleSurfaceRules: readonly SurfaceRule[] = [
  ...whaleMotionRules,
  ...whalePrimitiveRules,
  ...whaleConversationRules,
  ...whaleShellRules,
  ...whaleControlRules,
  { part: 'size.compact', css: '--dss-whale-context-height:28px;' },
  { part: 'size.form', css: '--dss-whale-context-height:36px;' },
  { part: 'size.touch', css: `@media (pointer:coarse) {${touchTarget}}` },
  {
    part: 'size.control',
    css: `box-sizing:border-box;block-size:var(--dss-whale-context-height,32px);min-block-size:var(--dss-whale-context-height,32px);
    @media (pointer:coarse) {${touchTarget}}`
  },
  {
    part: 'shape.tokens',
    css: ['xs', 'sm', 'md', 'lg', 'xl', 'panel'].map((size) => `--dsw-radius-${size}:var(--dss-whale-radius-${size});`).join('')
  },
  { part: 'control.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  // 分段选项与独立参数共用选线和焦点。仅在整组的两个外端保留钉，隐藏的滑动指示层不参与计数。
  {
    part: 'parameter.segment',
    css: `min-inline-size:0;block-size:auto;white-space:normal;overflow-wrap:anywhere;
      &:first-of-type:not(:last-of-type) {background-size:3px 3px,3px 3px,0 0,0 0;}
      &:last-of-type:not(:first-of-type) {background-size:0 0,0 0,3px 3px,3px 3px;}
      &:not(:first-of-type,:last-of-type) {background-image:none;}`
  },
  // 两段共用主键的末端边框，只绘制外侧方钉。每段仍有独立的键盘焦点。
  {
    part: 'button.split.start',
    css: 'border-start-end-radius:0;border-end-end-radius:0;&[data-dss-whale-button]{background-size:3px 3px,3px 3px,0 0,0 0;}'
  },
  {
    part: 'button.split.end',
    css: `border-start-start-radius:0;border-end-start-radius:0;
      &[data-dss-whale-button]{padding-inline:0;border-inline-start-width:0;background-size:0 0,0 0,3px 3px,3px 3px;}`
  },
  { part: 'panel.edge', css: 'border-radius:var(--dss-whale-radius-panel);corner-shape:round;' },
  { part: 'menu.tokens', css: '--dsw-menu-surface-fill:var(--dss-whale-overlay-bg); --dsw-menu-backdrop-filter:var(--dss-whale-overlay-filter);' },
  { part: 'popover.tokens', css: '--dsw-specific-menu:var(--dss-whale-overlay-fill); --dsw-menu-backdrop-filter:var(--dss-whale-overlay-filter);' },
  { part: 'image.scrim', when: 'lite', css: 'backdrop-filter:none;' },
  { part: 'field.override', css: infoBadge },
  { part: 'zoom.action', css: '--dss-whale-label:var(--dss-whale-accent-text);--dss-whale-hover:var(--dss-whale-hover-accent);' },
  {
    part: 'link.action',
    css: `color:var(--dss-whale-accent-text);text-decoration:underline 1px var(--dss-whale-accent);text-underline-offset:4px;
    &:hover {text-decoration-thickness:2px;}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:3px;}`
  },
  {
    part: 'toast.tokens',
    css: `--dsw-alias-toast-bg:var(--dss-whale-toast);--dsw-alias-toast-label:var(--dss-whale-toast-text);
    --dsw-alias-state-success-primary:var(--dss-whale-mark-success);`
  },
  { part: 'toast.surface', css: `${whaleFloatPlane}border-radius:var(--dss-whale-radius-panel);box-shadow:var(--dss-whale-elevation-soft);` },
  { part: 'toast.action', css: 'color:var(--dss-whale-accent-text);border-radius:var(--dss-whale-radius-xs);' },
  { part: 'toast.action.hot', css: 'text-decoration:underline;opacity:1;' },
  { part: 'tooltip.tokens', css: '--dsw-alias-tooltip-bg:var(--dss-whale-tooltip); --dsw-alias-tooltip-key-bg:var(--dss-whale-tooltip-key);' },
  { part: 'tooltip.bubble', css: 'padding:5px 8px;border-radius:var(--dss-whale-radius-xs);color:#f2f4f7;' },
  { part: 'tooltip.key.edge', css: 'height:18px;padding-inline:4px;border-radius:var(--dss-whale-radius-xs);' },
  { part: 'attachment.remove', css: 'border-radius:var(--dss-whale-radius-xs);background:var(--dss-whale-tooltip);color:#f2f4f7;' },
  { part: 'attachment.remove.active', css: 'background:color-mix(in srgb,var(--dss-whale-error) 45%,#181a1e);' },
  { part: 'attachment.retry.hot', css: 'text-decoration:underline;' },
  { part: 'tree.nested', css: '--dss-chat-tree-axis:-4px;' },
  { part: 'tree.tokens', css: '--dss-chat-tree-gap:4px;--dss-chat-tree-font-delta:0px;--dss-chat-tree-subcall-shift:11px;--dss-chat-tree-inset:4px;' },
  { part: 'shimmer.tokens', css: '--dsw-alias-label-shimmer:var(--dss-whale-shimmer);' },
  { part: 'shimmer.separator', css: 'background-color:var(--dss-whale-host-secondary);' },
  { part: 'chat.send.visual', css: 'background-color:var(--dss-chat-send-fill);color:var(--dss-chat-send-ink);' },
  { part: 'chat.send.hover', css: 'background-color:var(--dss-chat-send-hover);' },
  { part: 'navigation.indicator.native', css: 'visibility:hidden;' },
  ...(['light', 'dark'] as const).map((when) => ({
    part: 'code.json.palette',
    when,
    css: `--json-tree-property:var(--dss-whale-accent-text);--json-tree-string:var(--dss-whale-success-text);
    --json-tree-number:var(--dss-whale-warning-text);--json-tree-keyword:var(--dss-whale-accent-text);
    --json-tree-punctuation:var(--dss-whale-host-secondary);--json-tree-icon:var(--dss-whale-host-secondary);--json-tree-hover:var(--dss-whale-hover);`
  })),
  { part: 'preview.skeleton', css: 'background-color:var(--dss-whale-layer-3);border-radius:var(--dss-whale-radius-xs);' },
  {
    part: 'status.error.surface',
    css: 'background-color:color-mix(in srgb,var(--dss-whale-error) 8%,transparent);border-radius:var(--dss-whale-radius-panel);'
  },
  { part: 'feedback.motion', css: '@media (prefers-reduced-motion: reduce) { animation: none; }' },
  { part: 'audio.meter.active', css: 'background-color:var(--dss-whale-host-success);border-radius:0;' },
  { part: 'audio.meter.idle', css: 'background-color:var(--dss-whale-edge-3);border-radius:0;' },
  { part: 'audio.wave', css: 'color:var(--dss-whale-focus-ink);' },
  { part: 'composer.chip', css: 'color:var(--dss-whale-accent-text);border-radius:var(--dss-whale-radius-xs);background-color:var(--dss-whale-nav-active);' },
  {
    part: 'composer.chip.invalid',
    css: 'color:var(--dss-whale-error-on-tint);background-color:color-mix(in srgb,var(--dss-whale-host-danger) 10%,transparent);opacity:1;'
  },
  {
    part: 'terminal.band.tokens',
    css: `--dsw-alias-bg-layer-1:var(--dss-whale-layer-3);--dsw-alias-label-primary:var(--dss-whale-host-ink);--dsw-alias-label-tertiary:var(--dss-whale-host-secondary);
    --dsw-alias-button-info-fill:var(--dss-whale-accent-text);--dsw-alias-state-business-primary:var(--dss-whale-line);
    --dsw-alias-state-warn-primary:var(--dss-whale-host-warning);--dsw-alias-state-error-primary:var(--dss-whale-host-danger);--dsw-alias-state-success-primary:var(--dss-whale-host-success);`
  },
  { part: 'icon.ink', css: 'color:var(--dss-whale-host-secondary);' },
  { part: 'icon.warning', css: 'color:var(--dss-whale-host-warning);' },
  { part: 'icon.success', css: 'color:var(--dss-whale-host-success);' },
  { part: 'icon.terminal.plate', css: 'fill:var(--dss-whale-accent);' },
  { part: 'icon.terminal.prompt', css: 'stroke:var(--dss-whale-on-accent);' },
  { part: 'icon.file', css: '--dsh-file-type-icon-color:var(--dss-whale-accent-text);' },
  { part: 'icon.file.folder', css: '--dsh-file-type-icon-color:var(--dss-whale-host-warning);' },
  { part: 'icon.file.pdf', css: '--dsh-file-type-icon-color:var(--dss-whale-host-danger);' },
  { part: 'icon.file.image', css: '--dsh-file-type-icon-color:var(--dss-whale-host-success);' },
  {
    part: 'brand.tokens',
    // 字标底片取正文色，内嵌字母沿用宿主随明暗切换的反色。
    css: '--dsw-alias-label-primary:var(--dss-whale-host-ink);--dsw-alias-label-secondary:var(--dss-whale-host-secondary);--dsw-alias-brand-primary:var(--dss-whale-accent-text);'
  },
  { part: 'label.primary', css: 'color:var(--dss-whale-host-ink);' },
  { part: 'label.secondary', css: 'color:var(--dss-whale-host-secondary);' },
  { part: 'label.disabled', css: 'color:var(--dss-whale-disabled-text);' },
  // 父层半透明会把整行文字、勾选和错误说明一起冲淡。只对已禁用的文字容器撤去这一层。
  { part: 'label.inactive', css: 'opacity:1;color:var(--dss-whale-tertiary);' },
  { part: 'label.error-on-tint', css: 'color:var(--dss-whale-error-on-tint);' },
  {
    part: 'label.result.tokens',
    css: '--dsw-alias-state-success-primary:var(--dss-whale-host-success);--dsw-alias-state-error-primary:var(--dss-whale-danger-text);'
  },
  { part: 'shortcut.key', css: 'border-radius:var(--dss-whale-radius-xs);background-color:var(--dss-whale-layer-3);' },
  { part: 'shortcut.plain', css: 'min-width:18px;height:18px;padding-inline:4px;' },
  { part: 'image.frame', css: 'background-color:var(--dss-whale-layer-3);box-shadow:inset 0 0 0 .5px var(--dss-whale-edge-3);' },
  { part: 'image.scrim', css: 'background-color:rgb(13 14 16 / 78%);' },
  { part: 'image.lightbox-picture', css: 'background-color:var(--dss-whale-input-major);box-shadow:var(--dss-whale-elevation-prominent);' },
  { part: 'image.close', css: 'color:var(--dss-whale-host-ink);background-color:var(--dss-whale-menu);box-shadow:0 0 0 .5px var(--dss-whale-edge-3);' },
  { part: 'image.close.hover', css: 'box-shadow:0 0 0 1px var(--dss-whale-line);' },
  { part: 'disclosure.trigger', css: 'background:transparent;color:var(--dss-whale-accent-text);border-radius:var(--dss-whale-radius-xs);' },
  { part: 'disclosure.trigger.hover', css: 'background-color:var(--dss-whale-hover);' },
  ...Object.entries({ done: 'success', warning: 'warning', error: 'danger', idle: 'idle' }).map(([state, ink]) => ({
    part: `status.${state}`,
    css: `--dss-whale-status-ink:var(--dss-whale-mark-${ink});`
  })),
  { part: 'status.dot', css: 'color:var(--dss-whale-status-ink);' },
  { part: 'status.connector', css: 'border-color:currentColor;' },
  {
    part: 'status.step',
    css: `color:var(--dss-whale-status-ink,var(--dss-whale-host-secondary));
    border-color:var(--dss-whale-status-ink,var(--dss-whale-mark-idle));
    background-color:color-mix(in srgb,var(--dss-whale-status-ink,transparent) 14%,transparent);`
  },
  { part: 'status.spinner', css: 'color:var(--dss-whale-focus-ink);' },
  { part: 'status.spinner.track', css: 'stroke:var(--dss-whale-edge-3);' },
  {
    part: 'choice.checkbox',
    css: `appearance:none;box-sizing:border-box;display:inline-grid;place-items:center;flex:none;
    min-inline-size:14px;min-block-size:14px;padding:0;border:1px solid var(--dss-whale-edge-4);border-radius:var(--dss-whale-radius-xs);
    background:var(--dss-whale-input-major);color:var(--dss-whale-on-accent);
    &:is(:checked,:indeterminate) {background:var(--dss-whale-accent);border-color:var(--dss-whale-accent);}
    &:checked:not(:indeterminate)::before {content:'';width:7px;height:4px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg);}
    &:indeterminate::before {content:'';width:7px;border-top:2px solid currentColor;}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:2px;}
    &:disabled {opacity:1;cursor:not-allowed;color:var(--dss-whale-disabled-text);border-color:var(--dss-whale-edge-3);background:var(--dss-whale-disabled-surface);}`
  },
  { part: 'choice.pill.hover', css: 'background-color:var(--dss-whale-hover);' },
  {
    part: 'choice.pill.active',
    css: 'color:var(--dss-whale-accent-text);background-color:var(--dss-whale-nav-active);box-shadow:inset 0 0 0 1px var(--dss-whale-line);'
  },
  {
    part: 'label.tag',
    css: `border-radius:var(--dss-whale-radius-xs);background-color:var(--dss-whale-layer-3);color:var(--dss-whale-host-secondary);border-color:var(--dss-whale-edge-3);
    ${badgeTones}`
  },
  {
    part: 'label.dot-badge',
    // 工具结果的圆点跟随文字。底色向两侧延伸，保持原有标题和圆点的位置。
    css: `border-radius:var(--dss-whale-radius-xs);padding-inline:4px;margin-inline:-4px;${badgeTones}`
  },
  // 标题是匿名文本，改用普通行盒按字面居中。保留 16px 帮助按钮和 6px 间距，问号使用系统字形。
  {
    part: 'label.reasoning',
    css: `position:relative;display:block;align-content:center;box-sizing:border-box;min-block-size:1lh;
    padding-block-start:.05em;padding-inline-end:22px;text-box:trim-both cap alphabetic;
    & > button:only-child {position:absolute;inset-block:0;inset-inline-end:0;margin-block:auto;font-family:system-ui;line-height:1.2;}`
  },
  { part: 'label.tag.outline', css: 'background-color:transparent;color:var(--dss-whale-host-ink);' },
  { part: 'label.tag.solid', css: 'background-color:var(--dss-whale-layer-3);color:var(--dss-whale-host-ink);' },
  { part: 'label.tag.quiet', css: 'background-color:transparent;border-color:transparent;' },
  { part: 'label.tag.success', css: 'color:var(--dss-whale-success-text);' },
  { part: 'label.tag.info', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'label.tag.warning', css: 'color:var(--dss-whale-warning-text);' },
  { part: 'label.tag.danger', css: 'color:var(--dss-whale-danger-text);' },
  {
    part: 'label.preset.outline',
    css: 'border:.5px solid var(--dss-whale-edge-4);background-color:transparent;color:var(--dss-whale-host-ink);'
  },
  {
    part: 'label.preset.default',
    css: `background-color:var(--dss-whale-control-selected);color:var(--dss-whale-accent-text);
    box-shadow:inset 0 0 0 .5px var(--dss-whale-line);`
  },
  // 轨迹事件保留原来的分类底色和图标。消息、上下文标签只混合不透明的文字色。
  { part: 'diagnostic.tag.message', css: 'color:color-mix(in srgb,var(--dss-whale-accent-text) 90%,var(--dss-whale-danger-text));' },
  { part: 'diagnostic.tag.context', css: 'color:color-mix(in srgb,var(--dss-whale-success-text) 68%,var(--dss-whale-host-secondary));' },
  // 账本的 44px 标签槽需能容纳三个汉字。窄表沿用原有 19px 图标模式。
  { part: 'diagnostic.tag.compact', css: 'font-size:11px;@container (width > 620px) {padding-inline:3px;}' },
  { part: 'diagnostic.turn', css: 'font-size:10px;padding-inline:2px;' },
  { part: 'diagnostic.turn.between', css: 'inline-size:24px;text-align:center;white-space:normal;' },
  { part: 'progress.track', css: 'border-radius:0;background-color:var(--dss-whale-edge-3);' },
  { part: 'progress.fill', css: 'border-radius:0;background:var(--dss-whale-accent);' },
  { part: 'progress.native', css: 'appearance:none;border:0;border-radius:0;background-color:var(--dss-whale-edge-3);' },
  { part: 'progress.native.track', css: 'background:transparent;' },
  {
    part: 'progress.slider',
    css: `appearance:none;block-size:20px;cursor:pointer;border-radius:0;
    background:linear-gradient(var(--dss-whale-edge-3) 0 0) center/100% 4px no-repeat;
    @supports (width:attr(value type(<number>),0%)) {
      background-image:linear-gradient(to right,var(--dss-whale-accent) calc(attr(value type(<number>),0) * 1%),var(--dss-whale-edge-3) 0);
    }
    &::-webkit-slider-thumb {appearance:none;${sliderThumb}}
    &::-moz-range-track {background:transparent;}
    &::-moz-range-progress {height:4px;background:var(--dss-whale-accent);}
    &::-moz-range-thumb {${sliderThumb}}
    &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:2px;}`
  },
  ...['webkit', 'moz'].map((browser) => ({ part: `progress.native.fill.${browser}`, css: 'border-radius:0;background-color:var(--dss-whale-accent);' })),
  { part: 'progress.ring.track', css: 'stroke:var(--dss-whale-edge-3);' },
  { part: 'progress.ring.fill', css: 'stroke:var(--dss-whale-focus-ink);stroke-linecap:butt;' },
  { part: 'progress.segment.system', css: 'border-radius:0;background-color:var(--dss-whale-accent);' },
  { part: 'progress.segment.tools', css: 'border-radius:0;background-color:var(--dss-whale-host-warning);' },
  { part: 'progress.segment.messages', css: 'border-radius:0;background-color:var(--dss-whale-host-success);' }
]

/** 断连和重连中可重试，只有图标用状态色。恢复提示不画按钮框。 */
export function whaleConnectionBindings(retry: string, ready: string, icon: string): SurfaceBindings {
  const indicator = `:is(${retry},${ready})`
  const hover = ':hover'
  const active = ':active'
  return {
    'control.palette': retry,
    'connection.paint': retry,
    'control.edge': indicator,
    'form.action.hover': `${retry}:enabled${hover}:not(${active},[aria-disabled="true"])`,
    'form.action.press': `${retry}:enabled${active}:not([aria-disabled="true"])`,
    'control.focus.inset': `${retry}:focus-visible`,
    'label.primary': ready,
    'label.tag.quiet': ready,
    'status.warning': `${retry} > ${icon}`,
    'status.done': `${ready} > ${icon}`,
    'status.dot': `${indicator} > ${icon}`
  }
}

/** 组合搜索只在输入文字时点亮外框。搜索键和清空键各自显示焦点，内层输入保留原生透明底与无边布局。 */
export function whaleWorkspaceSearchBindings(search: string): SurfaceBindings {
  const field = `${search}:is(:focus-visible,:has(> input:focus-visible))`
  const focus = `${field}, ${search} > button:focus-visible`
  return { 'shell.search': search, 'field.focus': field, 'control.focus.inset': focus, 'field.system-focus': focus }
}

/** 模型菜单可独立挂载；使用已核实的部件类名。 */
export function whaleModelSelectBindings(trigger: string, menu: string, part: (key: string) => string, material: string, check: string): SurfaceBindings {
  const cell = `${menu}[role="menu"] button${part('cell')}[role="menuitem"]`
  const radio = `${menu} button${part('option')}[role="menuitemradio"]`
  const option = `:is(${radio},${cell})`
  // 只让一个候选项拥有导航高亮。已选项由宿主绘制的尾勾表示。
  const keyboard = `${menu}:has(button:focus-visible)`
  const current = `:is([data-highlighted],${part('optionActive')})`
  const active = `${option}:enabled:focus-visible, ${option}:enabled${current}:not(${keyboard} *)`
  const plate = `${menu} > div${material}[aria-hidden="true"]`
  const heading = `${menu} [data-menu-group] > [data-menu-group-heading]`
  const searchRow = `${menu} > ${part('searchRow')}`
  const search = `${searchRow} > span${part('search')}`
  const input = `${search} > input[type="text"][role="searchbox"]`
  const clear = `${searchRow} > button${part('searchClear')}`
  const focus = `${trigger}:focus-visible:not([data-selection-focus]), ${option}:focus-visible, ${clear}:focus-visible`
  return {
    'control.palette': `${trigger}, ${menu}`,
    // 入口沿用输入栏的透明底、圆角和前景，只在交互时绘制反馈。
    'control.edge': option,
    'shell.icon-button-hover': `${trigger}:enabled:hover`,
    'shell.icon-button-pressed': `${trigger}[aria-expanded="true"]`,
    'menu.tokens': menu,
    'panel.edge': menu,
    'popover.plate': plate,
    'material.elevation': menu,
    'popover.elevation.panel': menu,
    'field.text': search,
    'field.copy': input,
    'field.copy.placeholder': `${input}::placeholder`,
    'field.focus': `${search}:focus-within`,
    'control.icon-action': clear,
    'control.icon-action.hover': `${clear}:enabled:hover`,
    'menu.group.heading': heading,
    'menu.group.stuck': `${heading}[data-stuck]`,
    'choice.option': option,
    'choice.option.hover': `${option}:enabled:hover:not(${keyboard} *, ${menu}:has(button${current}) *)`,
    'choice.option.selected': active,
    'menu.item.selected.check': `${radio}[aria-checked="true"] > ${part('check')} > ${check}`,
    'label.secondary': `${cell} > ${part('cellValue')}, ${trigger} > ${part('triggerCaption')}`,
    'icon.ink': `${trigger} > ${part('chevron')}, ${cell} > ${part('cellChevron')}`,
    'control.focus.inset': focus,
    'field.system-focus': focus,
    'control.disabled': `${trigger}:disabled, ${option}:disabled, ${clear}:disabled`
  }
}

const solidLayers = whaleControlRules.filter(
  (rule) => 'when' in rule && rule.when === 'lite' && (rule.part === 'settings.panel' || rule.part === 'dialog.surface' || rule.part === 'popover.plate')
)

/** 仅输出面板、弹窗和浮层的实底规则。作用域和减少透明度的媒体条件由消费方指定。 */
export function renderWhaleSolidSurfaces(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  return renderSurfaceRules(solidLayers, bindings, scopes)
}

/** 工具条内的文字入口保留宿主内容宽度，只有展开、按下和键盘操作才显示状态。 */
export function whaleInlineActionBindings(action: string): SurfaceBindings {
  const available = `${action}:enabled:not([aria-disabled="true"])`
  const focus = `${action}:focus-visible`
  return {
    'size.compact': action,
    'size.control': action,
    'control.edge': action,
    'control.icon-action': action,
    'control.icon-action.hover': `${available}:hover:not(:active,[aria-expanded="true"])`,
    'form.action.press': `${available}:active`,
    'choice.option.selected': `${available}[aria-expanded="true"]:not(:active)`,
    'control.focus.inset': focus,
    'field.system-focus': focus,
    'label.disabled': `${action}:is(:disabled,[aria-disabled="true"])`
  }
}

/** 预设卡片只处理标题里的身份标签，保留损坏提示等独立状态。 */
export function whalePresetTagBindings(button: string, tag: string): SurfaceBindings {
  return {
    'label.preset.outline': `${button}[aria-pressed="false"] > ${tag}[data-tone="outline"]`,
    'label.preset.default': `${button}[aria-pressed="true"] > ${tag}[data-tone="solid"]`
  }
}

/** 独立日期和时钟与嵌入面板使用同一批选中、悬停和焦点规则。 */
export function whalePickerBindings(calendar: string, clock: string, pager: string) {
  const cell = `${calendar} [role="grid"] [role="gridcell"][aria-selected]`
  const option = `:is(${cell},${clock} [role="listbox"] > [role="option"][aria-selected])`
  const hover = ':hover'
  const focus = ':focus-visible'
  return {
    'panel.edge': `${calendar}, ${clock}`,
    'label.secondary': `${calendar} [role="columnheader"]`,
    'control.edge': `${option}, ${pager}`,
    'control.icon-action': pager,
    'control.icon-action.hover': `${pager}:enabled${hover}`,
    'choice.option': option,
    'choice.option.hover': `${option}[aria-selected="false"]${hover}`,
    'choice.option.current': `${cell}[aria-current="date"]`,
    'choice.option.selected': `${option}[aria-selected="true"]`,
    'control.focus.inset': `${option}${focus}, ${pager}:focus-visible`
  }
}

export function renderWhaleSurfaceBindings(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  const picker = bindings['field.picker']
  const text = [bindings['field.text'], bindings['search.field']].filter(Boolean).join(', ')
  const focus = [bindings['field.system-focus'], text && `:is(${text})${whaleTextFocus}`].filter(Boolean).join(', ')
  const systemFocus = focus ? `@media (forced-colors: active) { ${scopes.base} :is(${focus}) { outline: 2px solid Highlight; outline-offset: -2px; } }` : ''
  const touch = [bindings['size.control'], bindings['size.touch']].filter(Boolean).join(',')
  const systemTouch = touch ? `@media (forced-colors:active) and (pointer:coarse) {${scopes.base} :is(${touch}) {box-sizing:border-box;${touchTarget}}}` : ''
  return (
    renderSurfaceRules(whaleSurfaceRules, bindings, scopes) +
    renderWhaleSelectionStyles(bindings, scopes) +
    (picker ? renderSelectionPickerCss(`${scopes.base} ${picker}`) : '') +
    systemFocus +
    systemTouch
  )
}

export { renderWhaleSurfaceBindings as renderWhaleSurfaces }

export { whalePrimitiveRules, whaleScrollbarBindings } from './whale-primitives.ts'
