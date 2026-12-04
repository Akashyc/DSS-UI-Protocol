import { defineSkin, type ButtonColorRule, type ButtonVariant, type SkinDefinition, type SkinRule } from '../index.ts'

export {
  renderCodeBlock,
  renderCodeBlockActions,
  renderCodeBody,
  renderFileDiff,
  renderMarkdown,
  renderMarkdownDiff,
  renderMarkdownTable,
  renderTerminalBlock,
  renderTerminalCopyAction,
  renderTerminalDisclosure,
  renderTerminalOutput,
  renderToolDiff,
  renderToolDiffBody,
  renderToolDiffDisclosure,
  renderToolDiffRows,
  renderToolDiffViewport
} from './preview-content.ts'
export {
  renderHoverCard,
  renderHoverCardCopyFeedback,
  renderImageLightbox,
  renderMenu,
  renderMenuBacking,
  renderMenuItem,
  renderMenuSelectionMark,
  renderMenuShortcut,
  renderMenuSurface,
  renderModal,
  renderRiskConfirmation,
  renderToast,
  renderTooltip,
  renderTooltipKeycap
} from './preview-overlay.ts'
export { renderNativeProgress, renderUploadProgress } from './preview-progress.ts'
export { renderModelPickerTrigger, renderModelPickerSearch } from './preview-model-picker.ts'
export { renderModelInput, renderModelSelect, renderSettingsField, renderSettingsFieldAssistance, renderSettingsFieldError } from './preview-settings-fields.ts'
export {
  settingsAccountOnboardingParts,
  settingsAccountPageParts,
  settingsGeneralParts,
  settingsShellParts,
  renderSettingsAccountAvatar,
  renderSettingsAccountDialogBody,
  renderSettingsAccountLauncher,
  renderSettingsAccountNotifications,
  renderSettingsAppearance,
  renderSettingsChoice,
  renderSettingsFontFamily,
  renderSettingsFontGroup,
  renderSettingsFontStepper,
  renderSettingsOnboardingChoice,
  renderSettingsReleaseTransitions,
  renderSettingsUpdateStatus
} from './preview-settings-shell.ts'
export {
  renderApprovalActions,
  renderApprovalCard,
  renderApprovalWarning,
  renderQuestionChoice,
  renderQuestionCustomAnswer,
  renderQuestionDisclosure,
  renderQuestionFooter,
  renderQuestionLongOption,
  renderQuestionPager,
  renderQuestionPanel,
  renderQuestionPrompt,
  renderQuestionReply,
  renderQuestionReview,
  renderQuestionTimer
} from './preview-conversation-cards.ts'
export {
  renderConversationJobOutput,
  renderConversationJobRow,
  renderConversationJobs,
  renderConversationTodo,
  renderGoalBar,
  renderPlanExitChip,
  renderPlanPreview,
  renderPlanReview,
  renderPlanReviewPreviewAction,
  renderQueueAction,
  renderQueueDock,
  renderQueueRow,
  renderTeamBoard,
  renderTeamDisableContent,
  renderTeamModeRow,
  renderTeamTask,
  renderWorkflowMember,
  renderWorkflowRun,
  renderWorkflowStage
} from './preview-conversation-work.ts'
export { renderSessionImportFields, renderSessionImportSummary, renderSessionImportWorkspaceButton } from './preview-session-import.ts'
export { previewStyleFiles, previewThemeStyles } from './preview-theme.ts'
export { renderDesktopMandatoryUpdate, renderDesktopUpdate, renderDesktopWelcome } from './preview-desktop-windows.ts'
export {
  renderBrowserIsolationNotice,
  renderBrowserPreviewCarrier,
  renderBrowserPreviewFeedback,
  renderBrowserPreviewToolbar,
  renderDocumentCodePreview,
  renderDocumentFrontMatter,
  renderDocumentMarkdownPreview,
  renderDocumentPreviewFrame,
  renderDocumentPreviewImage,
  renderDocumentPreviewStatus,
  renderDocumentPreviewViewport,
  renderDocumentTextPreview,
  renderDocumentViewerPicker,
  renderHtmlPreviewCarrier,
  renderOfficeFontNotice,
  renderPdfPreviewPage,
  renderReviewSummary,
  renderReviewToolbar,
  renderRightbarDirectory,
  renderRightbarDirectoryAction,
  renderRightbarDirectoryStatus,
  renderRightbarFileNavigator,
  renderRightbarFileRow,
  renderRightbarFileSearchField,
  renderRightbarFileTool,
  renderRightbarFileTypeIcon,
  renderRightbarSearchStatus,
  renderRightbarWorkspaceHeader,
  renderRightbarWorkspaceMissing,
  renderTerminalFeedback,
  renderTerminalGuide,
  renderTerminalRecoveryAction,
  renderTerminalScreenSurface
} from './preview-rightbar.ts'
export {
  renderActionCardDescription,
  renderActionCardFeedback,
  renderActionCardFrame,
  renderActionCardProcessRow,
  renderCreationActions,
  renderCreationLocationInput,
  renderCreationRecommendation,
  renderPluginRecommendationCatalog,
  renderPluginRecommendationResult
} from './preview-recommendations.ts'
export {
  pluginCatalogParts,
  renderPluginBundleIdentity,
  renderPluginCatalogFeedback,
  renderPluginCatalogSkeleton,
  renderPluginDiscoverCard,
  renderPluginDiscoverNotice,
  renderPluginInstallMark,
  renderPluginInventoryCard,
  renderPluginInventorySearch,
  renderPluginManagedCard,
  renderPluginVersionFailure
} from './preview-plugin-catalog.ts'
export {
  renderAttachmentDropOverlay,
  renderAttachmentFileCard,
  renderAttachmentRail,
  renderAttachmentRemove,
  renderAttachmentThumbnail,
  renderCommandOption,
  renderCommandPopup,
  renderCommandSearch,
  renderCommandStatus,
  renderCommandTrigger,
  renderComposerEditor,
  renderComposerFrame,
  renderComposerPrimaryAction,
  renderInputSuggestionSurface
} from './preview-composer.ts'
export {
  appFrameParts,
  directoryBrowserParts,
  dockShellParts,
  openTargetParts,
  rightSidebarGuideParts,
  sidebarNavigationParts,
  workspaceTreeParts,
  renderAppBrowserTitle,
  renderAppDockTab,
  renderAppHomeHeadline,
  renderAppHomeSeat,
  renderAppRightSidebarFrame,
  renderAppShellIconAction,
  renderAppTerminalTitleEditor,
  renderPresetGuidePanel,
  renderWorkspaceError,
  renderWorkspacePickerName,
  renderWorkspaceRenameInput,
  renderWorkspaceSessionDot
} from './preview-app-shell.ts'
export {
  renderTrajectoryBody,
  renderTrajectoryEventRow,
  renderTrajectoryInspectorContent,
  renderTrajectoryInspectorDetails,
  renderTrajectoryInspectorPanel,
  renderTrajectoryLedger,
  renderTrajectoryLedgerGroup,
  renderTrajectoryLedgerLoading,
  renderTrajectoryTimeline,
  renderTrajectoryTimelineEvent,
  renderTrajectoryTimelineHistory,
  renderTrajectoryToolbar,
  renderTrajectoryToolbarSearch
} from './preview-trajectory.ts'
export {
  renderCuaApplications,
  renderCuaEmpty,
  renderCuaPermissionCard,
  renderCuaPermissionRow,
  renderLiveshareInventory,
  renderLiveshareOwnerFeedback,
  renderLiveshareOwnerField,
  renderLiveshareOwnerPanel,
  renderLiveshareViewerBanner,
  renderLiveshareViewerBrand,
  renderLiveshareViewerOrigin,
  renderLiveshareViewerSeat,
  renderVoiceDeviceField,
  renderVoiceDownloadProgress,
  renderVoiceDownloadReadout,
  renderVoiceInputActivity,
  renderTranslationServiceField,
  renderTranslationToolbar,
  renderVoiceInputButton,
  renderVoicePreparation,
  renderVoiceWaveform
} from './preview-experiment-surfaces.ts'
export {
  renderScheduleCalendar,
  renderScheduleCatalogEntry,
  renderScheduleCatalogReadFeedback,
  renderScheduleCatalogRow,
  renderScheduleCatalogSurface,
  renderScheduleClock,
  renderScheduleCreatedCard,
  renderScheduleDeleteAction,
  renderScheduleDeletePrompt,
  renderScheduleDraftFeedback,
  renderScheduleEditorFields,
  renderScheduleHistoryFeedback,
  renderScheduleHistoryRetention,
  renderScheduleHistoryRows,
  renderScheduleInstruction,
  renderScheduleListFeedback,
  renderScheduleManagerCreate,
  renderScheduleManagerFilters,
  renderScheduleNumberStepper,
  renderSchedulePickerDisclosure,
  renderSchedulePickerSurface,
  renderScheduleRuleMenu,
  renderScheduleSessionClock,
  renderScheduleSessionHover,
  renderScheduleSubmitActions,
  renderScheduleTaskRow,
  renderScheduleTurnStack,
  renderScheduleZoneSearch
} from './preview-schedule.ts'
export {
  assistantWideTableParts,
  renderAssistantMessage,
  renderContextInjectionRow,
  renderContextMeter,
  renderContextMeterDetail,
  renderConversationReferenceChip,
  renderConversationStatistic,
  renderFeedbackVote,
  renderMessageAction,
  renderMessageFeedbackContent,
  renderMessageFlow,
  renderMessageHistory,
  renderMessageImage,
  renderMessageImageGallery,
  renderMessageTime,
  renderReasoningRow,
  renderSecretText,
  renderTurnNavigator,
  renderTurnNotice,
  renderTurnRetry,
  renderUserMessage
} from './preview-conversation-messages.ts'
export {
  renderAttachmentRejection,
  renderConversationFeedbackResult,
  renderConversationModelGroup,
  renderConversationModelMenu,
  renderConversationModelStatus,
  renderConversationPermissionSelector,
  renderConversationQuoteAction,
  renderConversationQuoteNode,
  renderConversationQuotePreview,
  renderConversationSuggestionListbox
} from './preview-conversation-remnants.ts'
export {
  cordisPreviewParts,
  extensionConfigParts,
  shortcutReferenceParts,
  renderExtensionNumberField,
  renderShortcutReferenceSearch
} from './preview-extension-config.ts'
export {
  renderChangedFilesCard,
  renderFileDiffStatus,
  renderPresentedFileCard,
  renderPresentToolRow,
  renderSubagentReadOnlyComposer,
  renderToolExitBadge,
  renderToolIo,
  renderToolReadResult,
  renderToolRow,
  renderToolSearchResult
} from './preview-tool-results.ts'
export {
  renderSubagentLineageFeedback,
  renderSubagentLineageRows,
  renderToolCallTree,
  renderToolDetails,
  renderToolImageResult,
  renderToolQuestionReceipt,
  renderToolQuestionTranscript,
  renderToolRowLinks,
  renderToolSkillRow,
  renderToolWebResult
} from './preview-tool-details.ts'
export {
  renderModelCandidates,
  renderModelCredential,
  renderModelEditorRow,
  renderModelFetchFeedback,
  renderModelManagementError,
  renderModelOnboardingFlow,
  renderModelOnboardingPanel,
  renderModelProviderAddMode,
  renderModelProviderList,
  renderModelReorderSample,
  renderModelRetryEditor
} from './preview-model-management.ts'
export {
  renderForgeChangesFeedback,
  renderForgeDiffCard,
  renderForgeDiffLine,
  renderForgeFileRow,
  renderForgeHeaderButton,
  renderForgePane,
  renderForgeReviewCount,
  renderForgeReviewRing,
  renderForgeReviewSurface,
  renderForgeWorktreeCard,
  renderInspectorBottomShell,
  renderSessionInspectorDetails,
  renderSessionInspectorLog,
  renderStatsDuration,
  renderStatsFeedback,
  renderStatsTable
} from './preview-forge-inspect.ts'

export { renderCheckbox, renderCheckboxPill, renderPill, renderSegmentedControl, renderSegmentedTabs } from './preview-form.ts'
export { previewLinkParts, renderPreviewDisclosure, renderPreviewLink, renderPreviewLinkCard, renderPreviewStatus } from './preview-shell.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const attr = (name: string, value?: string) => (value === undefined ? '' : ` ${name}="${escape(value)}"`)

type Label = { label: string; id?: string; disabled?: boolean }
export type InputProps = Label & {
  type?: 'text' | 'search'
  value?: string
  placeholder?: string
  showIcon?: boolean
  catalogSearch?: boolean
  localFilter?: string
}
type ButtonAppearance = { label: string; variant?: ButtonVariant; small?: boolean; icon?: string }
export type ButtonProps = Label & ButtonAppearance & { resultText?: string; clearSearch?: boolean }
export type SwitchProps = Label & { checked?: boolean; previewTheme?: boolean; resultPrefix?: string; labelVisuallyHidden?: boolean }

const searchIcon =
  '<svg class="dsh-input-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m12 12 5 5" stroke="currentColor" stroke-width="1.5"/></svg>'

export function renderInput(props: InputProps): string {
  const type = props.type === 'search' ? 'search' : 'text'
  return `<span class="dsh-input">${props.showIcon ? searchIcon : ''}<input type="${type}"${attr('id', props.id)}${attr('aria-label', props.label)}${attr('value', props.value)}${attr('placeholder', props.placeholder)}${props.disabled ? ' disabled' : ''}${props.catalogSearch ? ' data-search' : ''}${attr('data-local-filter', props.localFilter)}></span>`
}

const plusIcon =
  '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>'
const buttonClass = ({ variant = 'outline', small }: ButtonAppearance) => `dsh-button dsh-button-${escape(variant)}${small ? ' dsh-button-small' : ''}`
const buttonContent = ({ label, icon }: ButtonAppearance) =>
  `${icon ? `<span class="dsh-button-icon" aria-hidden="true">${icon === '＋' || icon === '+' ? plusIcon : escape(icon)}</span>` : ''}${escape(label)}`

export function renderButton(props: ButtonProps): string {
  return `<button class="${buttonClass(props)}" type="button"${attr('id', props.id)}${attr('data-result-text', props.resultText)}${props.disabled ? ' disabled' : ''}${props.clearSearch ? ' data-clear-search' : ''}>${buttonContent(props)}</button>`
}

/** 静态状态对照，不生成可操作控件，也不改变皮肤声明。 */
export function renderButtonSpecimen(props: ButtonAppearance & { state?: 'hover' | 'pressed' | 'disabled' }): string {
  return `<span class="${buttonClass(props)}"${attr('data-dsh-state', props.state)}>${buttonContent(props)}</span>`
}

export function renderSwitch(props: SwitchProps): string {
  const label = props.labelVisuallyHidden ? attr('aria-label', props.label) : ''
  const text = props.labelVisuallyHidden ? '' : escape(props.label)
  return `<label class="dsh-switch"><input type="checkbox" role="switch"${label}${attr('id', props.id)}${attr('data-report-value', props.resultPrefix)}${props.checked ? ' checked' : ''}${props.disabled ? ' disabled' : ''}${props.previewTheme ? ' data-theme-switch' : ''}><span class="dsh-switch-track" aria-hidden="true"></span>${text}</label>`
}

const styleSlot = (rule: Exclude<SkinRule, ButtonColorRule>): string => {
  if (rule.part === 'input.surface') return rule.state ? '--dss-input-focus-border' : '--dss-input-border'
  return rule.state ? '--dss-switch-checked-fill' : '--dss-switch-fill'
}

function buttonCss(rule: ButtonColorRule): string[] {
  const state = rule.state ? ':is(button:hover:not(:disabled), [data-dsh-state="hover"])' : ''
  const button = `.dsh-button.dsh-button-${rule.variant}${state}`
  return [
    `:root:not([data-theme="dark"]) ${button} { color: ${rule.light.foreground}; background-color: ${rule.light.background}; }`,
    `:root[data-theme="dark"] ${button} { color: ${rule.dark.foreground}; background-color: ${rule.dark.background}; }`
  ]
}

/** 仅投影到库自己的离线 CSS，不接触宿主变量。 */
export function renderSkinCss(skin: SkinDefinition): string {
  const singleColors: string[] = []
  const buttons: string[] = []
  for (const rule of defineSkin(skin).rules) {
    if (rule.part === 'button.surface') buttons.push(...buttonCss(rule))
    else singleColors.push(`${styleSlot(rule)}: ${rule.value};`)
  }
  if (singleColors.length) buttons.unshift(`:root { ${singleColors.join(' ')} }`)
  return buttons.join('\n')
}
