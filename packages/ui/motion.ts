import type { ActionFrame, SkinAction } from './style-contract.ts'

export const motionPresets = ['instant', 'quick', 'soft', 'spring'] as const
export const motionEffects = {
  button: ['color', 'glow', 'press', 'bounce'],
  input: ['highlight', 'line'],
  switch: ['slide', 'spring'],
  tabs: ['handoff', 'slide', 'stretch'],
  menu: ['expand', 'fade', 'scale'],
  panel: ['float', 'fade', 'scale'],
  sidebar: ['resize', 'slide'],
  list: ['move', 'fade'],
  toast: ['slide', 'fade']
} as const

export type MotionControl = keyof typeof motionEffects
export type MotionPreset = (typeof motionPresets)[number]
export type Curve = readonly [number, number, number, number]
export type MotionOverride<C extends MotionControl = MotionControl> = Readonly<{
  effect?: (typeof motionEffects)[C][number]
  duration?: number
  ease?: Curve
  exitEffect?: (typeof motionEffects)[C][number]
  exitDuration?: number
  exitEase?: Curve
}>
export type SkinMotion = Readonly<{
  preset: MotionPreset
  overrides?: Readonly<{ [C in MotionControl]?: MotionOverride<C> | false }>
}>

const smooth: Curve = [0.28, 0.12, 0.5, 1]
const leave: Curve = [0.32, 0.08, 0.54, 1]
const soft: Record<MotionControl, readonly [number, Curve, number?]> = {
  button: [160, smooth],
  input: [200, smooth],
  switch: [210, smooth],
  tabs: [280, smooth],
  menu: [240, [0.26, 0.12, 0.52, 1], 150],
  panel: [340, [0.3, 0.1, 0.56, 1], 200],
  sidebar: [360, [0.35, 0.02, 0.5, 1]],
  list: [220, smooth, 150],
  toast: [220, smooth, 180]
}

/** 预览、宿主和组件库都从同一份声明解析，不把算出的默认值写回皮肤。 */
export function resolveMotion(config: SkinMotion, control: MotionControl, exiting = false) {
  const { preset, overrides } = config
  const value = overrides?.[control]
  const patch = value || {}
  const [duration, curve, exit] = soft[control]
  const separate = exiting && exit !== undefined
  const spring = preset === 'spring'
  const quick = preset === 'quick'
  const effect =
    (exiting && patch.exitEffect) ||
    (separate && control !== 'list' ? 'fade' : patch.effect) ||
    (spring && control === 'switch' ? 'spring' : spring && control === 'button' ? 'bounce' : motionEffects[control][0])
  const bounce = effect === 'bounce' || effect === 'spring' || (spring && control === 'tabs')
  const ease: Curve =
    (exiting && patch.exitEase) ||
    (separate ? undefined : patch.ease) ||
    (bounce ? [0.25, 0.68, 0.37, 1.17] : quick ? [0.2, 0, 0.28, 1] : separate ? leave : curve)
  const ms =
    (exiting ? patch.exitDuration : undefined) ??
    (separate ? undefined : patch.duration) ??
    Math.round((separate ? exit : duration) * (quick ? 0.62 : spring && bounce ? 1.18 : 1))
  return { effect, duration: preset === 'instant' || value === false ? 0 : ms, ease }
}

/** 组件作者将动作绑定到独立的视觉部位，交互和焦点仍由组件处理。 */
export function motionAction(config: SkinMotion, control: MotionControl): SkinAction {
  const enter = resolveMotion(config, control)
  const exit = resolveMotion(config, control, true)
  const frame = (effect: string): ActionFrame => {
    if (effect === 'scale' || effect === 'press' || effect === 'bounce') return { transform: 'scale(.97)' }
    if (effect === 'float' || (control === 'toast' && effect === 'slide')) return { transform: 'translateY(6px)' }
    if (effect === 'slide' || effect === 'spring') return { transform: 'translateX(-100%)' }
    if (effect === 'expand') return { transform: 'scaleY(.92)' }
    return { opacity: 0 }
  }
  const from = frame(enter.effect)
  const end = frame(exit.effect)
  const to = { ...(from.transform || end.transform ? { transform: 'none' } : {}), ...(from.opacity === 0 || end.opacity === 0 ? { opacity: 1 } : {}) }
  return {
    from: { ...to, ...from },
    to,
    exit: { ...to, ...end },
    durationMs: enter.duration,
    ease: enter.ease,
    exitDurationMs: exit.duration,
    exitEase: exit.ease
  }
}

const reducedMotion = '(prefers-reduced-motion: reduce)'
export function prefersInstant() {
  const lite = globalThis.document.body?.dataset.dssHudLite
  return globalThis.matchMedia(reducedMotion).matches || lite === '' || lite === 'true'
}

export function watchMotion(update: () => void) {
  const query = globalThis.matchMedia(reducedMotion)
  const mode = new globalThis.MutationObserver(update)
  query.addEventListener('change', update)
  if (globalThis.document.body) mode.observe(globalThis.document.body, { attributeFilter: ['data-dss-hud-lite'] })
  return () => {
    query.removeEventListener('change', update)
    mode.disconnect()
  }
}
