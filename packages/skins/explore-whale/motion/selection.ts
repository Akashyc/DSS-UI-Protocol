import { whaleEnterCurve, whaleSelectionMs } from './timing.ts'

/** 新线进入时，entryInset 表示已露出的宽度比例。折返直接沿用动画当前位置。 */
export type WhaleSignal = Readonly<{ line: HTMLElement; tip: HTMLElement; key?: object; entryInset?: number }>
type Sweep = { line: Animation; tip?: Animation; from: number; to: number }

/** 每个单选组持有一个绑定。先更新真实选中态，再交接装饰线。跨行远跳不传原线，自然落位后交回静态顶线。 */
export function bindWhaleSelection(onRest?: () => void) {
  const active = new Map<object, Sweep>()
  let disposed = false

  function stop() {
    for (const { line, tip } of active.values()) {
      line.onfinish = null
      line.cancel()
      tip?.cancel()
    }
    active.clear()
  }

  // 位置以自身宽度计，曲线进度包含缓动，无需读取布局或重算像素。
  function position(signal: WhaleSignal) {
    const sweep = active.get(signal.key ?? signal.line)
    if (!sweep) return
    const progress = sweep.line.effect?.getComputedTiming().progress ?? 0
    return sweep.from + (sweep.to - sweep.from) * progress
  }

  function sweep(signal: WhaleSignal, origin: number, to: number, entryInset = 0) {
    const distance = Math.abs(to - origin)
    if (distance < 0.001) return
    // 起点内移不缩短入场时长。记录实际起点，打断时可按缓动进度还原位置。
    const from = origin * (1 - entryInset)
    const duration = whaleSelectionMs * Math.max(0.32, distance)
    const line = signal.line.animate(
      [from, to].map((value) => ({ transform: `translateX(${value * 100}%)` })),
      { duration, easing: whaleEnterCurve, fill: 'both' }
    )
    const direction = from > 0 ? 'scaleX(-1)' : 'none'
    const tip =
      to === 0
        ? signal.tip.animate(
            {
              opacity: [0, 1, 0, 0],
              offset: [0, 0.22, 0.9, 1],
              transform: [direction, direction]
            },
            duration
          )
        : undefined
    const key = signal.key ?? signal.line
    active.set(key, { line, tip, from, to })
    line.onfinish = () => {
      if (active.get(key)?.line !== line) return
      active.delete(key)
      line.cancel()
      tip?.cancel()
      if (!active.size) onRest?.()
    }
  }

  return {
    move(source: WhaleSignal | null, target: WhaleSignal, direction: -1 | 1, reduced = false) {
      if (disposed) return
      if (reduced) return stop()
      if (source?.line === target.line) return
      const origin = source ? (position(source) ?? 0) : 0
      const start = position(target)
      stop()
      if (source) sweep(source, origin, Math.abs(origin) < 0.001 ? direction : Math.sign(origin))
      sweep(target, start ?? -direction, 0, start === undefined ? target.entryInset : 0)
      if (!active.size) onRest?.()
    },
    settle: stop,
    dispose() {
      disposed = true
      stop()
    }
  }
}
