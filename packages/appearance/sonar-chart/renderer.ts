// 声呐海图背景（方案第六节）。由下到上：底色（调用方的 CSS，--dss-sky）、海图网格、等深线、悬浮微粒、
// 声呐波、接触标记、鲸影。等深线和声呐波是一张全屏着色器，微粒是粒子容器，其余是矢量和文字。
// 帧率按 opts.fps 三档（120 不封顶、跟显示器；60 / 30 按显示器刷新率整数分频）、像素比上限 1.5；页面在后台、系统「减少动态效果」、调用方要求静止（still）时停在静止的一帧；
// 拿不到 WebGL 退回一张静态网格，不报错。图案固定种子，每次打开一样。
import type * as PixiNS from 'pixi.js'

import { drawOrcaSpeck, orcaSpeckSize, sampleOrcaSpecks, setOrcaGlyphStyle } from '../orca-ink.ts'
import { ORCA_PROFILE } from '../orca-profile.ts'
import { SONAR_WAVE } from '../sonar-wave.ts'
import { accentText, hexToRgb, isHex, DEFAULT_ACCENT } from './accent.js'
import { BACKDROP_DEFAULTS, DEFAULT_HZ, detectRefreshHz, maxFpsFor } from './fps.js'
import { orcaLanes, sampleOrcaCruise } from './orca-cruise.ts'

export interface SonarChartOptions {
  dark?: boolean
  accent?: string
  grid?: boolean
  contour?: boolean
  sonar?: boolean
  whale?: boolean
  fps?: number
  still?: boolean
}

export type SonarChartStatus = 'loading' | 'animated' | 'still' | 'fallback' | 'disposed'

export interface SonarChartHandle {
  readonly status: SonarChartStatus
  update(next: SonarChartOptions): void
  dispose(): void
}

type PixiModule = typeof import('pixi.js')
type OrcaSpeck = ReturnType<typeof sampleOrcaSpecks>[number]

interface OrcaInk {
  ctx: CanvasRenderingContext2D
  texture: PixiNS.Texture
  sprite: PixiNS.Sprite
  specks: OrcaSpeck[]
  frame: number
  dir: number
  light: boolean
}

type DustLayer = PixiNS.ParticleContainer & { depth: number }
type MoteParticle = PixiNS.Particle & { base: number; speed: number }

interface SonarPing {
  cycle: number
  x: number
  y: number
  reach: number
  radius: number
  fade: number
}

interface SonarUniforms {
  uRes: Float32Array
  uTime: number
  uLine: Float32Array
  uContour: number
  uSonar: number
  uPing: Float32Array
  uAlpha: number
}

interface SonarScene {
  grid: PixiNS.Graphics
  labels: PixiNS.Container
  sea: PixiNS.Mesh<PixiNS.Geometry, PixiNS.Shader>
  uniforms: SonarUniforms
  dust: DustLayer[]
  contacts: PixiNS.Container
  whale: PixiNS.Container
  whaleInks: Array<OrcaInk | undefined>
  dot: PixiNS.Texture
  pings: SonarPing[]
  motes: MoteParticle[]
  marks: PixiNS.Container[]
  whaleTone: { restTint: number; scanTint: number }
}

// 帧率节流见 migrate.js：按显示器刷新率整数分频（240Hz 上 60 档就是 60，144Hz 上取 72 而不是 48），
// 120 档不设上限、跟显示器走。刷新率在挂载时拿一段 rAF 间隔探出来，探不到按 60。
// 探测放最前（先于建 WebGL 上下文）：节流值要用它，晚一拍会先按 60 节流一段。
function probeRefreshHz(win: Window, done: (hz?: number) => void): () => void {
  const gaps: number[] = []
  let last = 0
  const step = (now: number): void => {
    if (last) gaps.push(now - last)
    last = now
    if (gaps.length < 24) id = win.requestAnimationFrame(step)
    else done(detectRefreshHz(gaps))
  }
  let id = win.requestAnimationFrame(step)
  return () => {
    win.cancelAnimationFrame(id)
    done()
  }
}

// 只释放本实例资源，不清 Pixi 共享池。
const TEARDOWN = { removeView: true } as const

// EventsTicker 在 Pixi 模块内共享；上一份海图的 init 与销毁都结束后才轮到下一份。
let sonarSlot: Promise<void> = Promise.resolve()
let sonarSlotTainted = false

const SONAR_PERIOD = 9 // 秒，一道声呐波从发出到散尽
const SONAR_COUNT = 3 // 同时在跑的声源，相位错开（每 3 秒有一处新发出），每道从新的位置发
const GRID = 64 // 网格边长（CSS 像素）
const LEVELS = 9 // 等深线条数（场值 0..1 分几档）
const DRIFT = 0.004 // 等深线变形速度：一分钟才看得出变化
const SIG = { dark: 0x5ad1ff, light: 0x0a7fae } // 接触标记、深度数字用读数青（与 tokens.css 的 --dss-sig 一致）

/** 固定种子的伪随机数（mulberry32）。 */
function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// 等深线的场：着色器和这里各一份（这里只用来给深度数字取值），改一边要改另一边
const fract = (x: number): number => x - Math.floor(x)
function hash(x: number, y: number): number {
  let px = fract(x * 123.34)
  let py = fract(y * 456.21)
  const d = px * (px + 45.32) + py * (py + 45.32)
  px += d
  py += d
  return fract(px * py)
}
function noise(x: number, y: number): number {
  const ix = Math.floor(x),
    iy = Math.floor(y)
  const fx = x - ix,
    fy = y - iy
  const ux = fx * fx * (3 - 2 * fx),
    uy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux
  return a + (b - a) * uy
}
function seaField(px: number, py: number, t: number): number {
  let qx = px / 420,
    qy = py / 420,
    f = 0,
    a = 0.55
  const s = t * DRIFT
  for (let k = 0; k < 4; k++) {
    f += a * noise(qx + s * (1 + k * 0.3), qy - s * 0.7)
    qx = qx * 2.03 + 17.1
    qy = qy * 2.03 + 17.1
    a *= 0.5
  }
  return f
}

const VERT = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
}`

const FRAG = `
in vec2 vUV;
out vec4 finalColor;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uLine;
uniform float uContour;
uniform float uSonar;
uniform vec4 uPing[${SONAR_COUNT}]; // 每道波：xy 声源，z 半径，w 余量（1 刚发出，0 散尽）
uniform float uAlpha;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float field(vec2 p) {
  vec2 q = p / 420.0;
  float s = uTime * ${DRIFT.toFixed(4)};
  float f = 0.0, a = 0.55;
  for (int k = 0; k < 4; k++) {
    f += a * noise(q + vec2(s * (1.0 + float(k) * 0.3), -s * 0.7));
    q = q * 2.03 + 17.1;
    a *= 0.5;
  }
  return f;
}
void main() {
  vec2 p = vUV * uRes;
  float ring = 0.0, wake = 0.0;
  for (int i = 0; i < ${SONAR_COUNT}; i++) {
    vec4 q = uPing[i];
    float d = distance(p, q.xy);
    float front = (d - q.z) / ${SONAR_WAVE.front.toFixed(1)};
    ring += q.w * q.w * exp(-front * front)
      + q.w * ${SONAR_WAVE.trailLevel} * exp(-max(q.z - d, 0.0) / ${SONAR_WAVE.trail.toFixed(1)}) * step(d, q.z); // 细亮的波前 + 内侧一小段余辉
    wake = max(wake, q.w * (d < q.z ? exp(-(q.z - d) / 160.0) : 0.0)); // 刚扫过的地方亮一会；几道叠在一处取最亮的，不叠加过曝
  }
  ring *= uSonar;
  wake *= uSonar;
  float a = ring * ${SONAR_WAVE.opacity};
  if (uContour > 0.5) {
    float f = field(p) * ${LEVELS.toFixed(1)};
    // 有限差分求梯度（不用 fwidth，WebGL1 也能跑），换成到最近一条线的像素距离，线宽才均匀
    float gx = field(p + vec2(1.5, 0.0)) * ${LEVELS.toFixed(1)} - f;
    float gy = field(p + vec2(0.0, 1.5)) * ${LEVELS.toFixed(1)} - f;
    float g = max(length(vec2(gx, gy)) / 1.5, 1e-4);
    float dist = abs(fract(f + 0.5) - 0.5) / g;
    float major = mod(floor(f + 0.5), 3.0) < 0.5 ? 1.0 : 0.0; // 每三条一条粗线
    float line = 1.0 - smoothstep(0.35 + major * 0.35, 1.25 + major * 0.45, dist);
    a += line * ((0.14 + major * 0.08) + 0.55 * wake);
  }
  a = clamp(a * uAlpha, 0.0, 1.0);
  finalColor = vec4(uLine * a, a);
}`

const ORCA_BEAT = 2.2 // 保留原来的扑尾频率（弧度/秒）
const ORCA_POSE_FPS = 24
const ORCA_W = 336,
  ORCA_H = 192
const ORCA_HINGE_X = -112
// 吻端顶点、尾柄等比映射到原巡游坐标（124、-112）。
const ORCA_SCALE = (124 - ORCA_HINGE_X) / (ORCA_PROFILE.snoutX - ORCA_PROFILE.hingeX)
const toCruiseX = (x: number): number => ORCA_HINGE_X + (x - ORCA_PROFILE.hingeX) * ORCA_SCALE

/** 只在首次游进视口时建一张独占纹理，分辨率不随视口或 DPR 增长。 */
function createOrcaInk(doc: Document, { CanvasSource, Sprite, Texture }: Pick<PixiModule, 'CanvasSource' | 'Sprite' | 'Texture'>): OrcaInk {
  const canvas = doc.createElement('canvas')
  canvas.width = ORCA_W
  canvas.height = ORCA_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Sonar whale Canvas 2D unavailable')
  const specks = sampleOrcaSpecks()
  for (const p of specks) {
    p.x = toCruiseX(p.x)
    p.y *= ORCA_SCALE
  }
  const texture = new Texture({ source: new CanvasSource({ resource: canvas, resolution: 1 }) })
  try {
    const sprite = new Sprite({ texture, anchor: 0.5 })
    ctx.translate(ORCA_W / 2, ORCA_H / 2)
    setOrcaGlyphStyle(ctx, false)
    ctx.fillStyle = '#fff'
    return { ctx, texture, sprite, specks, frame: -1, dir: 0, light: false }
  } catch (error) {
    texture.destroy(true)
    canvas.width = canvas.height = 0
    throw error
  }
}

/** 沿原巡游脊轴摆动首页粒点；翻转坐标而不是字符字形。 */
function drawOrcaPose({ ctx, specks, texture }: OrcaInk, beat: number, dir: number, light: boolean): void {
  const shoulderX = 50,
    hingeX = ORCA_HINGE_X
  const span = shoulderX - hingeX,
    stroke = 27
  // 沿用样板的平方振幅和向后延迟；截面随局部切线转动。
  const spine = (x: number, y: number): [number, number] => {
    if (x >= shoulderX) return [x, y]
    const s = Math.min(1, (shoulderX - x) / span),
      phase = beat - 2.1 * s
    const sin = Math.sin(phase),
      cos = Math.cos(phase)
    const slope = (stroke * (-2 * s * sin + 2.1 * s * s * cos)) / span
    const normal = 1 / Math.hypot(1, slope),
      rear = Math.min(0, x - hingeX)
    const shortening = 5 * s * s * (1 - cos)
    return [x + shortening + rear * (normal - 1) - y * slope * normal, y * normal + stroke * s * s * sin + rear * slope * normal]
  }
  const [hx, hy] = spine(hingeX, 0)
  const fluke = (x: number, y: number): [number, number] => {
    const [px, py] = spine(x, y)
    // 首页尾鳍根和尾柄有重叠；接合处只随脊轴弯曲，尾柄以外才继续摆动。
    const u = Math.max(0, Math.min(1, (hingeX - x) / 34))
    if (u === 0) return [px, py]
    const weight = u * u * (3 - 2 * u)
    const angle = -0.44 * weight * Math.sin(beat - 2.1 - 0.85 * u)
    const cos = Math.cos(angle),
      sin = Math.sin(angle),
      dx = px - hx,
      dy = py - hy
    return [hx + dx * cos - dy * sin, hy + dx * sin + dy * cos]
  }

  // 提高低墨量粒点的覆盖，保留原采样位置和字形。
  const inkFloor = light ? 0.52 : 0.42
  const inkSpread = light ? 0.22 : 0.18
  ctx.clearRect(-ORCA_W / 2, -ORCA_H / 2, ORCA_W, ORCA_H)
  for (let i = 0; i < specks.length; i++) {
    const p = specks[i]
    const [x, y] = p.part === 'fluke' ? fluke(p.x, p.y) : spine(p.x, p.y)
    const size = orcaSpeckSize(p, ORCA_SCALE)
    ctx.globalAlpha = inkFloor + (1 - inkFloor) * p.ink
    drawOrcaSpeck(ctx, p.ch, i, dir * x, y, Math.max(1.1, size + inkSpread), false)
    if (i % 6 === 0) {
      ctx.globalAlpha = 0.1
      ctx.fillRect(dir * (x - 8 * ORCA_SCALE), y + 3 * ORCA_SCALE, size, size)
    }
  }

  const {
    center: [ex, ey],
    radii: [rx, ry],
    rotation
  } = ORCA_PROFILE.eye
  const [x, y] = spine(toCruiseX(ex), ey * ORCA_SCALE)
  ctx.globalAlpha = 0.85
  ctx.beginPath()
  ctx.ellipse(dir * x, y, rx * ORCA_SCALE, ry * ORCA_SCALE, dir * rotation, 0, Math.PI * 2)
  ctx.fill()
  texture.source.update()
}

function releaseOrcas(inks: Array<OrcaInk | undefined>): void {
  const errors: unknown[] = []
  for (const ink of inks.splice(0)) {
    if (!ink) continue
    try {
      ink.sprite.destroy()
    } catch (error) {
      errors.push(error)
    }
    try {
      ink.texture.destroy(true)
    } catch (error) {
      errors.push(error)
    } finally {
      ink.ctx.canvas.width = ink.ctx.canvas.height = 0
    }
  }
  if (errors.length) throw new AggregateError(errors, 'Sonar whales cleanup failed')
}

const mixTint = (from: number, to: number, k: number): number => {
  const channel = (shift: number): number => Math.round(((from >> shift) & 255) * (1 - k) + ((to >> shift) & 255) * k)
  return (channel(16) << 16) | (channel(8) << 8) | channel(0)
}

const scanTintFor = (a: number, b: number, dark: boolean): number => {
  const limit = dark ? Math.max : Math.min
  const channel = (shift: number): number => limit((a >> shift) & 255, (b >> shift) & 255)
  return (channel(16) << 16) | (channel(8) << 8) | channel(0)
}

/** 在调用方已挂载的装饰容器里画声呐海图；底色、定位和裁剪由调用方负责。 返回 { status, update(opts), dispose() }；初始化前的 update 会记下来。 */
export function mountBackdrop(host: HTMLElement, initial: SonarChartOptions = {}): SonarChartHandle {
  let opts: Required<SonarChartOptions> = { dark: true, accent: DEFAULT_ACCENT, ...BACKDROP_DEFAULTS, still: false, ...initial }
  let app: PixiNS.Application | null = null
  let scene: SonarScene | null = null
  let hz = DEFAULT_HZ // 显示器刷新率；60 / 30 档按它整数分频，120 档不用
  let disposed = false
  let fallback: HTMLDivElement | null = null
  let watcher: ResizeObserver | null = null
  let pixi!: PixiModule
  let canvas: HTMLCanvasElement | null = null
  let quad: PixiNS.Geometry | null = null
  let shader: PixiNS.Shader | null = null
  let dot: PixiNS.Texture | null = null
  let cancelProbe: (() => void) | null | undefined
  let sampled = false
  let status: SonarChartStatus = 'loading'
  const doc = host.ownerDocument
  const win = doc.defaultView
  const reduced = win?.matchMedia('(prefers-reduced-motion: reduce)')
  const active = (): boolean => !disposed && host.isConnected
  const moving = (): boolean => active() && !opts.still && !reduced?.matches && !doc.hidden

  const colors = () => {
    const accent = isHex(opts.accent) ? opts.accent : DEFAULT_ACCENT
    const line = opts.dark ? accent : accentText(accent, 'light') // 浅色是纸质海图：线用加深过的主题色
    return { line, lineNum: parseInt(line.slice(1), 16), rgb: hexToRgb(line).map((c) => c / 255), sig: opts.dark ? SIG.dark : SIG.light }
  }

  // 拿不到 WebGL：CSS 画一张静态网格，主题色低透明度
  const showFallback = (): void => {
    if (!fallback) {
      fallback = doc.createElement('div')
      fallback.setAttribute('aria-hidden', 'true')
      fallback.style.cssText = 'position:absolute;inset:0;pointer-events:none'
      host.appendChild(fallback)
    }
    const [r, g, b] = hexToRgb(colors().line)
    const c = `rgba(${r},${g},${b},${opts.grid ? 0.09 : 0})`
    fallback.style.backgroundImage = `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`
    fallback.style.backgroundSize = `${GRID}px ${GRID}px`
  }

  // 鼠标视差：微粒层按深度各偏一点
  const pointer = { x: 0, y: 0, ex: 0, ey: 0 }
  const onPointer = (e: PointerEvent): void => {
    if (!moving()) return
    const { left, top, width, height } = host.getBoundingClientRect()
    pointer.x = width ? Math.max(0, Math.min(1, (e.clientX - left) / width)) - 0.5 : 0
    pointer.y = height ? Math.max(0, Math.min(1, (e.clientY - top) / height)) - 0.5 : 0
  }

  const build = (): void => {
    const { Container, Graphics, Particle, Text } = pixi
    const { width: w, height: h } = app!.screen
    const c = colors()
    const rand = rng(20261111)
    const s = scene!

    // 海图网格：细线方格；上、左边缘带刻度和坐标数字
    s.grid.clear()
    s.labels.removeChildren().forEach((t) => t.destroy())
    if (opts.grid) {
      for (let x = 0; x <= w; x += GRID) s.grid.moveTo(x + 0.5, 0).lineTo(x + 0.5, h)
      for (let y = 0; y <= h; y += GRID) s.grid.moveTo(0, y + 0.5).lineTo(w, y + 0.5)
      s.grid.stroke({ width: 1, color: c.lineNum, alpha: opts.dark ? 0.07 : 0.1 })
      for (let x = 0; x <= w; x += GRID / 4) s.grid.moveTo(x + 0.5, 0).lineTo(x + 0.5, x % GRID ? 4 : 9)
      for (let y = 0; y <= h; y += GRID / 4) s.grid.moveTo(0, y + 0.5).lineTo(y % GRID ? 4 : 9, y + 0.5)
      s.grid.stroke({ width: 1, color: c.lineNum, alpha: opts.dark ? 0.28 : 0.32 })
      const style = { fontFamily: 'ui-monospace, Consolas, Menlo, monospace', fontSize: 9, fill: c.lineNum, letterSpacing: 0.5 }
      for (let i = 2; i * GRID < w; i += 2) {
        const t = new Text({ text: `${String(120 + i).padStart(3, '0')}°E`, style, resolution: 2 })
        t.position.set(i * GRID + 3, 10)
        t.alpha = 0.45
        s.labels.addChild(t)
      }
      for (let j = 2; j * GRID < h; j += 2) {
        const t = new Text({ text: `${String(40 - j).padStart(2, '0')}°N`, style, resolution: 2 })
        t.position.set(11, j * GRID + 3)
        t.alpha = 0.45
        s.labels.addChild(t)
      }
    }

    // 深度数字：固定几处，读同一个场在 t=0 的值（等深线会极慢地漂，数字不跟着挪）
    if (opts.contour) {
      const style = { fontFamily: 'ui-monospace, Consolas, Menlo, monospace', fontSize: 10, fill: c.sig }
      const n = Math.max(3, Math.round((w * h) / 260000))
      for (let i = 0; i < n; i++) {
        const x = 80 + rand() * (w - 160),
          y = 60 + rand() * (h - 120)
        const depth = Math.round(seaField(x, y, 0) * LEVELS) * 20 + 40
        const t = new Text({ text: `${depth}`, style, resolution: 2 })
        t.position.set(x, y)
        t.alpha = 0.5
        s.labels.addChild(t)
      }
    }

    // 着色器：等深线 + 声呐波
    s.sea.scale.set(w, h)
    const u = s.uniforms
    u.uRes[0] = w
    u.uRes[1] = h
    u.uLine.set(c.rgb)
    u.uContour = opts.contour ? 1 : 0
    u.uSonar = opts.sonar ? 1 : 0
    u.uAlpha = opts.dark ? 1 : 0.85
    s.pings = Array.from({ length: SONAR_COUNT }, () => ({ cycle: -1, x: 0, y: 0, reach: 0, radius: 0, fade: 0 }))

    // 悬浮微粒：三层，越近越大、越快、视差越大
    s.dust.forEach((layer) => {
      layer.removeParticles()
    })
    s.motes = []
    const tint = opts.dark ? 0xbfe9ff : c.lineNum
    ;[
      [9000, 0.45, 5, 4],
      [22000, 0.75, 9, 9],
      [60000, 1.15, 14, 16]
    ].forEach(([per, scale, speed, depth], k) => {
      const layer = s.dust[k]
      layer.depth = depth
      for (let i = 0, n = Math.round((w * h) / per); i < n; i++) {
        const p = new Particle({ texture: s.dot, x: rand() * w, y: rand() * h, scaleX: scale, scaleY: scale, anchorX: 0.5, anchorY: 0.5, tint }) as MoteParticle
        p.base = (opts.dark ? 0.18 : 0.14) + rand() * (opts.dark ? 0.35 : 0.22)
        p.speed = speed * (0.6 + rand() * 0.8)
        p.alpha = p.base
        layer.addParticle(p)
        s.motes.push(p)
      }
    })

    // 接触标记：三个菱形带编号
    s.contacts.removeChildren().forEach((ch) => ch.destroy({ children: true }))
    s.marks = []
    if (opts.sonar || opts.grid) {
      for (let i = 0; i < 3; i++) {
        const m = new Container()
        const x = 120 + rand() * (w - 240),
          y = 90 + rand() * (h - 180)
        m.position.set(x, y)
        m.addChild(new Graphics().poly([0, -6, 6, 0, 0, 6, -6, 0]).stroke({ width: 1.2, color: c.sig }).circle(0, 0, 1.5).fill(c.sig))
        const t = new Text({ text: `C-0${i + 1}`, style: { fontFamily: 'ui-monospace, Consolas, Menlo, monospace', fontSize: 9, fill: c.sig }, resolution: 2 })
        t.position.set(10, -6)
        m.addChild(t)
        m.alpha = 0.32
        s.contacts.addChild(m)
        s.marks.push(m)
      }
    }

    const restTint = opts.dark ? mixTint(c.lineNum, 0xffffff, 0.46) : mixTint(c.lineNum, 0x000000, 0.3)
    // 扫亮不能降低鲸影与所在主题底色的反差。
    s.whaleTone = { restTint, scanTint: scanTintFor(restTint, c.sig, opts.dark) }
    if (!opts.whale) releaseOrcas(s.whaleInks)
  }

  let clock = 0
  let whaleStart = 0
  const frame = (dt: number): void => {
    const s = scene!
    const { width: w, height: h } = app!.screen
    clock += dt
    const u = s.uniforms
    u.uTime = clock
    s.pings.forEach((g, i) => {
      const t = clock + (i * SONAR_PERIOD) / SONAR_COUNT
      const cycle = Math.floor(t / SONAR_PERIOD)
      if (g.cycle !== cycle) {
        // 每一轮换个声源位置；按轮次取种子，图案仍然每次打开一样
        const r = rng(cycle * SONAR_COUNT + i + 1)
        g.cycle = cycle
        g.x = w * (0.12 + r() * 0.76)
        g.y = h * (0.12 + r() * 0.76)
        g.reach = Math.max(Math.hypot(g.x, g.y), Math.hypot(w - g.x, g.y), Math.hypot(g.x, h - g.y), Math.hypot(w - g.x, h - g.y))
      }
      const p = (t % SONAR_PERIOD) / SONAR_PERIOD
      g.radius = p * g.reach
      g.fade = 1 - p
      u.uPing.set([g.x, g.y, g.radius, g.fade], i * 4)
    })
    const hit = (x: number, y: number, width: number): number => {
      if (!opts.sonar) return 0
      let v = 0
      for (const g of s.pings) v = Math.max(v, g.fade * Math.exp(-Math.abs(Math.hypot(x - g.x, y - g.y) - g.radius) / width))
      return v
    }

    if (dt > 0) {
      pointer.ex += (pointer.x - pointer.ex) * 0.06
      pointer.ey += (pointer.y - pointer.ey) * 0.06
    }
    for (const layer of s.dust) layer.position.set(-pointer.ex * layer.depth * 2, -pointer.ey * layer.depth * 2)
    for (const m of s.motes) {
      m.y -= m.speed * dt
      if (m.y < -4) {
        m.y = h + 4
      }
      m.alpha = Math.min(1, m.base + 0.7 * hit(m.x, m.y, 40))
    }
    for (const m of s.marks) m.alpha = 0.32 + 0.68 * hit(m.x, m.y, 26)

    if (!opts.whale) return
    const light = !opts.dark
    const seconds = clock - whaleStart
    const { restTint, scanTint } = s.whaleTone
    const baseAlpha = light ? 0.87 : 0.86
    const spriteScale = Math.min(0.9, h / 460)
    for (const [i, lane] of orcaLanes.entries()) {
      const pose = sampleOrcaCruise(lane, seconds, w, h)
      let ink = s.whaleInks[i]
      if (!pose) {
        if (ink) ink.sprite.visible = false
        continue
      }
      if (!ink) {
        ink = createOrcaInk(doc, pixi)
        s.whaleInks[i] = ink
        s.whale.addChild(ink.sprite)
      }
      const { x, y, dir, alpha, rotation } = pose
      const poseFrame = Math.floor((seconds - lane.delay) * ORCA_POSE_FPS)
      if (ink.frame !== poseFrame || ink.dir !== dir || ink.light !== light) {
        drawOrcaPose(ink, (poseFrame * ORCA_BEAT) / ORCA_POSE_FPS, dir, light)
        ink.frame = poseFrame
        ink.dir = dir
        ink.light = light
      }
      const glow = hit(x, y, 70)
      ink.sprite.visible = true
      ink.sprite.position.set(x, y)
      ink.sprite.scale.set(spriteScale)
      ink.sprite.rotation = rotation
      ink.sprite.tint = mixTint(restTint, scanTint, glow)
      ink.sprite.alpha = alpha * (baseAlpha + (1 - baseAlpha) * glow)
    }
  }

  let releaseSlot!: () => void
  const stopped = new Promise<void>((resolve) => {
    releaseSlot = resolve
  })
  const teardown = (): void => {
    cancelProbe?.()
    win?.removeEventListener('pointermove', onPointer)
    doc.removeEventListener('visibilitychange', sync)
    reduced?.removeEventListener('change', sync)
    watcher?.disconnect()
    canvas?.removeEventListener('webglcontextlost', onContextLoss)
    const instance = app
    const stage = instance?.stage
    const renderer = instance?.renderer
    const ownScene = scene
    let destroyRendererSeparately = false
    app = scene = null
    // 单项清理失败不阻止释放剩下的本地资源。
    for (const release of [
      () => instance?.ticker?.stop(),
      () => {
        if (ownScene) releaseOrcas(ownScene.whaleInks)
      },
      () => dot?.destroy(true),
      () => quad?.destroy(true),
      () => shader?.destroy(false), // 不销毁 Shader.from 共享的 GlProgram
      () => {
        if (!renderer || !instance) return
        try {
          instance.destroy(TEARDOWN, { children: true })
        } catch (error) {
          sonarSlotTainted = true
          // 8.23.0 先清空公开 stage，再调用 renderer.destroy；否则不能安全重试 renderer。
          destroyRendererSeparately = instance.stage === stage && !!stage
          throw error
        }
      },
      () => {
        if (stage && !stage.destroyed) stage.destroy({ children: true })
      },
      () => {
        if (destroyRendererSeparately && renderer) renderer.destroy(TEARDOWN)
      },
      () => canvas?.remove()
    ]) {
      try {
        release()
      } catch (error) {
        console.warn('[dss-sonar-chart] 清理失败：', error)
      }
    }
    canvas = quad = shader = dot = watcher = null
    releaseSlot()
  }
  const fail = (error: unknown): void => {
    if (disposed || status === 'fallback') return
    status = 'fallback'
    teardown()
    if (!active()) return
    console.warn('[dss-sonar-chart] 无法绘制，使用静态网格：', error)
    showFallback()
  }
  const onContextLoss = (): void => fail('WebGL context lost')
  const guard = (work: () => void): void => {
    if (!active()) return dispose()
    try {
      work()
    } catch (error) {
      fail(error)
    }
  }
  const sample = (done: () => void): void => {
    cancelProbe = probeRefreshHz(win!, (detected) => {
      cancelProbe = null
      if (detected !== undefined) {
        sampled = true
        // 宿主掉帧不能当成低刷新率；只采信 ≥120 Hz。
        hz = detected >= 120 ? detected : DEFAULT_HZ
      }
      done()
    })
  }
  const sync = (): void => {
    if (!moving()) cancelProbe?.()
    if (!app) return
    guard(() => {
      app!.ticker.maxFPS = maxFpsFor(opts.fps, hz)
      if (moving()) {
        if (!sampled && !cancelProbe)
          sample(() => {
            if (app && moving()) app.ticker.maxFPS = maxFpsFor(opts.fps, hz)
          })
        app!.ticker.start()
        status = 'animated'
      } else {
        app!.ticker.stop()
        status = 'still'
      }
    })
  }
  const rebuild = (): void => {
    if (!app) return void (fallback && showFallback())
    guard(() => {
      build()
      frame(0)
      app!.render()
    })
  }
  const dispose = (): void => {
    if (disposed) return
    disposed = true
    status = 'disposed'
    teardown()
    fallback?.remove()
    fallback = null
  }

  const start = async (): Promise<void> => {
    if (!active() || !win || !reduced) return dispose()
    if (sonarSlotTainted) return fail('Previous Pixi instance cleanup could not be confirmed')
    win.addEventListener('pointermove', onPointer, { passive: true })
    doc.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', sync)
    pixi = await import('pixi.js')
    if (!active()) return dispose()
    if (moving()) await new Promise<void>(sample)
    if (!active()) return dispose()
    const { Application, Container, Geometry, Graphics, Mesh, ParticleContainer, Shader } = pixi
    const instance = new Application()
    const view = doc.createElement('canvas')
    let failed = false
    let initError: unknown
    try {
      await instance.init({
        canvas: view,
        width: host.clientWidth,
        height: host.clientHeight,
        backgroundAlpha: 0,
        antialias: false,
        preference: ['webgl'],
        autoStart: false,
        sharedTicker: false,
        resolution: Math.min(1.5, win.devicePixelRatio || 1),
        autoDensity: true
      })
    } catch (error) {
      failed = true
      initError = error
      // Pixi 尚未交出 renderer 时，不能确认其半初始化资源或 singleton 已清理。
      if (!instance.renderer) sonarSlotTainted = true
    }
    app = instance
    canvas = view
    if (!active()) {
      if (disposed) teardown() // init() 不能取消；迟到的 renderer 仍须拆除。
      else dispose()
      return
    }
    if (failed) throw initError
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
    canvas.addEventListener('webglcontextlost', onContextLoss)

    quad = new Geometry({ attributes: { aPosition: [0, 0, 1, 0, 1, 1, 0, 1], aUV: [0, 0, 1, 0, 1, 1, 0, 1] }, indexBuffer: [0, 1, 2, 0, 2, 3] })
    shader = Shader.from({
      gl: { vertex: VERT, fragment: FRAG },
      resources: {
        sea: {
          uRes: { value: new Float32Array([1, 1]), type: 'vec2<f32>' },
          uTime: { value: 0, type: 'f32' },
          uLine: { value: new Float32Array([1, 1, 1]), type: 'vec3<f32>' },
          uContour: { value: 1, type: 'f32' },
          uSonar: { value: 1, type: 'f32' },
          uPing: { value: new Float32Array(4 * SONAR_COUNT), type: 'vec4<f32>', size: SONAR_COUNT },
          uAlpha: { value: 1, type: 'f32' }
        }
      }
    })
    const shape = new Graphics()
    try {
      dot = app.renderer.generateTexture(shape.circle(0, 0, 2).fill(0xffffff))
    } finally {
      shape.destroy({ context: true })
    }
    const layer = <T extends PixiNS.Container>(child: T): T => app!.stage.addChild(child)
    scene = {
      grid: layer(new Graphics()),
      labels: layer(new Container()),
      sea: layer(new Mesh({ geometry: quad, shader })),
      uniforms: shader.resources.sea.uniforms as SonarUniforms,
      dust: [0, 1, 2].map(() => layer(new ParticleContainer({ dynamicProperties: { position: true, color: true } })) as DustLayer),
      contacts: layer(new Container()),
      whale: layer(new Container()),
      whaleInks: [],
      dot,
      pings: [],
      motes: [],
      marks: [],
      whaleTone: { restTint: 0, scanTint: 0 }
    }
    app.ticker.remove(app.render, app)
    app.ticker.add((ticker) => {
      // 先退出 Pixi 的 ticker 遍历，再销毁 ticker 本身。
      if (!active()) {
        ticker.stop()
        queueMicrotask(dispose)
        return
      }
      if (!moving()) return sync()
      try {
        frame(Math.min(ticker.deltaMS, 100) / 1000)
        app!.render()
      } catch (error) {
        ticker.stop()
        queueMicrotask(() => fail(error))
      }
    })
    watcher = new win.ResizeObserver(() => {
      if (!app) return
      guard(() => {
        const { clientWidth: w, clientHeight: h } = host
        if (w <= 0 || h <= 0) return
        if (app!.screen.width === w && app!.screen.height === h) return
        app!.renderer.resize(w, h)
        rebuild()
      })
    })
    watcher.observe(host)
    const renderer = app.renderer as PixiNS.WebGLRenderer
    const { gl } = renderer
    // Pixi 可能只记录链接失败。绑定实际海图 program，再检查此实例自己的 GL 状态。
    renderer.shader.bind(shader, true)
    const program = gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram | null
    if (gl.getError() !== gl.NO_ERROR || !program || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error('Sonar chart WebGL program failed to link or bind')
    }
    rebuild()
    if (!app) return
    const firstFrameError = gl.getError()
    if (firstFrameError !== gl.NO_ERROR || gl.isContextLost()) {
      throw new Error(`Sonar chart first WebGL frame failed (${firstFrameError})`)
    }
    host.appendChild(canvas)
    sync()
  }

  sonarSlot = sonarSlot.then(async () => {
    await start().catch(fail)
    // dispose() 可以早于 init() 返回；必须等 start() 清理迟到实例后才交棒。
    await stopped
  })

  return {
    get status() {
      return status
    },
    update(next: SonarChartOptions) {
      if (!active()) return dispose()
      const before = opts
      opts = { ...opts, ...next }
      if (!before.whale && opts.whale) whaleStart = clock
      const look = (['dark', 'accent', 'grid', 'contour', 'sonar', 'whale'] as const).some((k) => before[k] !== opts[k])
      if (look) rebuild()
      sync()
    },
    dispose
  }
}
