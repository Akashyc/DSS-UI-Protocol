import {
  cordisPreviewParts,
  extensionConfigParts,
  renderExtensionNumberField,
  renderShortcutReferenceSearch,
  shortcutReferenceParts
} from '../../packages/ui/preview/preview-extension-config.ts'
import {
  renderModelCandidates,
  renderModelCredential,
  renderModelEditorRow,
  renderModelFetchFeedback,
  renderModelManagementError,
  renderModelOnboardingFlow,
  renderModelProviderAddMode,
  renderModelProviderList,
  renderModelReorderSample,
  renderModelRetryEditor
} from '../../packages/ui/preview/preview-model-management.ts'
import {
  pluginCatalogParts,
  renderPluginBundleIdentity,
  renderPluginCatalogFeedback,
  renderPluginInstallMark,
  renderPluginVersionFailure
} from '../../packages/ui/preview/preview-plugin-catalog.ts'
import {
  renderScheduleDraftFeedback,
  renderScheduleEditorFields,
  renderScheduleHistoryRetention,
  renderScheduleManagerCreate,
  renderScheduleSubmitActions
} from '../../packages/ui/preview/preview-schedule.ts'
import {
  renderButton,
  renderCheckboxPill,
  renderInput,
  renderMenu,
  renderMenuItem,
  renderMenuSelectionMark,
  renderModal,
  renderModelInput,
  renderModelSelect,
  renderPluginCatalogSkeleton,
  renderPluginDiscoverCard,
  renderPluginDiscoverNotice,
  renderPluginInventoryCard,
  renderPluginInventorySearch,
  renderPluginManagedCard,
  renderScheduleCalendar,
  renderScheduleCatalogEntry,
  renderScheduleCatalogReadFeedback,
  renderScheduleCatalogRow,
  renderScheduleCatalogSurface,
  renderScheduleClock,
  renderScheduleCreatedCard,
  renderScheduleDeleteAction,
  renderScheduleDeletePrompt,
  renderScheduleHistoryFeedback,
  renderScheduleHistoryRows,
  renderScheduleInstruction,
  renderScheduleListFeedback,
  renderScheduleManagerFilters,
  renderScheduleNumberStepper,
  renderSchedulePickerDisclosure,
  renderSchedulePickerSurface,
  renderScheduleRuleMenu,
  renderScheduleSessionClock,
  renderScheduleSessionHover,
  renderScheduleTaskRow,
  renderScheduleTurnStack,
  renderScheduleZoneSearch,
  renderSettingsAccountAvatar,
  renderSettingsAccountDialogBody,
  renderSettingsAccountLauncher,
  renderSettingsAccountNotifications,
  renderSettingsAppearance,
  renderSettingsChoice,
  renderSettingsField,
  renderSettingsFieldAssistance,
  renderSettingsFieldError,
  renderSettingsFontFamily,
  renderSettingsFontGroup,
  renderSettingsFontStepper,
  renderSettingsOnboardingChoice,
  renderSettingsReleaseTransitions,
  renderSettingsUpdateStatus,
  renderSwitch,
  renderTerminalBlock,
  renderTerminalOutput,
  renderToast,
  settingsAccountOnboardingParts,
  settingsAccountPageParts,
  settingsGeneralParts,
  settingsShellParts
} from '../../packages/ui/preview/preview.ts'
import {
  renderCodeBody,
  renderComposerEditor,
  renderComposerFrame,
  renderConversationReferenceChip,
  renderInputSuggestionSurface,
  renderMenuShortcut,
  renderToolSkillRow
} from '../../packages/ui/preview/preview.ts'
import type { GalleryExample, GalleryMigrationMark, GalleryPack } from './gallery-types.ts'

const account = '设置与账户'
const extensions = '插件与任务'
const extension = extensionConfigParts
const shortcuts = shortcutReferenceParts
const cordis = cordisPreviewParts

function example(
  title: string,
  evidence: string,
  refs: readonly string[],
  markup: string,
  kind: GalleryExample['kind'] = 'interactive',
  migration?: readonly GalleryMigrationMark[]
): GalleryExample {
  return { title, evidence, refs, markup: `<div class="gallery-set">${markup}</div>`, kind, ...(migration ? { migration } : {}) }
}

const result = '<p class="gallery-set-secondary" data-result aria-live="polite"></p>'
const settingSwitch = (label: string, state?: { checked?: boolean; disabled?: boolean }) => renderSwitch({ label, labelVisuallyHidden: true, ...state })

const modelCapacity = { context: { hint: '使用提供商默认值' }, output: { hint: '使用提供商默认值' } }
const modelRetryDraft = {
  inheritedMode: '仅临时错误',
  count: { hint: '5' },
  codes: [
    { code: 'RATE_LIMIT', label: '请求限流', checked: true },
    { code: 'SERVER', label: '服务器错误', checked: true },
    { code: 'TIMEOUT', label: '超时' },
    { code: 'DEMO_CODE' }
  ],
  backoff: [
    { label: '初始延迟 (ms)', hint: '500' },
    { label: '最大延迟 (ms)', hint: '30000' },
    { label: '抖动比例', hint: '0.2' }
  ]
}
const modelCandidateIds = [
  'clean-demo-a',
  'clean-demo-b',
  'clean-demo-c',
  'clean-demo-d',
  'clean-demo-e',
  'clean-demo-f',
  'clean-demo-g',
  'clean-demo-h',
  'clean-demo-i',
  'clean-demo-j',
  'clean-demo-k',
  'clean-demo-l',
  'clean-demo-m',
  'clean-demo-n'
]
const modelPickerOptions = {
  title: '选择模型候选',
  description: '选中要在模型目录中保留的模型。',
  searchLabel: '搜索模型',
  placeholder: '按模型 ID 或名称搜索',
  noMatches: '没有匹配的模型。',
  saveResult: '模拟：确认了候选选择；没有写入设置。'
}

const modelProviderModes = [
  { label: '从目录选择', panel: 'provider-catalog', selected: true },
  { label: '自定义', panel: 'provider-custom' }
] as const

const clockValues = (start: number) => Array.from({ length: 9 }, (_, index) => start + index)

const scheduleState = (label: string, panel: string, group: string, selected = false) =>
  `<button type="button" data-select="${panel}" data-select-group="${group}" aria-pressed="${selected}">${label}</button>`
const schedulePanel = (panel: string, group: string, content: string, visible = false) =>
  `<div data-panel="${panel}" data-panel-group="${group}"${visible ? '' : ' hidden'}>${content}</div>`
const scheduleAction = (label: string, attrs: string, primary = false) =>
  `<button class="dsh-button dsh-button-${primary ? 'primary' : 'outline'} dsh-button-small" type="button" ${attrs}>${label}</button>`
const scheduleSelect = (panel: string, group: string) => `data-select="${panel}" data-select-group="${group}"`
const scheduleDraftGroup = 'schedule-editor-demo'
const scheduleNewGroup = 'schedule-new-demo'
const schedulePrompt = '提醒我整理本周的示例记录。'

/** 稳定的合成快照；新建和编辑使用同一字段布局，不派发任何任务动作。 */
function scheduleFields(key: string, mode: 'edit' | 'new', blank = false, disabled = false): string {
  const target = renderScheduleRuleMenu({
    label: '交付目标',
    current: '仅首次创建新会话',
    name: `${key}-target`,
    disabled,
    options: [{ label: '仅首次创建新会话', checked: true }, { label: '每次创建新会话' }, ...(mode === 'edit' ? [{ label: '当前会话' }] : [])]
  })
  return renderScheduleEditorFields({
    nameHtml: `<label class="dsh-schedule-instruction-label">名称${renderInput({ label: '名称', value: blank ? '' : '示例周报提醒', placeholder: '输入任务名称' })}</label>`,
    instructionHtml: renderScheduleInstruction({ label: '指令', value: blank ? '' : schedulePrompt, placeholder: '输入任务指令', required: true }),
    deliveryHtml: `<div class="gallery-set-schedule-target">${target}${renderScheduleRuleMenu({
      label: '工作区',
      current: '示例工作区',
      name: `${key}-workspace`,
      disabled,
      options: [{ label: '示例工作区', description: '/example/project', checked: true }]
    })}</div>`,
    ruleTitle: '重复规则',
    disabled,
    ruleHtml:
      renderScheduleRuleMenu({
        label: '重复',
        current: '每周',
        name: `${key}-frequency`,
        disabled,
        options: [{ label: '每周', checked: true }, { label: '每日' }, { label: '单次' }]
      }) +
      (mode === 'edit' && !disabled
        ? `<details class="gallery-set-disclosure"><summary>高级规则</summary>${renderScheduleInstruction({
            label: '规则原文',
            placeholder: '编辑规则草稿'
          })}</details>`
        : '')
  })
}

function scheduleNewDialog(): string {
  return `<dialog class="gallery-set-dialog gallery-set-schedule-dialog" data-dialog="manager-new" aria-label="手动新建定时任务">
    <h3>手动新建定时任务</h3><div class="gallery-set-actions" data-demo-controls aria-label="新建样例状态">
    ${scheduleState('空白表单', 'new-empty', scheduleNewGroup, true)}${scheduleState('预填草稿', 'new-draft', scheduleNewGroup)}</div>
    ${(['new-empty', 'new-draft', 'new-busy'] as const)
      .map((key, index) =>
        schedulePanel(
          key,
          scheduleNewGroup,
          scheduleFields(key, 'new', index === 0, index === 2) +
            renderScheduleSubmitActions({
              draftLabel: index === 0 ? undefined : '有未保存的更改',
              busy: index === 2,
              actionsHtml:
                scheduleAction('取消', index === 2 ? 'disabled' : 'data-close-dialog') +
                scheduleAction(index === 2 ? '正在创建…' : '创建', index === 1 ? scheduleSelect('new-busy', scheduleNewGroup) : 'disabled', true)
            }),
          index === 0
        )
      )
      .join('')}
  </dialog>`
}

const scheduleManagerRows = [
  { title: '示例周报提醒 · 启用', summary: '每周一 09:30 · Asia/Shanghai', detailsHtml: '<p>交付到当前会话</p>' },
  { title: '示例整理提醒 · 已暂停', summary: '已暂停 · 每日任务', ended: true, detailsHtml: '<p>交付到示例新会话</p>' },
  { title: '示例归档提醒 · 已结束', summary: '已结束 · 单次任务', ended: true, detailsHtml: '<p>单次任务 · 已结束</p>' }
] as const
const scheduleManagerGroup = 'schedule-manager-demo'
const scheduleEmptyAction = scheduleAction('手动新建任务', 'data-open="manager-new"')

function scheduleManagerList(key: string, rows: readonly (typeof scheduleManagerRows)[number][], visible = false): string {
  return schedulePanel(
    key,
    scheduleManagerGroup,
    `<label class="dsh-schedule-manager-search">搜索任务
    <input class="gallery-set-field" type="search" placeholder="按任务名称搜索" data-local-filter="${key}"></label>
    <div class="gallery-set-stack">${rows.map((row) => `<div data-filter-item="${key}">${renderScheduleTaskRow(row)}</div>`).join('')}</div>
    <div data-filter-empty="${key}" hidden>${renderScheduleListFeedback({ kind: 'empty', label: '没有匹配的任务。', actionHtml: scheduleEmptyAction })}</div>`,
    visible
  )
}

function scheduleHistory(): string {
  const group = 'schedule-history-demo'
  const first = [
    { dateTime: '2026-06-15T09:30:00+08:00', time: '06-15 09:30', caption: '已投递' },
    { dateTime: '2026-06-08T09:30:00+08:00', time: '06-08 09:30', caption: '已投递' }
  ]
  const older = { dateTime: '2026-06-01T09:30:00+08:00', time: '06-01 09:30', caption: '已投递' }
  const action = (label: string, key: string) => scheduleAction(label, scheduleSelect(key, group))
  return `<div class="gallery-set-actions" data-demo-controls aria-label="历史样例状态">
    ${scheduleState('已有记录', 'history-page-one', group, true)}${scheduleState('初次加载', 'history-loading', group)}
    ${scheduleState('暂无记录', 'history-empty', group)}${scheduleState('初次读取失败', 'history-failed', group)}
    ${scheduleState('正在加载续页', 'history-more-loading', group)}${scheduleState('续页读取失败', 'history-retained', group)}</div>
    ${schedulePanel('history-page-one', group, renderScheduleHistoryRows(first) + action('加载更多', 'history-page-two'), true)}
    ${schedulePanel('history-more-loading', group, `<div aria-busy="true">${renderScheduleHistoryRows(first)}${scheduleAction('加载更多', 'disabled')}</div>`)}
    ${schedulePanel(
      'history-page-two',
      group,
      renderScheduleHistoryRows([...first, older]) +
        renderScheduleHistoryRetention({
          label: '更早的记录已裁剪',
          summary: '查看记录保留期',
          explanation: ['此处仅显示保留期内的记录。', '保留说明为合成示例，不代表实际宿主设置。']
        })
    )}
    ${schedulePanel(
      'history-retained',
      group,
      renderScheduleHistoryFeedback({ kind: 'error', label: '无法读取更早的执行记录。', populated: true, retryHtml: action('重试', 'history-page-two') }) +
        renderScheduleHistoryRows(first)
    )}
    ${schedulePanel('history-loading', group, `<div aria-busy="true">${renderScheduleHistoryFeedback({ kind: 'loading', label: '正在加载执行记录…' })}</div>`)}
    ${schedulePanel('history-empty', group, renderScheduleHistoryFeedback({ kind: 'empty', label: '暂无执行记录。' }))}
    ${schedulePanel('history-failed', group, renderScheduleHistoryFeedback({ kind: 'error', label: '无法读取历史记录。', retryHtml: action('重试', 'history-loading') }))}`
}

function scheduleCatalogExample(): string {
  const readGroup = 'schedule-catalog-read'
  const deletionGroup = 'schedule-catalog-row'
  const toastGroup = 'schedule-catalog-toast'
  const success = '模拟删除成功；未改动任何任务。'
  const failure = '模拟删除失败；任务未改动。'
  const later = {
    title: '示例编辑提醒',
    frequency: '每天',
    dateTime: '2026-06-16T10:00:00+08:00',
    time: '下次 2026-06-16 10:00（Asia/Shanghai）',
    relative: '约 2 天后',
    open: 'catalog-edit',
    openLabel: '打开示例编辑提醒'
  }
  return `<div class="gallery-set-actions" data-demo-controls aria-label="目录读取样例状态">
    ${scheduleState('读取就绪', 'catalog-rows', readGroup, true)}${scheduleState('刷新', 'catalog-loading', readGroup)}
    ${scheduleState('刷新失败', 'catalog-failed', readGroup)}</div>
    <div class="gallery-set-actions" data-demo-controls aria-label="单行删除状态">
    ${scheduleState('可删除', 'catalog-delete-ready', deletionGroup, true)}${scheduleState('正在删除一行', 'catalog-delete-pending', deletionGroup)}</div>
    ${renderScheduleCatalogSurface({
      label: '此会话的任务',
      rowsHtml:
        renderScheduleCatalogReadFeedback({ label: '正在刷新目录；保留示例记录。', panel: 'catalog-loading', group: readGroup, hidden: true }) +
        renderScheduleCatalogReadFeedback({
          label: '目录读取失败。',
          panel: 'catalog-failed',
          group: readGroup,
          hidden: true,
          retryHtml: scheduleAction('重试', scheduleSelect('catalog-loading', readGroup))
        }) +
        renderScheduleCatalogRow({
          title: '示例周报提醒',
          frequency: '每周',
          dateTime: '2026-06-15T09:30:00+08:00',
          time: '下次 2026-06-15 09:30（Asia/Shanghai）',
          relative: '逾期',
          overdue: true,
          open: 'catalog-single',
          openLabel: '打开示例周报提醒',
          deleteLabel: '删除示例周报提醒（成功样例）',
          deleteResult: success,
          deleteFeedback: { key: 'catalog-delete-success', group: toastGroup }
        }) +
        renderScheduleCatalogRow({
          ...later,
          deleteLabel: '删除示例编辑提醒（失败样例）',
          deleteResult: failure,
          panel: { key: 'catalog-delete-ready', group: deletionGroup },
          deleteFeedback: { key: 'catalog-delete-failed', group: toastGroup }
        }) +
        renderScheduleCatalogRow({
          ...later,
          deleteLabel: '正在删除示例编辑提醒',
          deleting: true,
          panel: { key: 'catalog-delete-pending', group: deletionGroup, hidden: true }
        })
    })}
    <div class="gallery-set-schedule-toast">${result}
      ${schedulePanel('catalog-delete-success', toastGroup, `<div aria-hidden="true">${renderToast({ message: success, icon: 'success' })}</div>`)}
      ${schedulePanel('catalog-delete-failed', toastGroup, `<div aria-hidden="true">${renderToast({ message: failure, icon: 'ordinary' })}</div>`)}</div>`
}

const shell = settingsShellParts
const general = settingsGeneralParts
const identity = settingsAccountPageParts
const guide = settingsAccountOnboardingParts

const settingsMenuChoice = (label: string, attrs: string) =>
  renderMenuItem(`<span>${label}</span><span class="dsh-settings-menu-mark">${renderMenuSelectionMark()}</span>`, attrs)

const accountAction = (label: string, variant: 'primary' | 'outline', attrs: string, extraClass = '') =>
  `<button class="dsh-button dsh-button-${variant}${extraClass ? ` ${extraClass}` : ''}" type="button" ${attrs}>${label}</button>`

const settingCloseIcon =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" stroke-linecap="round"/></svg>'
const settingShellNav = (label: string, active: string) =>
  `<nav class="${shell.nav}" aria-label="${label}"><div class="${shell.navList}">${['通用', '模型', '插件'].map((section) => `<span class="${shell.navCell}"${active === section ? ' aria-current="page"' : ''}>${section}</span>`).join('')}</div></nav>`

export const settingsPack: GalleryPack = {
  files: ['版本清单设置与扩展.md'],
  cards: [
    {
      id: 'set-general',
      title: '设置外壳与通用设置',
      section: account,
      keywords: '外观 亮暗 文档 开发者',
      examples: [
        example(
          '独立设置壳：页头、双栏正文与窄窗导航',
          '随包 SettingsRoot.tsx:57–113／CSS:65–122,139–327、SettingsDocumentAction.tsx:29–51。窄窗对应无 Windows 标题栏且非 macOS 的 <768px 分支；文档入口仅在 loopback 且 Host 有文档时呈现。',
          [
            'settings.shell.scrim',
            'settings.shell.panel',
            'settings.shell.navigation',
            'settings.shell.header',
            'settings.shell.content',
            'settings.docs.entry'
          ],
          `
          <div class="${shell.scrim}"><div class="${shell.panel}">
            <span class="${shell.title}">设置</span>
            <header class="${shell.header}"><div class="${shell.actions}"><div class="${general.document}">
              <span class="${general.documentError}" data-result role="alert"></span>${renderButton({ label: '设置文档', small: true, resultText: '无法打开示例文档。' })}</div>
              <span class="${shell.close}" role="img" aria-label="关闭座位">${settingCloseIcon}</span></div></header>
            ${settingShellNav('设置分区示意', '通用')}
            <div class="${shell.content} gallery-set-shell-example-content" tabindex="0" role="region" aria-label="通用正文滚动区">
              <p>通用设置</p><p>语言与外观</p><p>字体与字号</p><p>开发者工具</p><p>更新渠道</p></div>
          </div></div>
          <div class="gallery-set-caption">窄窗横向导航 · 局部</div>
          <div class="${shell.panel} ${shell.narrow} gallery-set-shell-example-narrow">
            <span class="${shell.title}">设置</span><span class="${shell.header}"><span class="${shell.close}" role="img" aria-label="关闭座位">${settingCloseIcon}</span></span>
            ${settingShellNav('窄窗设置分区示意', '模型')}
          </div>`,
          'interactive',
          [
            { ref: 'settings.shell.scrim', status: 'library', library: { export: 'settingsShellParts' } },
            { ref: 'settings.shell.panel', status: 'library', library: { export: 'settingsShellParts' } },
            { ref: 'settings.shell.navigation', status: 'library', library: { export: 'settingsShellParts' } },
            { ref: 'settings.shell.header', status: 'library', library: { export: 'settingsShellParts' } },
            { ref: 'settings.shell.content', status: 'library', library: { export: 'settingsShellParts' } },
            { ref: 'settings.docs.entry', status: 'library', library: { export: 'settingsGeneralParts' } }
          ]
        ),
        example(
          '外观偏好：只改变本地样例',
          '随包 AppearanceRow.tsx:25–57／CSS:4–68；三按钮跟踪偏好而非解析主题，示意不改组件馆或 DSS 皮肤。跟随系统仅在下方样例采用本机配色偏好。',
          ['settings.appearance.choice'],
          `
          ${renderSettingsAppearance('外观', [
            {
              label: '明亮',
              target: 'appearance-light',
              selected: true,
              icon: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="3.5"/><path d="M10 2v2m0 12v2M2 10h2m12 0h2M4 4l1.5 1.5m9 9L16 16M4 16l1.5-1.5m9-9L16 4"/></svg>'
            },
            {
              label: '深色',
              target: 'appearance-dark',
              icon: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M16.8 12.3A7.2 7.2 0 0 1 8 3.4a7.1 7.1 0 1 0 8.8 8.9Z"/></svg>'
            },
            {
              label: '跟随系统',
              target: 'appearance-system',
              icon: '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><rect x="3" y="4" width="14" height="10" rx="1.5"/><path d="M10 14v3m-3 0h6"/></svg>'
            }
          ])}
          <div data-panel="appearance-light" class="gallery-set-tone gallery-set-tone-light"><strong>明亮</strong><p>这里是会话文本样例。</p></div>
          <div data-panel="appearance-dark" class="gallery-set-tone gallery-set-tone-dark" hidden><strong>深色</strong><p>这里是会话文本样例。</p></div>
          <div data-panel="appearance-system" class="gallery-set-tone gallery-set-tone-system" hidden><strong>跟随系统</strong><p>这里是会话文本样例。</p></div>`,
          'interactive',
          [{ ref: 'settings.appearance.choice', status: 'library', library: { export: 'renderSettingsAppearance' } }]
        ),
        example(
          '语言与开发者工具：当前项、正在保存、失败',
          '固定 LanguageRow.tsx:30–67／CSS:1–61；随包 DeveloperToolsRow.tsx:19–37。语言选中是调用态，不推菜单材质；开发者失败沿本地说明，不另认专色。',
          ['settings.language.choice', 'settings.developer.feedback'],
          `
          <div class="${general.choiceRow}"><span class="${general.rowText}">语言</span>${renderSettingsChoice({
            label: '语言选项',
            menu: renderMenu(
              settingsMenuChoice('中文', 'data-select="language-zh" data-select-group="language" aria-pressed="true"') +
                settingsMenuChoice('English', 'data-select="language-en" data-select-group="language" aria-pressed="false"')
            )
          })}</div>
          <p data-panel="language-zh" data-panel-group="language">当前：中文</p><p data-panel="language-en" data-panel-group="language" hidden>当前：English</p>
          <div class="gallery-set-actions" data-demo-controls aria-label="开发者工具演示状态"><button type="button" data-select="developer-ready" aria-pressed="true">正常</button><button type="button" data-select="developer-saving" aria-pressed="false">保存中</button><button type="button" data-select="developer-error" aria-pressed="false">失败</button></div>
          <div data-panel="developer-ready" class="${general.developer}"><div>开发者工具<p class="${general.developerDescription}">显示开发者功能入口。</p></div>${settingSwitch('开发者工具')}</div>
          <div data-panel="developer-saving" class="${general.developer}" hidden><div>开发者工具<p class="${general.developerDescription}">显示开发者功能入口。</p></div>${settingSwitch('开发者工具，正在保存', { checked: true, disabled: true })}</div>
          <div data-panel="developer-error" class="${general.developer}" hidden><div>开发者工具<p class="${general.developerDescription}">显示开发者功能入口。</p><p role="alert">保存失败：示例配置暂不可用。</p></div>${settingSwitch('开发者工具')}</div>`,
          'interactive',
          [
            { ref: 'settings.language.choice', status: 'library', library: { export: 'renderSettingsChoice' } },
            { ref: 'settings.developer.feedback', status: 'library', library: { export: 'settingsGeneralParts' } }
          ]
        ),
        example(
          '原生设置字段：说明、重置、禁用与独立错误',
          '主 Web 构建 181ew：index-Ciz7DZxv.js 类表及渲染、index-CSAdOBx6.css。文本无效边和独立错误均取错误色；密码分支仅证同组输入样式。',
          ['settings.field.text-state', 'settings.field.assistance', 'settings.field.error'],
          `
          <div class="gallery-set-stack">
            <form class="gallery-set-stack" autocomplete="off">${renderSettingsFieldAssistance({
              id: 'gallery-set-field',
              label: '示例文本字段',
              input: renderSettingsField({ id: 'gallery-set-field', placeholder: '默认值', describedBy: 'gallery-set-field-hint' }),
              badgeHtml: '<small class="gallery-set-badge">已覆盖</small>',
              helpLabel: '帮助',
              help: '留空时使用默认值。下方为可编辑的离线草稿。',
              hint: '只编辑当前示例，不保存设置。',
              resetLabel: '重置草稿'
            })}</form>
            <label>无法写入的字段 ${renderSettingsField({ type: 'password', disabled: true, placeholder: '不可写' })}</label>
            <label>无效文本 ${renderSettingsField({ value: '非法示例', invalid: true, describedBy: 'gallery-set-field-error' })}</label>
            ${renderSettingsFieldError('gallery-set-field-error', '必须填写符合格式的名称。')}
          </div>`,
          'interactive',
          [
            { ref: 'settings.field.text-state', status: 'library', library: { export: 'renderSettingsField' } },
            { ref: 'settings.field.assistance', status: 'library', library: { export: 'renderSettingsFieldAssistance' } },
            { ref: 'settings.field.error', status: 'library', library: { export: 'renderSettingsFieldError' } }
          ]
        ),
        example(
          '字体组：默认折叠、会话字号及三类字体族',
          '随包 FontSettingsGroup.tsx:34–55、FontSizeRow.tsx:49–95／CSS:53–168、FontFamilyRow CSS:1–18。「更小／更大」演示 1px 的局部相邻状态，不写设置；字体输入是草稿，不实现失焦提交。',
          ['settings.font.group', 'settings.font.size-stepper', 'settings.font.family-field'],
          `
          ${renderSettingsFontGroup({
            label: '会话内容字号',
            expandLabel: '更多字体设置',
            control: renderSettingsFontStepper({
              valueHtml: '<span data-panel="font-min">10</span><span data-panel="font-next" hidden>11</span>',
              increase: { label: '增大到 11 像素', attrs: 'data-select="font-next"' },
              decrease: { label: '减小到 10 像素', attrs: 'data-select="font-min"' }
            }),
            fields: `
            ${renderSettingsFontFamily('正文字体', renderInput({ label: '正文字体', placeholder: '默认' }))}
            ${renderSettingsFontFamily('代码字体', renderInput({ label: '代码字体', placeholder: '默认' }))}
            <div class="${general.choiceRow}"><span class="${general.rowText}">代码字号</span>${renderSettingsFontStepper({
              valueHtml: '16',
              increase: { label: '代码字号已达上限', attrs: 'disabled' },
              decrease: { label: '减小代码字号', attrs: 'data-result-text="代码字号草稿：15 px"' }
            })}</div>
            ${renderSettingsFontFamily('终端字体', renderInput({ label: '终端字体', placeholder: '默认' }))}
            <div class="${general.choiceRow}"><span class="${general.rowText}">终端字号</span>${renderSettingsFontStepper({
              valueHtml: '10',
              increase: { label: '增大终端字号', attrs: 'data-result-text="终端字号草稿：11 px"' },
              decrease: { label: '终端字号已达下限', attrs: 'disabled' }
            })}</div>${result}`
          })}`,
          'interactive',
          [
            { ref: 'settings.font.group', status: 'library', library: { export: 'renderSettingsFontGroup' } },
            { ref: 'settings.font.size-stepper', status: 'library', library: { export: 'renderSettingsFontStepper' } },
            { ref: 'settings.font.family-field', status: 'library', library: { export: 'renderSettingsFontFamily' } }
          ]
        ),
        example(
          'Desktop 更新渠道、版本与两处侧栏读数',
          '随包 DesktopChannelRow.tsx:20–69、CurrentVersionRow.tsx:1–14、DesktopUpdateIndicator.tsx:10–106、HostReleasePrompt.tsx:27–87。待应用项接替当前选择标记；百分比是文本、折叠形态是徽记，不模拟 Electron 更新。',
          [
            'settings.update.channel-trigger',
            'settings.update.channel-choice',
            'settings.update.channel-error',
            'settings.update.version-label',
            'settings.update.sidebar-status',
            'settings.update.collapsed-mark',
            'settings.release.refresh-prompt'
          ],
          `
          <div class="${general.choiceRow}"><span class="${general.rowText}">更新渠道</span>${renderSettingsChoice({
            label: '正式版',
            menu: renderMenu(
              settingsMenuChoice('正式版', 'data-select="channel-active" aria-pressed="true"') +
                settingsMenuChoice('开发版', 'data-select="channel-pending" aria-pressed="false"')
            )
          })}</div>
          <p data-panel="channel-active">当前渠道：正式版</p>
          <div data-panel="channel-pending" hidden>${renderSettingsChoice({ label: '开发版 · 正在应用…', busy: true })}</div>
          <p class="${general.channelError}" role="alert">另一个状态：无法读取更新渠道配置。</p>
          <p class="${general.version}">当前版本：0.0.0-示例</p>
          <div class="gallery-set-actions" aria-label="Desktop 宽侧栏的独立状态帧">
            ${renderSettingsUpdateStatus({ state: 'downloading', label: '42%' })}${renderSettingsUpdateStatus({ state: 'checking', label: '正在检查' })}
            ${renderSettingsUpdateStatus({ state: 'error', label: '读取失败' })}${renderSettingsUpdateStatus({ state: 'collapsed', label: '折叠侧栏更新徽记' })}
          </div>
          <button type="button" data-open="release">查看服务版本提示</button>
          ${renderModal({
            name: 'release',
            title: '服务版本已变化',
            classes: general.release,
            body: renderSettingsReleaseTransitions([
              { label: '服务已切换', from: '版本 A', to: '版本 B', done: true },
              { label: '页面待刷新', from: '版本 A', to: '版本 B' }
            ]),
            actions:
              accountAction('稍后', 'outline', 'data-close-dialog="模拟：保留当前页面。" autofocus') +
              accountAction('刷新', 'primary', 'data-close-dialog="模拟：已确认刷新；页面未重新加载。"')
          })}${result}`,
          'interactive',
          [
            { ref: 'settings.update.channel-trigger', status: 'library', library: { export: 'renderSettingsChoice' } },
            { ref: 'settings.update.channel-choice', status: 'reuse', library: { export: 'renderMenu' } },
            { ref: 'settings.update.channel-error', status: 'library', library: { export: 'settingsGeneralParts' } },
            { ref: 'settings.update.version-label', status: 'library', library: { export: 'settingsGeneralParts' } },
            { ref: 'settings.update.sidebar-status', status: 'library', library: { export: 'renderSettingsUpdateStatus' } },
            { ref: 'settings.update.collapsed-mark', status: 'library', library: { export: 'renderSettingsUpdateStatus' } },
            { ref: 'settings.release.refresh-prompt', status: 'library', library: { export: 'renderSettingsReleaseTransitions' } }
          ]
        )
      ]
    },
    {
      id: 'set-account',
      title: '账户页面、侧栏、授权与首次引导',
      section: account,
      examples: [
        example(
          '账户设置：未登录、授权中、身份与余额',
          '随包 AccountSection.tsx:85–101,121–215／CSS:1–224。登录状态及余额为独立业务分支；用量目的地是宿主职责。只用合成身份，无金额和外部链接。',
          ['account.page.identity', 'account.page.balance'],
          `
          <div class="gallery-set-actions"><button type="button" data-select="account-out" aria-pressed="true">未登录</button>
            <button type="button" data-select="account-wait" aria-pressed="false">授权中</button><button type="button" data-select="account-in" aria-pressed="false">已登录</button></div>
          <div class="${identity.page}" data-panel="account-out"><div class="${identity.signedOut}"><div class="${identity.signedOutCopy}"><h3>账户</h3><p class="${identity.muted}">登录后可管理账户信息。</p></div>${accountAction('登录', 'primary', 'data-select="account-wait"')}</div></div>
          <div class="${identity.page}" data-panel="account-wait" hidden><div class="${identity.signedOut}"><p class="${identity.muted}" role="status">正在等待浏览器授权…</p>${accountAction('取消授权', 'outline', 'data-select="account-out"')}</div></div>
          <div class="${identity.page}" data-panel="account-in" hidden><div class="${identity.card}"><div class="${identity.identity}">${renderSettingsAccountAvatar('示')}<span class="${identity.name}">示例账户</span></div>
            <button class="${identity.link}" type="button" data-result-text="模拟：个人资料入口，不打开链接。">个人资料</button></div>
            <div class="${identity.balance}">
              <div class="${identity.row}"><span>余额</span><span class="${identity.muted}">正在读取…</span></div>
              <div class="${identity.row} ${identity.divider}"><span>余额 · 另一状态</span><button class="${identity.unavailable}" type="button" data-result-text="模拟：查看用量入口；不打开任何目标。">不可用</button></div>
              <div class="${identity.row} ${identity.divider}"><span>赠金额度 · 条件显示</span><span>示例额度</span></div>
            </div>
          </div>${result}`,
          'interactive',
          [
            { ref: 'account.page.identity', status: 'library', library: { export: 'settingsAccountPageParts' } },
            { ref: 'account.page.balance', status: 'library', library: { export: 'settingsAccountPageParts' } }
          ]
        ),
        example(
          '侧栏身份菜单、退出查询与通知叠卡',
          '随包 AccountMenu.tsx:22–93；固定 AccountNotifications.tsx:75–175。查退出影响锁菜单项，查错仍可打开影响未知确认；真实退出失败归确认体。后层只画视觉层次。',
          ['account.sidebar.identity-menu', 'account.sidebar.sign-out-feedback', 'account.notification.stack'],
          `
          <div class="${identity.sidebarMenu}">
            ${renderSettingsAccountLauncher({
              layout: 'identity',
              label: '示例账户',
              icon: renderSettingsAccountAvatar('示'),
              menu: renderMenu(
                `<li><span>设置 · 联系我们</span></li>${renderMenuItem(
                  '正在查询退出影响…',
                  'disabled aria-busy="true"'
                )}${renderMenuItem('查看退出说明', 'data-open="unknown-impact"')}`,
                '<p>无法确认任务影响；可继续查看确认说明。</p>'
              )
            })}
            ${renderSettingsAccountLauncher({
              layout: 'signed-out',
              label: '更多',
              icon: '<span aria-hidden="true">···</span>',
              menu: `<div class="${identity.sidebarSignedOutMenu}">${renderMenu(renderMenuItem('设置', 'disabled') + renderMenuItem('联系我们', 'disabled') + renderMenuItem('登录', 'disabled'))}</div>`
            })}
            ${renderSettingsAccountLauncher({
              layout: 'collapsed',
              label: '折叠栏账户',
              icon: renderSettingsAccountAvatar('示'),
              menu: renderMenu(renderMenuItem('设置', 'disabled') + renderMenuItem('查看退出说明', 'data-open="unknown-impact"'))
            })}
          </div>
          ${renderModal({
            name: 'unknown-impact',
            title: '退出说明',
            classes: 'dsh-settings-account-dialog',
            headless: renderSettingsAccountDialogBody(
              '退出说明',
              `<p>目前无法确认是否有任务正在运行。</p><div class="dsh-settings-account-dialog-actions">${accountAction('返回', 'outline', 'data-close-dialog autofocus')}</div>`
            )
          })}
          ${renderSettingsAccountNotifications({ title: '账户通知', icon: '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 11h10l-1.5-2V6a3.5 3.5 0 0 0-7 0v3L3 11Zm3.5 2a1.5 1.5 0 0 0 3 0" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>', message: '可以在账户设置查看示例提醒。', actions: renderButton({ label: '查看账户', small: true, resultText: '模拟：查看账户设置。' }) })}${result}`,
          'interactive',
          [
            { ref: 'account.sidebar.identity-menu', status: 'library', library: { export: 'renderSettingsAccountLauncher' } },
            { ref: 'account.sidebar.sign-out-feedback', status: 'reuse', library: { export: 'renderMenuItem' } },
            { ref: 'account.notification.stack', status: 'library', library: { export: 'renderSettingsAccountNotifications' } }
          ]
        ),
        example(
          '登录等待、重试和退出确认',
          '随包 SignInDialog.tsx:21–85、SignOutDialog.tsx:15–41 与共用 CSS。授权链接从不构造；退出说明、忙碌／失败是正文而非 Modal 材质。',
          ['account.sign-in.body', 'account.sign-in.retry', 'account.sign-out.confirmation'],
          `
          <div class="gallery-set-actions"><button type="button" data-open="signin">登录账户</button><button type="button" data-open="signout">退出账户</button></div>
          ${renderModal({
            name: 'signin',
            title: '登录账户',
            classes: 'dsh-settings-account-dialog',
            headless: renderSettingsAccountDialogBody(
              '登录账户',
              `
            <div data-panel="signin-start"><p>可用浏览器授权登录，也可取消。</p><div class="dsh-settings-account-dialog-actions">${accountAction('继续登录', 'primary', 'data-select="signin-wait"')}</div></div>
            <div data-panel="signin-wait" hidden><p>等待浏览器授权… <button class="dsh-settings-account-dialog-link" type="button" data-result-text="复制链接仅为模拟，没有访问剪贴板。">复制链接</button></p>
              <div class="dsh-settings-account-dialog-actions"><button class="dsh-button dsh-button-primary" type="button" disabled aria-busy="true"><svg class="dsh-settings-spinner" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2a6 6 0 1 1-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg> 等待授权</button><button type="button" data-select="signin-retry">查看超时样例</button></div></div>
            <div data-panel="signin-retry" hidden><p role="alert">授权超时，请重试。</p><div class="dsh-settings-account-dialog-actions">${accountAction('重试', 'primary', 'data-select="signin-wait"')}</div></div>
            ${result}<div class="dsh-settings-account-dialog-actions"><button type="button" data-select="signin-start">返回登录说明</button>${accountAction('取消', 'outline', 'data-close-dialog')}</div>`
            )
          })}
          ${renderModal({
            name: 'signout',
            title: '退出账户',
            classes: 'dsh-settings-account-dialog',
            headless: renderSettingsAccountDialogBody(
              '退出账户？',
              `
            <div data-panel="signout-start"><p>正在运行的账户任务可能受影响。</p><div class="dsh-settings-account-dialog-actions">${accountAction('取消', 'outline', 'data-close-dialog autofocus')}${accountAction('退出', 'primary', 'data-select="signout-busy"')}</div></div>
            <div data-panel="signout-busy" hidden><p>正在退出…</p><div class="dsh-settings-account-dialog-actions">${renderButton({ label: '取消', disabled: true })}${renderButton({ label: '退出中', variant: 'primary', disabled: true })}<button type="button" data-select="signout-fail">查看失败样例</button></div></div>
            <div data-panel="signout-fail" hidden><p role="alert">示例：退出失败，请重试。</p><div class="dsh-settings-account-dialog-actions">${accountAction('关闭', 'outline', 'data-close-dialog')}${accountAction('重试', 'primary', 'data-select="signout-busy"')}<button type="button" data-select="signout-start">返回确认</button></div></div>`
            )
          })}${result}`,
          'interactive',
          [
            { ref: 'account.sign-in.body', status: 'library', library: { export: 'renderSettingsAccountDialogBody' } },
            { ref: 'account.sign-in.retry', status: 'library', library: { export: 'renderSettingsAccountDialogBody' } },
            { ref: 'account.sign-out.confirmation', status: 'library', library: { export: 'renderSettingsAccountDialogBody' } }
          ]
        ),
        example(
          '应用内四步引导：欢迎、额度、用途、过程',
          '随包 DesktopOnboarding.tsx:37–123／CSS:1–350。舞台和用途卡自绘勾选为离线标本；步骤切换、禁用与失败只轮转样例，不含应用根区隔离、明暗插图和独立 Desktop 欢迎窗。',
          ['account.onboarding.steps', 'account.onboarding.actions', 'account.onboarding.save-error'],
          `
          <div class="${guide.stage}">
            <div data-panel="guide-welcome"><h3 class="${guide.title}">1 / 4　欢迎</h3><p class="${guide.description}">在开始前了解账户与使用偏好。</p>
              <div class="${guide.actions}">${accountAction('继续', 'primary', 'data-select="guide-credit"')}</div></div>
            <div data-panel="guide-credit" hidden><h3 class="${guide.title}">2 / 4　额度</h3><p class="${guide.description}">可在账户页查看额度。</p>
              <div class="${guide.actions}">${accountAction('返回', 'outline', 'data-select="guide-welcome"', guide.secondary)}${accountAction('继续', 'primary', 'data-select="guide-use"')}</div></div>
            <div data-panel="guide-use" hidden><h3 class="${guide.title}">3 / 4　用途</h3><div class="${guide.cards}">${renderSettingsOnboardingChoice({ label: '办公', icon: '▤', tone: 'violet' })}${renderSettingsOnboardingChoice({ label: '学习', icon: '▥', tone: 'blue' })}</div>
              <div class="${guide.actions}"><button class="${guide.returnAction}" type="button" data-select="guide-credit">返回</button>${accountAction('继续', 'primary', 'data-select="guide-process"')}</div></div>
            <div data-panel="guide-process" hidden><h3 class="${guide.title}">4 / 4　过程展示</h3><div class="${guide.cards}">${renderSettingsOnboardingChoice({ label: '简洁', icon: '≡', name: 'gallery-set-process', checked: true, tone: 'violet' })}${renderSettingsOnboardingChoice({ label: '详细', icon: '☷', name: 'gallery-set-process', tone: 'cyan' })}</div>
              <div class="${guide.actions}"><button class="${guide.returnAction}" type="button" data-select="guide-use">返回</button><button class="${guide.returnAction}" type="button" data-result-text="模拟：跳过引导。">跳过</button>${accountAction('确认', 'primary', 'data-select="guide-saving"')}</div></div>
            <div data-panel="guide-saving" hidden><p class="${guide.status}" role="status">正在保存偏好…</p><div class="${guide.actions}">${renderButton({ label: '确认', variant: 'primary', disabled: true })}<button type="button" data-select="guide-fail">查看失败样例</button></div></div>
            <div data-panel="guide-fail" hidden><p class="${guide.status}" role="alert">保存失败，偏好尚未应用。</p><div class="${guide.actions}">${accountAction('重试', 'primary', 'data-select="guide-process"')}</div></div>
          </div>${result}`,
          'interactive',
          [
            { ref: 'account.onboarding.steps', status: 'library', library: { export: 'settingsAccountOnboardingParts' } },
            { ref: 'account.onboarding.actions', status: 'library', library: { export: 'settingsAccountOnboardingParts' } },
            { ref: 'account.onboarding.save-error', status: 'library', library: { export: 'settingsAccountOnboardingParts' } }
          ]
        )
      ]
    },
    {
      id: 'set-models',
      title: '模型提供方、模型编辑与凭据引导',
      section: account,
      examples: [
        example(
          '提供方状态和添加目录／自定义',
          '随包 ModelsSection.tsx:413–503,568–675、CustomProviderCard.tsx:230–259／区 CSS:6–124,268–282,374–410,808–899。状态点不替代错误；目录只复刻闭合框，由系统展开。',
          [
            'settings.models.provider-list',
            'settings.models.provider-status',
            'settings.models.provider-error',
            'settings.models.add-provider-tabs',
            'settings.models.catalog-select'
          ],
          `
          ${renderModelProviderList([
            { name: '示例提供方 A', credential: { state: 'configured', label: '已配置' } },
            { name: '示例提供方 B', credential: { state: 'missing', label: '缺少凭据' } }
          ])}
          ${renderModelManagementError('示例提供方 B 的配置不可用。')}
          <div class="dsh-model-provider-add"><h3>添加提供方</h3><p class="dsh-model-hint">还没有可用提供方时可从这里开始。</p>
            ${renderModelProviderAddMode({ label: '提供方添加方式', options: modelProviderModes })}
            <label class="dsh-model-field" data-panel="provider-catalog"><span class="dsh-model-label">提供方</span>${renderModelSelect({ options: [{ label: '示例目录项 A' }, { label: '示例目录项 B' }] })}</label>
            <label class="dsh-model-field" data-panel="provider-custom" hidden><span class="dsh-model-label">提供方名称</span>${renderModelInput({ placeholder: '输入示例名称' })}</label>
            <p class="gallery-set-caption">另一个状态：应用时锁定分段</p>
            ${renderModelProviderAddMode({ label: '提供方添加方式 · 锁定', options: modelProviderModes, locked: true })}
          </div>`,
          'interactive',
          [
            { ref: 'settings.models.provider-list', status: 'library', library: { export: 'renderModelProviderList' } },
            { ref: 'settings.models.provider-status', status: 'library', library: { export: 'renderModelProviderList' } },
            { ref: 'settings.models.provider-error', status: 'library', library: { export: 'renderModelManagementError' } },
            { ref: 'settings.models.add-provider-tabs', status: 'reuse', library: { export: 'renderSegmentedControl' } },
            { ref: 'settings.models.catalog-select', status: 'reuse', library: { export: 'renderModelSelect' } }
          ]
        ),
        example(
          '模型行：继承值、输入类型、推理档位和排序标记',
          '随包 ModelRow.tsx:58–186、ModelInputTypes.tsx:32–56、ModelReasoningEfforts.tsx:184–267／区 CSS:516–775,808–899。宽窄布局、输入锁定和排序标记使用合成行；不执行拖放、移除或写入。',
          ['settings.models.editor-row', 'settings.models.reorder-mark'],
          `
          <div class="gallery-set-stack">
            ${renderModelEditorRow({
              id: 'model-row-edit',
              modelId: 'demo-model-a',
              modelName: '示例模型 A',
              ...modelCapacity,
              expanded: true,
              reasoning: {
                toggle: settingSwitch('推理档位映射', { checked: true }),
                choices: ['off', 'medium', 'high'],
                levels: [{ level: 'off' }, { level: 'medium', value: 'medium' }]
              }
            })}
            <p class="gallery-set-caption">目录能力尚未就绪时只锁定输入类型 · 可展开</p>
            ${renderModelEditorRow({
              id: 'model-row-loading',
              modelId: 'demo-model-b',
              modelName: '示例模型 B',
              ...modelCapacity,
              context: { ...modelCapacity.context, value: '64000' },
              inputLoading: true,
              image: true
            })}
            <p class="gallery-set-caption">只读或保存中：修改动作禁用，仍可查看高级设置</p>
            ${renderModelEditorRow({
              id: 'model-row-locked',
              modelId: 'demo-model-c',
              modelName: '示例模型 C',
              ...modelCapacity,
              expanded: true,
              disabled: true,
              reasoning: {
                toggle: settingSwitch('推理档位映射 · 只读', { checked: true, disabled: true }),
                choices: ['high'],
                levels: [{ level: 'high', value: 'high', fixed: true }]
              }
            })}
            <p class="gallery-set-caption">静态排序标记 · 不更换模型顺序</p>
            ${renderModelReorderSample({ label: '源行 · 在拖', state: 'dragging' })}
            ${renderModelReorderSample({ label: '拖动预览 · 平台模块背景', state: 'preview' })}
            ${renderModelReorderSample({ label: '在此行前插入', state: 'before' })}
            ${renderModelReorderSample({ label: '在此行后插入', state: 'after' })}
          </div>${result}`,
          'interactive',
          [
            { ref: 'settings.models.editor-row', status: 'library', library: { export: 'renderModelEditorRow' } },
            { ref: 'settings.models.reorder-mark', status: 'library', library: { export: 'renderModelReorderSample' } }
          ]
        ),
        example(
          '获取模型与候选选择',
          '随包 ModelListEditor.tsx:246–305,336–453／区 CSS:941–1003。全选只作用于可见候选，不清除隐藏项；已配置目录不能被清空，原先为空时不使用这个门槛。勾选框沿用浏览器绘制，未证逐端样式。',
          ['settings.models.fetch-feedback', 'settings.models.candidates-search', 'settings.models.candidates-selection'],
          `
          ${renderModelFetchFeedback({
            actions:
              '<button type="button" data-open="candidates">已配置目录 · 打开候选</button><button type="button" data-open="candidates-empty-catalog">初始空目录 · 打开候选</button><button type="button" disabled aria-busy="true">正在获取…</button>',
            failure: '另一个状态：获取模型失败。',
            empty: '空列表：暂无模型。'
          })}
          ${renderModelCandidates({
            ...modelPickerOptions,
            name: 'candidates',
            requiresSelection: true,
            candidates: modelCandidateIds.map((id, index) => ({ id, displayName: index < 2 ? '示例系列甲' : '示例系列乙', checked: index < 2 }))
          })}
          ${renderModelCandidates({
            ...modelPickerOptions,
            name: 'candidates-empty-catalog',
            candidates: modelCandidateIds.slice(0, 4).map((id) => ({ id, checked: true }))
          })}${result}`,
          'interactive',
          [
            { ref: 'settings.models.fetch-feedback', status: 'library', library: { export: 'renderModelFetchFeedback' } },
            { ref: 'settings.models.candidates-search', status: 'library', library: { export: 'renderModelCandidates' } },
            { ref: 'settings.models.candidates-selection', status: 'library', library: { export: 'renderModelCandidates' } }
          ]
        ),
        example(
          '自绘凭据字段：空草稿、合成遮挡和错误',
          '随包 ApiKeyInput.tsx:24–64、ProviderEditor.tsx:480–518／区 CSS:808–906。此处不采用通用无效红边；显隐仅用演示词，绝无凭据。',
          ['settings.models.credential-value', 'settings.models.credential-validation'],
          `
          <div class="dsh-model-samples">
            ${renderModelCredential({ id: 'model-credential-empty', label: 'API Key · 未填写', mode: 'empty' })}
            ${renderModelCredential({ id: 'model-credential-draft', label: 'API Key · 合成草稿', mode: 'draft', errorId: 'model-credential-error' })}
            ${renderModelCredential({ id: 'model-credential-masked', label: 'API Key · 已保存掩码', mode: 'masked' })}
            ${renderModelCredential({ id: 'model-credential-busy', label: 'API Key · 禁用', mode: 'busy' })}
            ${renderModelManagementError('校验失败：示例字段格式无效。', 'model-credential-error')}
          </div>`,
          'interactive',
          [
            { ref: 'settings.models.credential-value', status: 'library', library: { export: 'renderModelCredential' } },
            { ref: 'settings.models.credential-validation', status: 'library', library: { export: 'renderModelCredential' } }
          ]
        ),
        example(
          '重试策略：继承、字段与局部校验',
          '随包 ProviderEditor.tsx:519–523,596–613,669–684、RetryPolicyEditor.tsx:247–417／区 CSS:412–471,669–737,808–906；固定 locales.ts:243–271。合成 schema 展示继承、错误码组、两层折叠与错误；示例数值不是适配器默认值。',
          ['settings.models.retry-editor', 'settings.models.retry-validation'],
          `
          <div class="gallery-set-stack">
            <div class="gallery-set-actions" data-demo-controls aria-label="重试策略演示状态">
              <button type="button" data-select="model-retry-supported" aria-pressed="true">支持重试配置</button>
              <button type="button" data-select="model-retry-failed" aria-pressed="false">退避校验失败</button>
              <button type="button" data-select="model-retry-no-schema" aria-pressed="false">没有重试 schema</button>
              <button type="button" data-select="model-retry-credential-only" aria-pressed="false">仅凭据编辑</button>
            </div>
            <div data-panel="model-retry-supported">
              <p class="gallery-set-caption">展开高级设置，切换合成草稿的继承和自定义模式。</p>
              ${renderModelRetryEditor({ id: 'model-retry-supported', draft: modelRetryDraft })}
            </div>
            <div data-panel="model-retry-failed" hidden>
              <p class="gallery-set-caption">静态校验快照：高级设置收起时，错误仍显示于外侧，应用保持禁用。</p>
              ${renderModelRetryEditor({
                id: 'model-retry-failed',
                draft: {
                  ...modelRetryDraft,
                  customCode: 'DEMO_TIMEOUT',
                  backoff: modelRetryDraft.backoff.map((field, index) =>
                    index === 0 ? { ...field, value: '2000', invalid: true } : index === 1 ? { ...field, value: '1000' } : field
                  ),
                  failure: '初始延迟不能大于最大延迟。'
                }
              })}
            </div>
            <div data-panel="model-retry-no-schema" hidden><p class="gallery-set-caption">没有重试 schema：不挂载重试策略。</p>${renderModelRetryEditor({ id: 'model-retry-no-schema' })}</div>
            <div data-panel="model-retry-credential-only" hidden><p class="gallery-set-caption">仅凭据编辑：不挂载高级设置。</p>${renderModelRetryEditor({
              id: 'model-retry-credential-only',
              draft: modelRetryDraft,
              credentialOnly: true
            })}</div>
          </div>${result}`,
          'interactive',
          [
            { ref: 'settings.models.retry-editor', status: 'library', library: { export: 'renderModelRetryEditor' } },
            { ref: 'settings.models.retry-validation', status: 'library', library: { export: 'renderModelManagementError' } }
          ]
        ),
        example(
          '模型首次配置的自绘标题与凭据步骤',
          '随包 DeepSeekOnboardingDialog.tsx:58–136、AccountOnboarding.tsx:8–18、SignInDialog.tsx:62–85、EditorFooter.tsx:45–65。加载或已就绪且非显式打开时不挂模型弹层；登录插槽独立，显式配置直达凭据。保存中只展示非模态快照，所有值均为只读合成。',
          ['settings.models.onboarding-panel', 'settings.models.onboarding-flow'],
          `
          <div class="gallery-set-actions" data-demo-controls aria-label="模型配置演示状态">
            <button type="button" data-open="model-guide-signin">自动引导 · 登录入口</button>
            <button type="button" data-open="model-guide-empty">显式打开 · 直接配置</button>
            <button type="button" data-open="model-guide-draft">打开已填示例</button>
          </div>
          ${renderModelOnboardingFlow({
            name: 'model-guide-signin',
            state: 'login',
            signIn: renderModal({
              name: 'model-guide-signin',
              title: '登录账户',
              classes: 'dsh-settings-account-dialog',
              headless: renderSettingsAccountDialogBody(
                '登录账户',
                `<p>可登录账户，也可以使用 API Key。</p>
              <div class="dsh-settings-account-dialog-actions">
                ${accountAction('添加 API Key', 'outline', 'data-open="model-guide-empty" data-close-dialog')}
                ${accountAction('登录', 'primary', 'data-close-dialog="离线样例：没有发起登录。"')}
              </div>`
              )
            })
          })}
          ${renderModelOnboardingFlow({ name: 'model-guide-empty', state: 'empty' })}
          ${renderModelOnboardingFlow({ name: 'model-guide-draft', state: 'draft' })}
          <details data-demo-controls><summary>等待或无需配置 · 不挂弹层</summary>
            <p class="gallery-set-caption">等待提供方信息：不挂载模型凭据弹层。</p>${renderModelOnboardingFlow({ name: 'model-guide-loading', state: 'loading' })}
            <p class="gallery-set-caption">自动引导判断已可用：不挂载模型凭据弹层。</p>${renderModelOnboardingFlow({ name: 'model-guide-ready', state: 'not-needed' })}
          </details>
          <details data-demo-controls><summary>查看保存中 · 静态快照</summary>${renderModelOnboardingFlow({ name: 'model-guide-busy', state: 'busy' })}</details>${result}`,
          'interactive',
          [
            { ref: 'settings.models.onboarding-panel', status: 'library', library: { export: 'renderModelOnboardingPanel' } },
            { ref: 'settings.models.onboarding-flow', status: 'library', library: { export: 'renderModelOnboardingFlow' } }
          ]
        )
      ]
    },
    {
      id: 'set-plugin-config',
      title: '插件配置贡献与业务表单',
      section: extensions,
      examples: [
        example(
          '设置插件壳与管理详情的配置入口',
          '随包／固定 PluginsSettingsSection.tsx:32–114、PluginManagerPage.tsx 的官方详情贡献位。三种挂载数量分别示意，配置正文不从槽位推断。',
          ['settings.plugins.tabs', 'plugins.configuration.entry'],
          `
          <div class="gallery-set-actions"><button type="button" data-select="plugin-tabs-none" aria-pressed="false">无贡献</button><button type="button" data-select="plugin-tabs-one" aria-pressed="true">单贡献</button><button type="button" data-select="plugin-tabs-many" aria-pressed="false">多贡献</button></div>
          <p class="${extension.empty}" data-panel="plugin-tabs-none" hidden>没有插件设置项。</p>
          <div class="${extension.panel}" data-panel="plugin-tabs-one"><strong>插件库存</strong><p>只有一项时直出内容，不挂标签条。</p></div>
          <div class="${extension.panel}" data-panel="plugin-tabs-many" hidden>
            <div class="${extension.tabs}" role="tablist" aria-label="插件设置" data-select-group="plugin-local">
              <button id="plugin-settings-tab-inventory" type="button" role="tab" data-select="plugin-tabs-inventory" aria-controls="plugin-settings-panel-inventory" aria-selected="true">库存</button>
              <button id="plugin-settings-tab-demo" type="button" role="tab" data-select="plugin-tabs-demo" aria-controls="plugin-settings-panel-demo" aria-selected="false" tabindex="-1">示例贡献</button>
            </div>
            <p id="plugin-settings-panel-inventory" class="${extension.panel}" role="tabpanel" aria-labelledby="plugin-settings-tab-inventory" data-panel="plugin-tabs-inventory" data-panel-group="plugin-local">插件库存</p>
            <p id="plugin-settings-panel-demo" class="${extension.panel}" role="tabpanel" aria-labelledby="plugin-settings-tab-demo" data-panel="plugin-tabs-demo" data-panel-group="plugin-local" hidden>贡献位（不模拟任意配置正文）</p>
          </div>
          <div class="${extension.detail}"><h3 class="${extension.detailTitle}">管理详情 · 官方示例项目</h3>
            <details class="${extension.detailSection}"><summary>配置</summary><p>配置贡献入口；专属结构见各插件用点。</p></details></div>`,
          'interactive',
          [
            { ref: 'settings.plugins.tabs', status: 'library', library: { export: 'extensionConfigParts' } },
            { ref: 'plugins.configuration.entry', status: 'library', library: { export: 'extensionConfigParts' } }
          ]
        ),
        example(
          'Shell 的摘要、配置详情与数值字段',
          '随包 ShellCard.tsx:20–53：详情使用 SettingsForm。主 Web 构建 SettingsField 181ew 的数字草稿仍为文本输入；最大输出字节数和超时为合成结构，不读取配置值。',
          ['extension.shell.config-layout', 'extension.shell.numeric-field-state'],
          `
          <details class="${extension.detail}"><summary>Shell · 命令执行</summary>
            <form class="${extension.form}" autocomplete="off"><h3>Shell 配置详情</h3>
              <div>
                ${renderExtensionNumberField({
                  id: 'gallery-set-shell-timeout',
                  label: '执行超时（毫秒）',
                  placeholder: '默认',
                  value: '0',
                  error: { id: 'gallery-set-shell-error', text: '执行超时必须为正数。' }
                })}
                ${renderExtensionNumberField({
                  id: 'gallery-set-shell-output',
                  label: '输出限制（字节）',
                  disabled: true,
                  placeholder: '不可写',
                  hint: '限制终端结果显示的输出量。'
                })}
              </div><div><button class="dsh-button dsh-button-outline" type="reset">重置草稿</button></div>
            </form>
          </details>`,
          'interactive',
          [
            { ref: 'extension.shell.config-layout', status: 'library', library: { export: 'extensionConfigParts' } },
            { ref: 'extension.shell.numeric-field-state', status: 'reuse', library: { export: 'renderSettingsField' } }
          ]
        ),
        example(
          '会话日志：偏好可写条件与写入反馈',
          '随包 UploadRow.tsx:26–50／CSS:1–19（盘点 272）。开关后的反馈仅复现偏好写入，不表示上传开始或成功。',
          ['extension.session-log.preference', 'extension.session-log.preference-feedback'],
          `
          <div class="${extension.logRow}"><div><strong class="${extension.logTitle}">上传 API 会话日志</strong><p class="${extension.logHint}">示意偏好，无日志读取或传输。</p></div>${settingSwitch('上传 API 会话日志')}</div>
          <div class="gallery-set-actions" data-demo-controls><button type="button" data-select="log-success" aria-pressed="false">查看偏好写入成功</button><button type="button" data-select="log-failed" aria-pressed="false">查看偏好写入失败</button></div>
          <div data-panel="log-success" role="status" hidden>${renderToast({ message: '设置已保存', icon: 'success' })}</div>
          <div data-panel="log-failed" role="status" hidden>${renderToast({ message: '保存失败', icon: 'ordinary' })}</div>
          <div class="gallery-set-actions">未就绪 ${settingSwitch('未就绪', { disabled: true })} 只读 ${settingSwitch('只读', { disabled: true })} 写入中 ${settingSwitch('写入中', { checked: true, disabled: true })}</div>`,
          'interactive',
          [
            { ref: 'extension.session-log.preference', status: 'library', library: { export: 'extensionConfigParts' } },
            { ref: 'extension.session-log.preference-feedback', status: 'reuse', library: { export: 'renderToast' } }
          ]
        ),
        example(
          '子代理：限制字段与可选模型授权分开',
          '固定 SubagentLimitsFields.tsx:18–56、SubagentModelSelectionFields.tsx:17–128。授权列表独立模拟可选、加载、空、缺目录和失败；不调整子代理的真实策略。',
          ['extension.subagent.limits', 'extension.subagent.model-access'],
          `
          <section class="${extension.form}"><h3>限制</h3><div class="${extension.limits}">
            ${renderExtensionNumberField({ id: 'gallery-set-subagent-depth', label: '最大深度', placeholder: '默认' })}
            ${renderExtensionNumberField({ id: 'gallery-set-subagent-capacity', label: '最大同时活跃数', placeholder: '默认' })}
          </div><details><summary>关于最大深度</summary><p>0：不可再派发；1：允许一层。</p></details></section>
          <section class="${extension.access} gallery-set-access"><h3>可选模型授权</h3>
            <div class="${extension.accessToggle} gallery-set-access-toggle"><span>允许新会话选择指定模型</span>${settingSwitch('允许新会话选择指定模型')}</div>
            <div class="${extension.accessList} gallery-set-access-catalog gallery-set-stack"><div class="gallery-set-actions" data-demo-controls>
              <button type="button" data-select="access-rows" aria-pressed="true">模型目录</button><button type="button" data-select="access-loading" aria-pressed="false">加载</button><button type="button" data-select="access-empty" aria-pressed="false">空目录</button><button type="button" data-select="access-missing" aria-pressed="false">缺目录</button><button type="button" data-select="access-error" aria-pressed="false">失败</button>
            </div>
              <fieldset data-panel="access-rows"><legend>示例提供方</legend>
                <label class="${extension.accessOption}"><input type="checkbox"><span>示例模型</span><code>demo/example-a</code></label>
              </fieldset>
              <p data-panel="access-loading" class="${extension.accessHint}" hidden>正在读取模型目录…</p><p data-panel="access-empty" class="${extension.accessHint}" hidden>没有可授权的模型。</p><p data-panel="access-missing" class="${extension.accessHint}" hidden>一部分提供方未提供模型目录。</p>
              <div data-panel="access-error" class="${extension.accessError}" hidden><p>模型目录读取失败。</p><button type="button" data-select="access-loading" aria-pressed="false">重试</button></div>
            </div>
          </section>`,
          'interactive',
          [
            { ref: 'extension.subagent.limits', status: 'library', library: { export: 'renderExtensionNumberField' } },
            { ref: 'extension.subagent.model-access', status: 'library', library: { export: 'extensionConfigParts' } }
          ]
        ),
        example(
          '网页搜索与抓取：两节提供方与独立校验',
          '固定 WebSearchCard.tsx:56–296／随包 CSS:20–145。自动路由说明是官方 rc.5 的分支，不外推至 Windows 安装构建；不发搜索或抓取请求。',
          ['extension.web-search.provider', 'extension.web-search.validation'],
          `
          <div>
            <section class="${extension.providerSection}"><h3>网页搜索</h3><label class="${extension.providerField}">搜索提供方 <select class="${extension.providerSelect}"><option>自动</option><option>示例搜索提供方</option></select></label>
              <details class="${extension.providerHint}"><summary>自动路由说明 · 官方固定源码</summary><p>自动选择按模型路由。指南仅显示入口示意，不访问外部页面。</p></details>
              <div class="${extension.providerPanel}">${renderExtensionNumberField({
                id: 'gallery-set-search-count',
                label: '结果数',
                value: '0',
                error: { id: 'gallery-set-search-error', text: '结果数必须为正数。' }
              })}</div>
            </section>
            <section class="${extension.providerSection}"><h3>网页抓取</h3><label class="${extension.providerField}">抓取提供方 <select class="${extension.providerSelect}" disabled><option>示例提供方（缺失）</option></select></label>
              <p class="${extension.providerHint}">当前配置为只读。</p><div class="${extension.providerError}"><p>另一个状态：读取提供方列表失败。</p>
                ${renderButton({ label: '重试', small: true, resultText: '模拟：已请求重读示例提供方。' })}</div>
            </section>
          </div>${result}`,
          'interactive',
          [
            { ref: 'extension.web-search.provider', status: 'library', library: { export: 'extensionConfigParts' } },
            { ref: 'extension.web-search.validation', status: 'library', library: { export: 'extensionConfigParts' } }
          ]
        )
      ]
    },
    {
      id: 'set-extension-tools',
      title: '快捷键、技能与 Cordis',
      section: extensions,
      examples: [
        example(
          '快捷键参考、录键冲突与恢复确认',
          '固定 Reference.tsx:73–224、Editor.tsx、Reference.module.css:1–22,107–163,196–234。用独立文本草稿表示录键；不全局捕获键盘、不写绑定。',
          ['extension.shortcuts.reference', 'extension.shortcuts.recording'],
          `
          <button type="button" data-open="shortcuts">查看快捷键</button>
          ${renderModal({
            name: 'shortcuts',
            title: '快捷键参考',
            classes: shortcuts.dialog,
            headless: `
            <header class="${shortcuts.header}"><h3>快捷键参考</h3></header>
            ${renderShortcutReferenceSearch({ label: '查找快捷键', placeholder: '搜索名称', filter: 'shortcuts' })}
            <div class="${shortcuts.list}">
              <section data-filter-item="shortcuts"><h4 class="${shortcuts.group}">应用</h4><p class="${shortcuts.row}">打开设置 <span class="${shortcuts.keycap}">${renderMenuShortcut('Ctrl')} + ${renderMenuShortcut(',')}</span></p></section>
              <section data-filter-item="shortcuts"><h4 class="${shortcuts.group}">会话</h4><p class="${shortcuts.row}">新建会话 <span class="${shortcuts.keycap}">${renderMenuShortcut('Ctrl')} + ${renderMenuShortcut('N')}</span></p></section>
              <p class="${shortcuts.hint}" data-filter-empty="shortcuts" hidden>没有匹配的快捷键。</p>
              <details><summary>录键样例</summary><label class="${shortcuts.editor}">组合键草稿 <input class="${shortcuts.recorder}" type="text" value="Ctrl+N" aria-invalid="true" aria-describedby="gallery-set-shortcut-error"></label>
                <p class="${shortcuts.hint}" id="gallery-set-shortcut-error">已与「新建会话」冲突。</p></details>
            </div>
            <footer class="${shortcuts.footer}"><button class="${shortcuts.reset}" type="button" data-open="restore-shortcuts">恢复默认…</button><button type="button" data-close-dialog>关闭</button></footer>`
          })}
          ${renderModal({
            name: 'restore-shortcuts',
            title: '恢复默认快捷键？',
            description: '自定义组合键将被默认值替换（仅模拟）。',
            actions:
              '<button class="dsh-button dsh-button-outline" type="button" data-close-dialog autofocus>取消</button>' +
              '<button class="dsh-button dsh-button-primary" type="button" data-close-dialog="模拟：采用默认快捷键，未写入。">恢复默认</button>'
          })}${result}`,
          'interactive',
          [
            { ref: 'extension.shortcuts.reference', status: 'library', library: { export: 'renderShortcutReferenceSearch' } },
            { ref: 'extension.shortcuts.recording', status: 'library', library: { export: 'shortcutReferenceParts' } }
          ]
        ),
        example(
          '技能：输入候选、引用 Chip、工具展开三个表面',
          '固定 ui-skill index.ts:167–246、SkillReference.tsx:16–28、SkillRow.tsx:97–173／CSS:96–194。只读正文不补加载或空态；不打开文档、不运行技能。',
          ['extension.skill.candidate', 'extension.skill.reference', 'extension.skill.tool-detail', 'extension.skill.detail-content'],
          `
          <div class="gallery-set-stack">${renderComposerFrame({
            draft: `<label>会话输入草稿${renderComposerEditor({ label: '会话输入草稿', value: '/示例' })}</label>`
          })}
            <details open><summary>技能输入候选</summary>${renderInputSuggestionSurface({
              content: `<ul>${renderMenuItem('<span>/示例整理</span> <small>用户技能</small>', 'data-result-text="模拟：候选「示例整理」已选择。"')}</ul>`
            })}</details>${result}</div>
          <div class="gallery-set-actions"><span>会话消息引用</span>${renderConversationReferenceChip('示例整理 · 技能')}</div>
          ${renderToolSkillRow({
            summary: '技能工具 · 已完成',
            phase: 'result',
            instructions: { label: '技能说明', text: '示例整理\n• 对示例文字按段落归类\n• 输出一段简短摘要' }
          })}
          ${renderToolSkillRow({ summary: '技能工具 · 失败', phase: 'error', instructions: { label: '技能说明', text: '无法读取合成技能说明。' } })}`,
          'interactive',
          [
            { ref: 'extension.skill.candidate', status: 'reuse', library: { export: 'renderInputSuggestionSurface' } },
            { ref: 'extension.skill.reference', status: 'reuse', library: { export: 'renderConversationReferenceChip' } },
            { ref: 'extension.skill.tool-detail', status: 'reuse', library: { export: 'renderToolSkillRow' } },
            { ref: 'extension.skill.detail-content', status: 'reuse', library: { export: 'renderToolSkillRow' } }
          ]
        ),
        example(
          'Cordis 左栏库存及版本／审批与运行行',
          '固定 CordisPanel.tsx:138–192,232–503／CSS:24–44,86–149,200–265。固定源码非 Windows 主包绑定；只示有记录，零条不挂入口和面板。',
          ['extension.cordis.panel-entry', 'extension.cordis.inventory-row'],
          `
          <details class="${cordis.entry}"><summary>Cordis · 1 项运行中</summary>
            <div class="${cordis.panel}"><h3>Cordis 库存</h3><div class="${cordis.inventory}">
              <section><h4 class="${cordis.group}">当前 Agent</h4><div class="${cordis.row}" data-cordis-awaiting>
                <div class="${cordis.rowHead}"><span class="${cordis.name}">示例索引</span><span class="${cordis.status}" data-cordis-status="awaiting-approval">等待批准</span></div>
                <label class="${cordis.version}">版本 <select><option>0.0.2</option><option>0.0.1</option></select></label>
                <p class="${cordis.purpose}">demo/index · 整理示例索引</p>${renderButton({ label: '批准一次', small: true, resultText: '模拟：已选择批准一次；不会加载扩展。' })}
              </div></section>
              <section><h4 class="${cordis.group}">其他 Agent</h4><div class="${cordis.row}">
                <div class="${cordis.rowHead}"><span class="${cordis.name}">示例统计 · 0.0.1</span><span class="${cordis.status}" data-cordis-status="running"><span aria-hidden="true">●</span> 运行中</span></div>
                ${renderButton({ label: '停止 · 正在处理', small: true, disabled: true })}
              </div></section>${result}
            </div></div>
          </details>`,
          'interactive',
          [
            { ref: 'extension.cordis.panel-entry', status: 'library', library: { export: 'cordisPreviewParts' } },
            { ref: 'extension.cordis.inventory-row', status: 'library', library: { export: 'cordisPreviewParts' } }
          ]
        ),
        example(
          'Cordis 定义卡与运行卡不是同一业务内容',
          '固定 CordisDefineRow.tsx:37–169／CSS:167–184,238–267；CordisRunRow.tsx:35–136／CSS:39–72,113–131。只展示卡内可定位的标签、输出和运行分支；动态 Seat 正文不示意。',
          ['extension.cordis.define-card', 'extension.cordis.run-card'],
          `
          <details class="${cordis.define}"><summary>Cordis 定义 · 示例统计 · 已完成</summary>
            <div>
              <div class="${cordis.sourceTabs}"><button type="button" data-select="cordis-host" aria-pressed="true">Host source</button><button type="button" disabled>Client source · 无源码</button></div>
              <div class="${cordis.sourcePanel}" data-panel="cordis-host">${renderCodeBody('示例定义（只读）\n名称：示例统计\n用途：汇总示例记录', { label: 'Host source', className: cordis.output })}</div>
              <pre class="${cordis.output}">输出：定义完成</pre>
            </div>
          </details>
          <details class="${cordis.run}"><summary>Cordis 运行 · 示例统计</summary>
            <div class="gallery-set-actions" data-demo-controls><button type="button" data-select="cordis-await" data-select-group="cordis-run" aria-pressed="true">等待批准</button><button type="button" data-select="cordis-running" data-select-group="cordis-run" aria-pressed="false">运行中</button><button type="button" data-select="cordis-failed" data-select-group="cordis-run" aria-pressed="false">失败</button></div>
            <p data-panel="cordis-await" data-panel-group="cordis-run" class="${cordis.status}" data-cordis-status="awaiting-approval">等待批准；没有运行业务视图。</p>
            <p data-panel="cordis-running" data-panel-group="cordis-run" class="${cordis.status}" data-cordis-status="running" hidden>运行状态：进行中</p>
            <p data-panel="cordis-failed" data-panel-group="cordis-run" class="${cordis.status} ${cordis.message}" data-cordis-status="failed" hidden>运行失败：示例扩展初始化未完成。</p>
          </details>`,
          'interactive',
          [
            { ref: 'extension.cordis.define-card', status: 'library', library: { export: 'cordisPreviewParts' } },
            { ref: 'extension.cordis.run-card', status: 'library', library: { export: 'cordisPreviewParts' } }
          ]
        )
      ]
    },
    {
      id: 'set-plugins',
      title: '插件管理、安装、发现与库存',
      section: extensions,
      examples: [
        example(
          '已安装列表与三种可见状态：组件、开关限制、Bundle 详情',
          '随包 PluginManagerPage.tsx:756–839,1757–1878／CSS:256–296,367–567,1600–1722；versions.tsx:76–89,272–296。迁列表反馈、详情中的中性版本标识与版本拒绝摘要；运行中仍是离线标题读数，原生运行中／停用均无额外状态 Tag。详情仍本地折叠，刷新／重试不读取数据，组件诊断不是开关轨道。',
          [
            'plugins.manage.installed-list',
            'plugins.manage.list-feedback',
            'plugins.manage.component-row',
            'plugins.manage.toggle-guard',
            'plugins.manage.bundle-identity',
            'plugins.manage.docs-feedback',
            'plugins.manage.version-feedback'
          ],
          `
          <div class="gallery-set-row"><strong>已安装插件</strong>${renderButton({ label: '刷新', variant: 'ghost', small: true, resultText: '离线样例：保留当前示例卡片；未刷新清单。' })}</div>${result}
          <div class="gallery-set-actions"><button type="button" data-select="installed-list" aria-pressed="true">已安装</button><button type="button" data-select="installed-loading" aria-pressed="false">初次加载</button>
            <button type="button" data-select="installed-empty" aria-pressed="false">空</button><button type="button" data-select="installed-unavailable" aria-pressed="false">不可用</button><button type="button" data-select="installed-failed" aria-pressed="false">失败</button></div>
          <div data-panel="installed-list" class="gallery-set-stack"><h3 class="dsh-plugin-managed-group-title">已安装 Bundle</h3>
            ${renderPluginManagedCard({
              kind: 'package',
              title: '示例工具箱 · 0.0.2 · 运行中',
              icon: '▤',
              detailsHtml: `
              <div class="gallery-set-row">${renderPluginBundleIdentity('包版本 0.0.2')}${renderSwitch({ label: '整包只读', checked: true, disabled: true })}</div>
              <p class="dsh-plugin-managed-error">当前管理权限为只读。</p>
              <details class="gallery-set-disclosure"><summary>详情文档</summary><p>正在加载文档…</p><p class="gallery-set-error">另一状态：详情文档不可用。</p><button type="button" data-result-text="离线样例：未读取详情文档。">重试文档</button></details>
              <details class="gallery-set-disclosure"><summary>版本检查</summary>${renderPluginVersionFailure('无法检查示例包版本。', renderButton({ label: '重试版本', small: true, resultText: '离线样例：未请求版本检查。' }))}</details>`
            })}
            <h3 class="dsh-plugin-managed-group-title">组件</h3>
            ${renderPluginManagedCard({
              kind: 'component',
              title: '示例渲染组件 · 失败',
              icon: '▤',
              diagnosis: '组件诊断：初始化未完成。',
              trailingHtml: renderSwitch({ label: '更新中', disabled: true })
            })}
            ${renderPluginManagedCard({ kind: 'component', title: '示例补充组件 · 已停用', icon: '▤', subdued: true })}
          </div>
          <div data-panel="installed-loading" role="status" aria-label="正在加载已安装列表" aria-busy="true" hidden>${renderPluginCatalogSkeleton(2)}</div>
          <div data-panel="installed-empty" hidden>${renderPluginCatalogFeedback({ surface: 'managed', text: '没有已安装插件。' })}</div>
          <div data-panel="installed-unavailable" hidden>${renderPluginCatalogFeedback({ surface: 'managed', state: 'unavailable', text: '当前环境不可管理安装清单。' })}</div>
          <div data-panel="installed-failed" hidden>${renderPluginCatalogFeedback({ surface: 'managed', state: 'error', text: '读取已安装列表失败。', retryHtml: '<button class="dsh-button dsh-button-outline dsh-button-small" type="button" data-select="installed-loading" aria-pressed="false">重试</button>' })}</div>`,
          'interactive',
          [
            { ref: 'plugins.manage.installed-list', status: 'library', library: { export: 'renderPluginManagedCard' } },
            { ref: 'plugins.manage.list-feedback', status: 'library', library: { export: 'renderPluginCatalogFeedback' } },
            { ref: 'plugins.manage.component-row', status: 'library', library: { export: 'renderPluginManagedCard' } },
            { ref: 'plugins.manage.toggle-guard', status: 'reuse', library: { export: 'renderSwitch' } },
            { ref: 'plugins.manage.bundle-identity', status: 'library', library: { export: 'renderPluginBundleIdentity' } },
            {
              ref: 'plugins.manage.docs-feedback',
              status: 'gap',
              evidence: '随包 BundleDetailSection.tsx:38–55，仅见 DetailDocument 调用',
              reason: '保留加载与读取失败的离线提示；未取得文档基元内部反馈样式，不用版本检查摘要冒充。'
            },
            { ref: 'plugins.manage.version-feedback', status: 'library', library: { export: 'renderPluginVersionFailure' } }
          ]
        ),
        example(
          '添加菜单与安装向导：来源、确认、结果及详情',
          '随包 PluginManagerPage.tsx:59–94,1120–1194,1386–1523／CSS:725–741,1105–1199,1319–1394；盘点 54–55、67、143。入口仅复用菜单表面和选项；向导仅接 headless 承载、内容滚动与确认提示，阶段切换和按钮均为离线示例。',
          [
            'plugins.install.add-entry',
            'plugins.install.wizard-layout',
            'plugins.install.result-mark',
            'plugins.install.result-actions',
            'plugins.install.output-details'
          ],
          `
          <details class="gallery-set-disclosure"><summary>添加插件</summary>${renderMenu(renderMenuItem('从来源安装…', 'data-open="install"'))}</details>
          ${renderModal({
            name: 'install',
            title: '安装向导',
            classes: pluginCatalogParts.installDialog,
            headless: `<div class="${pluginCatalogParts.installBody}"><h3>安装向导</h3>
            <div data-panel="install-source"><h4>来源</h4><label>安装来源 <input type="text" class="gallery-set-field" value="demo-example-package" autofocus></label><div class="gallery-set-actions"><button type="button" data-close-dialog>取消</button><button type="button" data-select="install-review" aria-pressed="false">下一步</button></div></div>
            <div data-panel="install-review" hidden><h4>安装确认</h4><p>来源：示例目录 · demo-example-package</p><p class="${pluginCatalogParts.installNotice}"><span aria-hidden="true">⚠</span>检查示例包与运行时的兼容状态。</p>
              <button type="button" data-select="install-source" aria-pressed="false">返回</button> <button type="button" data-select="install-working" aria-pressed="false">查看安装检查样例</button></div>
            <div data-panel="install-working" hidden><h4>安装检查</h4>${renderPluginInstallMark('pending', '进行中样例')}
              <div class="gallery-set-actions"><button type="button" data-select="install-success" aria-pressed="false">查看成功</button><button type="button" data-select="install-error" aria-pressed="false">查看失败</button><button type="button" data-select="install-unknown" aria-pressed="false">查看结果不明</button><button type="button" data-close-dialog>取消</button></div></div>
            <div data-panel="install-success" hidden>${renderPluginInstallMark('success', '示例安装成功。')}<button type="button" data-close-dialog="离线样例：未启用插件。">启用</button> <button type="button" data-close-dialog>关闭</button></div>
            <div data-panel="install-error" hidden>${renderPluginInstallMark('error', '示例安装失败。')}<button type="button" data-select="install-working" aria-pressed="false">重试</button> <button type="button" data-close-dialog>关闭</button></div>
            <div data-panel="install-unknown" hidden>${renderPluginInstallMark('unknown', '无法确定安装结果。')}<button type="button" data-close-dialog>关闭</button></div>
            <details class="gallery-set-disclosure"><summary>安装详情</summary><div class="dsh-plugin-install-terminal">
              ${renderTerminalBlock({ command: '', outputHtml: renderTerminalOutput('[示例] 安装日志占位\n[示例] 检查完成；无真实终端输出', '安装详情输出') })}
            </div></details></div>`
          })}${result}`,
          'interactive',
          [
            { ref: 'plugins.install.add-entry', status: 'reuse', library: { export: 'renderMenu' } },
            { ref: 'plugins.install.wizard-layout', status: 'library', library: { export: 'pluginCatalogParts' } },
            { ref: 'plugins.install.result-mark', status: 'library', library: { export: 'renderPluginInstallMark' } },
            {
              ref: 'plugins.install.result-actions',
              status: 'host',
              evidence: '随包 PluginManagerPage.tsx:1465–1531',
              reason: '取消、重试和启用的可用性由安装阶段及宿主结果决定；离线按钮只切换或关闭样例，不迁原生动作组。'
            },
            { ref: 'plugins.install.output-details', status: 'reuse', library: { export: 'renderTerminalBlock' } }
          ]
        ),
        example(
          '卸载：标准确认、依赖说明与危险主动作',
          '随包 PluginManagerPage.tsx:1535–1557／CSS:1396–1407。此用点以错误色作危险填色，不是勾选式风险确认；不编卸载忙碌或失败态。',
          ['plugins.uninstall.confirmation'],
          `
          <button type="button" data-open="uninstall">卸载示例工具箱…</button>
          ${renderModal({
            name: 'uninstall',
            title: '卸载示例工具箱？',
            classes: 'dsh-plugin-uninstall',
            description: '这会从当前环境中移除示例工具箱。',
            body: '<p class="dsh-plugin-uninstall-dependents">依赖说明：示例统计组件依赖此包。</p>',
            actions: `<button class="dsh-button dsh-button-outline" type="button" data-close-dialog="模拟：已取消卸载。" autofocus>取消</button>
              <button class="dsh-button dsh-button-primary dsh-plugin-danger" type="button" data-close-dialog="模拟：已确认卸载；没有移除插件。">卸载</button>`
          })}${result}`,
          'interactive',
          [{ ref: 'plugins.uninstall.confirmation', status: 'reuse', library: { export: 'renderModal' } }]
        ),
        example(
          '发现目录：来源、筛选、分支、结果卡与续页',
          '随包 DiscoverSection.tsx:110–167,250–351,496–619／CSS:10–61,179–235,360–429。来源仅接共享菜单／Modal 壳，筛选只迁工具栏局部；首屏反馈和续页分开，续页失败留在现有结果之后。不兼容提示与图标回退不同。',
          [
            'plugins.discover.source-control',
            'plugins.discover.filter-control',
            'plugins.discover.list-feedback',
            'plugins.discover.more-results',
            'plugins.discover.card-icon',
            'plugins.discover.card-status'
          ],
          `
          <div class="${pluginCatalogParts.discoverToolbar}"><details class="gallery-set-disclosure"><summary>来源：示例目录</summary>${renderMenu(renderMenuItem('管理来源…', 'data-open="discover-sources"'))}</details>
            <label class="${pluginCatalogParts.discoverSearch}">搜索 <input type="search" class="gallery-set-field" data-local-filter="discover-plugins" placeholder="搜索插件"></label><label>分类 <select class="gallery-set-field" data-filter-facet="category"><option value="">全部（3）</option><option value="office">办公（2）</option></select></label>
            <label>标签 <select class="gallery-set-field" data-filter-facet="tag"><option value="">全部标签（3）</option><option value="tool">工具（2）</option></select></label><label>排序 <select class="gallery-set-field" data-filter-sort><option value="recommended">推荐</option><option value="name">名称</option></select></label>
            <button type="button" data-select="discover-loading" aria-pressed="false">刷新</button></div>
          ${renderModal({
            name: 'discover-sources',
            title: '管理插件来源',
            classes: pluginCatalogParts.discoverSourcesDialog,
            body: '<p>示例目录 · 已启用</p><label>名称 <input type="text" class="gallery-set-field" value="示例目录" autofocus></label>',
            actions:
              '<button class="dsh-button dsh-button-outline" type="button" data-close-dialog>取消</button><button class="dsh-button dsh-button-primary" type="button" data-close-dialog="离线样例：未写入来源。">完成</button>'
          })}
          <div class="gallery-set-actions" aria-label="目录状态样例"><button type="button" data-select="discover-cards" aria-pressed="true">结果</button><button type="button" data-select="discover-no-source" aria-pressed="false">无来源</button><button type="button" data-select="discover-empty" aria-pressed="false">目录空</button><button type="button" data-select="discover-no-match" aria-pressed="false">无匹配</button><button type="button" data-select="discover-failed" aria-pressed="false">读取失败</button></div>
          <div data-panel="discover-cards" class="gallery-set-stack">
            ${renderPluginDiscoverCard({
              title: '示例插件 A',
              icon: '▧',
              iconLabel: '图标加载失败后的占位',
              attrs:
                'data-filter-item="discover-plugins" data-filter-category="office" data-filter-tag="tool" data-filter-name="示例插件 A" data-filter-rank="1"',
              actionsHtml:
                '<small class="gallery-set-badge">已安装 · 可更新</small><button class="dsh-button dsh-button-small dsh-button-ghost" type="button" data-open="discover-detail">详情</button>',
              noticeHtml: renderPluginDiscoverNotice('此示例插件版本与当前运行时不兼容。')
            })}
            ${renderPluginDiscoverCard({
              title: '示例归档工具',
              meta: '办公 · 兼容',
              attrs: 'data-filter-item="discover-plugins" data-filter-category="office" data-filter-name="示例归档工具" data-filter-rank="2"'
            })}
            ${renderPluginDiscoverCard({
              title: '笔记示例工具',
              meta: '工具 · 兼容',
              attrs:
                'data-filter-item="discover-plugins" data-filter-category="notes" data-filter-tag="tool" data-filter-name="笔记示例工具" data-filter-rank="3"'
            })}
            <div data-filter-empty="discover-plugins" hidden>${renderPluginCatalogFeedback({ surface: 'discover', text: '没有符合搜索或筛选条件的插件。' })}</div>
            <dialog class="gallery-set-dialog" data-dialog="discover-detail" aria-label="示例插件 A"><h3>示例插件 A</h3><p>目录状态不证明可安装或更新。</p><button type="button" data-close-dialog>关闭</button></dialog>
            <details class="gallery-set-disclosure"><summary>显示更多</summary>${renderPluginCatalogFeedback({ surface: 'discover', state: 'error', text: '第二页读取失败；保留上方结果。', retryHtml: renderButton({ label: '重试续页', small: true, resultText: '离线样例：未访问来源或请求续页。' }) })}</details>
          </div>
          <div data-panel="discover-loading" role="status" aria-label="正在加载目录" aria-busy="true" hidden>${renderPluginCatalogSkeleton(1)}</div>
          <div data-panel="discover-no-source" hidden>${renderPluginCatalogFeedback({ surface: 'discover', text: '没有启用的目录来源。' })}</div>
          <div data-panel="discover-empty" hidden>${renderPluginCatalogFeedback({ surface: 'discover', text: '目录中还没有插件。' })}</div>
          <div data-panel="discover-no-match" hidden>${renderPluginCatalogFeedback({ surface: 'discover', text: '没有符合筛选条件的插件。' })}</div>
          <div data-panel="discover-failed" hidden>${renderPluginCatalogFeedback({ surface: 'discover', state: 'error', text: '无法读取示例目录。', retryHtml: '<button class="dsh-button dsh-button-outline dsh-button-small" type="button" data-select="discover-loading" aria-pressed="false">重试</button>' })}</div>${result}`,
          'interactive',
          [
            { ref: 'plugins.discover.source-control', status: 'reuse', library: { export: 'renderModal' } },
            {
              ref: 'plugins.discover.filter-control',
              status: 'host',
              evidence: '随包 DiscoverSection.tsx:496–558／CSS:10–38',
              reason: '工具栏折行和搜索尺寸已入库；现有离线 select 只筛固定样例，不冒充宿主的计数、查询菜单和刷新。'
            },
            { ref: 'plugins.discover.list-feedback', status: 'library', library: { export: 'renderPluginCatalogFeedback' } },
            {
              ref: 'plugins.discover.more-results',
              status: 'host',
              evidence: '随包 DiscoverSection.tsx:559–589',
              reason: '复用失败行外观；续页可用性和重试由实际 nextOffset／查询状态决定，离线只展开现成失败文案，不分页。'
            },
            { ref: 'plugins.discover.card-icon', status: 'library', library: { export: 'renderPluginDiscoverCard' } },
            {
              ref: 'plugins.discover.card-status',
              status: 'gap',
              evidence: '随包 DiscoverSection.tsx:110–167,251–263',
              reason: '已复用不兼容提示外观；预览的合成徽标和详情弹窗不等同于原生 EntryAction 和卡片详情入口，未迁其组合。'
            }
          ]
        ),
        example(
          '设置库存：只读分组、搜索、展开边与异步反馈',
          '随包 PluginInventorySettingsTab.tsx:123–176,427–476／CSS:2–44,53–87,101–160,428–441。迁空、无匹配、Host 读取提示／失败与 Client 同步提示；不添加 Client 同步失败明细／重试、Host 骨架或发现分页。',
          ['plugins.inventory.list', 'plugins.inventory.list-feedback'],
          `
          ${renderPluginInventorySearch({ label: '搜索插件', placeholder: '搜索插件', filter: 'inventory-plugins' })}
          <div class="gallery-set-actions"><button type="button" data-select="inventory-list" aria-pressed="true">库存</button><button type="button" data-select="inventory-host" aria-pressed="false">清单读取</button><button type="button" data-select="inventory-client" aria-pressed="false">Client 同步</button><button type="button" data-select="inventory-empty" aria-pressed="false">空清单</button><button type="button" data-select="inventory-no-match" aria-pressed="false">无匹配</button></div>
          <div data-panel="inventory-list" class="gallery-set-stack">
            <section data-filter-item="inventory-plugins"><h3>Preset</h3>${renderPluginInventoryCard({
              title: '示例插件 A',
              statusHtml: '<small class="gallery-set-badge">运行中</small>',
              detailsHtml: '<p>来源：示例 Preset · 只读</p>'
            })}</section>
            <section data-filter-item="inventory-plugins"><h3>全局</h3>${renderPluginInventoryCard({
              title: '示例插件 B',
              open: true,
              statusHtml: '<small class="gallery-set-badge">已停用</small>',
              detailsHtml: '<p>来源：全局清单 · 只读</p>'
            })}</section>
            <div data-filter-empty="inventory-plugins" hidden>${renderPluginCatalogFeedback({ surface: 'inventory', text: '没有匹配的库存插件。' })}</div></div>
          <div data-panel="inventory-host" hidden>
            ${renderPluginCatalogFeedback({ surface: 'inventory', text: '正在读取 Host 清单…' })}
            ${renderPluginCatalogFeedback({ surface: 'inventory', state: 'error', text: '另一状态：清单读取失败。' })}
          </div>
          <div data-panel="inventory-client" hidden>${renderPluginCatalogFeedback({ surface: 'inventory', state: 'pending', text: '等待 Client 同步…' })}</div>
          <div data-panel="inventory-empty" hidden>${renderPluginCatalogFeedback({ surface: 'inventory', text: '当前清单没有可显示的插件。' })}</div>
          <div data-panel="inventory-no-match" hidden>${renderPluginCatalogFeedback({ surface: 'inventory', text: '没有匹配的库存插件。' })}</div>`,
          'interactive',
          [
            { ref: 'plugins.inventory.list', status: 'library', library: { export: 'renderPluginInventoryCard' } },
            { ref: 'plugins.inventory.list-feedback', status: 'library', library: { export: 'renderPluginCatalogFeedback' } }
          ]
        )
      ]
    },
    {
      id: 'set-schedule-manager',
      title: '定时任务：管理、编辑与记录',
      section: extensions,
      keywords: '规则 重复 时区 删除',
      examples: [
        example(
          '管理列表：筛选、新建菜单与可展开任务',
          '随包 TaskManagerPage.tsx:96–110,200–332 与 CatalogFeedback.tsx:31–45。可切四种状态与本地名称搜索；空目录与无匹配分开，初载不是进度条，刷新错误可保留已有行。新建分裂入口仅打开离线示意，未迁空态整幅插图。',
          ['schedule.manager.filter', 'schedule.manager.list-feedback', 'schedule.manager.task-row'],
          `
          <div class="gallery-set-row"><h3>定时任务</h3>${renderScheduleManagerCreate({
            label: '新建任务',
            moreLabel: '选择新建方式',
            open: 'manager-chat',
            menuHtml: renderMenu(renderMenuItem('对话创建', 'data-open="manager-chat"') + renderMenuItem('手动创建', 'data-open="manager-new"'))
          })}</div>
          ${renderModal({
            name: 'manager-chat',
            title: '对话创建',
            description: '这是合成入口，不会打开会话或发送指令。',
            actions: scheduleAction('返回', 'data-close-dialog')
          })}${scheduleNewDialog()}
          ${renderScheduleManagerFilters({
            label: '按任务状态筛选',
            filters: [
              { label: '启用', panel: 'manager-active' },
              { label: '已暂停', panel: 'manager-paused' },
              { label: '已结束', panel: 'manager-ended' },
              { label: '全部', panel: 'manager-all', selected: true }
            ].map((filter) => ({ ...filter, group: scheduleManagerGroup }))
          })}
          <div class="gallery-set-actions" data-demo-controls aria-label="列表载入样例状态">
            ${scheduleState('空目录', 'manager-empty', scheduleManagerGroup)}${scheduleState('初次加载', 'manager-loading', scheduleManagerGroup)}
            ${scheduleState('初次读取失败', 'manager-error', scheduleManagerGroup)}${scheduleState('刷新失败 · 保留记录', 'manager-retained', scheduleManagerGroup)}</div>
          ${scheduleManagerList('manager-all', scheduleManagerRows, true)}
          ${scheduleManagerRows.map((row, index) => scheduleManagerList(['manager-active', 'manager-paused', 'manager-ended'][index], [row])).join('')}
          ${schedulePanel('manager-empty', scheduleManagerGroup, renderScheduleListFeedback({ kind: 'empty', label: '暂无定时任务。', actionHtml: scheduleEmptyAction }))}
          ${schedulePanel('manager-loading', scheduleManagerGroup, renderScheduleListFeedback({ kind: 'loading', label: '正在加载任务列表…' }))}
          ${schedulePanel(
            'manager-error',
            scheduleManagerGroup,
            renderScheduleListFeedback({
              kind: 'error',
              label: '任务列表读取失败。',
              retryHtml: scheduleAction('重试', scheduleSelect('manager-loading', scheduleManagerGroup))
            })
          )}
          ${schedulePanel(
            'manager-retained',
            scheduleManagerGroup,
            renderScheduleListFeedback({
              kind: 'error',
              label: '刷新失败，仍显示上次读取的任务。',
              retryHtml: scheduleAction('重试', scheduleSelect('manager-all', scheduleManagerGroup)),
              populated: true
            }) + scheduleManagerRows.map(renderScheduleTaskRow).join('')
          )}`,
          'interactive',
          [
            { ref: 'schedule.manager.filter', status: 'library', library: { export: 'renderScheduleManagerFilters' } },
            { ref: 'schedule.manager.list-feedback', status: 'library', library: { export: 'renderScheduleListFeedback' } },
            { ref: 'schedule.manager.task-row', status: 'library', library: { export: 'renderScheduleTaskRow' } }
          ]
        ),
        example(
          '任务编辑器：基本项、高级规则与版本冲突',
          '随包 TaskEditorFields.tsx:159–244、TaskDetail.tsx:373–419。保存页脚区分未改、未保存、无效、冲突可重新应用、失败与保存中；执行中和删除中锁定与保存中分开。各状态是独立合成快照，不校验、不保存。手动新建沿用同一字段与页脚。',
          ['schedule.editor.basic-fields', 'schedule.editor.advanced-rule', 'schedule.editor.draft-feedback', 'schedule.editor.submit-actions'],
          `
          <div class="gallery-set-box gallery-set-stack"><h3>编辑示例任务</h3>
            <div class="gallery-set-actions" data-demo-controls aria-label="规则草稿样例状态">
              ${scheduleState('未修改', 'draft-clean', scheduleDraftGroup)}${scheduleState('未保存', 'draft-dirty', scheduleDraftGroup, true)}
              ${scheduleState('无效', 'draft-invalid', scheduleDraftGroup)}${scheduleState('版本冲突', 'draft-conflict', scheduleDraftGroup)}
              ${scheduleState('保存失败', 'draft-failed', scheduleDraftGroup)}${scheduleState('保存中', 'draft-saving', scheduleDraftGroup)}
              ${scheduleState('执行中', 'draft-running', scheduleDraftGroup)}${scheduleState('删除中', 'draft-deleting', scheduleDraftGroup)}</div>
            ${(
              [
                { key: 'draft-clean' },
                { key: 'draft-dirty', dirty: true, canSave: true },
                { key: 'draft-invalid', dirty: true, notice: renderScheduleDraftFeedback({ kind: 'invalid', label: '规则无效：尚未指定运行时刻。' }) },
                {
                  key: 'draft-conflict',
                  dirty: true,
                  notice: renderScheduleDraftFeedback({
                    kind: 'conflict',
                    label: '任务已被更新，请重新应用草稿。',
                    actionHtml: scheduleAction('重新应用', scheduleSelect('draft-dirty', scheduleDraftGroup))
                  })
                },
                { key: 'draft-failed', dirty: true, canSave: true, notice: renderScheduleDraftFeedback({ kind: 'failure', label: '示例：未能保存任务。' }) },
                { key: 'draft-saving', dirty: true, saving: true, locked: true },
                { key: 'draft-running', locked: true, notice: renderScheduleDraftFeedback({ kind: 'locked', label: '任务正在执行，暂不可编辑。' }) },
                {
                  key: 'draft-deleting',
                  locked: true,
                  busy: true,
                  notice: renderScheduleDraftFeedback({ kind: 'locked', label: '示例：任务正在删除，暂不可编辑。' })
                }
              ] as const satisfies readonly {
                key: string
                locked?: boolean
                saving?: boolean
                busy?: boolean
                dirty?: boolean
                canSave?: boolean
                notice?: string
              }[]
            )
              .map((state: { key: string; locked?: boolean; saving?: boolean; busy?: boolean; dirty?: boolean; canSave?: boolean; notice?: string }) =>
                schedulePanel(
                  state.key,
                  scheduleDraftGroup,
                  (state.notice ?? '') +
                    scheduleFields(state.key, 'edit', false, state.locked) +
                    renderScheduleSubmitActions({
                      draftLabel: state.dirty ? '有未保存的更改' : undefined,
                      busy: state.busy || state.saving,
                      actionsHtml:
                        scheduleAction('取消', state.dirty && !state.locked ? scheduleSelect('draft-clean', scheduleDraftGroup) : 'disabled') +
                        scheduleAction(
                          state.saving ? '正在保存…' : '保存',
                          state.canSave ? scheduleSelect('draft-saving', scheduleDraftGroup) : 'disabled',
                          true
                        )
                    }),
                  state.key === 'draft-dirty'
                )
              )
              .join('')}
          </div>`,
          'interactive',
          [
            { ref: 'schedule.editor.basic-fields', status: 'library', library: { export: 'renderScheduleEditorFields' } },
            { ref: 'schedule.editor.advanced-rule', status: 'library', library: { export: 'renderScheduleInstruction' } },
            { ref: 'schedule.editor.draft-feedback', status: 'library', library: { export: 'renderScheduleDraftFeedback' } },
            { ref: 'schedule.editor.submit-actions', status: 'library', library: { export: 'renderScheduleSubmitActions' } }
          ]
        ),
        example(
          '规则菜单与周规则：目标、工作区、频率、时区与边界箭头',
          '随包 RuleSelectRow.tsx:25–75、TaskMenu.module.css:10–24,83–193、TaskRuleControls.tsx:32–118。选择会更新本地当前值；未搜索时的最近项为合成样例，搜索不写入历史。原生数值输入和自绘箭头分别演示，月日有上下限，并与整组锁定分开。',
          [
            'schedule.editor.selector-state',
            'schedule.editor.timezone-search',
            'schedule.editor.number-field',
            'schedule.editor.number-stepper',
            'schedule.editor.weekday-choice'
          ],
          `
          <div class="gallery-set-columns">
            ${renderScheduleRuleMenu({
              label: '交付目标',
              current: '当前会话',
              name: 'gallery-set-target',
              options: [
                { label: '当前会话', checked: true },
                { label: '仅首次创建新会话', description: '后续交付仍使用同一会话' },
                { label: '每次创建新会话', description: '每次交付使用一个新会话' }
              ]
            })}
            ${renderScheduleRuleMenu({
              label: '工作区',
              current: '示例工作区',
              name: 'gallery-set-workdir',
              options: [
                { label: '示例工作区', description: '/example/project', checked: true },
                { label: '示例档案', description: '/example/archive' }
              ]
            })}
            ${renderScheduleRuleMenu({
              label: '工作区（无可选项）',
              current: '未分组',
              name: 'gallery-set-no-workdir',
              options: [{ label: '未分组', disabled: true }]
            })}
            ${renderScheduleRuleMenu({ label: '交付目标（锁定）', current: '当前会话', name: 'gallery-set-locked-target', options: [], disabled: true })}
            ${renderScheduleRuleMenu({
              label: '频率',
              current: '每周',
              name: 'gallery-set-recurrence',
              options: [{ label: '每周', checked: true }, { label: '每日' }, { label: '单次' }]
            })}
            ${renderScheduleRuleMenu({
              label: '时区',
              current: 'Asia/Shanghai',
              name: 'gallery-set-zone',
              filter: 'schedule-zones',
              headerHtml: renderScheduleZoneSearch({ label: '搜索时区', placeholder: '输入时区名称', filter: 'schedule-zones' }),
              emptyLabel: '没有匹配的时区。',
              options: [
                { label: 'Asia/Shanghai', checked: true, separatorAfter: true },
                { label: 'UTC' },
                { label: 'Europe/Paris' },
                { label: 'America/New_York' }
              ]
            })}
            <p class="gallery-set-caption">时区菜单在未搜索时将示例最近项放在分隔线上方。</p>
          </div>
          <div class="gallery-set-row"><strong>重复间隔 · 周数下限</strong>${renderScheduleNumberStepper({
            label: '重复间隔的周数',
            value: 1,
            min: 1,
            max: Number.MAX_SAFE_INTEGER,
            upLabel: '增加一周',
            downLabel: '减少一周'
          })}</div>
          <div class="gallery-set-row"><strong>每月日期 · 月日上限</strong>${renderScheduleNumberStepper({
            label: '月日（1–31）',
            value: 31,
            min: 1,
            max: 31,
            upLabel: '增加一天',
            downLabel: '减少一天'
          })}</div>
          <div class="gallery-set-row"><strong>重复间隔 · 锁定</strong>${renderScheduleNumberStepper({
            label: '锁定的重复间隔',
            value: 2,
            min: 1,
            upLabel: '增加一周',
            downLabel: '减少一周',
            disabled: true
          })}</div>
          <fieldset><legend>重复星期（可多选）</legend><div class="gallery-set-actions">
            ${['一', '二', '三', '四', '五', '六', '日'].map((day, i) => renderCheckboxPill({ label: `周${day}`, checked: i === 0, disabled: i === 6 })).join('')}
          </div></fieldset>`,
          'interactive',
          [
            { ref: 'schedule.editor.selector-state', status: 'library', library: { export: 'renderScheduleRuleMenu' } },
            { ref: 'schedule.editor.timezone-search', status: 'library', library: { export: 'renderScheduleZoneSearch' } },
            { ref: 'schedule.editor.number-field', status: 'library', library: { export: 'renderScheduleNumberStepper' } },
            { ref: 'schedule.editor.number-stepper', status: 'library', library: { export: 'renderScheduleNumberStepper' } },
            { ref: 'schedule.editor.weekday-choice', status: 'reuse', library: { export: 'renderCheckboxPill' } }
          ]
        ),
        example(
          '执行记录与删除确认各自独立',
          '随包 DeliveryHistory.tsx:133–191、TaskDetail.tsx:422–439、TaskManagerPage.tsx:347–370。加载更多追加合成旧条目，读错保留已读，已裁剪且无下页才出现可展开的保留期说明；未调用真实历史。删除和清理确认仍独立。',
          ['schedule.history.list', 'schedule.history.feedback', 'schedule.delete.confirmation'],
          `
          <details class="gallery-set-box gallery-set-disclosure" open><summary>执行记录</summary>${scheduleHistory()}</details>
          <button type="button" data-open="schedule-delete">删除任务…</button>
          ${renderModal({
            name: 'schedule-delete',
            title: '删除示例周报提醒？',
            description: '删除后不再触发此任务。',
            body: renderScheduleDeletePrompt('提醒我整理本周的示例记录。'),
            actions:
              '<button class="dsh-button dsh-button-outline" type="button" data-close-dialog="模拟：保留任务。" autofocus>取消</button>' +
              '<button class="dsh-button dsh-button-outline" type="button" data-close-dialog="模拟：已确认删除；没有修改定时任务。">删除任务</button>'
          })}
          <button type="button" data-open="schedule-clear-ended">清理已结束任务…</button>
          ${renderModal({
            name: 'schedule-clear-ended',
            title: '清理已结束任务？',
            description: '仅模拟清理已结束的任务。',
            actions: `<button class="dsh-button dsh-button-outline" type="button" data-close-dialog>取消</button>${renderScheduleDeleteAction({
              label: '清理已结束任务',
              closeResult: '模拟：已确认清理；没有修改定时任务。'
            })}`
          })}${result}`,
          'interactive',
          [
            { ref: 'schedule.history.list', status: 'library', library: { export: 'renderScheduleHistoryRetention' } },
            { ref: 'schedule.history.feedback', status: 'library', library: { export: 'renderScheduleHistoryFeedback' } },
            { ref: 'schedule.delete.confirmation', status: 'library', library: { export: 'renderScheduleDeletePrompt' } }
          ]
        )
      ]
    },
    {
      id: 'set-schedule-pickers',
      title: '定时任务：日期日历与时间滚轮',
      section: extensions,
      examples: [
        example(
          '单次规则日历：今日、已选、焦点与选日关闭',
          '随包 TaskEditorFields.tsx:214–235、DatePicker.tsx:185–227／CSS:2–107、PickerPopover CSS:3–34。非模态局部展开；选日回写读数并收起，不复刻宿主 Portal、视口翻转或精确返焦。',
          [
            'schedule.picker.date-trigger',
            'schedule.picker.calendar-grid',
            'schedule.picker.calendar-today',
            'schedule.picker.calendar-selected',
            'schedule.picker.surface'
          ],
          `
          ${renderSchedulePickerDisclosure({
            kind: 'date',
            label: '单次任务日期',
            value: '2026/06/03',
            contentHtml: renderSchedulePickerSurface({
              label: '选择日期',
              contentHtml: renderScheduleCalendar({
                weekdays: ['一', '二', '三', '四', '五', '六', '日'],
                dayLabel: (month, day) => `${month} 月 ${day} 日`,
                months: [
                  {
                    key: 'calendar-june',
                    label: '2026 年 6 月',
                    year: 2026,
                    month: 6,
                    leading: 0,
                    days: 30,
                    today: 2,
                    selected: 3,
                    previousLabel: '没有更早的示例月份',
                    nextLabel: '下一个月'
                  },
                  {
                    key: 'calendar-july',
                    label: '2026 年 7 月',
                    year: 2026,
                    month: 7,
                    leading: 2,
                    days: 31,
                    previousLabel: '上一个月',
                    nextLabel: '没有更晚的示例月份'
                  }
                ]
              })
            })
          })}`,
          'interactive',
          [
            { ref: 'schedule.picker.date-trigger', status: 'library', library: { export: 'renderSchedulePickerDisclosure' } },
            { ref: 'schedule.picker.calendar-grid', status: 'library', library: { export: 'renderScheduleCalendar' } },
            { ref: 'schedule.picker.calendar-today', status: 'library', library: { export: 'renderScheduleCalendar' } },
            { ref: 'schedule.picker.calendar-selected', status: 'library', library: { export: 'renderScheduleCalendar' } },
            { ref: 'schedule.picker.surface', status: 'library', library: { export: 'renderSchedulePickerSurface' } }
          ]
        ),
        example(
          '时间滚轮：单次三列与每日两列',
          '随包 ClockPicker.tsx:187–217／CSS:2–59、PickerPopover CSS:3–34。非模态局部展开；选择更新时间读数并保持打开，独立滚列用原生单选承载离线状态。',
          ['schedule.picker.clock-columns', 'schedule.picker.clock-option', 'schedule.picker.surface'],
          `
          <div class="gallery-set-actions gallery-set-clock-examples">
            ${renderSchedulePickerDisclosure({
              kind: 'time',
              label: '单次任务时间',
              value: '09:30:15',
              contentHtml: renderSchedulePickerSurface({
                label: '选择单次任务时间',
                contentHtml: renderScheduleClock([
                  { name: 'gallery-set-once-hour', unit: '时', values: clockValues(7), value: 9 },
                  { name: 'gallery-set-once-minute', unit: '分', values: clockValues(26), value: 30 },
                  { name: 'gallery-set-once-second', unit: '秒', values: clockValues(11), value: 15 }
                ])
              })
            })}
            ${renderSchedulePickerDisclosure({
              kind: 'time',
              label: '每日任务时间',
              value: '09:30',
              contentHtml: renderSchedulePickerSurface({
                label: '选择每日任务时间',
                contentHtml: renderScheduleClock([
                  { name: 'gallery-set-daily-hour', unit: '时', values: clockValues(7), value: 9 },
                  { name: 'gallery-set-daily-minute', unit: '分', values: clockValues(26), value: 30 }
                ])
              })
            })}
          </div>`,
          'interactive',
          [
            { ref: 'schedule.picker.clock-columns', status: 'library', library: { export: 'renderScheduleClock' } },
            { ref: 'schedule.picker.clock-option', status: 'library', library: { export: 'renderScheduleClock' } },
            { ref: 'schedule.picker.surface', status: 'library', library: { export: 'renderSchedulePickerSurface' } }
          ]
        )
      ]
    },
    {
      id: 'set-schedule-session',
      title: '定时任务：回合尾、会话标记与标题目录',
      section: extensions,
      examples: [
        example(
          '回合尾纵排的任务创建结果',
          '随包与固定逐文件样本 ScheduleTurnCard.tsx:61–117、ScheduleCreateCard.tsx:46–85／CSS:3–74。已删除是成功结果的后续状态，不补创建失败卡。',
          ['schedule.turn.card-stack', 'schedule.turn.created-card'],
          `
          <p>本轮示例已完成。</p>${renderScheduleTurnStack(
            renderScheduleCreatedCard({ title: '示例周报提醒', caption: '每周一 09:30', open: 'turn-task', openLabel: '打开示例周报提醒', openText: '打开' }) +
              renderScheduleCreatedCard({ title: '示例归档提醒', caption: '已删除', deleted: true })
          )}<dialog class="gallery-set-dialog" data-dialog="turn-task" aria-label="打开示例周报提醒"><h3>示例周报提醒</h3><p>只显示示例详情，不打开实际任务。</p><button type="button" data-close-dialog>返回</button></dialog>`,
          'interactive',
          [
            { ref: 'schedule.turn.card-stack', status: 'library', library: { export: 'renderScheduleTurnStack' } },
            { ref: 'schedule.turn.created-card', status: 'library', library: { export: 'renderScheduleCreatedCard' } }
          ]
        ),
        example(
          '会话左栏：前导时钟与相邻只读 Hover',
          '随包与固定逐文件样本 SessionScheduleMark.tsx:1–59／CSS:3–66、SessionScheduleHover.tsx:35–79。迁前导时钟与只读任务贡献区；馆内相邻展开不模拟宿主浮层定位、排序或计时。',
          ['schedule.session.clock-mark', 'schedule.session.hover-preview'],
          `
          <div class="gallery-set-box gallery-set-hover-row" tabindex="0" aria-describedby="schedule-hover-preview">
            ${renderScheduleSessionClock('3 个活动定时任务')} 示例会话 · 空闲
            <div id="schedule-hover-preview" class="gallery-set-hover-preview">${renderScheduleSessionHover({
              rows: [
                {
                  title: '示例周报提醒',
                  frequency: '每周一',
                  dateTime: '2026-06-15T09:30:00+08:00',
                  time: '2026-06-15 09:30（Asia/Shanghai）',
                  relative: '约 1 天后'
                },
                {
                  title: '示例编辑提醒',
                  frequency: '每天',
                  dateTime: '2026-06-16T10:00:00+08:00',
                  time: '2026-06-16 10:00（Asia/Shanghai）',
                  relative: '约 2 天后'
                }
              ],
              omitted: '另有 1 条任务'
            })}</div></div>
          <div class="gallery-set-box"><span class="gallery-set-provider-dot gallery-set-good" role="img" aria-label="会话进行中"></span> 另一个会话 · 正在活动，不显示时钟</div>`,
          'interactive',
          [
            { ref: 'schedule.session.clock-mark', status: 'library', library: { export: 'renderScheduleSessionClock' } },
            { ref: 'schedule.session.hover-preview', status: 'library', library: { export: 'renderScheduleSessionHover' } }
          ]
        ),
        example(
          '会话标题目录：单条直达、多条与失败反馈',
          '随包与固定逐文件样本 ScheduleCatalogAction.tsx:34–205、DeleteToast.tsx:85–99。目录刷新保留已有行；另有初次读取失败、重试、逾期和单行删除禁用。点击两条合成记录的删除键可对照成功与失败 Toast，不调用真实删除或模拟全局通知生命周期。',
          ['schedule.session.catalog-entry', 'schedule.session.catalog-feedback'],
          `
          <div class="gallery-set-row"><strong>示例会话 · 单条</strong>${renderScheduleCatalogEntry({ label: '单条就绪，直接查看任务详情', open: 'catalog-single' })}</div>
          <dialog class="gallery-set-dialog" data-dialog="catalog-single" aria-label="单条任务详情"><h3>示例周报提醒</h3><p>直达合成任务详情。</p><button type="button" data-close-dialog>返回</button></dialog>
          <dialog class="gallery-set-dialog" data-dialog="catalog-edit" aria-label="示例编辑提醒"><h3>示例编辑提醒</h3><p>只显示合成任务详情。</p><button type="button" data-close-dialog>返回</button></dialog>
          <div class="gallery-set-schedule-catalog"><strong>示例会话 · 多条</strong>${renderScheduleCatalogEntry({
            label: '打开当前会话的两个任务',
            contentHtml: `
            ${scheduleCatalogExample()}`
          })}</div>
          <div class="gallery-set-schedule-catalog"><strong>示例会话 · 读取失败</strong>${renderScheduleCatalogEntry({
            label: '打开目录读取失败样例',
            contentHtml: `<button type="button" data-select="catalog-initial-error" data-select-group="catalog-initial" aria-pressed="true">初次读取失败</button>
              ${renderScheduleCatalogSurface({
                label: '目录读取失败样例',
                rowsHtml:
                  renderScheduleCatalogReadFeedback({
                    label: '目录读取失败。',
                    panel: 'catalog-initial-error',
                    group: 'catalog-initial',
                    retryHtml:
                      '<button type="button" data-select="catalog-initial-loading" data-select-group="catalog-initial" aria-pressed="false">重试</button>'
                  }) +
                  renderScheduleCatalogReadFeedback({
                    label: '正在刷新目录；等待示例记录。',
                    panel: 'catalog-initial-loading',
                    group: 'catalog-initial',
                    hidden: true
                  })
              })}`
          })}</div>`,
          'interactive',
          [
            { ref: 'schedule.session.catalog-entry', status: 'library', library: { export: 'renderScheduleCatalogEntry' } },
            { ref: 'schedule.session.catalog-feedback', status: 'library', library: { export: 'renderScheduleCatalogReadFeedback' } }
          ]
        )
      ]
    }
  ],
  gaps: [
    { refs: ['settings.shell.focus'], status: 'host', reason: '设置壳把初始焦点指定给当前分区；aria-current 本身不是焦点态证据。' },
    { refs: ['settings.font.family-commit'], status: 'host', reason: '失焦提交、Enter、输入法组合和默认字体回退由宿主处理；馆内输入仅保留草稿。' },
    { refs: ['account.page.usage-target'], status: 'host', reason: 'Desktop 内嵌目标与 Web 新标签是宿主路由；不从承载壳推断远端正文。' },
    {
      refs: ['account.notification.inactive-layer'],
      status: 'host',
      reason: '后层不接指针、移出焦序且从无障碍树隐藏；是运行时交互边界，不是可切换的皮肤状态。'
    },
    { refs: ['settings.models.add-provider-draft'], status: 'host', reason: '隐藏已访问表单时保留其草稿是宿主生命周期，不归选中样式。' },
    { refs: ['settings.models.catalog-select'], status: 'unverified', reason: '能定位原生 select 的闭合框及固定箭头；系统展开列表的绘制和跨平台着色未证。' },
    { refs: ['settings.models.onboarding-isolation'], status: 'host', reason: '模型引导挂载与卸载协调应用根区 inert，不是遮罩样式。' },
    { refs: ['plugins.configuration.contributed-body'], status: 'unverified', reason: '任意配置贡献仅定位宿主挂载；没有统一正文字段、状态或着色映射。' },
    { refs: ['extension.cordis.business-body'], status: 'unverified', reason: '运行卡仅定位动态 Seat 调用；动态业务正文随贡献变化，无共用正文证据。' },
    { refs: ['schedule.editor.menu-focus'], status: 'host', reason: '带搜索 TaskMenu 的桌面自动聚焦与移动端点击是平台行为，非 picker 返焦。' },
    { refs: ['schedule.editor.number-field'], status: 'host', reason: '样例使用原生数字输入并隐藏其内置箭头；浏览器内绘制和平台键入差异不作为 DSH 样式证据。' },
    { refs: ['schedule.picker.portal-placement'], status: 'host', reason: 'portal、固定层级及视口翻转由任务业务浮层运行时计算；馆内局部展开只作离线载体。' },
    { refs: ['schedule.picker.dismiss-focus'], status: 'host', reason: '选日期关、选时间留开、Esc 显式返焦和外点无主动返焦属于宿主；馆内不复刻该焦点路径。' },
    { refs: ['schedule.delete.initial-focus'], status: 'host', reason: '删除确认的取消初焦是宿主行为，不发布为皮肤部位。' },
    { refs: ['schedule.turn.mount-filter'], status: 'host', reason: '回合尾挂载先过滤失败和不完整结果；不把子卡里的不可达分支算作预览部位。' }
  ],
  styles: `
/* 未迁移用点的离线基础样式，仅在本 pack 作用域声明。 */
.gallery-set {
  --gallery-set-mask: rgb(0 0 0 / .24);
  --gallery-set-menu: rgb(252 253 254 / .7);
  --gallery-set-choice-fill: #ebeef2;
  --gallery-set-choice-edge: #979da6;
  --gallery-set-success: #22c55e;
  --gallery-set-shadow: 0 0 0 .5px var(--edge-1), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05);
  display: grid;
  gap: 8px;
  min-width: 0;
  color: var(--primary);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.gallery-set:where(.specimen-dark *, [data-theme="dark"] *) {
  --gallery-set-mask: rgb(0 0 0 / .5);
  --gallery-set-menu: rgb(48 49 54 / .64);
  --gallery-set-choice-fill: #43454a;
  --gallery-set-choice-edge: #81858c;
}
.gallery-set *, .gallery-set *::before, .gallery-set *::after { box-sizing: border-box; }
.gallery-set [hidden] { display: none !important; }
.gallery-set :where(h3, h4, p, pre, fieldset) { margin: 0; }
.gallery-set :where(h3, h4) { font-size: inherit; line-height: inherit; }
.gallery-set :where(fieldset) { min-width: 0; border: .5px solid var(--edge-2); border-radius: 12px; }
.gallery-set :where(button, input, textarea, select) { font: inherit; }
.gallery-set :where(button) {
  width: fit-content; max-width: 100%; padding: 4px 10px; border: .5px solid var(--edge-2); border-radius: 9px;
  background: var(--layer-1); color: var(--primary); cursor: pointer;
}
.gallery-set :where(button:not(:disabled):hover) { background: var(--hover); }
.gallery-set :where(button[aria-pressed="true"]) { border-color: var(--gallery-set-choice-edge); background: var(--gallery-set-choice-fill); }
.gallery-set :where(button:disabled, input:disabled, select:disabled) { color: var(--tertiary); opacity: .7; cursor: not-allowed; }
:where(.gallery-set :is(button, summary, input, select, textarea, [tabindex]):focus-visible) { outline: 2px solid var(--business, #4176e6); outline-offset: 2px; }
.gallery-set input[data-gate] { accent-color: auto; }
.gallery-set :where(summary) { cursor: pointer; }
.gallery-set :where(details[open] > :not(summary)) { margin-block-start: 5px; }
.gallery-set :where(hr) { border: 0; border-top: .5px solid var(--edge-2); }
.gallery-set-caption { color: var(--secondary); font-size: 11px; }
.gallery-set-secondary { color: var(--secondary); }
.gallery-set-error { color: var(--error); font-size: 12px; line-height: 18px; }
.gallery-set-good { color: var(--gallery-set-success); }
.gallery-set-shell-example-content { max-height: 130px; }
.gallery-set-shell-example-content > p { margin-block-end: 6px; }
.gallery-set-shell-example-narrow { max-width: 360px; margin-inline: 0; }
.gallery-set-stack { display: grid; align-content: start; gap: 6px; min-width: 0; }
.gallery-set-row, .gallery-set-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.gallery-set-row { justify-content: space-between; min-width: 0; min-height: 32px; padding: 5px 0; border-bottom: .5px solid var(--edge-2); }
.gallery-set-columns { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(175px, 100%), 1fr)); gap: 8px; }
.gallery-set-tone { padding: 12px 14px; border-radius: 14px; }
.gallery-set-tone-light, .gallery-set-tone-system { background: #f5f6f7; color: #0f1115; color-scheme: light; }
.gallery-set-tone-dark { background: #28292c; color: #f9fafb; color-scheme: dark; }
@media (prefers-color-scheme: dark) { .gallery-set-tone-system { background: #28292c; color: #f9fafb; color-scheme: dark; } }
.gallery-set-disclosure { padding: 4px 0; }
.gallery-set-box, .gallery-set-empty { padding: 9px 11px; border: .5px solid var(--edge-4); border-radius: 16px; background: var(--layer-2); }
.gallery-set-empty { border-style: dashed; border-color: var(--edge-3); color: var(--tertiary); }
.gallery-set-badge { width: fit-content; padding: 2px 7px; border: .5px solid var(--edge-3); border-radius: 20px; color: var(--secondary); font-size: 11px; }
.gallery-set .dsh-settings-field { width: min(240px, 100%); }
.gallery-set-field {
  width: min(240px, 100%); min-height: 32px; padding: 5px 10px;
  border: .5px solid var(--edge-4); border-radius: 12px; background: var(--layer-1); color: var(--primary); font-size: 14px;
}
.gallery-set-row .gallery-set-field { flex-basis: min(240px, 100%); }
.gallery-set-provider-dot { display: inline-block; flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.gallery-set-dialog {
  width: min(450px, calc(100% - 24px)); max-height: min(560px, calc(100% - 24px)); overflow: auto; overscroll-behavior: contain;
  padding: 16px; border: .5px solid var(--edge-2); border-radius: 20px; background: var(--layer-2); color: var(--primary); box-shadow: var(--gallery-set-shadow);
}
.gallery-set-dialog[open] { display: grid; align-content: start; gap: 8px; }
.gallery-set-dialog::backdrop { overflow: hidden; overscroll-behavior: contain; background: var(--gallery-set-mask); }
.gallery-set-dialog h3 { font-size: 16px; }
.gallery-set-access:not(:has(.gallery-set-access-toggle .dsh-switch > input:checked)) .gallery-set-access-catalog { display: none; }
.gallery-set-cordis { max-width: 420px; padding: 8px 12px; border-radius: 16px; background: var(--gallery-set-menu); box-shadow: var(--gallery-set-shadow); backdrop-filter: blur(40px) saturate(150%); }
.gallery-set-skeleton { min-height: 40px; margin: 4px 0; border-radius: 16px; background: var(--hover); }
.gallery-set-clock-examples { align-items: flex-start; gap: 12px; }
.gallery-set-hover-preview { display: none; padding: 8px 4px 0; }
.gallery-set-hover-row:is(:hover, :focus-within) .gallery-set-hover-preview { display: block; }
.gallery-set-schedule-dialog { background: var(--base); }
.gallery-set-schedule-target:has([data-panel$='-target-2']:not([hidden])) > .dsh-schedule-menu:nth-child(2) { display: none; }
.gallery-set-schedule-catalog { position: relative; }
.gallery-set-schedule-catalog > strong { display: flex; align-items: center; min-height: 28px; padding-inline-end: 36px; }
.gallery-set-schedule-catalog > details > summary { position: absolute; inset-block-start: 0; inset-inline-end: 0; }
.gallery-set-schedule-toast > [data-result] { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
  `
}
