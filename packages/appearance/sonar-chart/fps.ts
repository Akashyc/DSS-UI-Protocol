/** 探测不到刷新率时的兜底值。 */
export const DEFAULT_HZ = 60
export const BACKDROP_DEFAULTS = { grid: true, contour: true, sonar: true, whale: true, fps: 60 } as const

// ── 帧率节流：按显示器刷新率整数分频 ─────────────────────────────────────────
// 以前是「毫秒门槛」（60 档卡 1000/66），在刷新率不是目标帧率整数倍的屏上会错档：
// 144Hz 上「标准 60」每 3 帧出 1 帧＝48fps，差了一整档。改成「刷新率 ÷ 就近整数」，
// 240Hz 得 60 / 30 精确落位，144Hz 得 72 / 28.8（宁可略高也不掉档），并且不受 PixiJS
// 把帧间隔取整的影响（maxFPS 再补 0.5 避免边界被当成「太早」丢掉）。

/** 常见刷新率档位。探测值就近归到这些里，免得把「掉帧」误判成「低刷新率屏」。 */
const COMMON_HZ = [24, 30, 40, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 180, 240, 360]

/** 一串 rAF 间隔（毫秒）→ 显示器刷新率。取中位数（扛得住偶发掉帧），夹在 20~400Hz， 就近归到常见档。判错最坏只是某一档差几帧，不会崩。 */
export function detectRefreshHz(gaps: readonly number[]): number {
  if (!gaps || !gaps.length) return DEFAULT_HZ
  const sorted = gaps.slice().sort((a, b) => a - b)
  const median = sorted[sorted.length >> 1] || 16.7
  const raw = 1000 / median
  const clamped = Math.max(20, Math.min(400, raw))
  let best = COMMON_HZ[0]
  for (const h of COMMON_HZ) if (Math.abs(h - clamped) < Math.abs(best - clamped)) best = h
  return best
}

/** 某档在给定刷新率下的目标帧率：120 档 = 刷新率本身（不封顶）；60 / 30 档就近整数分频。 */
function targetFps(fps: number, hz = DEFAULT_HZ): number {
  if (!fps || fps >= 120) return hz
  const n = Math.max(1, Math.round(hz / fps))
  return hz / n
}

/** PixiJS `ticker.maxFPS` 用值：0 = 不封顶；否则目标 + 0.5（留一点余量，避开取整丢帧）。 */
export function maxFpsFor(fps: number, hz = DEFAULT_HZ): number {
  if (!fps || fps >= 120) return 0
  return targetFps(fps, hz) + 0.5
}
