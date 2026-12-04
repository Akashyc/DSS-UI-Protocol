// 主题色：用户只给一个颜色 A，其余配色由它推算。不引入第三方库。
// 对比度对着「面板底色」算，各插件的面板底不同：默认用灵魂狭间的，操作终端传它自己的 surface。

export const DEFAULT_ACCENT = '#4C6AFC'
// 保留旧海图使用的对比度计算基准。
const SURFACE = { dark: '#0B1022', light: '#EEF1F8' }

export const isHex = (s: unknown): s is string => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s)

export function hexToRgb(hex: string): [number, number, number] {
  if (!isHex(hex)) throw new Error(`颜色要写成 #RRGGBB：${hex}`)
  const n = parseInt(hex.slice(1), 16)
  return [n >> 16, (n >> 8) & 255, n & 255]
}
export const rgbToHex = (rgb: readonly [number, number, number]): string =>
  `#${rgb
    .map((c) =>
      Math.round(Math.min(255, Math.max(0, c)))
        .toString(16)
        .padStart(2, '0')
    )
    .join('')
    .toUpperCase()}`

export const toLin = (c: number): number => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
export const toSrgb = (c: number): number => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

/** WCAG 相对亮度与对比度。 */
export const luminance = (hex: string): number => {
  const [r, g, b] = hexToRgb(hex).map(toLin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** SRGB ↔ OKLCH（Björn Ottosson 的 OKLab）。 */
export function toOklch(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(toLin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, B), Math.atan2(B, A)]
}
export function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const A = C * Math.cos(H)
  const B = C * Math.sin(H)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ]
}
/** 超出 sRGB 时降彩度，保住色相和明度。 */
export function fromOklch(L: number, C: number, H: number): string {
  let c = C
  for (let i = 0; i < 40; i++, c *= 0.92) {
    const lin = oklchToRgb(L, c, H)
    if (lin.every((v) => v >= -1e-4 && v <= 1 + 1e-4)) return rgbToHex(lin.map((v) => toSrgb(Math.min(1, Math.max(0, v)))) as [number, number, number])
  }
  return rgbToHex(oklchToRgb(L, 0, H).map((v) => toSrgb(Math.min(1, Math.max(0, v)))) as [number, number, number])
}

// 文字的起点明度：默认色这样推出 #9DAEFF 左右；不够 4.5:1 时继续往亮（或往暗）调
const TEXT_L = { dark: 0.78, light: 0.45 }

/** 面板底上的主题色文字：保持色相与彩度，调明度到对比度 ≥ 4.5:1。 */
export function accentText(hex: string, mode: 'light' | 'dark' = 'dark', surface: Readonly<{ light: string; dark: string }> = SURFACE): string {
  const [L0, C0, H] = toOklch(hex)
  // 浅色要压暗，淡色（如 #FFB7C5）彩度低，压暗后发灰；补到 0.12（预设都不低于它），近灰色不动
  const C = mode === 'light' && C0 > 0.03 ? Math.max(C0, 0.12) : C0
  const bg = surface[mode]
  const dir = mode === 'dark' ? 1 : -1
  let L = mode === 'dark' ? Math.max(L0, TEXT_L.dark) : Math.min(L0, TEXT_L.light)
  let out = fromOklch(L, C, H)
  while (contrast(out, bg) < 4.5 && L > 0 && L < 1) {
    L += dir * 0.01
    out = fromOklch(L, C, H)
  }
  return out
}
