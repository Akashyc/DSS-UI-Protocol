type Vertex = readonly [number, number]
type Quadratic = readonly [start: Vertex, control: Vertex, end: Vertex]

export type OrcaPart = 'fluke' | 'fin' | 'body'

interface Plate {
  readonly part: OrcaPart
  readonly vertices: readonly Vertex[]
  readonly edge: readonly Vertex[]
}

function plate(part: OrcaPart, vertices: readonly Vertex[]): Plate {
  const edge: Vertex[] = []
  const len = vertices.length
  for (let i = 0; i < len; i++) {
    const a = vertices[(i + len - 1) % len]
    const b = vertices[i]
    const c = vertices[(i + 1) % len]
    for (let j = 0; j < 5; j++) {
      const v = j / 5
      const p = (1 - v) ** 2 / 2
      const q = (v * v) / 2
      edge.push([b[0] + p * (a[0] - b[0]) + q * (c[0] - b[0]), b[1] + p * (a[1] - b[1]) + q * (c[1] - b[1])])
    }
  }
  return { part, vertices, edge }
}

// 按首页的描边顺序：吻线，随后四道腹刻线。
const lines: readonly Quadratic[] = [
  [
    [78, 7],
    [130, 13],
    [162, -1]
  ],
  ...Array.from({ length: 4 }, (_, i): Quadratic => [
    [69 + i * 7, 31 - i * 2],
    [110 + i * 4, 29 - i * 2],
    [141 + i * 2, 12 - i]
  ])
]

/** 正式首页虎鲸的静态侧影：吻端朝右，各段保留原顶点和每角五个平滑采样点。 */
export const ORCA_PROFILE = {
  snoutX: 166,
  hingeX: -147,
  parts: [
    plate('fluke', [
      [-133, 0],
      [-143, -17],
      [-155, -31],
      [-180, -42],
      [-179, -30],
      [-173, -16],
      [-165, -8],
      [-158, -2],
      [-155, 1],
      [-168, 15],
      [-176, 34],
      [-182, 43],
      [-161, 38],
      [-146, 24],
      [-136, 9]
    ]),
    plate('fin', [
      [51, 20],
      [80, 23],
      [75, 36],
      [62, 51],
      [57, 54],
      [53, 62],
      [47, 65],
      [34, 80],
      [13, 97],
      [-7, 103],
      [-3, 94],
      [15, 73],
      [23, 55],
      [31, 37]
    ]),
    plate('body', [
      [-147, -4],
      [-118, -5],
      [-90, -11],
      [-66, -17],
      [-57, -22],
      [-60, -31],
      [-53, -30],
      [-44, -25],
      [-35, -24],
      [-9, -32],
      [25, -37],
      [57, -37],
      [87, -32],
      [111, -23],
      [126, -21],
      [130, -23],
      [136, -18],
      [141, -19],
      [147, -14],
      [151, -14],
      [155, -10],
      [161, -8],
      [166, -2],
      [165, 5],
      [154, 15],
      [132, 24],
      [101, 32],
      [69, 36],
      [40, 37],
      [6, 33],
      [-29, 27],
      [-64, 17],
      [-101, 8],
      [-128, 5],
      [-147, 5]
    ])
  ],
  lines,
  eye: { center: [75, 8], radii: [1.9, 1.3], rotation: -0.2 }
} as const
