import type { CatalogRow } from './catalog.ts'

export interface Specimen {
  label: string
  evidence: string
  appearance: 'light' | 'dark' | 'layout'
  markup: string
}

const palette = '随包 design-platform.css（亮 177–320 行／暗 329–471 行）'
const compiled = 'Windows 随包主前端 CSS；见首批样式映射核对'
const dual = (label: string, evidence: string, markup: string): Specimen[] => [
  { label, evidence, appearance: 'light', markup },
  { label, evidence, appearance: 'dark', markup }
]

const switchShape = (on: boolean, state = ''): string =>
  `<span aria-hidden="true" class="native-switch ${on ? 'is-on' : 'is-off'} ${state}"><span></span></span>`
const figure = (label: string, shape: string): string => `<span class="sample-state">${shape}<span>${label}</span></span>`

function switchSpecimen(row: CatalogRow): Specimen[] {
  const focus = row.parts.includes('switch.focus-ring')
  const root = row.parts.includes('switch.root')
  const showBoth = focus || root || row.parts.includes('switch.thumb')
  const states = showBoth ? [false, true] : [row.details.startsWith('填色 · 开')]
  const body = states
    .map((on) =>
      figure(
        `${on ? '开启' : '关闭'}${focus ? ' · 焦点轮廓' : root && !row.parts.includes('switch.thumb') ? ' · 禁用' : ''}`,
        switchShape(on, focus ? 'is-focused' : root && !row.parts.includes('switch.thumb') ? 'is-disabled' : '')
      )
    )
    .join('')
  return dual('轨道与滑块 · 静态', `${compiled}，1ik0f；${palette}`, body)
}

function progressSpecimen(row: CatalogRow): Specimen[] {
  if (row.scope === 'Desktop 强制更新窗') {
    return dual(
      '强制更新 · 下载确定态（示例 60%）',
      'renderer/mandatory-update.css；独立窗口，不代表主页面级联',
      '<progress class="native-update" aria-label="下载进度示意" max="100" value="60"></progress>'
    )
  }
  const cssFile =
    row.scope === '上传文件卡' ? 'FileCard.module.css:142–169' : row.scope === '输入区图片缩略图' ? 'ComposerAttachments.module.css:54–81' : undefined
  if (!cssFile) return []
  return dual(
    `${row.scope} · 仅进度层`,
    `随包 ${cssFile}；${palette}`,
    `<div class="bar-states">
    ${figure('确定 · 示例 60%', '<span aria-hidden="true" class="native-upload"><span></span></span>')}
    ${figure('不定 · 35% 宽的静止帧', '<span aria-hidden="true" class="native-upload is-unknown"><span></span></span>')}
  </div>`
  )
}

function menuSpecimen(row: CatalogRow): Specimen[] {
  const scope = `${compiled}，70kcw／1w4el；${palette}`
  if (row.parts.includes('menu.backing')) {
    return dual('Darwin · 背板取色，不模拟系统材质', scope, '<span class="native-backing">仅 Darwin：背板读取应用基底色</span>')
  }
  const item = (text: string, cls = '') => `<li class="native-menu-item ${cls}">${text}</li>`
  const rows = row.parts.includes('menu.item')
    ? [
        item('常态'),
        item('悬停', 'is-highlighted'),
        item('键盘焦点', 'is-highlighted'),
        item('选中 · 填色', 'is-highlighted'),
        item('当前 · 文字标注'),
        item('禁用', 'is-disabled')
      ]
    : row.parts.includes('menu.selection-mark')
      ? [item('✓ 已选'), item('动作<kbd class="native-shortcut">⇧ K</kbd>')]
      : [item('常规菜单项'), item('另一项')]
  return dual(
    '菜单卡、材质与行的局部标本',
    scope,
    `<div class="native-menu"><div aria-hidden="true" class="native-menu-material"></div><ul>${rows.join('')}</ul>${row.parts.includes('menu.footer') ? '<div class="native-menu-footer">固定操作区</div>' : ''}</div>`
  )
}

function modalSpecimen(row: CatalogRow): Specimen[] {
  // Headless 不造一套默认内容，风险确认行仍以其专有证据为准。
  if (row.parts.includes('risk-confirmation.acknowledgement')) return []
  const panels = [false, true]
    .map(
      (warn) => `<div class="native-overlay"><div class="native-modal">
      <div class="native-modal-title">${warn ? '<span class="native-warning">⚠</span> 警告标题' : '普通标题'}</div>
      <p>说明文字</p></div></div>`
    )
    .join('')
  const headless =
    row.parts.includes('modal.panel') || row.parts.includes('modal.scrim')
      ? '<div class="native-overlay native-headless" aria-hidden="true"></div><p>Headless：保留共享遮罩；标准卡、标题、说明不在此分支。未模拟业务正文。</p>'
      : ''
  return dual('标准／警告 · 遮罩、卡面和标题', `${compiled}，1ytzq；${palette}`, panels + headless)
}

export const comparisonTitles = {
  'compare-fields': '通用输入与设置字段',
  'compare-confirmations': '风险确认、普通审批与插件卸载'
} as const

type ComparisonId = keyof typeof comparisonTitles

/** 行只关联自己所在分册的对照，不因重名继承别处的标本。 */
export function getComparison(row: CatalogRow): ComparisonId | undefined {
  const file = row.sourcePath.split('/').at(-1)
  if (file === '版本清单共用基元与外壳.md' && row.parts.includes('input.frame')) return 'compare-fields'
  if (file === '组件样式清单样板.md' && row.parts.includes('risk-confirmation.acknowledgement')) return 'compare-confirmations'
  if (
    file === '版本清单会话与右栏.md' &&
    row.parts.some((part) => ['conversation.approval.banner', 'conversation.approval.detail', 'conversation.approval.actions'].includes(part))
  )
    return 'compare-confirmations'
  if (file === '版本清单设置与扩展.md') {
    if (row.parts.some((part) => part.startsWith('settings.field.'))) return 'compare-fields'
    if (row.parts.includes('plugins.uninstall.confirmation')) return 'compare-confirmations'
  }
  return undefined
}

const settingStates = [
  ['normal', '文本 · 常态', '示例文本'],
  ['focused', '文本 · 焦点边', '示例文本'],
  ['invalid', '文本 · 无效边及独立错误字', '示例格式错误'],
  ['disabled', '文本 · 禁用', '示例文本']
] as const

function fields(appearance: 'light' | 'dark'): string {
  const genericId = `generic-${appearance}`
  return `<div class="comparison-grid">
    <div><h4>通用 Input · 32px</h4><label for="${genericId}">文本 · 常态</label>
      <span class="native-input"><input id="${genericId}" readonly tabindex="-1" value="示例文本"></span>
      ${figure('内部有焦点 · 静态', '<span class="native-input is-focused" aria-hidden="true">示例文本</span>')}
      <small>外框底：bg-layer-1。用途：共享输入基元。</small></div>
    <div><h4>原生设置字段 · 34px</h4>${settingStates
      .map(([state, label, value]) => {
        const id = `setting-${appearance}-${state}`
        const invalid = state === 'invalid' ? ` aria-invalid="true" aria-describedby="${id}-error"` : ''
        return `<div class="native-setting-row"><label for="${id}">${label}</label>
      <input class="native-setting is-${state}" id="${id}" value="${value}"${invalid} ${state === 'disabled' ? 'disabled' : 'readonly tabindex="-1"'}>
      ${invalid ? `<p class="native-setting-error" id="${id}-error">示例错误：请检查格式。</p>` : ''}</div>`
      })
      .join('')}<div class="native-setting-row"><div class="native-setting-head">字段帮助 <span>重置</span></div>
      <p class="native-setting-help">帮助已展开：这是示例说明。</p></div>
      <small>输入底：bg-layer-3。密码字段同组，但未将文本无效边外推给密码。</small></div>
  </div>`
}

const decisionActions = (secondary: string, primary: string, style = ''): string => `<div class="native-decision-actions">
  <span class="native-primary native-outline">${secondary}</span><span class="native-primary ${style}">${primary}</span></div>`

function confirmations(): string {
  return `<div class="comparison-grid">
    <div><h4>风险确认 · 警告 Modal</h4>${[false, true]
      .map(
        (checked) => `<div class="native-overlay"><div class="native-modal native-risk">
      <div class="native-modal-title"><span class="native-warning" aria-hidden="true">⚠</span> 停止共享</div>
      <div class="native-risk-content">继续后，观看者将无法访问此分享。
      <div class="native-risk-check"><span aria-hidden="true">${checked ? '☑' : '☐'}</span> ${checked ? '已勾选' : '未勾选'} · 确认已了解后果</div></div>
      ${decisionActions('取消', checked ? '确认' : '确认（不可用）', checked ? '' : 'is-disabled')}</div></div>`
      )
      .join('')}
      <small>勾形是状态标记，不是浏览器像素；业务锁定还会禁用勾选和确认，不联动取消或关闭。</small></div>
    <div><h4>普通审批 · 会话输入区</h4><div class="native-approval"><div class="native-approval-strip">等待审批</div>
      <div class="native-approval-body">允许这次工具调用？</div>${decisionActions('拒绝', '允许一次')}</div>
      <small>无 Modal 遮罩、无确认勾选；发送中锁操作并改变状态点，未画该过程，不加独立失败行。</small></div>
    <div><h4>插件卸载 · 标准 Modal</h4><div class="native-overlay"><div class="native-modal">
      <div class="native-modal-title">卸载示例插件？</div><p>这是卸载说明示例。</p>${decisionActions('取消', '卸载', 'native-danger')}
      </div></div><small>危险主按钮的常态与宿主悬停均读错误色；无勾选门槛，不补未证的忙碌或失败态。</small></div>
  </div>`
}

/** 操作只是文字外观，不创建可激活的按钮、真实模态、焦点陷阱或业务请求。 */
export function getComparisonSpecimens(id: ComparisonId): readonly Specimen[] {
  if (id === 'compare-confirmations')
    return dual(
      '常态与已证状态 · 静态',
      `风险确认：主包 1cz0t／1ytzq；普通审批：随包 ApprovalCard.tsx:54–87、ApprovalPanel.module.css:8–46,163–175；卸载：随包 PluginManagerPage.tsx:1535–1557 与 CSS:1404–1407。${palette}。`,
      confirmations()
    )
  return (['light', 'dark'] as const).map((appearance) => ({
    appearance,
    label: '边线、焦点、禁用与独立错误字',
    evidence: `Windows 随包主包：通用 Input 14sgc；原生设置字段 181ew，同组 JS 与 CSS。${palette}。`,
    markup: fields(appearance)
  }))
}

/** 只从同一分册、同一用点取标本；重复的候选名不能共享映射。 */
export function getSpecimens(row: CatalogRow): readonly Specimen[] {
  if (row.sourcePath.endsWith('/组件样式清单样板.md')) {
    if (row.section === 'Switch') return switchSpecimen(row)
    if (row.section === '横向进度条') return progressSpecimen(row)
    if (row.section === '共享菜单') return menuSpecimen(row)
    if (row.section.startsWith('共享 Modal')) return modalSpecimen(row)
  }
  if (row.sourcePath.endsWith('/版本清单共用基元与外壳.md')) {
    const source = `随包主前端 CSS（共用基元与外壳映射核对）；${palette}`
    if (row.parts.includes('input.frame'))
      return dual(
        'Input 外框 · 32px，普通／内部有焦点',
        `${source}，14sgc`,
        `${figure('常态', '<span class="native-input">输入文本</span>')}${figure('内部有焦点', '<span class="native-input is-focused">输入文本</span>')}`
      )
    if (row.parts.includes('button.surface'))
      return dual(
        '主按钮 · 常态、禁用（只展示填色与整体弱化）',
        `${source}，1ulci`,
        `${figure('常态', '<span class="native-primary">确认</span>')}${figure('禁用', '<span class="native-primary is-disabled">确认</span>')}`
      )
  }
  if (row.parts.includes('extension.web-search.provider'))
    return [
      {
        label: '官方 rc.5 · 搜索自动选择',
        evidence: '官方 9c2670d…，WebSearchCard.tsx:69–83、locales.ts:81–93；仅内容对照，不是随包标本',
        appearance: 'layout',
        markup:
          '<p>自动选择</p><p>跟随当前会话的模型：DeepSeek 模型使用 DeepSeek 服务端搜索，搜索不按次收费；其他模型使用 DeepSeek Search API。</p><p><a href="https://api-docs.deepseek.com/zh-cn/guides/search" target="_blank" rel="noopener noreferrer">网页搜索与获取指南（外部，新标签页）</a></p>'
      }
    ]
  return []
}

const shell = (variant: 'expanded' | 'rail' | 'hidden' | 'drawer' | 'right' | 'right-full'): string => {
  const left = { expanded: '展开左栏', rail: '图标轨', hidden: '', drawer: '左栏抽屉', right: '左栏', 'right-full': '' }[variant]
  const right = variant === 'right' || variant === 'right-full'
  return `<div class="layout-diagram layout-${variant}">${left ? `<span class="layout-left">${left}</span>` : ''}${variant === 'right-full' ? '' : '<span class="layout-main">中心区</span>'}${right ? '<span class="layout-right">右栏面板</span>' : ''}</div>`
}

/** 源码分支图不是设备截图，比例不参与 DSH 实际布局。 */
export function getLayouts(): readonly Specimen[] {
  const layout = (label: string, evidence: string, variants: string[]): Specimen => ({ label, evidence, appearance: 'layout', markup: variants.join('') })
  const mobile =
    '共用 Web 分支：左栏收起时保留打开入口，展开为覆盖中心区的抽屉，有遮罩和关闭入口。空间不足撤掉普通右栏轨；不推定面板在各移动场景可达。未实测安全区、触控、软键盘与焦点。'
  return [
    layout(
      'Windows Desktop',
      '左栏展开默认 280px；有标题带标记时折叠为 0、无 Web 抽屉。带右栏时普通轨保留中心最低 400px（空间不足另走分支）；面板全屏仍避让窗口控件。',
      [shell('expanded'), shell('hidden'), shell('right'), shell('right-full')]
    ),
    layout('macOS Desktop', '非抽屉左栏有宿主半透明材质；本图不模拟。非抽屉折叠为 0；折叠后顶部左侧避让：非系统全屏 160px，系统全屏 84px。', [
      shell('expanded'),
      shell('hidden'),
      shell('right'),
      shell('right-full')
    ]),
    layout(
      '桌面 Web（含 Linux 浏览器）',
      '小于 1024px 的折叠与小于 768px 的抽屉分列；图标轨 56px。左栏拖宽 264–420px；右栏偏好 45%、最小 300px、上限 70%，空间不足撤掉普通轨。',
      [shell('expanded'), shell('rail'), shell('drawer'), shell('right')]
    ),
    layout('移动 H5 · iOS Safari', mobile, [shell('hidden'), shell('drawer')]),
    layout('移动 H5 · Android Chrome', mobile, [shell('hidden'), shell('drawer')]),
    layout('Linux Desktop', '该版无官方 Linux Desktop 发行基线；不适用。', [])
  ]
}
