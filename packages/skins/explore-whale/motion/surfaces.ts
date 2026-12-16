import type { SurfaceRule } from '../../../ui/component-surfaces.ts'

const cover = 'position:absolute;inset:0;pointer-events:none;'
const edge = `${cover}opacity:0;`
const signal = 'var(--dss-whale-line)'
const spark = 'var(--dss-whale-spark)'

/** 终端菜单的斜面和边线只绘制在装饰层。 */
export const whaleMotionRules: readonly SurfaceRule[] = [
  { part: 'motion.palette', when: 'light', css: '--dss-whale-spark:#a6f9ff;' },
  { part: 'motion.palette', when: 'dark', css: '--dss-whale-spark:#edffff;' },
  { part: 'motion.plane', css: `${cover}overflow:hidden;border-radius:inherit;transform-origin:right bottom;` },
  { part: 'motion.menu.below', css: 'transform-origin:center;transform:scale(var(--dss-whale-menu-direction,1),-1);' },
  { part: 'motion.menu.edge-x', css: `${edge}top:auto;height:2px;background:linear-gradient(to right,${spark},${signal} 11%,transparent 94%);` },
  { part: 'motion.menu.edge-y', css: `${edge}left:auto;width:2px;background:linear-gradient(to bottom,${spark},${signal} 11%,transparent 94%);` }
]
