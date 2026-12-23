import { accentText, contrast, fromOklch, toOklch } from '../../ui/color.ts'
import { whaleViewportFixed } from './drawing/viewport-layers.ts'
import { whaleActions, whaleDialogTransform, whaleEnterCurve } from './motion/timing.ts'

export { whaleActions }

// 铰链放在近端，让宽面向内退，而不是将远角投出裁切边界。
export const whaleProjection = { depth: 1000, side: 3.5, sideRake: 1.25, sideRise: 5, panel: 6.5, float: 0.85, chat: 3.5 } as const

// 只有通知轻倾，用独立的 rotate 保留宿主的开合动画。
export const whaleFloatPlane = `@media (prefers-reduced-motion:no-preference) {
  rotate:var(--dss-whale-float-rotate,${whaleProjection.float}deg);
}`

// 顶层提示和挂在 body 的提示直接按视口定位，不需要撤去父面板的透视。
export const whalePlaneTarget = `:not(:fullscreen,[data-fullscreen]:not([data-fullscreen="false"]),[data-shortcut-modal="platform"]):not(:has([aria-modal="true"]:not(dialog),[role="tooltip"][data-side]:not([data-portal],[popover]),${whaleViewportFixed}))`

export const whaleDialogView = `var(--dss-whale-dialog-view,perspective(max(${whaleProjection.depth}px,75vw,100vh)) rotateY(-${whaleProjection.panel}deg) rotateX(1.6deg))`

/** 居中弹窗保留原有定位偏移。大窗口增加透视距离，避免把近侧边角推出视口。 */
export const whaleDialogPlane = (offset = '') => `
  @media (prefers-reduced-motion:no-preference) {
    &${whalePlaneTarget} {
      transform:${offset} ${whaleDialogView};
      transform-origin:50% 45%;
    }
  }`

// 外框始终留在原节点上，恢复动效或关闭子对话框时不重播。
const frameTiming = `${whaleActions.panel.durationMs}ms ${whaleEnterCurve}`
export const whaleModalFrame = `
  &::after {
    content:""; position:absolute; inset:0; pointer-events:none; border-radius:inherit;
    box-shadow:inset 0 0 0 1px var(--dss-whale-line); opacity:0;
  }
  @media (min-width:761px) and (prefers-reduced-motion:no-preference) {
    &::after { transition:var(--dss-whale-frame-transition,transform ${frameTiming},opacity ${frameTiming}); }
    @starting-style {
      &:not(:has([aria-modal="true"]:not(dialog)))::after { transform:${whaleDialogTransform(0)}; opacity:.8; }
    }
  }`
export const whaleModalPlane = (offset = '') => whaleDialogPlane(offset) + whaleModalFrame
export const whalePlaneRim = `content:"";position:absolute;inset:2px;pointer-events:none;border-radius:inherit;
  box-shadow:inset 1px 1px rgb(255 255 255 / .14),inset -1px -1px rgb(12 14 20 / .14),inset 0 0 0 1px var(--dss-whale-edge-3);`

/** 会话边缘与拖动时露出的静态底色。 */
export const staticSurfaces = { light: '#F2F3F6', dark: '#1B1C20' } as const
export const controlPressed = { light: '#d1d6df', dark: '#42464f' } as const

/** 旧色板只保留名称和设计色值；首项为皮肤默认色。 */
export const exploreWhalePalette = [
  { name: '深海蓝', accent: '#4c6afc' },
  { name: '封锁橙', accent: '#ff7a1a' },
  { name: '信号青', accent: '#2ec4b6' },
  { name: '星云紫', accent: '#8b5cf6' },
  { name: '樱粉', accent: '#f05a8c' },
  { name: '皇冠金', accent: '#e3b341' },
  { name: '极光绿', accent: '#3dba7e' }
] as const

/** 旧公开层的明暗设计值；宿主键名与样式落点由 DSH 适配层维护。 */
export const exploreWhaleColors = {
  base: { light: '#dfe1e500', dark: '#0d0e1000' },
  layer1: { light: 'rgba(255, 255, 255, 0.58)', dark: 'rgba(27, 28, 32, 0.52)' },
  layer2: { light: 'rgba(242, 243, 246, 0.52)', dark: 'rgba(35, 37, 42, 0.46)' },
  overlay: { light: 'rgba(246, 247, 250, 0.96)', dark: 'rgba(12, 14, 20, 0.90)' },
  edge1: { light: 'rgba(20, 22, 26, 0.10)', dark: 'rgba(255, 255, 255, 0.07)' },
  edge2: { light: 'rgba(20, 22, 26, 0.17)', dark: 'rgba(255, 255, 255, 0.13)' },
  label: { light: '#14181b', dark: '#f2f4f7' },
  secondary: { light: '#565c66', dark: '#b9bfc7' },
  // 信号色块不随底色压暗，细线和小字另用 mark 与 text 色。
  error: { light: '#ff8580', dark: '#ff8580' },
  success: { light: '#54cfbe', dark: '#54cfbe' },
  warning: { light: '#f2bc63', dark: '#f2bc63' },
  idle: { light: '#63758e', dark: '#9daec7' },
  sidebar: { light: 'rgba(240, 241, 244, 0.50)', dark: 'rgba(17, 18, 21, 0.45)' }
} as const

type ColorPair = Readonly<{ light: string; dark: string }>
export type ExploreWhaleMaterial = typeof exploreWhaleColors & {
  readonly brand: ColorPair
  readonly accent: string
  readonly text: ColorPair
  readonly line: ColorPair
  readonly onAccent: string
}

/** 深海蓝沿用明暗对照稿，其他种子按色相派生，最深的浅色底和最亮的深色底都留足对比。 */
function accentLine(accent: string, mode: 'light' | 'dark') {
  if (accent === exploreWhalePalette[0].accent) return mode === 'light' ? '#435ff0' : '#849dff'
  const light = mode === 'light'
  const [l, c, h] = toOklch(accent)
  const chroma = light && c > 0.03 ? Math.max(0.12, c) : c
  let level = l
  let line = accent
  while (contrast(line, controlPressed[mode]) < 3 && (light ? level > 0 : level < 1)) {
    level = light ? Math.max(0, level - 0.01) : Math.min(1, level + 0.01)
    line = fromOklch(level, chroma, h)
  }
  return line
}

/** 只插入已解析的皮肤色。独立渲染时一并提供宿主词元对应的明暗色。 */
export function whalePaint(material: ExploreWhaleMaterial, mode: 'light' | 'dark', source: 'host' | 'local' = 'host') {
  const light = mode === 'light'
  const standard = material.accent === exploreWhalePalette[0].accent
  const [, c, h] = toOklch(material.accent)
  const selected = standard ? (light ? '#e3e9ff' : '#2b3659') : fromOklch(light ? 0.935 : 0.34, Math.min(c, light ? 0.04 : 0.06), h)
  const focus = standard ? (light ? '#354ece' : '#adbeff') : material.text[mode]
  const tagInfo = light && standard ? '#3854ef' : material.text[mode]
  // 组件库单独使用时可能缺少宿主主题层，直接取同一组明暗色。宿主窗口仍由公开词元投影。
  const local =
    source === 'local'
      ? `--dss-whale-host-ink:${material.label[mode]};--dss-whale-host-secondary:${material.secondary[mode]};
      --dss-whale-host-danger:${material.error[mode]};--dss-whale-host-success:${material.success[mode]};
      --dss-whale-host-warning:${material.warning[mode]};--dss-whale-host-idle:${material.idle[mode]};`
      : ''
  return `${local}--dss-whale-focus-ink:${focus};--dss-whale-accent:${material.accent};--dss-whale-line:${material.line[mode]};
    --dss-whale-control-selected:${selected};--dss-whale-accent-text:${material.text[mode]};--dss-whale-on-accent:${material.onAccent};
    --dss-whale-tag-info-text:${tagInfo};`
}

type AccentResult = { ok: true; options: { accent: string } } | { ok: false; error: string }

function toHex(channels: readonly number[]): string {
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`
}

/** 仅省略颜色时使用默认值；成功时只返回可存储的小写六位 HEX，非法输入显式失败。 */
export function parseExploreWhaleAccent(input?: unknown): AccentResult {
  if (input === undefined) return { ok: true, options: { accent: exploreWhalePalette[0].accent } }
  if (typeof input === 'string') {
    const value = input.trim().toLowerCase()
    if (/^#[0-9a-f]{6}$/u.test(value)) return { ok: true, options: { accent: value } }
    if (/^#[0-9a-f]{3}$/u.test(value)) {
      return { ok: true, options: { accent: value.replace(/[0-9a-f]/gu, (digit) => digit.repeat(2)) } }
    }
    const triplet = /^rgb\(([\s\S]*)\)$/u.exec(value)?.[1] ?? value
    if (/^\s*[0-9]{1,3}\s*,\s*[0-9]{1,3}\s*,\s*[0-9]{1,3}\s*$/u.test(triplet)) {
      const channels = triplet.split(',').map(Number)
      if (channels.every((channel) => channel <= 255)) return { ok: true, options: { accent: toHex(channels) } }
    }
  }
  return { ok: false, error: '强调色须为 #RGB、#RRGGBB 或 0–255 的逗号分隔 RGB 整数三元组' }
}

export function whaleMaterial(accent: string): ExploreWhaleMaterial {
  const text = { light: accentText(accent, 'light', controlPressed), dark: accentText(accent, 'dark', controlPressed) }
  return {
    ...exploreWhaleColors,
    brand: { light: accent, dark: accent },
    accent,
    text,
    line: { light: accentLine(accent, 'light'), dark: accentLine(accent, 'dark') },
    onAccent: contrast(accent, '#ffffff') >= contrast(accent, '#14161a') ? '#ffffff' : '#14161a'
  }
}
