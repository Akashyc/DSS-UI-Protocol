import { renderSurfaceRules, type SurfaceBindings, type SurfaceRule, type SurfaceScopes } from '../../../ui/component-surfaces.ts'

const cover = 'position:absolute;inset:0;pointer-events:none;'
const track = `${cover}bottom:auto;overflow:hidden;`
const edge = `${cover}opacity:0;`
const signal = 'var(--dss-whale-line)'
const spark = 'var(--dss-whale-spark)'

/** 只映射到独立装饰层。选中、成功和错误的静态样式由真实控件持有。 */
export const whaleMotionRules: readonly SurfaceRule[] = [
  { part: 'motion.palette', when: 'light', css: '--dss-whale-spark:#a6f9ff;' },
  { part: 'motion.palette', when: 'dark', css: '--dss-whale-spark:#edffff;' },
  { part: 'motion.signal.track', css: `${track}height:3px;` },
  { part: 'motion.signal.line', css: `${cover}background:${signal};transform:translateX(-100%);` },
  { part: 'motion.signal.current', css: 'transform:translateX(0);' },
  { part: 'motion.signal.tip', css: `${edge}background:linear-gradient(90deg,transparent,${spark} 85%) right / 11px 100% no-repeat;` },
  { part: 'motion.plane', css: `${cover}overflow:hidden;border-radius:inherit;transform-origin:right bottom;` },
  { part: 'motion.menu.below', css: 'transform-origin:center;transform:scale(var(--dss-whale-menu-direction,1),-1);' },
  { part: 'motion.menu.edge-x', css: `${edge}top:auto;height:2px;background:linear-gradient(to right,${spark},${signal} 11%,transparent 94%);` },
  { part: 'motion.menu.edge-y', css: `${edge}left:auto;width:2px;background:linear-gradient(to bottom,${spark},${signal} 11%,transparent 94%);` },
  { part: 'motion.tool.title', css: 'position:relative;' },
  { part: 'motion.tool.track', css: `${track}height:2px;` },
  {
    part: 'motion.tool.line',
    css: `display:block;width:40%;height:100%;background:linear-gradient(90deg,transparent,${signal},transparent);transform:translateX(-100%);`
  },
  {
    part: 'motion.tool.pins',
    css: `${edge}inset:4px;--pin:linear-gradient(var(--dss-whale-host-success,currentColor) 0 0);
    background:var(--pin) left top / 3px 3px no-repeat,var(--pin) right bottom / 3px 3px no-repeat;`
  }
]

const toolMark = '[data-dss-whale-tool]'
export const whaleToolBindings: SurfaceBindings = {
  'motion.tool.title': `[data-disclosure-header]:has(> ${toolMark})`,
  'motion.tool.track': '[data-dss-whale-tool="sweep"]',
  'motion.tool.line': '[data-dss-whale-tool="sweep"] > span',
  'motion.tool.pins': '[data-dss-whale-tool="pins"]'
}

const trackSelector = '[data-dss-whale-signal]'
const itemRules: readonly SurfaceRule[] = [
  ...whaleMotionRules,
  { part: 'selection.host', css: 'position:relative;' },
  { part: 'selection.layer', css: 'position:absolute;top:0;left:0;z-index:1;width:0;height:0;pointer-events:none;' },
  {
    part: 'selection.item',
    css: `&[data-dss-whale-selecting] {--dss-whale-rest-line:transparent;}
      &:active:not(:has(button:active),[aria-disabled="true"],[inert]) {background-color:var(--dss-whale-control-pressed);}`
  },
  { part: 'selection.focus', css: 'outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;' }
]

/** 宿主与标本共用局部信号层。焦点只属于实际命中的行、页签或内部按钮。 */
export function renderWhaleSelectionStyles(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  const items = [bindings['shell.session'], bindings['dock.tab']].filter(Boolean).join(',')
  if (!items) return ''
  const item = `:is(${items})`
  const focus = `${item}:focus-visible, ${item} button:focus-visible`
  const layer = '[data-dss-whale-selection-layer]'
  const track = `${layer} > ${trackSelector}`
  const styles = renderSurfaceRules(
    itemRules,
    {
      'selection.host': '[data-dss-whale-selection-host]',
      'selection.layer': layer,
      'selection.item': item,
      'selection.focus': `${item}:not([role="treeitem"][aria-selected="true"]):focus-visible, ${item} button:focus-visible`,
      'motion.palette': ':scope',
      'motion.signal.track': track,
      'motion.signal.line': `${track} > span`,
      'motion.signal.current': `${track}[data-dss-whale-signal="current"] > span`,
      'motion.signal.tip': `${track} > span > span`
    },
    scopes
  )
  return `${styles}
    @media (forced-colors:active) {
      ${scopes.base} :is(${focus}) {outline:2px solid Highlight;outline-offset:-2px;}
      ${scopes.base} ${item}[aria-selected="true"] {text-decoration:underline;}
    }`
}
