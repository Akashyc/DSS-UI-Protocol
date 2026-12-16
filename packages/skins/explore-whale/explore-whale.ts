import { accentText, contrast, fromOklch, toOklch } from '../../ui/color.ts'
import { defineSkin, type SkinDefinition } from '../../ui/index.ts'
import { decorations } from './decorations.ts'
import { whaleActions, whaleDialogTransform, whaleEnterCurve, whaleMotion } from './motion/timing.ts'

export { whaleActions }

// 铰链放在近端，让宽面向内退，而不是将远角投出裁切边界。
export const whaleProjection = { depth: 1000, side: 3.5, sideRake: 1.25, sideRise: 5, panel: 6.5, float: 0.85, chat: 3.5 } as const

// 锚定浮层用独立的 rotate，保留宿主的定位、缩放和开合动画。
export const whaleFloatPlane = `@media (prefers-reduced-motion:no-preference) {
  rotate:var(--dss-whale-float-rotate,${whaleProjection.float}deg);
}`

// 子框或未传送到 body 的固定提示使用视口坐标。此时父面板不能建立新的定位参照。
export const whalePlaneTarget =
  ':not(:fullscreen,[data-fullscreen]:not([data-fullscreen="false"]),[data-shortcut-modal="platform"]):not(:has([aria-modal="true"]:not(dialog),[role="tooltip"][data-side]:not([data-portal])))'

/** 居中弹窗保留原有定位偏移。大窗口增加透视距离，避免把近侧边角推出视口。 */
export const whaleDialogPlane = (offset = '') => `
  @media (prefers-reduced-motion:no-preference) {
    &${whalePlaneTarget} {
      transform:${offset} perspective(max(${whaleProjection.depth}px,75vw,100vh)) rotateY(-${whaleProjection.panel}deg) rotateX(1.6deg);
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

/** 旧终端静态背景的浅色与深色表面。 */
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
  base: { light: 'rgba(223, 225, 229, 0)', dark: 'rgba(13, 14, 16, 0)' },
  layer1: { light: 'rgba(255, 255, 255, 0.58)', dark: 'rgba(27, 28, 32, 0.52)' },
  layer2: { light: 'rgba(242, 243, 246, 0.52)', dark: 'rgba(35, 37, 42, 0.46)' },
  overlay: { light: 'rgba(246, 247, 250, 0.96)', dark: 'rgba(12, 14, 20, 0.90)' },
  edge1: { light: 'rgba(20, 22, 26, 0.10)', dark: 'rgba(255, 255, 255, 0.07)' },
  edge2: { light: 'rgba(20, 22, 26, 0.17)', dark: 'rgba(255, 255, 255, 0.13)' },
  label: { light: '#14181b', dark: '#f2f4f7' },
  secondary: { light: '#565c66', dark: '#b9bfc7' },
  error: { light: '#bd414a', dark: '#ff8580' },
  success: { light: '#05756c', dark: '#54cfbe' },
  warning: { light: '#96600c', dark: '#f2bc63' },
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
  // 离线图鉴和独立终端未必有宿主主题层，直接取同一组明暗色。宿主窗口仍由公开词元投影。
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

/** 离线生成稳定组件声明；不读取设置或挂载宿主，颜色非法时不生成皮肤。 */
export function createExploreWhaleSkin(input?: unknown):
  | Extract<AccentResult, { ok: false }>
  | (Extract<AccentResult, { ok: true }> & {
      skin: SkinDefinition
      material: ExploreWhaleMaterial
    }) {
  const parsed = parseExploreWhaleAccent(input)
  if (!parsed.ok) return parsed

  const { accent } = parsed.options
  const text = { light: accentText(accent, 'light', controlPressed), dark: accentText(accent, 'dark', controlPressed) }
  const square = { radius: 2 }
  const panel = { light: { background: '#f6f7faf5', radius: 4 }, dark: { background: '#0c0e14e6', radius: 4 } }
  const hover = { light: { background: '#14161a0d' }, dark: { background: '#ffffff0f' } }
  const skin = defineSkin(
    {
      actions: whaleActions,
      motion: whaleMotion,
      settings: { accent: { type: 'color', label: '强调色', default: accent } },
      global: {
        light: { foreground: exploreWhaleColors.label.light, background: staticSurfaces.light },
        dark: { foreground: exploreWhaleColors.label.dark, background: staticSurfaces.dark }
      },
      rules: [
        { part: 'button.surface', light: square, dark: square },
        {
          part: 'button.surface',
          variant: 'primary',
          light: { foreground: text.light, background: '#0000' },
          dark: { foreground: text.dark, background: '#0000' }
        },
        { part: 'button.surface', state: 'hover', ...hover },
        { part: 'button.surface', state: 'pressed', light: { background: controlPressed.light }, dark: { background: controlPressed.dark } },
        { part: 'button.surface', state: 'disabled', light: { ...square, decoration: '#14161a24' }, dark: { ...square, decoration: '#ffffff2b' } },
        {
          part: 'input.surface',
          light: { ...square, background: '#ffffff94', decoration: '#14161a2b' },
          dark: { ...square, background: '#1b1c2085', decoration: '#ffffff21' }
        },
        { part: 'input.surface', property: 'borderColor', state: 'focus', value: '$accent' },
        { part: 'select.trigger', light: square, dark: square },
        { part: 'select.trigger', state: 'hover', ...hover },
        { part: 'switch.track', light: square, dark: square },
        { part: 'switch.track', property: 'backgroundColor', state: 'checked', value: '$accent' },
        { part: 'switch.thumb', light: square, dark: square },
        { part: 'checkbox.control', light: square, dark: square },
        { part: 'checkbox.control', state: 'checked', light: { background: '$accent' }, dark: { background: '$accent' } },
        {
          part: 'composer.action',
          light: { ...square, background: '$accent', foreground: '#ffffff/$accent' },
          dark: { ...square, background: '$accent', foreground: '#ffffff/$accent' }
        },
        {
          part: 'composer.surface',
          light: { background: '#ffffffbc', border: '#14161a2b', radius: 4 },
          dark: { background: '#1b1c20c2', border: '#ffffff21', radius: 4 }
        },
        { part: 'sidebar.surface', light: { background: '#f0f1f480' }, dark: { background: '#11121573' } },
        { part: 'navigation.item', state: 'hover', ...hover },
        { part: 'segment.surface', light: square, dark: square },
        { part: 'segment.indicator', light: square, dark: square },
        { part: 'menu.surface', ...panel },
        { part: 'menu.item', light: square, dark: square },
        { part: 'menu.item', state: 'hover', ...hover },
        { part: 'dialog.surface', ...panel },
        { part: 'dialog.mask', light: { background: '#16192442' }, dark: { background: '#00000070' } },
        { part: 'hover.surface', ...panel },
        {
          part: 'toast.surface',
          light: { foreground: '#f2f4f7', background: '#1b1c20f5', radius: 4 },
          dark: { foreground: '#14181b', background: '#f2f3f6f5', radius: 4 }
        },
        { part: 'progress.fill', light: { background: '$accent' }, dark: { background: '$accent' } }
      ]
    },
    decorations(whaleProjection)
  )
  const material = {
    ...exploreWhaleColors,
    brand: { light: text.light, dark: accent },
    accent,
    text,
    line: { light: accentLine(accent, 'light'), dark: accentLine(accent, 'dark') },
    onAccent: contrast(accent, '#ffffff') >= contrast(accent, '#14161a') ? '#ffffff' : '#14161a'
  }
  return { ...parsed, skin, material }
}
