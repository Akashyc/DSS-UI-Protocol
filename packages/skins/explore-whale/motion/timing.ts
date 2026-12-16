import { resolveMotion, type SkinActions, type MotionControl } from '../../../ui/index.ts'

export const whaleMotion = { preset: 'soft' } as const

function timing(control: MotionControl) {
  const enter = resolveMotion(whaleMotion, control)
  const leave = resolveMotion(whaleMotion, control, true)
  return { durationMs: enter.duration, exitDurationMs: leave.duration, ease: enter.ease, exitEase: leave.ease }
}

const surface = { from: { opacity: 0 }, to: { opacity: 1 }, exit: { opacity: 0 } } as const

export const whaleActions = {
  feedback: { from: { opacity: 0.65 }, to: { opacity: 1 }, ...timing('button') },
  panel: { ...surface, ...timing('panel') },
  layout: { from: {}, to: {}, ...timing('sidebar') }
} as const satisfies SkinActions

/** 皮肤专用节点的时间参数不增加通用协议的动作类别。 */
export const whaleReducedMedia = '(prefers-reduced-motion: reduce), (forced-colors: active)'
export const whaleMenuAction = { ...surface, ...timing('menu') } as const
export const whaleMenuReplaceMs = whaleMenuAction.exitDurationMs
/** 自有确认框和窗口皮肤共用同一段外框行程，正文不继承位移。 */
export const whaleDialogTransform = (progress: number) => `translateY(${(1 - progress) * 5}px) scale(${0.985 + 0.015 * progress})`
export const whaleEnterCurve = `cubic-bezier(${whaleActions.panel.ease.join(',')})`
export const whaleExitCurve = `cubic-bezier(${whaleActions.panel.exitEase.join(',')})`

export const whaleSelectionMs = resolveMotion(whaleMotion, 'tabs').duration
