import { MENU_TRANSITION_MS } from '@deepseek-ai/dsh-client-ui-primitives/client'

import { timing } from '../../../packages/ui/dsh/motion-css.ts'
import type { MotionControl, SkinMotion } from '../../../packages/ui/motion.ts'

export const presetNames = { instant: '即时', quick: '轻快', soft: '柔和', spring: '弹性' }
export type Trial = { from: number; to: number; reset: boolean; interrupted?: { trial: Trial; at: number } }
export const dismissAt = MENU_TRANSITION_MS.dismiss
export const replaceAt = MENU_TRANSITION_MS.replace

/** 只在父窗口计时。两栏用同一个毫秒数驱动本栏动画，宿主节点寿命也按这只钟模拟。 */
export class Timeline {
  private listeners = new Set<() => void>()
  private frame = 0
  private previous = 0
  private schemes: [SkinMotion, SkinMotion]
  control: MotionControl
  trial: Trial
  speed = 1
  time = 0
  playing = false

  constructor(control: MotionControl, current: SkinMotion, draft: SkinMotion) {
    this.control = control
    this.schemes = [current, draft]
    this.trial = control === 'menu' ? { from: 1, to: 0, reset: true } : { from: 0, to: 1, reset: true }
  }
  get replacing() {
    return this.control === 'menu' && this.trial.from !== 0 && this.trial.to !== 0
  }
  length(skin: SkinMotion) {
    return timing(skin, this.control, !this.trial.to).duration
  }
  get duration() {
    const length = Math.max(...this.schemes.map((skin) => this.length(skin)))
    const minimum = this.control === 'menu' && !this.trial.to ? dismissAt : 0
    return Math.max(this.time, minimum, length + (this.replacing ? replaceAt : 0), 1)
  }
  listen(notify: () => void) {
    this.listeners.add(notify)
    return () => {
      this.listeners.delete(notify)
    }
  }
  private notify() {
    this.listeners.forEach((fn) => fn())
  }
  adjust(draft: SkinMotion) {
    this.schemes[1] = draft
    this.notify()
  }
  choose(to: number) {
    if (this.trial.to === to) return
    const interrupted = this.time < this.duration ? { trial: this.trial, at: this.time } : undefined
    this.trial = { from: this.trial.to, to, reset: false, interrupted }
    this.time = 0
    this.play()
  }
  replay() {
    this.trial = { ...this.trial, reset: true }
    this.time = 0
    this.play()
  }
  private tick = (now: number) => {
    this.time = Math.min(this.duration, this.time + Math.max(0, now - this.previous) * this.speed)
    this.previous = now
    if (this.time >= this.duration) this.stop()
    else this.frame = globalThis.requestAnimationFrame(this.tick)
    this.notify()
  }
  play() {
    if (this.time >= this.duration) return this.replay()
    this.stop()
    this.playing = true
    this.previous = performance.now()
    this.frame = globalThis.requestAnimationFrame(this.tick)
    this.notify()
  }
  stop() {
    globalThis.cancelAnimationFrame(this.frame)
    this.playing = false
  }
  seek(ms: number) {
    this.stop()
    if (ms < this.time) this.trial = { ...this.trial, reset: true }
    this.time = Math.max(0, Math.min(ms, this.duration))
    this.notify()
  }
}
