import type { SurfaceRule } from '../../ui/component-surfaces.ts'
import { whaleViewportFixed } from './drawing/viewport-layers.ts'
import { exploreWhaleColors, whaleDialogPlane, whaleFloatPlane, whaleProjection } from './material.ts'

// 高光与底漆分开，关闭磨砂时仍保留顶面的亮度变化。
export const whaleOverlaySurface = 'background:var(--dss-whale-overlay-bg);backdrop-filter:var(--dss-whale-overlay-filter);'
// 单独生成实底样式的插件可能没有绑定 material.palette。
export const whaleSolidOverlaySurface =
  'background:var(--dss-whale-overlay-sheen,none),var(--dss-whale-overlay-solid,var(--dss-whale-surface-base,Canvas));backdrop-filter:none;'

// 已有磨砂窗口内的子浮层沿用实色和高光，避免嵌套采样。挂在窗口外的独立菜单仍用自己的背板。
const nestedSurface = '--dss-whale-overlay-bg:var(--dss-whale-overlay-sheen),var(--dss-whale-overlay-solid);--dss-whale-overlay-filter:none;'
// 浮层按视口定位时，把磨砂放回背板，避免滤镜改变子层的定位参照。
export const whaleOverlayPanel = `${whaleOverlaySurface} & > * {${nestedSurface}}
  &:has(${whaleViewportFixed}) {
    isolation:isolate; background:none; backdrop-filter:none;
    &::before {content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;${whaleOverlaySurface}}
  }`

const solid = '--dss-whale-overlay-fill:var(--dss-whale-overlay-solid);--dss-whale-overlay-filter:none;'

/** 窗口、局部皮肤和图鉴各自按主题取色。透明度仅作用于底漆。 */
export const whaleOverlayRules: readonly SurfaceRule[] = [
  {
    part: 'material.palette',
    when: 'light',
    css: `--dss-whale-overlay-solid:#f6f7fa;--dss-whale-overlay-tint:${exploreWhaleColors.overlay.light};
    --dss-whale-overlay-sheen:linear-gradient(180deg,rgb(255 255 255 / .5),transparent 42%);`
  },
  {
    part: 'material.palette',
    when: 'dark',
    css: `--dss-whale-overlay-solid:#0c0e14;--dss-whale-overlay-tint:${exploreWhaleColors.overlay.dark};
    --dss-whale-overlay-sheen:linear-gradient(180deg,rgb(255 255 255 / .035),transparent 42%);`
  },
  {
    part: 'material.palette',
    css: `--dss-whale-overlay-fill:var(--dss-whale-overlay-tint);
    --dss-whale-overlay-bg:var(--dss-whale-overlay-sheen),var(--dss-whale-overlay-fill);
    --dss-whale-overlay-filter:blur(12px) saturate(110%);
    --dss-whale-menu:var(--dss-whale-overlay-fill);--dss-whale-menu-filter:var(--dss-whale-overlay-filter);
    @media (prefers-reduced-motion:no-preference) {--dss-whale-float-rotate:${whaleProjection.float}deg;}
    @media (prefers-reduced-transparency:reduce) {${solid}}
    @supports not (backdrop-filter:blur(1px)) {${solid}}`
  },
  { part: 'material.palette', when: 'lite', css: solid },
  { part: 'overlay.solid', css: solid },
  { part: 'overlay.dialog-plane', css: whaleDialogPlane() },
  { part: 'overlay.plane', css: `${whaleFloatPlane} &[role="tooltip"][popover="manual"] {inset:auto;margin:0;border:0;}` },
  { part: 'overlay.surface', css: whaleOverlaySurface },
  { part: 'overlay.menu-backing', css: whaleOverlaySurface },
  { part: 'overlay.modal', css: whaleOverlayPanel }
]
