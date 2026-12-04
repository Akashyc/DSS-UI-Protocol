import { ORCA_PROFILE, type OrcaPart } from './orca-profile.ts'

const alphabet = '01:+=/∿·λ深汐波'
const speckCounts = { fluke: [46, 36], fin: [53, 36], body: [302, 104] } as const
const tau = Math.PI * 2

export const ATLAS_PRELUDE_COUNTS = { noise: 84, drops: 54, letters: 8 } as const

interface OrcaSpeck {
  x: number
  y: number
  part: OrcaPart
  ink: number
  size: number
  ch: string
  dx: number
  dy: number
  phase: number
}

/** 开场和粒点共用原有随机序列；背景可跳过开场用掉的次数。 */
export function createOrcaRandom(skip = 0) {
  let seed = 0x574831
  const step = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)
  for (let i = 0; i < skip; i++) step()
  return () => step() / 4294967296
}

export const orcaGlyph = (rand: () => number) => alphabet[Math.floor(rand() * alphabet.length)]

/** 在同一侧影上按原部位、原顺序取样；背景不必构造开场的水层数据。 */
export function sampleOrcaSpecks(rand?: () => number) {
  const { noise, drops, letters } = ATLAS_PRELUDE_COUNTS
  // 浮尘取位置、相位和字符；雨滴取位置、速度和定长字符序列。
  const next = rand ?? createOrcaRandom(noise * 5 + drops * (3 + letters))
  const specks: OrcaSpeck[] = []
  for (const { vertices, edge, part } of ORCA_PROFILE.parts) {
    const [interior, rim] = speckCounts[part]
    const speck = (x: number, y: number, lip: boolean) => {
      specks.push({
        x,
        y,
        part,
        ink: lip ? 0.72 : 0.25 + next() * 0.52,
        size: 0.65 + next() * 1.2,
        ch: orcaGlyph(next),
        dx: (next() - 0.5) * 620,
        dy: (next() - 0.44) * 370,
        phase: next() * tau
      })
    }
    // 等弧长取样，避免吻部折点聚成整块白斑。
    let length = 0
    const ends = edge.map(([x, y], i) => {
      const b = edge[(i + 1) % edge.length]
      return (length += Math.hypot(b[0] - x, b[1] - y))
    })
    for (let i = 0, j = 0; i < rim; i++) {
      const d = (length * (i + 0.7 * next())) / rim
      while (ends[j] < d && j < edge.length - 1) j++
      const a = edge[j]
      const b = edge[(j + 1) % edge.length]
      const v = 1 - (ends[j] - d) / (ends[j] - (ends[j - 1] || 0) || 1)
      speck(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, true)
    }
    const xs = vertices.map((p) => p[0])
    const ys = vertices.map((p) => p[1])
    const x0 = Math.min(...xs)
    const y0 = Math.min(...ys)
    const width = Math.max(...xs) - x0
    const height = Math.max(...ys) - y0
    for (let tries = 0, n = 0; n < interior && tries < interior * 24; tries++) {
      const x = x0 + next() * width
      const y = y0 + next() * height
      let inside = false
      for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
        const a = edge[i]
        const b = edge[j]
        if (a[1] > y !== b[1] > y && x < a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])) inside = !inside
      }
      if (inside) {
        speck(x, y, false)
        n++
      }
    }
  }
  return specks
}

/** 用逻辑像素设定字符；调用方负责将点投影到对应姿态。 */
export function setOrcaGlyphStyle(ctx: CanvasRenderingContext2D, compact: boolean) {
  ctx.font = `${compact ? 8 : 10}px ui-monospace, monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
}

export const orcaSpeckSize = (speck: OrcaSpeck, scale: number, hit = 0) => Math.max(0.67, scale * speck.size) + 0.55 * hit

/** 同样的方形粒点与稀疏字符；透明度和着色由场景提供。 */
export function drawOrcaSpeck(ctx: CanvasRenderingContext2D, ch: string, index: number, x: number, y: number, size: number, compact: boolean) {
  if (index % (compact ? 47 : 28) === 0) ctx.fillText(ch, x, y)
  else ctx.fillRect(x, y, size, size)
}
