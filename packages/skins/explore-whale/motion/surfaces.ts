import type { SurfaceRule } from '../../../ui/index.ts'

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
