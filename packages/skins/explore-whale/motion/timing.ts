import type { SkinActions } from '../../../ui/index.ts'

const enter = [0.3, 0.05, 0.24, 1] as const
const exit = [0.4, 0, 0.8, 0.45] as const

const surface = {
  from: { opacity: 0 },
  to: { opacity: 1 },
  exit: { opacity: 0 },
  ease: enter,
  exitEase: exit
} as const

/** 按下、选中、焦点与结果始终由控件立即更新。feedback 只用于局部装饰层。 */
export const whaleActions = {
  feedback: { from: { opacity: 0.65 }, to: { opacity: 1 }, durationMs: 120, exitDurationMs: 70, ease: 'easeOut' },
  panel: { ...surface, durationMs: 180, exitDurationMs: 110 },
  layout: { from: {}, to: {}, durationMs: 200, ease: [0.35, 0, 0.25, 1] }
} as const satisfies SkinActions

/** 皮肤专用节点的时间参数不增加通用协议的动作类别。 */
export const whaleReducedMedia = '(prefers-reduced-motion: reduce), (forced-colors: active)'
export const whaleMenuAction = { ...surface, durationMs: 140, exitDurationMs: 85 } as const
export const whaleMenuReplaceMs = 60
/** 自有确认框和窗口皮肤共用同一段外框行程，正文不继承位移。 */
export const whaleDialogTransform = (progress: number) => `translateY(${(1 - progress) * 5}px) scale(${0.985 + 0.015 * progress})`
export const whaleEnterCurve = `cubic-bezier(${enter.join(',')})`
export const whaleExitCurve = `cubic-bezier(${exit.join(',')})`
export const whaleSelectionMs = 160
