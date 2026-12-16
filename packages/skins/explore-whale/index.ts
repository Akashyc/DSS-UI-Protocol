import { createExploreWhaleSkin } from './explore-whale.ts'

const built = createExploreWhaleSkin()
if (!built.ok) throw new Error(built.error)
export const skin = built.skin
export { settingsView } from './settings.ts'
export * from './explore-whale.ts'
export { mountWhaleScrollbars } from './motion/scrollbars.ts'
export { bindWhaleOverlay, type WhaleOverlay } from './motion/overlay.ts'
export { whaleMotionRules } from './motion/surfaces.ts'
export { whaleMenuAction, whaleMenuReplaceMs } from './motion/timing.ts'
export { selectionMenuGapPx } from './selection-menu.ts'
export { renderWhaleButtonStyles, whaleButtonProps } from './whale-button.ts'
export type { WhaleButtonSize, WhaleButtonVariant } from './whale-button.ts'
export type { WhaleControlPart } from './whale-controls.ts'
export { renderWhaleInputStyles, whaleInputProps } from './whale-input.ts'
export { renderWhaleSwitchStyles, whaleSwitchProps } from './whale-switch.ts'
export { renderWhaleSolidSurfaces, renderWhaleSurfaces, whalePrimitiveRules, whaleScrollbarBindings } from './whale-surfaces.ts'
