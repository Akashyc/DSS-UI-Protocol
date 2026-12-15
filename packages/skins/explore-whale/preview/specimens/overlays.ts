import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { confirmation, modalElevation, modalMask } from './selectors.ts'

// 按标本 ID 叠加的弹窗底层、状态标记和复合控件。
export const modalBindings = {
  'modal.panel': confirmation,
  'modal.frame': modalElevation,
  'modal.plane': `${modalElevation}:not([data-shortcut-modal="shortcuts"])`,
  'modal.shortcut-plane': `${confirmation}[data-shortcut-modal="shortcuts"]`,
  'panel.edge': confirmation,
  'dialog.scrim': modalMask,
  'material.elevation': modalElevation,
  'popover.elevation': modalElevation
}

export const modalCards = [
  'risk-confirmation',
  'voice-setup-dialog',
  'voice-setup-prompt',
  'file-reference',
  'task-detail',
  'session-archive-confirm-dialog',
  'session-rename-dialog',
  'workspace-pick-flow',
  'feedback-dialog',
  'sign-in-dialog',
  'directory-browser',
  'onboarding-confirmation',
  'sign-out-dialog',
  'deepseek-onboarding-dialog',
  'model-list-editor',
  'onboarding-modal',
  'welcome-notice',
  'host-release-prompt',
  'shortcut-reference',
  'account-onboarding',
  'account-quota-notice',
  'agent-preset-section',
  'preset-guide-dialog'
]

export const tagTones = ['outline', 'solid', 'quiet']

const statusMarks = (prefix: string): SurfaceBindings => {
  const dot = `span.${prefix}-dot[data-state]:not([data-state="ongoing"])`
  const spinner = `svg.${prefix}-spinner[data-state="ongoing"]`
  return {
    'status.dot': dot,
    'status.done': `${dot}[data-state="done"]`,
    'status.warning': `${dot}[data-state="warning"]`,
    'status.error': `${dot}[data-state="error"]`,
    'status.idle': `${dot}[data-state="idle"]`,
    'status.spinner': spinner,
    'status.spinner.track': `${spinner} .${prefix}-spinnerTrack`
  }
}

export const statusSpecimens: Readonly<Record<string, SurfaceBindings>> = {
  'terminal-block': statusMarks('c2'),
  'session-node-item': statusMarks('c0'),
  'search-result-item': statusMarks('c0'),
  'sidebar-root': statusMarks('c2'),
  'workspace-browser': statusMarks('c0'),
  'approval-panel': statusMarks('c1'),
  'plan-review-panel': statusMarks('c2'),
  'plugin-manager-page': statusMarks('c3')
}

export const nestedMenuPlates: Readonly<Record<string, string>> = {
  'terminal-guide': '.c3-material',
  'popup-select-view': '.c1-material',
  'menu-view': '.c1-material',
  'archive-session-menu-item': '.c1-material',
  'fork-session-menu-item': '.c1-material',
  'pin-session-menu-item': '.c1-material',
  'rename-session-menu-item': '.c1-material',
  'session-id-menu-item': '.c1-material',
  'workspace-pick-flow': '.c0-material',
  'zoom-controls': '.c3-material',
  // 只给背板加磨砂。外壳加滤镜会让内部的 fixed 提示跟着面板定位，并被面板裁切。
  'team-action': '.c0-panel::before',
  'subagent-header-lineage': '.c0-menu::before',
  'subagent-catalog-action': '.c0-menu::before'
}

export const tooltipBubbles: Readonly<Record<string, string>> = {
  tooltip: '.c0-bubble[role="tooltip"]',
  'archive-session-row-button': '.c1-bubble[role="tooltip"]',
  'pin-session-row-button': '.c1-bubble[role="tooltip"]',
  'shortcuts-row': '.c1-bubble[role="tooltip"]'
}

export const compositeTags: Readonly<Record<string, string>> = {
  'settings-value-field': '.c1-tag',
  'translation-settings': '.c3-tag',
  'plugin-manager-page': '.c2-tag',
  'discover-section': '.c2-tag',
  'agent-preset-section': '.c0-tag',
  'preset-guide-dialog': '.c5-tag.c6-guideExampleTag'
}

export const compositeCheckboxes: Readonly<Record<string, string>> = {
  'risk-confirmation': 'label.c0-acknowledgement > input[type="checkbox"]',
  'markdown-text': 'li.task-list-item > input[type="checkbox"]',
  'model-list-editor': 'label.c0-candidateLabel > input[type="checkbox"]',
  'subagent-model-selection-fields': 'label.c0-model > input[type="checkbox"]'
}

export const compositeFields: Readonly<Record<string, string>> = {
  'task-detail': 'input.c0-editName',
  'feedback-dialog': 'textarea.c1-detail',
  'directory-browser': 'input.c1-createInput',
  'deepseek-onboarding-dialog': 'input.c1-input[type="password"]',
  'model-list-editor': 'input.c0-input',
  'model-reasoning-efforts': 'input.c0-modelReasoningValueInput',
  'onboarding-modal': 'input.c3-input[type="password"]'
}
