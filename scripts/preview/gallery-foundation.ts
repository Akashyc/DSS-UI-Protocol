import {
  renderButton,
  renderCheckbox,
  renderCheckboxPill,
  renderComposerEditor,
  renderComposerFrame,
  renderHoverCard,
  renderHoverCardCopyFeedback,
  renderImageLightbox,
  renderInput,
  renderModelInput,
  renderModelSelect,
  renderMenu as menu,
  renderMenuBacking,
  renderMenuItem as item,
  renderMenuSelectionMark,
  renderMenuShortcut,
  renderMenuSurface,
  renderModal,
  renderPill,
  renderNativeProgress,
  renderRiskConfirmation,
  renderSegmentedControl,
  renderSegmentedTabs,
  renderSwitch,
  renderToast,
  renderTooltip,
  renderTooltipKeycap,
  renderUploadProgress,
  renderCodeBlock,
  renderCodeBlockActions,
  renderCodeBody,
  renderMarkdown,
  renderMarkdownDiff,
  renderMarkdownTable,
  renderTerminalBlock,
  renderTerminalCopyAction,
  renderTerminalDisclosure,
  renderTerminalOutput,
  renderToolDiff,
  renderToolDiffDisclosure,
  renderToolDiffRows,
  renderToolDiffViewport,
  renderDesktopWelcome,
  renderDesktopUpdate,
  renderDesktopMandatoryUpdate,
  appFrameParts,
  directoryBrowserParts,
  dockShellParts,
  openTargetParts,
  renderAppBrowserTitle,
  renderAppDockTab,
  renderAppHomeHeadline,
  renderAppHomeSeat,
  renderAppRightSidebarFrame,
  renderAppTerminalTitleEditor,
  renderAppShellIconAction,
  renderWorkspaceError,
  renderWorkspacePickerName,
  renderWorkspaceRenameInput,
  renderWorkspaceSessionDot,
  renderPresetGuidePanel,
  rightSidebarGuideParts,
  sidebarNavigationParts,
  workspaceTreeParts
} from '../../packages/ui/preview/preview.ts'
import type { GalleryExample, GalleryMigrationMark, GalleryPack } from './gallery-types.ts'
import { sharedPanels } from './shared-batch.ts'

const sampleFile = '组件样式清单样板.md'
const foundationFile = '版本清单共用基元与外壳.md'
const at = (file: string, lines: number[]) => lines.map((line) => `${file}#L${line}`)
const sample = (...lines: number[]) => at(sampleFile, lines)
const foundation = (...lines: number[]) => at(foundationFile, lines)
const bundled = 'Windows Desktop 0.2.2-rc.5 随包'
const pinned = '官方 9c2670d 固定源码'

function example(
  title: string,
  evidence: string,
  refs: readonly string[],
  markup: string,
  kind: GalleryExample['kind'] = 'interactive',
  migration?: readonly GalleryMigrationMark[]
): GalleryExample {
  return { title, evidence, kind, refs, markup: `<div class="fnd">${markup}</div>`, ...(migration ? { migration } : {}) }
}

const button = (label: string, attrs = '', variant = '') => `<button class="fnd-btn ${variant}" type="button" ${attrs}>${label}</button>`
const nativeButton = (label: string, variant: 'primary' | 'ghost' | 'outline' | 'toolbar', attrs = '', cls = '') =>
  `<button class="dsh-button dsh-button-${variant}${cls ? ` ${cls}` : ''}" type="button" ${attrs}>${label}</button>`
const modalAction = (label: string, variant: 'primary' | 'outline', text = '', attrs = '', cls = '') =>
  nativeButton(label, variant, `data-close-dialog="${text}" ${attrs}`, cls)
const simulate = (label: string, message: string, variant = '') => button(label, `data-result-text="${message}"`, variant)
const result = (text = '等待操作 · 仅当前示例') => `<p class="fnd-result" data-result role="status">${text}</p>`
const libraryMarks = (
  refs: readonly string[],
  entry: keyof typeof import('../../packages/ui/preview/preview.ts'),
  status: 'library' | 'reuse' = 'library'
): GalleryMigrationMark[] => refs.map((ref) => ({ ref, status, library: { export: entry } }))
const tabsRefs = ['segmented-tabs.track', 'segmented-tabs.indicator', 'segmented-tabs.tab'] as const
const controlRefs = ['segmented-control.track', 'segmented-control.indicator', 'segmented-control.tab'] as const
const teamToggle = (pending = false) => {
  const hintId = pending ? 'team-tip-saving' : 'team-tip-ready'
  const label = pending ? '团队模式 · 保存中' : '团队模式'
  return `<div class="fnd-team-row"><span>${label}<span class="fnd-hint">
    <button class="dsh-button dsh-button-ghost dsh-button-small fnd-team-info" type="button" aria-label="团队模式说明" aria-describedby="${hintId}">
      <svg width="11" height="11" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor"/><path d="M8 7v4m0-6v1" stroke="currentColor"/></svg></button>
    <span class="fnd-tip fnd-tip-above" id="${hintId}">让子代理协作完成任务。</span></span></span>
    ${renderSwitch({ label, labelVisuallyHidden: true, checked: true, disabled: pending })}</div>`
}
const close = (label = '关闭', text = '', attrs = '') => button(label, `data-close-dialog="${text}" ${attrs}`, 'fnd-ghost')
const warn =
  '<svg class="fnd-icon fnd-warn" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 17H1Z M10 7v5m0 2v1" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5"/></svg>'
const folder = (open = false) =>
  `<svg class="fnd-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="${
    open ? 'M2 15V5h6l2 2h7v2M2 15l3-6h13l-3 6Z' : 'M2 15V5h6l2 2h7v8Z'
  }" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.4"/></svg>`
const picker = (label: string, content: string, classes = '') => `<details class="fnd-picker ${classes}"><summary>${label}</summary>${content}</details>`
const samplePart = (line: number, ...parts: string[]) => parts.map((part) => `${sampleFile}#L${line}/${part}`)
const segments = (choices: readonly string[], keys: readonly string[], mode = '') =>
  `<div class="fnd-segments ${mode}" role="group" aria-label="选项">${choices
    .map((choice, i) => button(choice, `data-select="${keys[i]}" aria-pressed="${!i}"${keys[i] === 'disabled' ? ' disabled' : ''}`))
    .join('')}</div>`
const panel = (key: string, markup: string, hidden = true) => `<div data-panel="${key}"${hidden ? ' hidden' : ''}>${markup}</div>`
const demoDialog = (name: string, title: string, body: string, actions: string, classes = '', warning = false, description = '') =>
  renderModal({ name, title, body, actions, classes, warning, description })
const updateProgress = (value: number) => renderNativeProgress({ variant: 'desktop-update', label: '模拟下载进度', max: 100, value })
const homeDraft = (label: string, placeholder: string, disabled = false) =>
  renderComposerFrame({ draft: renderComposerEditor({ label, value: '', placeholder, disabled }) })
const desktopWelcomeBack = { label: '返回', attributes: 'data-select="welcome" aria-pressed="false"' }
const desktopMandatoryCopy = { title: '需要更新', detail: '当前版本需要升级才能继续。', version: '目标版本：示例版' }
const artwork =
  '<svg class="fnd-art" width="240" height="136" viewBox="0 0 240 136" role="img" aria-label="合成的几何示例图"><rect width="240" height="136" fill="#e5ecf4"/><rect x="30" y="22" width="116" height="84" rx="9" fill="#7796b0"/><path d="m113 108 43-69 54 69Z" fill="#354d65"/><circle cx="190" cy="34" r="12" fill="#a96245"/></svg>'

const shellGlyphPaths = {
  panel: 'M2 3h12v10H2zM6 3v10',
  'panel-right': 'M2 3h12v10H2zM10 3v10',
  plus: 'M8 3v10M3 8h10',
  close: 'm4 4 8 8m0-8-8 8',
  expand: 'M6 2H2v4m8-4h4v4m0 4v4h-4m-4 0H2v-4',
  shrink: 'M2 6h4V2m8 4h-4V2m4 8h-4v4m-8-4h4v4',
  terminal: 'M2 3h12v10H2zm3 3 2 2-2 2m3 0h3'
} as const
const shellGlyph = (kind: keyof typeof shellGlyphPaths) =>
  `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="${shellGlyphPaths[kind]}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const shellAction = (label: string, icon: keyof typeof shellGlyphPaths, next: string, kind: 'shell' | 'rightbar' | 'dock-float' = 'shell') =>
  renderAppShellIconAction(label, shellGlyph(icon), `data-select="${next}" aria-pressed="false"`, kind)
const dockEmptyPane = () => `<div class="${dockShellParts.pane}"><p class="${dockShellParts.empty}">空窗格</p></div>`

export const foundationPack: GalleryPack = {
  files: [sampleFile, foundationFile],
  cards: [
    {
      id: 'fnd-switch',
      title: '开关 Switch',
      section: '表单与选择',
      keywords: '轨道 滑块 团队模式 插件 整包 启用 停用',
      examples: [
        example(
          '轨道、滑块与键盘焦点',
          `${bundled} 主前端 1ik0f；轨道 36×20、滑块 16×16，开态位移 16px。用 checkbox 实现本地开关；Tab 可试焦点。`,
          sample(18, 19, 20, 21, 22, 23),
          `<div class="fnd-stack">${renderSwitch({ label: '从关开始' })}${renderSwitch({ label: '从开开始', checked: true })}
          ${renderSwitch({ label: '关闭 · 禁用', disabled: true })}${renderSwitch({ label: '开启 · 禁用', checked: true, disabled: true })}</div>`,
          'interactive',
          [
            {
              ref: sample(18)[0],
              status: 'reuse',
              library: { part: 'switch.track' },
              mappingRule: { part: 'switch.track', state: 'checked', property: 'backgroundColor', value: '#0f1115' }
            },
            {
              ref: sample(19)[0],
              status: 'reuse',
              library: { part: 'switch.track' },
              mappingRule: { part: 'switch.track', property: 'backgroundColor', value: '#0000001f' }
            },
            ...sample(20, 21, 22, 23).map((ref) => ({ ref, status: 'reuse' as const, library: { export: 'renderSwitch' as const } }))
          ]
        ),
        example(
          '团队模式 · 整行与挂起锁定',
          `${bundled} TeamModeToggle.tsx:38–67 与 CSS:1–52；提示是独立按钮。关闭确认见 Modal 卡；此行只改预览勾选。`,
          sample(18, 19, 20, 21, 22),
          `<div class="fnd-list">${teamToggle()}${teamToggle(true)}</div>`,
          'interactive',
          libraryMarks(sample(18, 19, 20, 21, 22), 'renderSwitch', 'reuse')
        ),
        example(
          '插件管理 · 组件／整包、忙碌与只读',
          `${bundled} PluginManagerPage.tsx:229–247,312–335 及详情 RowSwitch；两块不联动，不改实际启用意图。`,
          sample(18, 19, 20, 21, 22),
          `<div class="fnd-list"><div class="fnd-row">${renderSwitch({ label: '示例组件' })}</div>
          <div class="fnd-row">${renderSwitch({ label: '示例 Bundle', checked: true })}</div><div class="fnd-row">${renderSwitch({ label: '组件 · 正在保存', disabled: true })}
          ${renderSwitch({ label: 'Bundle · 只读', checked: true, disabled: true })}</div></div>`,
          'interactive',
          libraryMarks(sample(18, 19, 20, 21, 22), 'renderSwitch', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-progress',
      title: '横向进度条',
      section: '内容与数据',
      keywords: 'progress 上传 附件 文件卡 图片缩略图 强制更新',
      examples: [
        example(
          '上传文件卡 · 两种上传中与退出分支',
          `${bundled} FileCard.tsx:34–48,71–77／CSS:142–169；2px 文件卡轨在底边，未传总量时使用 35% 往返段。`,
          sample(31),
          `${segments(['已知 60%', '未知总量', '完成', '失败'], ['known', 'unknown', 'ready', 'failed'])}
          ${panel('known', uploadCard(false, 'known'), false)}${panel('unknown', uploadCard(false, 'unknown'))}
          ${panel('ready', uploadCard(false, 'ready'))}${panel('failed', uploadCard(false, 'failed'))}${result('仅切换上传状态，不读取本机文件。')}`,
          'interactive',
          libraryMarks(sample(31), 'renderUploadProgress')
        ),
        example(
          '输入区图片缩略图 · 两种上传中与退出分支',
          `${bundled} ComposerAttachments.tsx:129–144／CSS:54–81；2px 轨为缩略图自己的定位，成功／失败无轨。`,
          sample(32),
          `${segments(['已知 60%', '未知总量', '完成', '失败'], ['known', 'unknown', 'ready', 'failed'])}
          ${panel('known', uploadCard(true, 'known'), false)}${panel('unknown', uploadCard(true, 'unknown'))}
          ${panel('ready', uploadCard(true, 'ready'))}${panel('failed', uploadCard(true, 'failed'))}${result('仅切换缩略图样例，不上传文件。')}`,
          'interactive',
          libraryMarks(sample(32), 'renderUploadProgress', 'reuse')
        ),
        example(
          'Desktop 强制更新 · 仅下载阶段',
          '独立 renderer：mandatory-update.html:18–19、CSS:12–16、JS:30–37,49–71。确定条高 4px；缺百分比填 0，不合成不定型。',
          sample(33),
          `<div class="fnd-desktop">${segments(['已得进度', '未得进度'], ['measured', 'zero'])}
          ${panel('measured', `<p>正在下载 · 60%</p>${updateProgress(60)}`, false)}${panel('zero', `<p>正在下载 · 0%</p>${updateProgress(0)}`)}</div>`,
          'interactive',
          libraryMarks(sample(33), 'renderNativeProgress')
        )
      ]
    },
    {
      id: 'fnd-menu',
      title: '共享菜单与材质层',
      section: '导航与浮层',
      keywords: 'Menu MenuSurface 选中 当前 子菜单 背板 危险 安装 新建 快捷键',
      examples: [
        example(
          '共享结构 · 滚动区、固定操作、当前与分开选中',
          `${bundled} 70kcw／1w4el、${pinned} MenuRow.tsx:35–89。原生展开和按钮承载操作；不上报 DSH 方向键导航或焦点恢复。`,
          sample(43, 45, 46, 47),
          `${picker(
            '打开示例菜单',
            menu(
              item('当前页：会话', 'aria-current="page" data-result-text="模拟：仍处于当前页。"') +
                item(`已选 · 勾标 ${renderMenuSelectionMark()}`, 'data-result-text="模拟：保留已选项。"') +
                item('选中 · 填色', 'data-result-text="模拟：选中填色项。"', 'fnd-chosen') +
                item(`普通操作 ${renderMenuShortcut('Ctrl')}${renderMenuShortcut('K')}`, 'data-result-text="模拟：执行普通操作。"') +
                item('原生禁用', 'disabled') +
                item('不可用 · 缺少权限', 'aria-disabled="true" title="缺少操作权限"') +
                item('清理记录', 'data-result-text="模拟：没有清理实际记录。"', 'fnd-danger'),
              simulate('固定操作', '模拟：触发固定区操作。', 'fnd-ghost')
            )
          )}${result()}`,
          'interactive',
          [
            ...libraryMarks(sample(43), 'renderMenuSurface'),
            ...libraryMarks(sample(45), 'renderMenu'),
            ...libraryMarks(sample(46), 'renderMenuItem'),
            ...libraryMarks(samplePart(47, 'menu.selection-mark'), 'renderMenuSelectionMark'),
            ...libraryMarks(samplePart(47, 'menu.shortcut-key'), 'renderMenuShortcut')
          ]
        ),
        example(
          '子菜单 · 宽侧卡与窄单卡子页',
          `${pinned} useMenuSubmenu.ts、SubmenuPanel.tsx:31–50；两种结构分开，以本地按钮切换，不模拟锚点碰撞或自动焦点。`,
          sample(43, 45, 46),
          `<div class="fnd-compare"><div><b>宽 · 侧卡</b>${picker(
            '菜单',
            `<div class="fnd-menu-pair fnd-side-menu-set">
          ${renderMenuSurface(`<details class="fnd-side-menu"><summary class="fnd-menu-item">更多　›</summary>${menu(item('复制路径', 'data-result-text="模拟：请求复制路径。"'))}</details>`)}</div>`
          )}</div>
          <div><b>窄 · 单卡子页</b>${picker(
            '菜单',
            panel('parent', menu(item('进入更多　›', 'data-select="child" aria-pressed="false"')), false) +
              panel('child', menu(item('‹　返回', 'data-select="parent" aria-pressed="false"') + item('复制路径', 'data-result-text="模拟：请求复制路径。"')))
          )}</div></div>${result()}`,
          'interactive',
          [
            ...libraryMarks(sample(43), 'renderMenuSurface', 'reuse'),
            ...libraryMarks(samplePart(45, 'menu.list'), 'renderMenu', 'reuse'),
            ...libraryMarks(sample(46), 'renderMenuItem', 'reuse'),
            {
              ref: samplePart(45, 'menu.footer')[0],
              status: 'na',
              evidence: '子菜单示例只包含项目和返回行；Menu.tsx 固定操作区是可选参数。',
              reason: '这两种子菜单布局未提供固定操作区。'
            }
          ]
        ),
        example(
          '插件添加与任务新建 · 独立分裂触发器',
          `${bundled} PluginManagerPage.tsx:66–94、TaskManagerPage.tsx:202–218,251–280；实际调用方决定选后关闭，Task 清理经普通 Modal，不依赖勾选。`,
          sample(43, 46),
          `<div class="fnd-compare"><div><div class="fnd-bar">${simulate('添加插件', '模拟：开始添加插件。')}
          ${picker('添加方式', menu(item('安装已有插件 <small>选择插件包来源</small>', 'data-result-text="模拟：选择安装已有插件。"')))}</div></div>
          <div><div class="fnd-bar">${simulate('新建任务', '模拟：开始会话创建任务。')}
          ${picker('其他新建方式', menu(item('在会话中创建', 'data-result-text="模拟：开始会话创建任务。"') + item('手动创建', 'data-result-text="模拟：选择手动创建。"')))}</div></div></div>${result()}`,
          'interactive',
          [...libraryMarks(sample(43), 'renderMenuSurface', 'reuse'), ...libraryMarks(sample(46), 'renderMenuItem', 'reuse')]
        ),
        example(
          'Darwin 背板 · 分层构形',
          `${pinned} MenuSurface.tsx:25–54／CSS:1–49，随包 1w4el 对照。不做系统毛玻璃、运行时 portal 或平台像素。`,
          sample(44),
          `<div class="fnd-backing">${renderMenuBacking()}${renderMenuSurface('<div class="fnd-menu-item">菜单面与独立底色层</div>')}</div>`,
          'static',
          libraryMarks(sample(44), 'renderMenuBacking')
        )
      ]
    },
    {
      id: 'fnd-modal',
      title: '共享 Modal',
      section: '导航与浮层',
      keywords: '普通 警告 headless 遮罩 焦点 退出 清理 卸载',
      examples: [
        example(
          '标准 Modal · 说明、正文、操作区',
          `${bundled} 主包 1ytzq；${pinned} Modal.tsx:50–95／CSS:6–147。标准 380px，默认不模糊。Esc、打开和关闭由本地原生 dialog 提供。`,
          sample(57, 58, 59, 60),
          `${button('打开标准弹层', 'data-open="standard"')}${demoDialog(
            'standard',
            '标准弹层示例',
            '<label class="fnd-stack">补充说明<textarea class="fnd-modal-notes" rows="3" placeholder="输入示例文本"></textarea></label>',
            modalAction('取消', 'outline') + modalAction('提交示例', 'primary', '模拟：未提交示例。'),
            '',
            false,
            '说明和正文分开。'
          )}${result()}`,
          'interactive',
          [
            ...libraryMarks([...sample(57, 58, 59), ...samplePart(60, 'modal.close', 'modal.actions')], 'renderModal'),
            { ref: samplePart(60, 'modal.warning-icon')[0], status: 'na', evidence: '标准 Modal 不传 warning；Modal.tsx:50–95。', reason: '此用点无警告图标。' }
          ]
        ),
        example(
          '警告 Modal · 停用团队模式',
          `${bundled} TeamDisableConfirmation.tsx:33–76／CSS:1–30；无勾选门槛。原生失败留在弹层，此处仅模拟可操作帧。`,
          sample(57, 58, 59, 60),
          `${button('停用团队模式', 'data-open="team"')}${demoDialog(
            'team',
            '停用团队模式？',
            '<div class="fnd-team-copy"><p>停用后将不再使用团队协作。</p><p>请先确认不再需要团队协作。</p></div>',
            modalAction('取消', 'outline', '', 'autofocus') + modalAction('确认停用', 'primary', '模拟：未更改团队设置。'),
            'fnd-team-dialog',
            true
          )}${result()}`,
          'interactive',
          [
            ...libraryMarks(
              [...sample(57, 58), ...samplePart(59, 'modal.title', 'modal.body'), ...samplePart(60, 'modal.close', 'modal.actions')],
              'renderModal',
              'reuse'
            ),
            ...libraryMarks(samplePart(60, 'modal.warning-icon'), 'renderModal'),
            {
              ref: samplePart(59, 'modal.description')[0],
              status: 'na',
              evidence: 'TeamDisableConfirmation.tsx:33–76 的说明在自有正文中。',
              reason: '此例没有 Modal 的独立 description 座位。'
            }
          ]
        ),
        example(
          '普通 Modal · 插件卸载与任务清理，不复用风险勾选',
          `${bundled} PluginManagerPage.tsx:1535–1557、TaskManagerPage.tsx:347–370；卸载用错误填色，清理确认用错误色描边。`,
          sample(58, 59, 60),
          `<div class="fnd-bar">${button('卸载插件', 'data-open="uninstall"')}${button('清理任务', 'data-open="cleanup"')}</div>
          ${demoDialog(
            'uninstall',
            '卸载示例插件？',
            '',
            modalAction('取消', 'outline') + modalAction('卸载', 'primary', '模拟：未卸载任何插件。', '', 'fnd-use-danger-fill'),
            '',
            false,
            '此操作仅作用于模拟对象。'
          )}
          ${demoDialog(
            'cleanup',
            '清理已结束任务？',
            '',
            modalAction('取消', 'outline') + modalAction('清理', 'outline', '模拟：未清理任何任务。', '', 'fnd-use-danger-outline'),
            '',
            false,
            '移除已结束任务的列表记录。'
          )}${result()}`,
          'interactive',
          [
            ...libraryMarks(
              [...sample(58), ...samplePart(59, 'modal.title', 'modal.description'), ...samplePart(60, 'modal.close', 'modal.actions')],
              'renderModal',
              'reuse'
            ),
            {
              ref: samplePart(59, 'modal.body')[0],
              status: 'na',
              evidence: 'PluginManagerPage.tsx:1535–1557 与 TaskManagerPage.tsx:347–370。',
              reason: '本对照在 Modal 说明和操作区呈现内容，没有额外正文。'
            },
            {
              ref: samplePart(60, 'modal.warning-icon')[0],
              status: 'na',
              evidence: '这两个用点使用普通 Modal；危险态只局部修改动作。',
              reason: '危险动作不意味着存在共享警告图标。'
            }
          ]
        )
      ]
    },
    {
      id: 'fnd-risk-confirmation',
      title: '风险确认：停止分享',
      section: '导航与浮层',
      keywords: 'RiskConfirmation Liveshare 勾选确认 禁用 警告',
      examples: [
        example(
          'Liveshare · 勾选解锁，撤销勾选重新锁定',
          `${bundled} 1cz0t／1ytzq、ManageSharesDialog.tsx:105–135；${pinned} RiskConfirmation.module.css:1–47。确认按钮只输出模拟结果。`,
          sample(58, 59, 60, 61),
          `${button('停止分享', 'data-open="risk"')}${renderRiskConfirmation({
            name: 'risk',
            title: '停止分享？',
            description: '停止后，观看者不能再使用此分享链接。',
            acknowledgement: '我已了解停止分享的后果',
            gate: true,
            autofocus: true,
            actions:
              modalAction('取消', 'outline', '模拟：已取消，分享不变。', '', 'dsh-risk-cancel') +
              modalAction('确认停止', 'primary', '模拟：没有停止真实分享。', 'data-confirm disabled', 'dsh-risk-confirm')
          })}${result()}`,
          'interactive',
          [
            ...libraryMarks([...sample(58, 60), ...samplePart(59, 'modal.title', 'modal.body')], 'renderModal', 'reuse'),
            ...libraryMarks(sample(61), 'renderRiskConfirmation'),
            {
              ref: samplePart(59, 'modal.description')[0],
              status: 'na',
              evidence: 'RiskConfirmation.module.css:1–47；说明与勾选各自位于风险正文。',
              reason: '不是标准 Modal 独立说明。'
            }
          ]
        ),
        example(
          'Liveshare · 已勾选但提交锁定',
          `${bundled} ManageSharesDialog.tsx:105–135 的 stopping；禁用勾选和确认，不禁用取消或关闭。打开此定格仍可试取消。`,
          sample(61),
          `${button('查看提交锁定', 'data-open="locked"')}${renderRiskConfirmation({
            name: 'locked',
            title: '停止分享？',
            description: '正在提交 · 模拟锁定帧',
            acknowledgement: '我已了解停止分享的后果',
            checked: true,
            disabled: true,
            actions:
              modalAction('取消', 'outline', '模拟：已关闭提交锁定示例。', '', 'dsh-risk-cancel') +
              nativeButton('确认停止', 'primary', 'disabled', 'dsh-risk-confirm')
          })}${result()}`,
          'interactive',
          libraryMarks(sample(61), 'renderRiskConfirmation', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-input',
      title: '共用输入 Input',
      section: '表单与选择',
      keywords: '输入框 占位符 搜索 图标 32px',
      examples: [
        example(
          '外框、占位、正文与可选图标',
          `${bundled} 14sgc；外框读 layer-1，内层透明无边。用实际输入触发内部焦点；不补设置字段的错误或只读样式。`,
          ['input.frame', 'input.text', 'input.placeholder', 'input.icon'],
          `<div class="fnd-stack">
          <label>纯文字 ${renderInput({ label: '纯文字', value: '示例文本' })}</label>
          <label>搜索 ${renderInput({ label: '搜索', type: 'search', placeholder: '输入搜索词', showIcon: true })}</label></div>`,
          'interactive',
          [
            {
              ref: 'input.frame',
              status: 'reuse',
              library: { part: 'input.surface' },
              mappingRule: { part: 'input.surface', property: 'borderColor', value: '#00000029' }
            },
            ...['input.text', 'input.placeholder', 'input.icon'].map((ref) => ({ ref, status: 'reuse' as const, library: { export: 'renderInput' as const } }))
          ]
        )
      ]
    },
    {
      id: 'fnd-checkbox',
      title: '共用复选框 Checkbox',
      section: '表单与选择',
      keywords: '原生勾选 标签 禁用 焦点',
      examples: [
        example(
          '可勾选与禁用 · 两种组合',
          `${bundled} 1wz3s 和 focus.css；16px 原生盒、品牌强调色、标签整体弱化。勾形是当前浏览器绘制，非原生宿主像素。`,
          ['checkbox.mark', 'checkbox.focus-ring'],
          `<div class="fnd-stack">${renderCheckbox({ label: '从未勾选开始' })}${renderCheckbox({ label: '从已勾选开始', checked: true })}
        ${renderCheckbox({ label: '未勾选 · 禁用', disabled: true })}${renderCheckbox({ label: '已勾选 · 禁用', checked: true, disabled: true })}</div>`,
          'interactive',
          libraryMarks(['checkbox.mark', 'checkbox.focus-ring'], 'renderCheckbox')
        )
      ]
    },
    {
      id: 'fnd-button',
      title: '共用按钮 Button',
      section: '表单与选择',
      keywords: 'primary ghost outline toolbar 主按钮 图标 悬停 按压 禁用 36 28',
      examples: [
        example(
          '四个变体与基本交互',
          `${bundled} 1ulci、dsh-ui-forms/index-CSAdOBx6.css.txt:52–65。仅 ghost 有独立按压样式；变体的禁用按共用弱化，不添加忙碌态。`,
          ['button.surface', 'button.label', 'button.icon'],
          `<div class="fnd-bar">${renderButton({ label: '主要操作', variant: 'primary', resultText: '模拟：已试用主要操作。' })}
          ${renderButton({ label: '次要操作', variant: 'ghost', resultText: '模拟：已试用次要操作。' })}
          ${renderButton({ label: '描边操作', variant: 'outline', resultText: '模拟：已试用描边操作。' })}
          ${renderButton({ label: '新建', variant: 'toolbar', small: true, icon: '＋', resultText: '模拟：已试用工具栏操作。' })}
          </div>${renderButton({ label: '不可用', variant: 'primary', disabled: true })}${result()}`,
          'interactive',
          [
            { ref: 'button.surface', status: 'reuse', library: { part: 'button.surface' } },
            ...libraryMarks(['button.label', 'button.icon'], 'renderButton', 'reuse')
          ]
        ),
        example(
          sharedPanels[0].label,
          sharedPanels[0].evidence,
          ['button.surface', 'button.label', 'button.icon'],
          sharedPanels[0].markup,
          'static',
          libraryMarks(['button.surface', 'button.label', 'button.icon'], 'renderButtonSpecimen', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-pill',
      title: '胶囊标签 Pill',
      section: '表单与选择',
      keywords: '普通标签 星期多选 定时规则 TaskRuleControls',
      examples: [
        example(
          '普通标签与星期多选',
          `${bundled} rs966；TaskRuleControls.tsx:32–46。星期分别选中，不借用单选状态或宣称通用禁用样式。离线用 checkbox 保留原生多选语义。`,
          ['pill.surface', 'pill.label'],
          `<div class="batch-shared"><p>${renderPill('普通标签')}</p><div class="fnd-bar" role="group" aria-label="每周运行日">
        ${['一', '二', '三', '四', '五', '六', '日'].map((day, index) => renderCheckboxPill({ label: `周${day}`, checked: index === 2 })).join('')}</div></div>`,
          'interactive',
          [
            { ref: 'pill.surface', status: 'library', library: { export: 'renderPill' } },
            { ref: 'pill.label', status: 'library', library: { export: 'renderCheckboxPill' } }
          ]
        )
      ]
    },
    {
      id: 'fnd-segmented-tabs',
      title: '滑动分段标签 SegmentedTabs',
      section: '表单与选择',
      keywords: '普通 小尺寸 指示块 下划线 Preset 指南',
      examples: [
        example(
          '常规尺寸 · 34px',
          `${bundled} 1lga9；轨道与 layer-3 指示块外观分开，选择以本地按钮写入，不声明实现原生标签箭头键和位移逻辑。`,
          tabsRefs,
          `${renderSegmentedTabs({
            label: '选项',
            options: [
              { label: '说明', panel: 'intro', selected: true },
              { label: '示例', panel: 'example' }
            ]
          })}
          ${panel('intro', '<p>一个 Preset 可以组合模型与工具。</p>', false)}${panel('example', '<p>示例：阅读与写作使用不同 Preset。</p>')}`,
          'interactive',
          libraryMarks(tabsRefs, 'renderSegmentedTabs')
        ),
        example(
          '小尺寸 · 30px',
          `${bundled} 1lga9 同基元的紧凑尺寸；CSS 支持减少动态。`,
          tabsRefs,
          `${renderSegmentedTabs({
            label: '选项',
            small: true,
            options: [
              { label: '选项一', panel: 'one', selected: true },
              { label: '选项二', panel: 'two' },
              { label: '选项三', panel: 'three' }
            ]
          })}
          ${panel('one', '<p>已选选项一。</p>', false)}${panel('two', '<p>已选选项二。</p>')}${panel('three', '<p>已选选项三。</p>')}`,
          'interactive',
          libraryMarks(tabsRefs, 'renderSegmentedTabs', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-segmented-control',
      title: '分段控件 SegmentedControl',
      section: '表单与选择',
      keywords: '模型 提供方 添加 目录 自定义 28px',
      examples: [
        example(
          '添加提供方 · 目录与自定义',
          `${bundled} 1ocp1、ModelsSection.tsx:568–632。28px 标签、阴影指示块、内缩焦点；两分支均可试，不加载提供方或保存。`,
          controlRefs,
          `${renderSegmentedControl({
            label: '选项',
            options: [
              { label: '从目录添加', panel: 'catalog', selected: true },
              { label: '自定义', panel: 'custom' }
            ]
          })}
          ${panel(
            'catalog',
            `<div class="dsh-model-field fnd-provider-field"><label class="dsh-model-label" for="provider-catalog">目录项</label>
            ${renderModelSelect({ id: 'provider-catalog', options: [{ label: '示例提供方 A' }, { label: '示例提供方 B' }] })}</div>`,
            false
          )}
          ${panel(
            'custom',
            `<div class="dsh-model-field fnd-provider-field"><label class="dsh-model-label" for="provider-name">显示名称</label>
            ${renderModelInput({ id: 'provider-name', placeholder: '示例提供方' })}</div>`
          )}`,
          'interactive',
          libraryMarks(controlRefs, 'renderSegmentedControl')
        ),
        example(
          '添加提供方 · 工作中锁住切换',
          `${bundled} ModelsSection.tsx:568–632；添加过程中不能切换，以下为已进入目录分支的局部。`,
          ['segmented-control.tab'],
          `${renderSegmentedControl({
            label: '选项',
            options: [
              { label: '从目录添加', selected: true, disabled: true },
              { label: '自定义', disabled: true }
            ]
          })}<p>正在添加示例提供方</p>`,
          'static',
          libraryMarks(['segmented-control.tab'], 'renderSegmentedControl', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-tooltip',
      title: '工具提示 Tooltip 与键帽',
      section: '导航与浮层',
      keywords: '方向 portal 点击 触发 禁用 Windows 快捷键',
      examples: [
        example(
          '会话命令与设置入口 · 有／无快捷键',
          `${bundled} gm1ra／38b9q，InputBar.tsx:506–519、SettingsRoot.tsx:225–241；键位由 ${pinned} 通用设置 index.ts:213–220 给出。浏览器本地聚焦／悬停，不注册快捷键。`,
          ['tooltip.surface', 'tooltip.text', 'shortcut.keycap'],
          `<div class="fnd-bar">${renderTooltip({
            trigger: simulate('命令', '模拟：触发命令入口。'),
            content: '命令',
            above: true
          })}${renderTooltip({
            trigger: simulate('设置', '模拟：触发设置入口。'),
            content: `设置 ${renderTooltipKeycap('Ctrl')} + ${renderTooltipKeycap(',')}`
          })}</div>${result()}`,
          'interactive',
          [...libraryMarks(['tooltip.surface', 'tooltip.text'], 'renderTooltip'), ...libraryMarks(['shortcut.keycap'], 'renderTooltipKeycap')]
        ),
        example(
          '上下文用量 · 提示／业务明细互斥',
          `${bundled} ContextMeter.tsx:56–80,103–170；Tooltip 局部与可展开明细分别渲染，不把业务明细当作共享 Popover。`,
          ['tooltip.surface', 'tooltip.text'],
          picker(
            renderTooltip({ trigger: '上下文 · 29%', content: '查看上下文用量' }),
            `<div class="fnd-sheet fnd-ctx-card"><div class="fnd-ctx-head"><b>上下文已用 29%</b><span>~306K / 1M</span></div><div class="fnd-ctx-bar"><span style="width:12%;background:#8b5cf6"></span><span style="width:16%;background:#a855f7"></span><span style="width:26%;background:#6366f1"></span></div><div class="fnd-ctx-rows"><div><span class="fnd-ctx-dot" style="background:#8b5cf6"></span><span>系统提示词</span><span>~7.5K</span></div><div><span class="fnd-ctx-dot" style="background:#a855f7"></span><span>工具定义</span><span>~14.8K</span></div><div><span class="fnd-ctx-dot" style="background:#6366f1"></span><span>对话消息</span><span>~554K</span></div></div></div>`,
            'fnd-tip-picker'
          ),
          'interactive',
          libraryMarks(['tooltip.surface', 'tooltip.text'], 'renderTooltip', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-toast',
      title: '通知 Toast',
      section: '导航与浮层',
      keywords: '轻提示 反馈 普通 成功 进入 淡出',
      examples: [
        example(
          '反馈用点 · 普通与成功图标、进出对照',
          `${bundled} af3m1、FeedbackDialog.tsx:67–84。普通分支可有警示图标，不等于 warning tone；脚本只切本地样例，不仿 portal 堆叠或业务请求。`,
          ['toast.surface', 'toast.message', 'toast.icon'],
          `<div>${segments(['普通', '成功', '结束'], ['default', 'success', 'exit'])}
        ${panel('default', renderToast({ message: '反馈尚未发送', icon: 'ordinary' }), false)}
        ${panel('success', renderToast({ message: '模拟：反馈已记录', icon: 'success' }))}
        ${panel('exit', renderToast({ message: '模拟：反馈已记录', icon: 'success', exiting: true }))}</div>`,
          'interactive',
          libraryMarks(['toast.surface', 'toast.message', 'toast.icon'], 'renderToast')
        )
      ]
    },
    {
      id: 'fnd-hover-card',
      title: '悬停卡 HoverCard',
      section: '导航与浮层',
      keywords: '工作区 会话 信息 复制 文档 交付物 统计 媒体',
      examples: [
        example(
          '普通信息卡与可选复制反馈',
          `${bundled} l6gf9、工作区 Rows.tsx:350,765；信息卡与基元有可选复制态的卡分开。展开按钮代替定位延时；不写剪贴板。`,
          ['hover-card.info', 'hover-card.copy-feedback'],
          `<div class="fnd-compare">${picker('项目目录', renderHoverCard('info', '<b>示例工作区</b><p>路径 · ~/preview</p><p>会话 · 示例记录</p>'))}
          ${picker(
            '可复制信息卡',
            renderHoverCard(
              'info',
              segments(['信息', '复制'], ['info', 'copy']) +
                panel('info', '<p>~/preview/notes.md</p>', false) +
                panel('copy', renderHoverCardCopyFeedback('已复制 · 模拟反馈'))
            )
          )}</div>`,
          'interactive',
          [...libraryMarks(['hover-card.info'], 'renderHoverCard'), ...libraryMarks(['hover-card.copy-feedback'], 'renderHoverCardCopyFeedback')]
        ),
        example(
          '交付物文档 · 向上与向下的卡',
          `${bundled} l6gf9、ChangedFiles.tsx:71–80；卡最高 420px，绘制两种相对布局，不模拟文件差异加载和碰撞。`,
          ['hover-card.document'],
          `<div class="fnd-compare"><div class="fnd-stack">${renderHoverCard('document', '<b>摘要.md</b><pre>+ 示例摘要</pre>')}
          <span>↑ 上方预览的锚点</span></div>${picker('↓ 下方预览 · 示例文件', renderHoverCard('document', '<b>摘要.md</b><pre>+ 示例摘要</pre>'))}</div>`,
          'interactive',
          libraryMarks(['hover-card.document'], 'renderHoverCard')
        ),
        example(
          '统计行内媒体 · 悬停或键盘焦点',
          `${bundled} l6gf9、StatsTable.tsx:1093；取行内媒体卡的层底和外框，内容为本地 SVG。触屏不主动进入悬停态；不模拟 portal 与跨间隙测量。`,
          ['hover-card.inline-media'],
          `<div class="fnd-inline-media" tabindex="0">图像预览${renderHoverCard('inline-media', artwork)}</div>`,
          'interactive',
          libraryMarks(['hover-card.inline-media'], 'renderHoverCard')
        )
      ]
    },
    {
      id: 'fnd-image-lightbox',
      title: '原图灯箱 ImageLightbox',
      section: '导航与浮层',
      keywords: '原图 遮罩 关闭 消息图片 预览',
      examples: [
        example(
          '消息图片 · 等比舞台与关闭焦点',
          `${bundled} 19zw2／MessageImage.tsx:118–188；${pinned} ImageLightbox.tsx／CSS。显示合成图片；应用内避让和菜单优先关系均不仿系统。`,
          ['image-lightbox.scrim', 'image-lightbox.stage', 'image-lightbox.close'],
          `${button('打开示例原图', 'data-open="image"')}${renderImageLightbox({
            name: 'image',
            title: '原图预览',
            closeLabel: '关闭原图',
            image: artwork,
            caption: '合成图片 · 按原比例'
          })}`,
          'interactive',
          libraryMarks(['image-lightbox.scrim', 'image-lightbox.stage', 'image-lightbox.close'], 'renderImageLightbox')
        )
      ]
    },
    {
      id: 'fnd-markdown',
      title: 'Markdown 正文',
      section: '内容与数据',
      keywords: '紧凑 标题 行内代码 链接 任务标记 横向滚动 表格',
      examples: [
        example(
          '普通正文 · 标题、任务标记与可聚焦宽表',
          `${bundled} 13jw0；AssistantMarkdown.module.css:31–59 另管助手宽表。合成表格支持横滚，任务标记只读；链接留在本页。`,
          [
            'markdown.heading',
            'markdown.paragraph',
            'markdown.list',
            'markdown.quote',
            'markdown.rule',
            'markdown.link',
            'markdown.inline-code',
            'markdown.task-marker',
            'markdown.table-scroll',
            'markdown.table-head',
            'markdown.table-cell'
          ],
          `<div class="batch-shared">${renderMarkdown(`<h4>示例笔记</h4><p>预览以 <code>draft</code> 标记草案，<a href="#fnd-markdown">查看正文样例</a>。</p>
          <ul><li>列出本地资源</li><li class="shared-task"><input aria-label="已记录示例" type="checkbox" checked disabled>已记录示例</li>
          <li class="shared-task"><input aria-label="尚未编辑" type="checkbox" disabled>尚未编辑</li></ul><blockquote>引用保留独立标线。</blockquote><hr><h5>结构对照</h5>
          ${renderMarkdownTable(
            `<table><thead><tr><th scope="col">部位</th><th scope="col">数据来源</th><th scope="col">状态</th><th scope="col">说明</th></tr></thead>
          <tbody><tr><td>正文</td><td>合成文本</td><td>已记录</td><td>滚动查看表格内容</td></tr><tr><td>主题</td><td>静态 CSS</td><td>示意</td><td>不写入宿主</td></tr></tbody></table>`,
            '示例宽表，可横向滚动',
            'fnd-wide-table'
          )}`)}</div>`,
          'interactive',
          [
            ...libraryMarks(
              [
                'markdown.heading',
                'markdown.paragraph',
                'markdown.list',
                'markdown.quote',
                'markdown.rule',
                'markdown.link',
                'markdown.inline-code',
                'markdown.task-marker'
              ],
              'renderMarkdown'
            ),
            ...libraryMarks(['markdown.table-scroll', 'markdown.table-head', 'markdown.table-cell'], 'renderMarkdownTable')
          ]
        ),
        example(
          '紧凑正文 · 次级文字与行内代码',
          `${bundled} 13jw0 的 compact 分支；dsh-shared-mapping.txt:109–110。只表现紧凑正文和代码，未将全部普通正文状态套用到紧凑。`,
          ['markdown.paragraph', 'markdown.inline-code'],
          `<div class="batch-shared">${renderMarkdown('<p>已生成 <code>preview.md</code>，待补摘要。</p>', { compact: true })}</div>`,
          'static',
          libraryMarks(['markdown.paragraph', 'markdown.inline-code'], 'renderMarkdown', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-code-block',
      title: '代码块 CodeBlock',
      section: '内容与数据',
      keywords: '复制 换行 头栏 语言 行号',
      examples: [
        example(
          '语言栏、行号、换行与复制反馈',
          `${bundled} kjs70（正文、头栏、行号）及盘点:66；PresetGuideDialog.tsx:148–151 给出复制／换行标签。合成纯文本，不套语法主题。`,
          ['code-block.header', 'code-block.copy', 'code-block.wrap', 'code-block.body', 'code-block.line-number'],
          `<div class="batch-shared">${renderCodeBlock({
            language: 'text',
            actionsHtml: renderCodeBlockActions({ wrapLabel: '自动换行', copyLabel: '复制', resultText: '模拟：已请求复制示例代码，未写剪贴板。' }),
            bodyHtml: codeLines()
          })}${result()}</div>`,
          'interactive',
          [
            ...libraryMarks(['code-block.header'], 'renderCodeBlock'),
            ...libraryMarks(['code-block.copy', 'code-block.wrap'], 'renderCodeBlockActions'),
            ...libraryMarks(['code-block.body', 'code-block.line-number'], 'renderCodeBody')
          ]
        )
      ]
    },
    {
      id: 'fnd-markdown-diff',
      title: 'Markdown Diff',
      section: '内容与数据',
      keywords: '差异 代码块 增删 上下文',
      examples: [
        example(
          '差异代码块 · 独立底色与符号',
          `${bundled} kjs70；文件差异的底和侧标线走内部 file-diff 键，正文不是工具 DiffBlock 的增删文字配色。`,
          ['markdown-diff.header', 'markdown-diff.change-line'],
          `<div class="batch-shared">${renderMarkdownDiff([
            { kind: 'context', text: 'file: preview' },
            { kind: 'deletion', text: 'state: draft' },
            { kind: 'addition', text: 'state: ready' }
          ])}</div>`,
          'static',
          libraryMarks(['markdown-diff.header', 'markdown-diff.change-line'], 'renderMarkdownDiff')
        )
      ]
    },
    {
      id: 'fnd-diff-block',
      title: '工具差异卡 DiffBlock',
      section: '内容与数据',
      keywords: '路径 上下文 增删 折叠 展开 聊天 待应用',
      examples: [
        example(
          '聊天用点 · 前后各保留内容，中段可展开',
          `${pinned} DiffBlock.tsx／CSS；${bundled} 1cyuy 与 ToolRow.tsx:345–358（聊天限制 9，基元默认 16）。演示展开和换行；本地不执行写入。`,
          ['diff-block.path', 'diff-block.line', 'diff-block.change-mark', 'diff-block.body', 'diff-block.disclosure'],
          `<div class="batch-shared"><div class="shared-code-block shared-tool-diff fnd-tool-diff">
          ${renderToolDiffRows([{ kind: 'path', text: 'notes/preview.md' }])}<div class="fnd-wrap">${renderCheckbox({ label: '自动换行' })}</div>
          ${renderToolDiffViewport(
            `<code>${renderToolDiffRows([
              { kind: 'context', text: '# 示例记录' },
              { kind: 'deletion', text: '状态：草案' },
              { kind: 'addition', text: '状态：已就绪' },
              { kind: 'context', text: '## 附录' }
            ])}</code>
          ${renderToolDiffDisclosure(
            '中段 9 行',
            Array.from({ length: 9 }, (_, i) => ({
              kind: 'context' as const,
              text: `第 ${i + 1} 条：本段包含供检查换行和横滚的较长文字，数据仅属预览。`
            }))
          )}
          <code>${renderToolDiffRows([
            { kind: 'context', text: '段落末尾' },
            { kind: 'deletion', text: '待归档' },
            { kind: 'addition', text: '已整理' },
            { kind: 'context', text: '末段内容' },
            { kind: 'context', text: '记录结束' }
          ])}</code>`,
            '工具差异行，可横向滚动'
          )}</div></div>`,
          'interactive',
          [
            ...libraryMarks(['diff-block.path', 'diff-block.line', 'diff-block.change-mark'], 'renderToolDiffRows'),
            ...libraryMarks(['diff-block.body'], 'renderToolDiffViewport', 'reuse'),
            ...libraryMarks(['diff-block.disclosure'], 'renderToolDiffDisclosure')
          ]
        ),
        example(
          '工具运行中与完成后 · 内容分支对照',
          `${bundled} ToolRow.tsx:345–358 与 diff-card-model.ts；待应用和已应用是业务内容，不为二者发明不同 DiffBlock 配色。`,
          ['diff-block.path', 'diff-block.line'],
          `<div class="batch-shared fnd-compare">${['运行中 · 待应用', '完成 · 实际应用']
            .map(
              (text) =>
                `<div><b>${text}</b>${renderToolDiff({
                  rows: [
                    { kind: 'path', text: 'summary.txt' },
                    { kind: 'context', text: 'title: preview' },
                    { kind: 'deletion', text: 'draft' },
                    { kind: 'addition', text: 'ready' }
                  ]
                })}</div>`
            )
            .join('')}</div>`,
          'static',
          libraryMarks(['diff-block.path', 'diff-block.line'], 'renderToolDiff', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-terminal-block',
      title: '只读终端块 TerminalBlock',
      section: '内容与数据',
      keywords: '命令 运行 错误 复制 输出 折叠 工具 安装',
      examples: [
        example(
          '工具结果 · 运行、错误与空输出',
          `${bundled} 15hvo、ToolRow.tsx:332–344；展示命令、目录、错误和有输出时的分隔。运行和复制是本地示意，不实现原生贴顶或控制行为。所有命令和输出均为合成，不执行。`,
          ['terminal-block.header', 'terminal-block.status', 'terminal-block.copy', 'terminal-block.output'],
          `<div class="batch-shared">${segments(['运行中', '退出错误', '空内容'], ['run', 'error', 'empty'])}
          ${panel('run', terminal('运行中', '读取示例索引…'), false)}${panel('error', terminal('退出码 1', '未找到示例索引。'))}
          ${panel('empty', terminal('', ''))}${result()}</div>`,
          'interactive',
          [
            ...libraryMarks(['terminal-block.header', 'terminal-block.status'], 'renderTerminalBlock'),
            ...libraryMarks(['terminal-block.copy'], 'renderTerminalCopyAction'),
            ...libraryMarks(['terminal-block.output'], 'renderTerminalOutput')
          ]
        ),
        example(
          '安装向导 · 只读输出可展开',
          `${bundled} PluginManagerPage.tsx:1499–1514、15hvo；安装日志是独立用点，不同于交互终端。`,
          ['terminal-block.header', 'terminal-block.status', 'terminal-block.copy', 'terminal-block.output', 'terminal-block.disclosure'],
          `<div class="batch-shared">${segments(['运行中', '退出错误', '完成'], ['install-run', 'install-error', 'install-done'])}
          ${panel('install-run', terminal('运行中', '读取清单…', true), false)}
          ${panel('install-error', terminal('退出码 1', '无法读取合成清单。', true))}
          ${panel('install-done', terminal('', '合成清单已读取。', true))}${result()}</div>`,
          'interactive',
          [
            ...libraryMarks(['terminal-block.header', 'terminal-block.status'], 'renderTerminalBlock', 'reuse'),
            ...libraryMarks(['terminal-block.copy'], 'renderTerminalCopyAction', 'reuse'),
            ...libraryMarks(['terminal-block.disclosure'], 'renderTerminalDisclosure'),
            ...libraryMarks(['terminal-block.output'], 'renderTerminalOutput', 'reuse')
          ]
        )
      ]
    },
    {
      id: 'fnd-shell-frame',
      title: 'AppFrame：侧栏、标题带与分隔',
      section: '界面外壳',
      keywords: 'Windows Web macOS Darwin 展开 折叠 图标轨 抽屉 圆角 减少透明度 左上',
      examples: [
        example(
          '桌面 Web · 展开、图标轨与可关闭抽屉',
          `${bundled} AppFrame.tsx:170–196,269–338／CSS:49–66,272–353。缩略布局可切换；不充当真实断点、拖柄、浏览器工具栏或设备模拟。`,
          ['shell.sidebar.surface', 'shell.leading.toggle', 'shell.drawer.mask', 'shell.divider'],
          `${segments(['展开', '图标轨'], ['wide', 'rail'])}
          ${panel('wide', frame('web'), false)}${panel('rail', frame('rail'))}
          ${renderAppShellIconAction('打开 Web 窄窗抽屉', shellGlyph('panel'), 'data-open="drawer"')}
          <dialog class="fnd-drawer ${appFrameParts.drawer}" aria-label="Web 抽屉示意" data-dialog="drawer">
          <div class="fnd-side ${appFrameParts.sidebar}"><p><strong>会话</strong></p><p>预览工作区</p><p>最近会话</p></div>${close('关闭侧栏', '', 'autofocus')}</dialog>${result('本地布局示意。')}`,
          'interactive',
          [
            ...libraryMarks(['shell.sidebar.surface', 'shell.drawer.mask', 'shell.divider'], 'appFrameParts'),
            ...libraryMarks(['shell.leading.toggle'], 'renderAppShellIconAction')
          ]
        ),
        example(
          'Windows · 自绘标题带、中心角与折叠归零',
          `${bundled} AppFrame.module.css:26–51、SidebarRoot.module.css:45–124；只画应用填色与圆角，标题带高度仅示意，无系统窗控。`,
          ['shell.sidebar.surface', 'shell.caption.surface', 'shell.center.edge', 'shell.leading.toggle', 'shell.leading.new-session'],
          `${segments(['展开', '收起'], ['left', 'closed'])}${panel('left', frame('windows'), false)}${panel('closed', frame('windows-closed'))}${result()}`,
          'interactive',
          [
            ...libraryMarks(['shell.sidebar.surface'], 'appFrameParts', 'reuse'),
            ...libraryMarks(['shell.caption.surface', 'shell.center.edge'], 'appFrameParts'),
            ...libraryMarks(['shell.leading.toggle', 'shell.leading.new-session'], 'renderAppShellIconAction', 'reuse')
          ]
        ),
        example(
          'macOS · 应用填色／降低透明度对照',
          `${bundled} AppFrame.module.css:123–189 与 design-platform.css:491–510 的 Darwin 条件规则；只画应用 tint，图案仅作衬底，不模拟系统 vibrancy 或交通灯。`,
          ['shell.mac.sidebar-material', 'shell.sidebar.surface', 'shell.divider', 'shell.leading.toggle', 'shell.leading.new-session'],
          `${segments(['半透明渐变', '降低透明度', '侧栏收起'], ['tint', 'reduce', 'mac-closed'])}
          ${panel('tint', frame('mac'), false)}${panel('reduce', frame('mac-reduced'))}${panel('mac-closed', frame('mac-closed'))}${result()}`,
          'interactive',
          [
            ...libraryMarks(['shell.mac.sidebar-material'], 'appFrameParts'),
            ...libraryMarks(['shell.sidebar.surface', 'shell.divider'], 'appFrameParts', 'reuse'),
            ...libraryMarks(['shell.leading.toggle', 'shell.leading.new-session'], 'renderAppShellIconAction', 'reuse')
          ]
        )
      ]
    },
    {
      id: 'fnd-right-sidebar',
      title: '右栏外框、可见入口与默认引导',
      section: '界面外壳',
      keywords: 'SidebarRight 普通 面板全屏 关闭 罗盘 引导 固定',
      examples: [
        example(
          '关闭、普通右栏与面板全屏',
          `${bundled} SidebarRight.tsx:272–303,339–372／CSS:23–129 与 ExpandButton.tsx:34–55。开后仅显示面板内模式与关闭；只演示面板全屏，不假装 OS 窗口全屏。`,
          ['shell.rightbar.frame', 'shell.rightbar.open'],
          `<div class="fnd-shell fnd-right-frame">
          ${panel('closed', renderAppRightSidebarFrame({ mode: 'closed', main: `<p>主区</p>${shellAction('打开右栏', 'panel-right', 'right', 'rightbar')}` }), false)}
          ${panel('right', renderAppRightSidebarFrame({ mode: 'panel', main: '主区', sidebar: `${shellAction('面板全屏', 'expand', 'full', 'rightbar')}${shellAction('关闭右栏', 'close', 'closed', 'rightbar')}<p>右栏 · 普通</p>` }))}
          ${panel('full', renderAppRightSidebarFrame({ mode: 'fullscreen', sidebar: `${shellAction('退出面板全屏', 'shrink', 'right', 'rightbar')}${shellAction('关闭右栏', 'close', 'closed', 'rightbar')}<p>右栏 · 面板全屏</p>` }))}</div>`,
          'interactive',
          [
            ...libraryMarks(['shell.rightbar.frame'], 'renderAppRightSidebarFrame'),
            ...libraryMarks(['shell.rightbar.open'], 'renderAppShellIconAction', 'reuse')
          ]
        ),
        example(
          '默认引导 · 罗盘、入口与固定操作',
          `${bundled} GuideBody.tsx:64–177／CSS:30–126；键帽只是局部，不注册快捷键。只画默认引导，不模拟贡献正文。`,
          ['shell.rightbar.guide', 'shell.rightbar.guide-entry'],
          `<div class="fnd-guide"><div class="${rightSidebarGuideParts.hero}"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor"/><path d="m12 12 12-4-4 12-12 4Z" fill="currentColor"/></svg></div>
          <button class="${rightSidebarGuideParts.entry} fnd-guide-card" type="button" data-result-text="模拟：选中工作区文件。"><span class="${rightSidebarGuideParts.icon}">${folder()}</span><span class="fnd-guide-copy"><strong>工作区文件</strong><small>浏览会话工作区的文件</small></span><kbd>Ctrl + P</kbd></button>
          <button class="${rightSidebarGuideParts.entry} fnd-guide-card" type="button" data-result-text="模拟：选中新建终端，未启动终端。"><span class="${rightSidebarGuideParts.icon}">${shellGlyph('terminal')}</span><span class="fnd-guide-copy"><strong>新建终端</strong><small>在会话工作区运行命令</small></span><kbd>Ctrl + \`</kbd></button>
          <button class="${rightSidebarGuideParts.entry} fnd-guide-card" type="button" data-result-text="模拟：选中浏览器入口。"><span class="${rightSidebarGuideParts.icon}"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2a9 9 0 0 1 0 12M8 2a9 9 0 0 0 0 12"/></svg></span><span class="fnd-guide-copy"><strong>浏览器</strong><small>浏览网页</small></span><kbd>Ctrl + T</kbd></button>
          <details class="fnd-picker fnd-guide-more"><summary class="fnd-guide-more-trigger"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/></svg><span>更多工具</span></summary>${menu(item('固定工作区文件', 'data-result-text="模拟：固定工作区文件入口。"'))}</details></div>${result()}`,
          'interactive',
          libraryMarks(['shell.rightbar.guide', 'shell.rightbar.guide-entry'], 'rightSidebarGuideParts')
        )
      ]
    },
    {
      id: 'fnd-sidebar-navigation',
      title: '左栏导航与更多入口',
      section: '界面外壳',
      keywords: '当前页 固定 取消固定 窄栏 导航 Tooltip',
      examples: [
        example(
          '宽栏标题、当前项、取消固定与窄栏提示',
          `${bundled} SidebarRoot.tsx:72–142,317–318／CSS:637–746、EntryMenuContent.tsx:35–69。只改本地示意，不读插件发现资格。`,
          ['navigation.sidebar.item', 'navigation.sidebar.pin-action'],
          `${segments(['宽栏', '图标轨'], ['wide', 'icons'])}
        ${panel(
          'wide',
          `<nav aria-label="宽栏示意" class="fnd-side fnd-side-preview ${appFrameParts.sidebar}">
        <div class="${sidebarNavigationParts.row} ${sidebarNavigationParts.current}">${folder(true)}<b>工作区</b><span class="fnd-nav-current-label" aria-current="page">当前</span></div>
        <div class="${sidebarNavigationParts.row} fnd-nav-pin-row"><button type="button" data-result-text="模拟：切到文件入口。">文件</button>
        <button class="${sidebarNavigationParts.unpin}" type="button" aria-label="取消固定文件" title="取消固定文件" data-result-text="模拟：请求取消固定。">${shellGlyph('close')}</button></div>
        <details class="fnd-picker fnd-nav-more"><summary class="${sidebarNavigationParts.row}"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/></svg><span>更多</span></summary>${menu(item('浏览更多插件', 'data-result-text="模拟：打开插件目录。"') + item('+ 创建你的插件', 'data-result-text="模拟：创建插件。"'))}</details></nav>`,
          false
        )}
        ${panel('icons', `<nav aria-label="图标轨示意" class="fnd-side fnd-side-icons ${appFrameParts.sidebar}"><span class="fnd-hint"><button class="${sidebarNavigationParts.row} ${sidebarNavigationParts.current}" type="button" aria-label="工作区" aria-current="page" data-result-text="模拟：保留工作区。">${folder(true)}</button><span class="fnd-tip">工作区</span></span></nav>`)}${result()}`,
          'interactive',
          libraryMarks(['navigation.sidebar.item', 'navigation.sidebar.pin-action'], 'sidebarNavigationParts')
        )
      ]
    },
    {
      id: 'fnd-home',
      title: '首页与空白会话',
      section: '界面外壳',
      keywords: '首页 标记座 鲸标 工作区 Preset 占位 当前 忙碌',
      examples: [
        example(
          '首页标题与标记座',
          `${bundled} EmptyHero.tsx:100–160、HeroShell.module.css:26–119；展示主文字、预览徽和同色标记的座位。只用合成几何标识，不复刻默认鲸标或像素鲸素材。`,
          ['home.hero.title', 'home.hero.brand'],
          `<div class="fnd-hero">${renderAppHomeHeadline(
            'DeepSeek Harness',
            '预览',
            '<svg viewBox="0 0 60 48" aria-label="合成品牌标记" role="img"><path fill="currentColor" d="M30 3 56 24 30 45 4 24ZM30 14 17 24 30 34 43 24Z" fill-rule="evenodd"/></svg>'
          )}</div>`,
          'static',
          libraryMarks(['home.hero.title', 'home.hero.brand'], 'renderAppHomeHeadline')
        ),
        example(
          '工作区座位 · 占位、已选与载入路径回退',
          `${bundled} EmptyHero.tsx:38–60 和 ConversationContent.tsx:86–168；无工作区时禁用的是输入，不是工作区触发器。`,
          ['home.workspace.trigger'],
          `${segments(['未选', '已选', '载入中'], ['unset', 'set', 'loading'])}
          ${panel(
            'unset',
            renderAppHomeSeat({
              kind: 'workspace',
              label: '选择工作区',
              iconHtml: folder(),
              menuHtml: menu(item('示例工作区', 'data-select="set" aria-pressed="false"'))
            }) + homeDraft('消息输入', '选择工作区后开始', true),
            false
          )}
          ${panel(
            'set',
            renderAppHomeSeat({
              kind: 'workspace',
              label: '示例工作区',
              iconHtml: folder(true),
              menuHtml: menu(item('示例工作区 · 当前', 'aria-current="page" data-result-text="模拟：保留当前工作区。"'))
            }) + homeDraft('模拟消息输入', '输入示例消息')
          )}
          ${panel(
            'loading',
            renderAppHomeSeat({
              kind: 'workspace',
              label: 'preview',
              iconHtml: folder(true),
              menuHtml: menu(item('当前路径 · ~/demo/preview', 'data-result-text="模拟：目前使用路径名。"'))
            })
          )}${result()}`,
          'interactive',
          libraryMarks(['home.workspace.trigger'], 'renderAppHomeSeat')
        ),
        example(
          'Preset 座位 · 当前、忙碌、不可用与未挂载',
          `${bundled} AgentPresetSeat.tsx:114–140,164–217／CSS:18–55,119–144。选项未就绪不生成菜单座位；业务不可用与忙碌均禁用触发。`,
          ['home.preset.trigger'],
          `${segments(['可用', '切换中', '无选项', '未就绪'], ['ready', 'busy', 'unavailable', 'pending'])}
          ${panel(
            'ready',
            renderAppHomeSeat({
              kind: 'preset',
              label: 'Preset · 当前常规',
              menuHtml: menu(
                item('常规 · 当前', 'aria-current="page" data-result-text="模拟：保留常规。"') + item('资料整理', 'data-select="switched" aria-pressed="false"')
              )
            }),
            false
          )}
          ${panel(
            'switched',
            renderAppHomeSeat({
              kind: 'preset',
              label: 'Preset · 当前资料整理',
              menuHtml: menu(
                item('常规', 'data-select="ready" aria-pressed="false"') +
                  item('资料整理 · 当前', 'aria-current="page" data-result-text="模拟：保留资料整理。"')
              )
            })
          )}
          ${panel('busy', renderAppHomeSeat({ kind: 'preset', label: 'Preset · 正在切换' }))}${panel('unavailable', renderAppHomeSeat({ kind: 'preset', label: 'Preset · 无可选项' }))}
          ${panel('pending', `<div class="fnd-hero">${homeDraft('空白会话消息输入', '未挂载 Preset 选择器')}</div>`)}${result()}`,
          'interactive',
          libraryMarks(['home.preset.trigger'], 'renderAppHomeSeat', 'reuse')
        )
      ]
    },
    {
      id: 'fnd-workspace-tree',
      title: '工作区分组与会话行',
      section: '界面外壳',
      keywords: '展开 折叠 当前后代 嵌套 会话状态 拖拽前后 标线',
      examples: [
        example(
          '树形分组 · 展开、嵌套与当前后代',
          `${bundled} WorkspaceBrowser.tsx:480–591、Rows.tsx:281–443,471–486；展收用原生 details，点行只演示本地动作。状态点不添加此用点未生成的 error。`,
          ['workspace.group', 'workspace.session-row'],
          `<div class="fnd-tree ${appFrameParts.sidebar}"><details open><summary class="${workspaceTreeParts.group}"><strong>示例工作区</strong><span class="fnd-muted">含当前会话</span></summary>
          <div><details open><summary class="${workspaceTreeParts.group}">资料组</summary><div class="${workspaceTreeParts.session} ${workspaceTreeParts.selected}">${simulate('示例整理 · 当前', '模拟：已查看当前会话。', 'fnd-ghost')}${renderWorkspaceSessionDot('waiting')}等待确认</div>
          <div class="${workspaceTreeParts.session}">${simulate('研究草案', '模拟：打开研究草案。', 'fnd-ghost')}<span class="fnd-spinner"></span>运行中</div></details>
          <div class="${workspaceTreeParts.session}">${simulate('周报', '模拟：打开周报。', 'fnd-ghost')}${renderWorkspaceSessionDot('done')}完成</div></div></details>
          <details><summary class="${workspaceTreeParts.group}">已归档工作区</summary><div class="${workspaceTreeParts.session}">${simulate('旧笔记', '模拟：打开旧笔记。', 'fnd-ghost')}${renderWorkspaceSessionDot('idle')}空闲</div></details></div>${result()}`,
          'interactive',
          libraryMarks(['workspace.group', 'workspace.session-row'], 'workspaceTreeParts')
        ),
        example(
          '组与会话的前后落点 · 帧对照',
          `${bundled} WorkspaceBrowser.module.css:468–497、Rows.module.css:370–400；标线色为业务色。排序和分组约束由宿主负责。`,
          ['workspace.drop-mark'],
          `<div class="fnd-tree ${appFrameParts.sidebar}">${segments(['组之前', '行之后'], ['before', 'after'])}
          ${panel('before', `<div class="${workspaceTreeParts.session} ${workspaceTreeParts.dropBefore}">示例工作区</div>`, false)}
          ${panel('after', `<div class="${workspaceTreeParts.session} ${workspaceTreeParts.dropAfter}">示例会话</div>`)}</div>`,
          'interactive',
          libraryMarks(['workspace.drop-mark'], 'workspaceTreeParts')
        )
      ]
    },
    {
      id: 'fnd-workspace-picker',
      title: '工作区选择器与自绘目录浏览',
      section: '界面外壳',
      keywords: '同名 路径 面包屑 两栏 当前 重试 路径编辑',
      examples: [
        example(
          '工作区选择 · 同名后缀、忙碌与失败重选',
          `${bundled} WorkspacePicker.tsx:75–185,211–275／CSS:11–20。选择器用共享菜单外壳；以下没有目录扫描、不挂虚假的空菜单。`,
          ['workspace.picker'],
          `${segments(['可选择', '挑选中', '失败'], ['choose', 'loading', 'failed'])}
          ${panel(
            'choose',
            picker(
              '选择工作区',
              menu(
                item(`${renderWorkspacePickerName('示例', '· ~/local')} <span>当前</span>`, 'aria-current="page" data-result-text="模拟：保留当前工作区。"') +
                  item(renderWorkspacePickerName('示例', '· ~/archive'), 'data-select="selected" aria-pressed="false"')
              )
            ),
            false
          )}
          ${panel(
            'selected',
            picker(
              '示例 · ~/archive',
              menu(
                item(renderWorkspacePickerName('示例', '· ~/local'), 'data-select="choose" aria-pressed="false"') +
                  item(`${renderWorkspacePickerName('示例', '· ~/archive')} <span>当前</span>`, 'aria-current="page" data-result-text="模拟：保留刚选工作区。"')
              )
            )
          )}
          ${panel('loading', button('正在选择目录', 'disabled'))}${panel('failed', `${renderWorkspaceError('读取示例目录失败', 'picker')}${button('重新选择', 'data-select="choose" aria-pressed="false"')}`)}${result()}`,
          'interactive',
          libraryMarks(['workspace.picker'], 'renderWorkspacePickerName')
        ),
        example(
          '自绘目录 · 两栏、面包屑、地址与选择状态',
          `${bundled} DirectoryBrowser.tsx:232–250,751–891,948–968／CSS:26–76,234–357。切换仅使用合成目录，无文件访问；扫描忙提示不是进度条。`,
          ['workspace.directory-browser'],
          `${segments(['目录列表', '路径编辑', '扫描中', '读取失败'], ['tree', 'path', 'scan', 'error'])}
          ${panel('tree', directory(), false)}${panel('path', directory('path'))}${panel('scan', directory('scan'))}${panel('error', directory('error'))}${result()}`,
          'interactive',
          libraryMarks(['workspace.directory-browser'], 'directoryBrowserParts')
        )
      ]
    },
    {
      id: 'fnd-workspace-actions',
      title: '工作区操作与外部打开',
      section: '界面外壳',
      keywords: '重命名 移除 确认 窄按钮 显著 下拉 不可用 应用',
      examples: [
        example(
          '重命名与移除 · 两个业务弹层',
          `${bundled} WorkspaceDialogs.tsx:59–139、WorkspaceBrowser.module.css:575–617；重名／请求失败为独立错误行。模拟结果不修改工作区。`,
          ['workspace.dialog', ...sample(58, 59, 60)],
          `<div class="fnd-bar">${button('重命名', 'data-open="rename"')}${button('查看重名状态', 'data-open="duplicate"')}${button('移除', 'data-open="remove"')}</div>
          ${demoDialog(
            'rename',
            '重命名工作区',
            renderWorkspaceRenameInput('工作区名称', '示例工作区', 'autofocus'),
            modalAction('取消', 'outline') + modalAction('重命名', 'primary', '模拟：没有重命名实际工作区。')
          )}
          ${demoDialog(
            'duplicate',
            '重命名工作区',
            renderWorkspaceRenameInput('工作区名称', '同名工作区', 'autofocus') + renderWorkspaceError('该名称已被使用。', 'rename'),
            modalAction('取消', 'outline') + nativeButton('重命名', 'primary', 'disabled')
          )}
          ${demoDialog(
            'remove',
            '移除工作区？',
            '',
            modalAction('取消', 'outline') + modalAction('移除', 'outline', '模拟：未移除任何工作区。', '', 'fnd-use-danger-label'),
            '',
            false,
            '从列表移除示例工作区。'
          )}${result()}`,
          'interactive',
          [
            ...libraryMarks(['workspace.dialog'], 'renderWorkspaceRenameInput'),
            ...libraryMarks(
              [...sample(58), ...samplePart(59, 'modal.title', 'modal.description', 'modal.body'), ...samplePart(60, 'modal.close', 'modal.actions')],
              'renderModal',
              'reuse'
            ),
            {
              ref: samplePart(60, 'modal.warning-icon')[0],
              status: 'na',
              evidence: '随包 WorkspaceDialogs.tsx:79–139；重命名和删除都是标准 Modal。',
              reason: '删除只强调操作按钮，两个弹层都不挂警告图标。'
            }
          ]
        ),
        example(
          '在外部应用打开 · 紧凑与显著分裂按钮',
          `${bundled} OpenTargetButton.tsx:71–153／CSS:9–85；下拉有不可用行，应用图标缺失时用合成本地回退，不启动外部应用。`,
          ['navigation.open-target'],
          `<div class="fnd-compare"><div><b>紧凑</b>${openTargetExample(false)}</div>
          <div><b>显著</b>${openTargetExample(true)}</div></div><div class="fnd-bar">${button('正在载入应用', 'disabled aria-busy="true"')}</div>${result()}`,
          'interactive',
          libraryMarks(['navigation.open-target'], 'openTargetParts')
        )
      ]
    },
    {
      id: 'fnd-preset-guide',
      title: 'Preset 指南 · Headless 弹层',
      section: '界面外壳',
      keywords: '指南 SegmentedTabs 自定义结构 说明 用法',
      examples: [
        example(
          '自绘头部、两项分段与滚动正文',
          `${bundled} PresetGuideDialog.tsx:93–154／CSS:33–76,91–113,137–145。保留遮罩和卡容器，标题、关闭、主体用业务结构，不计作共享标准 Modal 头。`,
          ['preset-guide.tabs', 'preset-guide.panel', 'segmented-tabs.track', 'segmented-tabs.indicator', 'segmented-tabs.tab', ...sample(57)],
          `${button('查看 Preset 指南', 'data-open="preset-guide"')}${renderModal({
            name: 'preset-guide',
            title: 'Preset 指南',
            classes: 'fnd-guide-dialog',
            headless: `<header><h2>Preset 使用指南</h2>${close()}</header><p>说明与用法各保留自己的正文。</p>
        ${renderSegmentedTabs({
          label: '指南章节',
          options: [
            { label: '模式说明', panel: 'intro', selected: true, autofocus: true },
            { label: '使用方式', panel: 'use' }
          ]
        })}
        ${panel('intro', renderPresetGuidePanel({ label: '模式说明', content: '<h3>模式说明</h3><p>按用途设置模型与工具。</p>' }), false)}
        ${panel(
          'use',
          renderPresetGuidePanel({
            label: '使用方式',
            usage: true,
            content: '<h3>使用方式</h3><p>在空白会话选择 Preset。</p><blockquote><p><b>示例：</b>资料整理：先打开工作区，再选择整理用 Preset。</p></blockquote>'
          })
        )}`
          })}`,
          'interactive',
          [
            ...libraryMarks(['preset-guide.tabs', ...tabsRefs], 'renderSegmentedTabs', 'reuse'),
            ...libraryMarks(['preset-guide.panel'], 'renderPresetGuidePanel'),
            ...libraryMarks(sample(57), 'renderModal', 'reuse')
          ]
        )
      ]
    },
    {
      id: 'fnd-dock-tabs',
      title: 'Dockkit 页签与停靠窗格',
      section: '界面外壳',
      keywords: '活动 截断 关闭 新建 浏览器 终端 标题编辑 分隔 空窗格',
      examples: [
        example(
          '切换、关闭与新建页签 · 两个停靠窗格',
          `${bundled} 123xe 和 ${pinned} dockkit.module.css:359–457。[BrowserTitle](https://github.com/deepseek-ai/deepseek-harness/blob/9c2670d3bce5275e0d1610272958121af87787bb/packages/client/ui-sidebar-browser/src/client/view/BrowserTitle.tsx) 只画页签内地球与标题；标题来源及站点不接入。`,
          ['dock.tab-strip', 'dock.tab', 'dock.tab-close', 'dock.pane', 'dock.empty-pane', 'dock.separator', 'dock.browser-tab-title'],
          `<div class="fnd-dock-demo">${panel('file', dockPane('file'), false)}${panel('browser', dockPane('browser'))}${panel('new', dockPane('new'))}</div>`,
          'interactive',
          [
            ...libraryMarks(['dock.tab-strip', 'dock.pane', 'dock.empty-pane', 'dock.separator'], 'dockShellParts'),
            ...libraryMarks(['dock.tab'], 'renderAppDockTab'),
            ...libraryMarks(['dock.tab-close'], 'renderAppShellIconAction'),
            ...libraryMarks(['dock.browser-tab-title'], 'renderAppBrowserTitle')
          ]
        ),
        example(
          '终端页签名称编辑 · 只改本地文本',
          `${bundled} terminal.tsx:24–69,140–155 与 TerminalTitle.module.css。名称编辑是应用内页签，不是只读终端输出或 xterm。`,
          ['dock.terminal-title-editor'],
          `<div class="${dockShellParts.strip}">${renderAppDockTab({ titleHtml: '终端', active: true })}
          ${picker('编辑名称', `<label>名称 ${renderAppTerminalTitleEditor('终端名称', '终端')}</label>${simulate('保存名称', '模拟：只试用名称编辑。', 'fnd-ghost')}`)}</div>${result()}`,
          'interactive',
          libraryMarks(['dock.terminal-title-editor'], 'renderAppTerminalTitleEditor')
        )
      ]
    },
    {
      id: 'fnd-dock-float',
      title: 'Dockkit 浮窗与拖放提示',
      section: '界面外壳',
      keywords: '浮窗 返回停靠 分栏 落区 插入标记 文件',
      examples: [
        example(
          '浮窗 · 返回停靠和关闭路径',
          `${pinned} FloatLayer.tsx:324–382、dockkit.module.css:781–885；${bundled} 123xe 对照。按钮仅模拟就地停靠/关闭，角部仅绘制可见标记，不模拟手柄命中。`,
          ['dock.float-window', 'dock.float-actions'],
          `<div class="fnd-dock-demo">${button('展开浮窗示例', 'data-select="float" aria-pressed="true"')}
          ${panel(
            'float',
            `<div class="${dockShellParts.float}"><div class="${dockShellParts.strip} fnd-dock-float-head">${renderAppDockTab({ titleHtml: '浮动页签' })}
          ${shellAction('返回停靠', 'panel-right', 'dock', 'dock-float')}${shellAction('关闭浮窗', 'close', 'closed', 'dock-float')}</div>
          <p class="fnd-dock-body">应用内浮窗内容区</p><span class="${dockShellParts.floatCorner}" aria-hidden="true"></span></div>`,
            false
          )}
          ${panel('dock', `<div class="${dockShellParts.pane}"><div class="${dockShellParts.strip}">${renderAppDockTab({ titleHtml: '停靠页签', active: true })}</div><p class="fnd-dock-body">已返回停靠</p></div>`)}
          ${panel('closed', dockEmptyPane())}</div>`,
          'interactive',
          [...libraryMarks(['dock.float-window'], 'dockShellParts'), ...libraryMarks(['dock.float-actions'], 'renderAppShellIconAction', 'reuse')]
        ),
        example(
          '插入、窗格落区与拖出浮窗的视觉提示',
          `${pinned} DockSurface.tsx:237–285、dockkit.module.css:346–352,641–733；${bundled} 123xe 对照。只切换落点外观，实际拖放与右栏横向约束属于宿主。`,
          ['dock.drop-indicator'],
          `<div class="fnd-dock-demo">${segments(['页签条插入', '窗格中', '拖出浮窗'], ['insert', 'pane', 'float'])}
          ${panel('insert', `<div class="${dockShellParts.strip}">${renderAppDockTab({ titleHtml: '报告' })}<span class="${dockShellParts.insertion}" aria-label="插入标记"></span>${renderAppDockTab({ titleHtml: '文件' })}</div>`, false)}
          ${panel('pane', `<div class="fnd-dock-hints ${dockShellParts.scrim}"><p class="${dockShellParts.hint}">放到左侧</p><p class="${dockShellParts.hint} ${dockShellParts.activeHint}">放到右侧</p></div>`)}
          ${panel('float', `<div class="fnd-dock-hints ${dockShellParts.scrim}"><p class="${dockShellParts.hint} ${dockShellParts.activeHint}">脱离停靠 · 新浮窗</p></div>`)}</div>`,
          'interactive',
          libraryMarks(['dock.drop-indicator'], 'dockShellParts')
        )
      ]
    },
    {
      id: 'fnd-desktop-welcome',
      title: 'Desktop 独立欢迎文档',
      section: '独立窗口',
      keywords: '标题带 本地主题 品牌 授权等待 过期 复制 返回',
      examples: [
        example(
          '本地明暗前景、主次动作与授权状态',
          '独立 renderer：welcome.html:6–15、welcome.css:1–229,316–343、assets/window-material.css:1–11。只画应用标题带、本地染色和文字座位；不模拟系统窗口、实际授权、浏览器打开或剪贴板。',
          ['desktop-welcome.caption', 'desktop-welcome.brand', 'desktop-welcome.actions', 'desktop-welcome.auth-status'],
          `${panel(
            'welcome',
            renderDesktopWelcome({
              title: '欢迎使用 DeepSeek Harness',
              detail: '选择方式继续。',
              primary: { label: '登录账户', attributes: 'data-select="waiting" aria-pressed="false"' },
              secondary: { label: '输入访问密钥', attributes: 'data-result-text="模拟：未读取或保存任何凭据。"' }
            }),
            false
          )}
        ${panel(
          'waiting',
          `${renderDesktopWelcome({
            title: '等待授权',
            detail: '在浏览器中完成授权',
            auth: 'waiting',
            primary: { label: '正等待授权' },
            back: desktopWelcomeBack,
            copy: { label: '复制链接', attributes: 'data-result-text="模拟：没有复制实际授权链接。"' }
          })}<div data-demo-controls>${button('查看过期状态', 'data-select="expired" aria-pressed="false"', 'fnd-ghost')}</div>`
        )}
        ${panel(
          'expired',
          renderDesktopWelcome({
            title: '授权过期',
            detail: '此次授权等待已结束。',
            auth: 'expired',
            primary: { label: '重新授权', attributes: 'data-select="waiting" aria-pressed="false"' },
            back: desktopWelcomeBack
          })
        )}${result()}`,
          'interactive',
          [
            ...libraryMarks(['desktop-welcome.caption', 'desktop-welcome.actions', 'desktop-welcome.auth-status'], 'renderDesktopWelcome'),
            {
              ref: 'desktop-welcome.brand',
              status: 'gap',
              evidence: 'renderer/welcome.html:8–15；renderer/welcome.css:96–103',
              reason: '摘录证实 40px 品牌座位，未证实生成的标记与字体资产；仅保留文字占位，不把原品牌绘制标为已迁。'
            }
          ]
        )
      ]
    },
    {
      id: 'fnd-desktop-update',
      title: 'Desktop 普通更新窗口',
      section: '独立窗口',
      keywords: '技术详情 次要 关闭 忙碌 安装 renderer',
      examples: [
        example(
          '独立面板 · 常态、详情、忙碌与关闭',
          '独立 renderer：update-dialog.html:8–21、update-dialog.css:7–42、update-dialog.js:22–56。面板、粘底动作和忙碌态已证；本地设计词符原值、关闭图标原件未随摘录保留，样例用独立回退色与示意图标。不模拟系统窗框、窗口关闭及宿主焦点循环。',
          ['desktop-update.heading', 'desktop-update.details', 'desktop-update.actions', 'desktop-update.busy-indicator'],
          `${segments(['常态', '处理中'], ['idle', 'busy'])}${panel(
            'idle',
            renderDesktopUpdate({
              title: '更新可用',
              detail: '新版本已准备就绪。',
              technicalDetails: 'channel = stable\nversion = preview',
              primary: { label: '更新', attributes: 'data-select="busy" aria-pressed="false" data-result-text="模拟：未启动更新。"' },
              secondary: { label: '稍后', attributes: 'data-select="closed" aria-pressed="false"' },
              close: { label: '关闭', attributes: 'data-select="closed" aria-pressed="false"' }
            }),
            false
          )}
        ${panel(
          'busy',
          renderDesktopUpdate({
            title: '更新可用',
            detail: '更新请求正在处理。',
            busy: true,
            primary: { label: '更新' },
            secondary: { label: '稍后' },
            close: { label: '关闭' }
          })
        )}
        ${panel('closed', '<p class="fnd-muted">已关闭模拟窗口；点击「常态」重新打开。</p>')}${result()}`,
          'interactive',
          libraryMarks(['desktop-update.heading', 'desktop-update.details', 'desktop-update.actions', 'desktop-update.busy-indicator'], 'renderDesktopUpdate')
        )
      ]
    },
    {
      id: 'fnd-mandatory-update',
      title: 'Desktop 强制更新窗口',
      section: '独立窗口',
      keywords: '检查 下载 校验 安装 失败 回退 技术详情 复制地址',
      examples: [
        example(
          '检查、下载、校验与安装 · 仅下载有横条',
          '独立 renderer：mandatory-update.html:12–29、mandatory-update.js:30–81、mandatory-update.css:1–16。各阶段互斥，只有下载呈现确定型横条；本地词符原值未证，不触发更新策略。',
          ['desktop-mandatory-update.status', ...sample(33)],
          `${segments(['检查', '下载', '校验', '安装'], ['check', 'download', 'verify', 'install'])}
          ${panel('check', renderDesktopMandatoryUpdate({ ...desktopMandatoryCopy, status: '正在检查更新…' }), false)}
          ${panel('download', renderDesktopMandatoryUpdate({ ...desktopMandatoryCopy, status: '正在下载 · 60%', progress: updateProgress(60) }))}
          ${panel('verify', renderDesktopMandatoryUpdate({ ...desktopMandatoryCopy, status: '正在校验更新…' }))}
          ${panel('install', renderDesktopMandatoryUpdate({ ...desktopMandatoryCopy, status: '正在检查安装准备情况…' }))}`,
          'interactive',
          [...libraryMarks(['desktop-mandatory-update.status'], 'renderDesktopMandatoryUpdate'), ...libraryMarks(sample(33), 'renderNativeProgress', 'reuse')]
        ),
        example(
          '失败、技术详情与浏览器回退',
          '独立 renderer：mandatory-update.html:20–34、mandatory-update.js:49–91、mandatory-update.css:1–19。错误、详情、回退及只读手动地址分开；只切换样例，不打开外部网页、不复制实际地址。',
          ['desktop-mandatory-update.status', 'desktop-mandatory-update.details'],
          `${segments(['下载失败', '帮助打开失败', '复制失败'], ['failed', 'browser', 'copy'])}
          ${panel(
            'failed',
            renderDesktopMandatoryUpdate({
              ...desktopMandatoryCopy,
              error: '无法下载更新。',
              technicalDetails: 'download = simulated-failure',
              primary: { label: '重试下载', attributes: 'data-result-text="模拟：未重试真正下载。"' }
            }),
            false
          )}
          ${panel('browser', desktopMandatoryFallback(false))}${panel('copy', desktopMandatoryFallback(true))}${result()}`,
          'interactive',
          [
            ...libraryMarks(['desktop-mandatory-update.status'], 'renderDesktopMandatoryUpdate', 'reuse'),
            ...libraryMarks(['desktop-mandatory-update.details'], 'renderDesktopMandatoryUpdate')
          ]
        )
      ]
    }
  ],
  gaps: [
    { refs: foundation(36), status: 'unverified', reason: 'af3m1 有动作区样式，但没有定位到该批真实调用、动作文案和组合，不把普通通知补成带动作的通知。' },
    { refs: foundation(41), status: 'unverified', reason: '同名共享 Popover 的实现未定位；上下文用量仅证明独立业务浮层，不能替代。' },
    { refs: ['code-block.body'], status: 'unverified', reason: '已画共享文字与背景；Shiki 逐语法主题和各工具栏组合仍未对齐，不能由默认前景推出。' },
    { refs: ['shell.resize-handle'], status: 'host', reason: 'AppFrame 命中条是透明的，无独立可见着色；列宽、命中和拖拽归宿主管理。相邻可见分隔另有样例。' },
    {
      refs: ['shell.caption.surface', 'shell.mac.sidebar-material'],
      status: 'host',
      reason: '只画应用内标题带或透明填色；Windows 系统按钮、macOS 原生振动材质、交通灯不由离线 HTML 或皮肤绘制。'
    },
    { refs: ['shell.rightbar.guide'], status: 'unverified', reason: '默认罗盘与引导已画；其他贡献位没有该批正文映射。' },
    { refs: ['home.hero.brand'], status: 'unverified', reason: '静态来源证明默认标记座位与主色；可选像素鲸 canvas 的实际绘制与动态条件未核实，未仿制素材。' },
    {
      refs: ['workspace.directory-browser', 'navigation.open-target'],
      status: 'na',
      reason: '只画 DSH 自绘目录和外部打开入口；系统目录对话框及外部应用本体不适用。'
    },
    { refs: sample(33), status: 'na', reason: '独立强制更新进度从不移除 value，因此不定型不适用。' }
  ],
  styles: foundationStyles()
}

function codeLines(): string {
  return renderCodeBody(['title = preview', 'source = ./example/notes/weekly-summary/ready-for-a-long-line-of-text-and-wrap.txt'], {
    label: '可滚动的合成代码'
  })
}

function terminal(status: string, content: string, expandable = false): string {
  const running = status === '运行中'
  const output = content ? renderTerminalOutput(content, '合成的只读输出') : ''
  return renderTerminalBlock({
    cwd: '~/demo',
    command: 'preview --summary',
    runningLabel: running ? status : undefined,
    error: running ? undefined : status,
    headerHtml: renderTerminalCopyAction('复制', '模拟：未写剪贴板。'),
    outputHtml: output ? (expandable ? renderTerminalDisclosure('展开安装输出', output) : output) : '<div class="fnd-muted fnd-empty-output">没有输出</div>'
  })
}

function frame(mode: 'web' | 'rail' | 'windows' | 'windows-closed' | 'mac' | 'mac-reduced' | 'mac-closed'): string {
  const windows = mode.startsWith('windows')
  const mac = mode.startsWith('mac')
  const collapsed = mode.endsWith('-closed')
  const sidePaint = mac ? (mode === 'mac-reduced' ? appFrameParts.darwinReducedTint : appFrameParts.darwinTint) : appFrameParts.sidebar
  const divider = windows || mac ? '' : appFrameParts.sidebarDivider
  const side = collapsed
    ? ''
    : `<aside class="fnd-side ${sidePaint} ${divider}">${mode === 'rail' ? `${folder()}<span>图标轨</span>` : '<strong>会话</strong><span>示例工作区</span>'}</aside>`
  const leading =
    shellAction(collapsed ? '打开侧栏' : '收起侧栏', 'panel', mac ? 'tint' : collapsed ? 'left' : 'closed') +
    renderAppShellIconAction('新会话', shellGlyph('plus'), 'data-result-text="模拟：未创建实际会话。"')
  const header =
    windows || mode === 'mac-closed'
      ? `<div class="${windows ? `fnd-caption-band ${appFrameParts.caption}` : `fnd-leading ${appFrameParts.base}`}">${leading}</div>`
      : ''
  const center = windows ? appFrameParts.windowsCenter : mac ? appFrameParts.darwinCenter : ''
  return `<div class="fnd-shell ${windows ? appFrameParts.sidebar : mac ? 'fnd-mac' : appFrameParts.base} fnd-mode-${mode}">${header}
    <div class="fnd-columns${side ? '' : ' fnd-columns-alone'}">${side}<div class="fnd-center ${center} ${mac && !collapsed ? appFrameParts.centerDivider : ''}"><strong>会话主体</strong><p>此处仅表示应用内容区。</p></div></div></div>`
}

function directory(mode = 'tree'): string {
  const busy = mode === 'scan'
  const crumb =
    mode === 'path'
      ? `<label class="${directoryBrowserParts.address}"><span class="fnd-muted">路径</span><input value="~/demo" aria-label="目录路径" spellcheck="false"></label>`
      : `<div class="fnd-bar">${simulate('主目录', '模拟：定位到主目录。', 'fnd-ghost')} / ${simulate('demo', '模拟：定位到 demo。', 'fnd-ghost')}</div>`
  return `<div class="fnd-directory"><header>${crumb}</header><div class="fnd-directory-columns"><div>${
    mode === 'error'
      ? renderWorkspaceError('无法读取此路径。', 'directory')
      : `<div class="${directoryBrowserParts.row} ${directoryBrowserParts.selected}">${folder(true)}示例资料</div><div class="${directoryBrowserParts.row}">${folder()}示例输出</div>`
  }</div>
    <span class="${directoryBrowserParts.divider}" aria-hidden="true"></span>
    <div>${mode === 'error' ? '<p class="fnd-muted">没有目录预览</p>' : '<p>示例资料／</p><p class="fnd-muted">notes · reports</p>'}</div></div>
    <footer class="fnd-actions">${busy ? '<span class="fnd-spinner" aria-hidden="true"></span>扫描目录…' : ''}${button(
      '选择此目录',
      busy || mode === 'error' ? 'disabled' : 'data-result-text="模拟：仅选择合成目录。"',
      'fnd-primary'
    )}${mode === 'error' ? button('重试', 'data-select="tree" aria-pressed="false"') : ''}</footer></div>`
}

function openTargetExample(prominent: boolean): string {
  return `<div class="${openTargetParts.split}${prominent ? ` ${openTargetParts.prominent}` : ''} fnd-open-target">
    <button class="${openTargetParts.main}" type="button" aria-label="在文件管理器中打开" data-result-text="模拟：没有打开外部应用。">${prominent ? '在文件管理器中打开' : folder(true)}</button>
    <details><summary class="${openTargetParts.secondary}">打开方式</summary>${menu(item('文件管理器', 'data-result-text="模拟：选择文件管理器。"') + item('编辑器 · 不可用', 'disabled'))}</details></div>`
}

function dockPane(active: 'file' | 'browser' | 'new'): string {
  const tab = (label: string, key: string, next: string) =>
    renderAppDockTab({
      titleHtml: key === 'browser' ? renderAppBrowserTitle(label) : label,
      active: active === key,
      clipped: key === 'file',
      attributes: `data-select="${key}" aria-pressed="${active === key}"`,
      closeHtml: renderAppShellIconAction(`关闭${label}页签`, shellGlyph('close'), `data-select="${next}"`, 'dock-close')
    })
  return `<div class="fnd-dock-panes"><div class="${dockShellParts.pane}"><div class="${dockShellParts.strip}" aria-label="Dockkit 示意页签">
    <div class="fnd-dock-tabs">${active !== 'browser' ? tab('示例资料与很长的文件标题', 'file', 'browser') : ''}
    ${active !== 'file' ? tab('示例页面', 'browser', 'file') : ''}
    ${active === 'new' ? tab('新页签', 'new', 'file') : ''}</div>
    ${renderAppShellIconAction('新建示例页签', shellGlyph('plus'), 'data-select="new" aria-pressed="false"', 'dock-add')}</div>
    <p class="fnd-dock-body">${active === 'file' ? '本地文件窗格示意' : active === 'browser' ? '只展示浏览器页签标题，不加载站点。' : '空白示例页签'}</p></div>
    <span class="${dockShellParts.separator}" aria-hidden="true"></span>${dockEmptyPane()}</div>`
}

function desktopMandatoryFallback(copyFailed: boolean): string {
  return renderDesktopMandatoryUpdate({
    ...desktopMandatoryCopy,
    error: '更新不可用。',
    page: { label: '重新打开', attributes: 'data-result-text="模拟：未打开外部网页。"' },
    fallback: {
      message: '未能在浏览器中打开更新说明。',
      copy: { label: '复制地址', attributes: 'data-select="copy" aria-pressed="false"' },
      ...(copyFailed ? { copyError: '无法自动复制，您可手动选择示例地址。', address: { label: '示例地址', value: 'https://example.invalid/update' } } : {})
    }
  })
}

function uploadCard(image: boolean, state: 'known' | 'unknown' | 'ready' | 'failed'): string {
  const progress = state === 'known' || state === 'unknown'
  const fill = progress ? renderUploadProgress({ variant: image ? 'thumbnail' : 'file', label: '模拟上传进度', value: state === 'known' ? 60 : undefined }) : ''
  const copy = state === 'known' ? '上传中 · 60%' : state === 'unknown' ? '上传中 · 总量未知' : state === 'ready' ? '已上传' : '上传失败'
  const retry = state === 'failed' ? simulate('重试', '模拟：未发送任何文件。', 'fnd-ghost') : ''
  return image
    ? `<div class="fnd-upload-image">${artwork}${fill}</div><div class="fnd-upload-state">${copy}${retry}</div>`
    : `<div class="fnd-upload-file"><strong>示例附件.md</strong><span class="fnd-upload-state">${copy}${retry}</span>${fill}</div>`
}

function foundationStyles(): string {
  return `
  .fnd { min-width: 0; color: var(--primary); font-size: 14px; }
  .fnd, .fnd * { box-sizing: border-box; }
  .fnd [hidden] { display: none !important; }
  .fnd p { margin-block: 8px; }
  .fnd :is(h1, h2, h4, figure):not(:where(.fnd-lightbox > figure)) { margin: 0; }
  :where(.fnd :is(button, input, textarea, select)) { color: inherit; font: inherit; }
  :where(.fnd :is(button, summary):not(:disabled, [aria-disabled="true"])) { cursor: pointer; }
  :where(.fnd :is(button, a, summary, input, textarea, select, [tabindex]):focus-visible) { outline: 2px solid var(--business); outline-offset: 2px; }
  :where(.fnd :is(button, input):disabled) { cursor: not-allowed; }
  .fnd .fnd-muted, .fnd .fnd-result { color: var(--secondary); }
  .fnd .fnd-result { min-height: 1.5em; margin-block: 12px 0; font-size: 13px; }
  .fnd .fnd-error { color: var(--error); }
  .fnd .fnd-icon { width: 17px; height: 17px; flex: none; vertical-align: middle; }
  .fnd .fnd-warn { color: var(--warning); }
  .fnd .fnd-art { display: block; max-width: 100%; height: auto; }
  .fnd .fnd-stack { display: grid; justify-items: start; gap: 8px; }
  .fnd .fnd-bar, .fnd .fnd-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-block: 6px; }
  .fnd .fnd-compare { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); align-items: start; gap: 12px; }
  .fnd .fnd-compare > *, .fnd .fnd-menu-pair > * { min-width: 0; }
  .fnd .fnd-list { display: grid; gap: 4px; max-width: 34rem; }
  .fnd .fnd-list > .fnd-row { margin: 0; padding: 5px 8px; border-radius: 8px; }
  .fnd .fnd-team-row { position: relative; display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 34px;
    padding: 0 8px; border-radius: 12px; font-size: 13px; line-height: 20px; }
  .fnd .fnd-team-row > span { display: inline-flex; align-items: center; gap: 4px; min-width: 0; }
  .fnd .fnd-team-row .dsh-switch { position: static; }
  .fnd .fnd-team-row .dsh-switch:has(input:not(:disabled)) .dsh-switch-track::after { position: absolute; inset: 0; border-radius: 12px; content: ''; }
  .fnd .fnd-team-row .fnd-hint { z-index: 1; }
  .fnd .fnd-team-info { flex: none; width: 20px; height: 20px; padding: 0; color: var(--caption); }
  .fnd .fnd-team-row:has(.dsh-switch > input:focus-visible) { background: var(--hover); }
  @media (hover: hover) { .fnd .fnd-team-row:has(.dsh-switch > input:not(:disabled)):hover { background: var(--hover); } }
  .fnd .fnd-btn { display: inline-flex; align-items: center; justify-content: center; column-gap: 6px; min-height: 34px; padding: 4px 12px;
    border: 1px solid var(--edge-3); border-radius: 10px; color: var(--primary); background: var(--layer-1); text-align: start; }
  .fnd .fnd-btn:not(:disabled):hover { background: var(--hover); }
  .fnd .fnd-btn:disabled { opacity: .45; }
  .fnd .fnd-btn.fnd-primary { color: var(--on-brand); background: var(--brand); }
  .fnd .fnd-btn.fnd-primary:not(:disabled):hover { background: color-mix(in srgb, var(--brand), var(--base) 18%); }
  .fnd .fnd-btn.fnd-ghost { border-color: transparent; background: transparent; }
  .fnd .fnd-btn.fnd-danger { color: var(--error); border-color: var(--error); }
  .fnd-provider-field { inline-size: min(100%, 19rem); margin-block-start: 8px; }

  .fnd .fnd-segments { display: inline-flex; flex-wrap: wrap; gap: 2px; max-width: 100%; padding: 3px; border-radius: 12px; background: var(--hover); }
  .fnd .fnd-segments .fnd-btn { min-height: 28px; border: 0; border-radius: 8px; color: var(--secondary); background: transparent; }
  .fnd .fnd-segments .fnd-btn[aria-pressed="true"] { color: var(--primary); background: var(--layer-1); box-shadow: 0 2px 5px rgb(0 0 0 / 9%); }
  .fnd .fnd-segments .fnd-btn:not(:disabled):hover { color: var(--primary); }
  .fnd [data-panel] { margin-block: 8px; }
  .fnd .fnd-picker { position: relative; display: inline-block; min-width: 0; }
  .fnd summary { font-weight: 500; }
  .fnd .fnd-picker > summary { display: inline-flex; align-items: center; gap: 6px; width: fit-content; max-width: 100%; padding: 6px 10px; list-style: none; border: 1px solid var(--edge-3); border-radius: 10px; }
  .fnd .fnd-picker > summary::-webkit-details-marker { display: none; }
  .fnd .fnd-picker > summary::after { content: ''; width: 5px; height: 5px; margin-top: -2px; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; transform: rotate(45deg); opacity: 0.7; }
  .fnd .fnd-picker[open] > summary, .fnd .fnd-picker > summary:hover { background: var(--hover); }
  .fnd .fnd-picker > :not(summary) { position: absolute; inset-block-start: calc(100% + 4px); inset-inline-start: 0; z-index: 20; min-width: max-content; margin: 0; }
  .fnd :is(.fnd-guide, .dsh-app-nav) .fnd-picker > summary { border-color: transparent; background: transparent; color: var(--secondary); font-size: 13px; }
  .fnd :is(.fnd-guide, .dsh-app-nav) .fnd-picker[open] > summary, .fnd :is(.fnd-guide, .dsh-app-nav) .fnd-picker > summary:hover { color: var(--primary); background: var(--hover); }
  .fnd .fnd-menu { margin-block: 4px 8px; }
  .fnd .fnd-chosen:not(.fnd-menu-item) { background: var(--hover); }
  .fnd .fnd-menu-pair { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px; align-items: start; }
  .fnd .fnd-side-menu-set { position: relative; }
  .fnd .fnd-side-menu > .fnd-menu { position: absolute; inset: 0 auto auto calc(100% + 4px); width: max-content; min-width: 100%; white-space: nowrap; }
  .fnd .fnd-backing { position: relative; isolation: isolate; max-width: 22rem; padding: 2px 14px 10px 0; }
  .fnd .fnd-backing-ink { position: absolute; inset: 12px 0 4px 12px; z-index: -1; outline: 1px solid var(--edge-3); }
  .fnd dialog:modal:not(:where(.dsh-modal, .fnd-lightbox)) { overscroll-behavior: contain; }
  .fnd dialog:not(.dsh-modal, .fnd-lightbox)::backdrop { overflow: hidden; background: var(--mask, rgb(0 0 0 / 24%)); overscroll-behavior: contain; }
  .fnd .fnd-guide-dialog > header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .fnd .fnd-modal-notes { width: 100%; min-width: 0; border: 1px solid var(--edge-3); border-radius: 8px; background: var(--layer-1); }
  .fnd .fnd-actions { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
  .fnd .fnd-team-dialog { --dsh-modal-width: 440px; }
  .fnd .fnd-team-copy { min-width: 0; color: var(--secondary); font-size: 14px; line-height: 22px; overflow-wrap: anywhere; }
  .fnd .fnd-team-copy p { margin: 0; }
  .fnd .fnd-team-copy p + p { margin-top: 12px; }
  .fnd .fnd-use-danger-fill, .fnd button.fnd-use-danger-fill:hover { background: var(--error); }
  .fnd :is(.fnd-use-danger-outline, .fnd-use-danger-label) { color: var(--error); }
  .fnd .fnd-use-danger-outline { box-shadow: inset 0 0 0 .5px var(--error); }
  .fnd .fnd-upload-file, .fnd .fnd-upload-image { position: relative; overflow: hidden; width: max-content; max-width: 100%; margin: 10px 0 0;
    border: 1px solid var(--edge-3); border-radius: 12px; background: var(--layer-1); }
  .fnd .fnd-upload-file { width: min(280px, 100%); padding: 12px; }
  .fnd .fnd-upload-image svg { width: 96px; }
  .fnd .fnd-upload-state { display: block; color: var(--secondary); font-size: 12px; }
  .fnd .dsh-progress-desktop-update { margin: 12px 0 8px; }
  .fnd .fnd-tip-picker[open] .fnd-tip { display: none; }
  .fnd .fnd-sheet { min-width: 0; max-width: 23rem; margin-block: 8px; padding: 12px 16px; border-radius: 16px; background: var(--layer-1);
    box-shadow: 0 4px 16px rgb(0 0 0 / 10%); }
  .fnd .fnd-inline-media { position: relative; width: max-content; max-width: 100%; padding: 4px 8px; border: 1px solid var(--edge-3); border-radius: 99px; }
  .fnd .fnd-inline-media > .fnd-media-card { position: absolute; inset: 100% auto auto 0; z-index: 3; display: none; }
  .fnd .fnd-inline-media:focus-visible > .fnd-media-card { display: block; }
  @media (hover: hover) { .fnd .fnd-inline-media:hover > .fnd-media-card { display: block; } }
  .fnd .fnd-wide-table { max-width: 31rem; }
  .fnd .fnd-wide-table table { min-width: 36rem; }
  .fnd .shared-markdown a { color: var(--business); text-underline-offset: 3px; }
  .fnd .fnd-tool-diff > .shared-path { padding: 8px 16px; }
  .fnd .fnd-tool-diff .fnd-wrap { display: block; padding: 2px 16px; color: var(--secondary); }
  .fnd .fnd-tool-diff:has(.fnd-wrap input:checked) .shared-tool-body { white-space: pre-wrap; overflow-wrap: anywhere; }
  .fnd .fnd-tool-diff:has(.fnd-wrap input:checked) .shared-tool-body code { grid-template-columns: minmax(0, 1fr); }
  .fnd .fnd-disclosure summary { padding: 4px 16px; color: var(--secondary); font-size: 12px; }
  .fnd .fnd-empty-output { padding: 8px 16px; font-size: 12px; }
  .fnd .fnd-spinner { display: inline-block; flex: none; width: 9px; height: 9px; border-radius: 50%; vertical-align: baseline;
    border: 1.5px solid currentColor; border-inline-end-color: transparent; animation: fnd-spin .7s linear infinite; }
  @keyframes fnd-spin { to { transform: rotate(1turn); } }
  .fnd .fnd-shell { overflow: hidden; max-width: 38rem; border: 1px solid var(--edge-3); border-radius: 12px; }
  .fnd .fnd-columns { display: grid; grid-template-columns: minmax(6rem, 31%) minmax(0, 1fr); min-height: 124px; }
  .fnd .fnd-columns-alone { grid-template-columns: minmax(0, 1fr); }
  .fnd .fnd-side { display: flex; flex-direction: column; gap: 8px; padding: 12px; }
  .fnd .fnd-center { padding: 12px; }
  .fnd .fnd-mode-rail .fnd-columns { grid-template-columns: 56px minmax(0, 1fr); }
  .fnd .fnd-mode-rail .fnd-side { align-items: center; font-size: 10px; }
  .fnd .fnd-caption-band { display: flex; gap: 8px; padding: 4px 12px; }
  .fnd .fnd-leading { display: flex; flex-wrap: wrap; gap: 8px; padding: 4px 12px min(10px, 2vw) min(28%, 100px); }
  .fnd .fnd-mac { background: linear-gradient(115deg, #adc6e6, #9bacc7); }
  .specimen-dark .fnd .fnd-mac { background: linear-gradient(115deg, #263953, #364357); }
  .fnd .fnd-drawer { inset: auto auto auto 0; width: min(280px, calc(100% - 48px)); min-height: min(24rem, 88vh); margin-inline-start: 0;
    padding: 10px; border: 0; border-radius: 0 14px 14px 0; }
  .fnd .fnd-right-frame { background: var(--base); }
  .fnd .fnd-guide { display: grid; justify-items: center; gap: 10px; width: min(24rem, 100%); margin-inline: auto; padding: 20px 16px; text-align: start; }
  .fnd .fnd-guide-card { width: 100%; display: flex; align-items: center; gap: 12px; padding: 10px 14px; border-radius: 12px; }
  .fnd .fnd-guide-copy { display: grid; gap: 2px; min-width: 0; flex: 1; }
  .fnd .fnd-guide-copy strong { font-size: 13px; font-weight: 600; color: var(--primary); }
  .fnd .fnd-guide-copy small { font-size: 12px; color: var(--secondary); }
  .fnd .fnd-guide-card kbd { font: inherit; font-size: 12px; color: var(--tertiary); border: 0; background: transparent; box-shadow: none; }
  .fnd .fnd-guide-more, .fnd .fnd-nav-more { width: 100%; display: block; }
  .fnd .fnd-guide-more > summary, .fnd .fnd-nav-more > summary { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 12px; border: 0; border-radius: 10px; color: var(--secondary); }
  .fnd .fnd-guide-more > summary::after, .fnd .fnd-nav-more > summary::after { display: none; }
  .fnd .fnd-nav-more > .fnd-menu { width: 100%; }
  .fnd .fnd-ctx-card { width: 16rem; padding: 12px 14px; font-size: 12px; }
  .fnd .fnd-ctx-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
  .fnd .fnd-ctx-head span { color: var(--secondary); font-variant-numeric: tabular-nums; }
  .fnd .fnd-ctx-bar { display: flex; gap: 2px; height: 6px; border-radius: 999px; overflow: hidden; background: var(--hover); margin-bottom: 10px; }
  .fnd .fnd-ctx-rows { display: grid; gap: 6px; }
  .fnd .fnd-ctx-rows > div { display: flex; align-items: center; gap: 8px; }
  .fnd .fnd-ctx-rows > div > span:last-child { margin-inline-start: auto; color: var(--secondary); font-variant-numeric: tabular-nums; }
  .fnd .fnd-ctx-dot { width: 7px; height: 7px; border-radius: 2px; flex: none; }
  .fnd .fnd-side-preview { width: min(16rem, 100%); border-radius: 10px; }
  .fnd .fnd-side-icons { align-items: center; width: 56px; padding-inline: 4px; border-radius: 10px; }
  .fnd .fnd-nav-current-label { margin-inline-start: auto; color: var(--secondary); font-size: 12px; }
  .fnd .fnd-nav-pin-row > button:first-child { flex: 1; padding: 0; border: 0; background: transparent; text-align: start; }
  .fnd .fnd-hero { display: grid; justify-items: center; gap: 14px; width: min(32rem, 100%); padding: 16px; }
  .fnd .fnd-tree { max-width: 30rem; padding: 8px; border-radius: 10px; }
  .fnd .fnd-tree details > div { padding-inline-start: 12px; }
  .fnd .fnd-tree summary .fnd-muted { padding-inline-start: 6px; font-size: 12px; }
  .fnd .fnd-tree .dsh-app-session button { min-height: 24px; padding: 2px 5px; }
  .fnd .fnd-directory { max-width: 34rem; padding: 8px; border: 1px solid var(--edge-3); border-radius: 14px; }
  .fnd .fnd-directory-columns { display: grid; grid-template-columns: minmax(0, 1fr) .5px minmax(0, 1fr); border-block: .5px solid var(--edge-3); }
  .fnd .fnd-directory-columns > div { min-width: 0; padding: 8px; }
  .fnd .fnd-directory footer { padding-block-start: 8px; }
  .fnd .fnd-open-target { align-items: flex-start; margin-top: 6px; }
  .fnd .fnd-open-target > details { position: relative; }
  .fnd .fnd-open-target > details > .fnd-menu { position: absolute; z-index: 2; inset-inline-end: 0; width: max-content; max-width: min(16rem, 70vw); }
  .fnd .fnd-open-target:has(details[open]) { margin-bottom: 7rem; }
  .fnd dialog.fnd-guide-dialog { --dsh-modal-width: 520px; padding: 16px; overflow: auto; }
  .fnd .fnd-guide-dialog > header h2 { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }
  .fnd .fnd-dock-panes { display: grid; grid-template-columns: minmax(0, 2fr) .5px minmax(0, 1fr); }
  .fnd .fnd-dock-tabs { display: flex; align-items: center; min-width: 0; overflow: auto; }
  .fnd .fnd-dock-body { padding: 12px; font-size: 13px; }
  .fnd .fnd-dock-float-head > button:first-of-type { margin-inline-start: auto; }
  .fnd .fnd-dock-hints { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(10rem, 100%), 1fr)); gap: 8px; padding: 8px; }
  .fnd .fnd-dock-hints > p { margin: 0; }
  .fnd .fnd-desktop { max-width: 34rem; padding: 12px; border: 1px solid var(--edge-2); border-radius: 14px; color: var(--primary); background: var(--layer-1); }
  @media (prefers-reduced-motion: reduce) {
    .fnd .fnd-spinner { animation: none; }
  }
  `
}
