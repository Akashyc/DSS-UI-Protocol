import { renderSurfaceRules, type SurfaceBindings, type SurfaceRule, type SurfaceScopes } from '../ui/component-surfaces.ts'
import { whaleControlRules } from './whale-controls.ts'
import { whaleConversationRules } from './whale-conversation.ts'
import { whaleMotion } from './whale-motion.ts'
import { whalePrimitiveRules } from './whale-primitives.ts'
import { whaleShellRules } from './whale-shell.ts'

const rules: readonly SurfaceRule[] = [
  ...whalePrimitiveRules,
  ...whaleConversationRules,
  ...whaleShellRules,
  ...whaleControlRules,
  {
    part: 'shape.tokens',
    css: ['xs', 'sm', 'md', 'lg', 'xl', 'panel'].map((size) => `--dsw-radius-${size}:var(--dss-whale-radius-${size});`).join('')
  },
  { part: 'control.edge', css: 'border-radius:var(--dss-whale-radius-xs);corner-shape:round;' },
  { part: 'panel.edge', css: 'border-radius:var(--dss-whale-radius-panel);corner-shape:round;' },
  { part: 'menu.tokens', css: '--dsw-menu-surface-fill:var(--dss-whale-menu); --dsw-menu-backdrop-filter:var(--dss-whale-menu-filter);' },
  { part: 'popover.tokens', css: '--dsw-specific-menu:var(--dss-whale-menu); --dsw-menu-backdrop-filter:var(--dss-whale-menu-filter);' },
  { part: 'toast.tokens', css: '--dsw-alias-toast-bg:var(--dss-whale-toast); --dsw-alias-toast-label:var(--dss-whale-toast-text);' },
  { part: 'tooltip.tokens', css: '--dsw-alias-tooltip-bg:var(--dss-whale-tooltip); --dsw-alias-tooltip-key-bg:var(--dss-whale-tooltip-key);' },
  { part: 'tree.nested', css: '--dss-chat-tree-axis:-4px;' },
  { part: 'tree.tokens', css: '--dss-chat-tree-gap:4px;--dss-chat-tree-font-delta:0px;--dss-chat-tree-subcall-shift:11px;--dss-chat-tree-inset:4px;' },
  { part: 'shimmer.tokens', css: '--dsw-alias-label-shimmer:var(--dss-whale-shimmer);' },
  { part: 'progress.track', css: 'border-radius:0;' },
  { part: 'progress.fill', css: 'border-radius:0;background:var(--dss-whale-accent);' }
]

export function renderWhaleSurfaces(bindings: SurfaceBindings, scopes: SurfaceScopes) {
  return `${whaleMotion}\n${renderSurfaceRules(rules, bindings, scopes)}`
}

export { whalePrimitiveRules } from './whale-primitives.ts'
export { selectionPickerCss } from './selection-menu.ts'
export { sidebarSessionCardStyles } from './sidebar-session-card-styles.ts'
