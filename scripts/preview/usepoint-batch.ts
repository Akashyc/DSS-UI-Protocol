export const usepointPanels = [
  {
    id: 'usepoint-settings-shell',
    label: '设置壳：遮罩、当前导航与窄窗横排',
    evidence:
      'Windows 随包 TSX/CSS：SettingsRoot.tsx:57–113、CSS:65–122,139–251,253–327。窄窗是无 Windows 标题栏且非 macOS 的 <768px 分支；两段是局部示意，不模拟满视口、顶带避让、初焦或分区正文。',
    markup: `<div class="batch-usepoint">
      <div class="up-scrim"><div class="up-settings">
        <span class="up-settings-title">设置</span><span class="up-settings-close" aria-label="关闭">×</span>
        <div class="up-settings-nav"><span>通用</span><span aria-current="true">模型</span><span>插件</span></div>
        <div class="up-settings-content">模型设置</div>
      </div></div>
      <div class="up-caption">窄窗横向导航 · 局部</div>
      <div class="up-settings up-settings-narrow">
        <span class="up-settings-title">设置</span><span class="up-settings-close" aria-label="关闭">×</span>
        <div class="up-settings-nav"><span>通用</span><span aria-current="true">模型</span><span>插件</span></div>
      </div>
    </div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['settings.shell.scrim', 'settings.shell.panel', 'settings.shell.navigation', 'settings.shell.header'] }]
  },
  {
    id: 'usepoint-settings-models',
    label: '模型设置：提供方状态、凭据与候选搜索',
    evidence:
      'Windows 随包 TSX/CSS：ModelsSection.tsx:413–503,568–675、ApiKeyInput.tsx:24–64、ProviderEditor.tsx:480–518、ModelListEditor.tsx:336–453；ModelsSection.module.css:48–124,808–905,924–1003。各局部独立；掩码是合成占位，错误是独立文字而非红边。不画原生展开/勾选、验证、排序或引导组合。',
    markup: `<div class="batch-usepoint">
      <div class="up-caption">提供方状态</div>
      <ul class="up-provider-list">
        <li><span class="up-provider-dot up-good" aria-hidden="true"></span>示例提供方 A <span class="up-secondary">已配置</span></li>
        <li><span class="up-provider-dot up-error" aria-hidden="true"></span>示例提供方 B <span class="up-secondary">缺少凭据</span></li>
      </ul>
      <div class="up-caption">已保存掩码 · 独立片段</div><div class="up-field">••••••••</div>
      <div class="up-caption">凭据校验 · 独立片段</div><div class="up-field">示例输入</div><div class="up-model-error">凭据校验失败</div>
      <div class="up-caption">候选搜索 · 独立片段</div><div class="up-field">示例模型</div><div class="up-secondary">没有匹配的模型</div>
      <div class="up-caption">目录选择 · 仅闭合框</div><div class="up-field up-catalog-select">示例目录项</div>
    </div>`,
    refs: [
      {
        file: '版本清单设置与扩展.md',
        parts: [
          'settings.models.provider-list',
          'settings.models.provider-status',
          'settings.models.catalog-select',
          'settings.models.candidates-search',
          'settings.models.credential-value',
          'settings.models.credential-validation'
        ]
      }
    ]
  },
  {
    id: 'usepoint-plugin-inventory',
    label: '插件设置：只读库存的搜索与展开卡边',
    evidence:
      'Windows 随包 TSX/CSS：PluginInventorySettingsTab.tsx:427–576、CSS:53–86,101–144；base.css:32–33 给出设置卡底/边默认转接。只画搜索与常态/展开卡头，不模拟贡献配置正文、同步、发现续页或 Cordis 动态库存。',
    markup: `<div class="batch-usepoint">
      <div class="up-inventory-search">⌕　搜索插件</div>
      <div class="up-inventory-card"><div>示例插件 A</div></div>
      <div class="up-inventory-card up-inventory-open"><div>示例插件 B <span class="up-secondary">· 展开</span></div></div>
    </div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['plugins.inventory.list'] }]
  },
  {
    id: 'usepoint-plugin-discover-notice',
    label: '插件发现：不兼容提示的图标与文字',
    evidence:
      'Windows 随包 TSX/CSS：DiscoverSection.tsx:253–263、DiscoverSection.module.css:78–95；图标取 warn-primary、字取 label-secondary、底取内部 warn-tertiary。仅显示不兼容说明，不模拟安装、例外、来源管理或续页。',
    markup: `<div class="batch-usepoint"><div class="up-discover-notice">
      <span aria-hidden="true">⚠</span><span>此示例插件版本与当前运行时不兼容。</span>
    </div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['plugins.discover.card-status'] }]
  },
  {
    id: 'usepoint-schedule-date',
    label: '定时任务日期：今日、已选和焦点各一格',
    evidence:
      'Windows 随包 TSX/CSS：PickerPopover.module.css:3–34、DatePicker.tsx:185–227、CSS:2–107；合成星期首行。今日 0.5px 细环与选中填色不同，焦点帧只画 business 回退色。不模拟切月、选日关闭、Esc、portal 定位与实际级联。',
    markup: `<div class="batch-usepoint">
      <div class="up-picker up-calendar" aria-label="合成日历局部">
        <div class="up-calendar-head"><span aria-hidden="true">‹</span><span>2026 年 6 月</span><span aria-hidden="true">›</span></div>
        <div class="up-calendar-row up-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div>
        <div class="up-calendar-row up-days">
          <span>1</span><span class="up-day-today" aria-current="date">2</span>
          <span class="up-picked" aria-label="3 日，已选">3</span><span class="up-focus" aria-label="4 日，焦点样式">4</span><span>5</span><span>6</span><span>7</span>
        </div>
      </div>
      <div class="up-caption">2 今日细环 · 3 已选 · 4 焦点样式</div>
    </div>`,
    refs: [
      {
        file: '版本清单设置与扩展.md',
        parts: ['schedule.picker.surface', 'schedule.picker.calendar-grid', 'schedule.picker.calendar-today', 'schedule.picker.calendar-selected']
      }
    ]
  },
  {
    id: 'usepoint-schedule-time',
    label: '定时任务时间：时／分／秒局部',
    evidence:
      'Windows 随包 TSX/CSS：PickerPopover.module.css:3–34、ClockPicker.tsx:187–217、CSS:2–59。仅单次规则的三列局部和已选、常态；每日省去秒列，不另造业务流程。非原生 time，不模拟滚动定位、选时保留、时区或触发。',
    markup: `<div class="batch-usepoint">
      <div class="up-picker up-clock">
        <div class="up-clock-column" aria-label="时"><span>08</span><span class="up-picked" aria-label="09 时，已选">09</span><span>10</span></div>
        <div class="up-clock-column" aria-label="分"><span>29</span><span class="up-picked" aria-label="30 分，已选">30</span><span>31</span></div>
        <div class="up-clock-column" aria-label="秒"><span>14</span><span class="up-picked" aria-label="15 秒，已选">15</span><span>16</span></div>
      </div>
      <div class="up-caption">左至右：时、分、秒（单次规则）</div>
    </div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['schedule.picker.surface', 'schedule.picker.clock-columns', 'schedule.picker.clock-option'] }]
  },
  {
    id: 'usepoint-delivery',
    label: '回合尾：变更计数与声明文件轨',
    evidence:
      'Windows 随包 TSX/CSS：ChangedFiles.tsx:37–119、CSS:2–42；Deliverables.tsx:69–126、PresentedFileCard.tsx、Deliverables.module.css:2–25。变更列表底为 bg-layer-1，声明文件卡为内部 card-fill；只画文件与增删数，不画原生打开、悬停预览、折叠或 Present 工具展开。',
    markup: `<div class="batch-usepoint">
      <div class="up-caption">变更卡 · 列表局部</div>
      <div class="up-changes">
        <div class="up-change-title">2 个变更文件</div>
        <div class="up-change-row"><span>示例／记录.md</span><span><span class="up-good">+2</span> <span class="up-error">−1</span></span></div>
        <div class="up-change-row"><span>示例／摘要.md</span><span class="up-good">+3</span></div>
      </div>
      <div class="up-caption">声明文件轨 · 单文件</div>
      <div class="up-delivered"><span class="up-file-tile" aria-hidden="true">▤</span><span>示例交付.md</span></div>
    </div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['review.changed-files.card', 'review.deliverables.rail'] }]
  },
  {
    id: 'usepoint-file-review',
    label: '文件审阅：顶栏读数与 FileDiff 统一正文',
    evidence:
      'Windows 随包 TSX/CSS：ReviewTab.tsx:55–155、CSS:5–27；FileDiff.tsx 的 unified 分支及 CSS:2–29，design-platform.css:281–286,433–438。增删计数用共享成功/错误；正文仅沟槽、符号与标线走专用颜色，正文不涂工具 DiffBlock 的状态色。不画双栏切换、加载、外开或高亮。',
    markup: `<div class="batch-usepoint">
      <div class="up-reviewbar"><span>示例／记录.md <span aria-hidden="true">⌄</span></span><span class="up-good">+1</span><span class="up-error">−1</span></div>
      <div class="up-diff" aria-label="合成统一差异正文">
        <div class="up-diff-row up-diff-context"><span>3</span><span>3</span><span></span><code>标题</code></div>
        <div class="up-diff-row up-diff-deleted"><span>4</span><span></span><span>−</span><code>旧版摘要</code></div>
        <div class="up-diff-row up-diff-added"><span></span><span>4</span><span>+</span><code>新版摘要</code></div>
      </div>
    </div>`,
    refs: [
      { file: '版本清单会话与右栏.md', parts: ['review.toolbar.file-selector', 'review.file-diff.layout', 'review.file-diff.gutter', 'review.file-diff.rows'] }
    ]
  },
  {
    id: 'usepoint-trajectory-ledger',
    label: '轨迹账本：选中边线与错误标记',
    evidence:
      'Windows 随包 TSX/CSS：TrajectoryTable.tsx:2600–2997 账本分支、CSS:270–395。只示意选中左轨与请求错误标记；内部轨色不是公开 brand-primary。未画实时开关、账本无匹配或分页错误，不模拟同步。',
    markup: `<div class="batch-usepoint"><div class="up-ledger">
      <div class="up-ledger-row up-ledger-selected">模型响应 <span class="up-secondary">· 已选事件</span></div>
      <div class="up-ledger-row"><span class="up-request-error" aria-hidden="true"></span>请求失败</div>
    </div></div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['trajectory.ledger.grouping', 'trajectory.ledger.event-row'] }]
  },
  {
    id: 'usepoint-trajectory-inspector',
    label: '轨迹检查器：仅面板底与头沿',
    evidence: 'Windows 随包 TSX/CSS：TrajectoryTable.tsx:2998–3270、CSS:888–982。只画检查器底、头部分隔及关闭字色；调宽命中条透明，详情分派及交互留白。',
    markup: `<div class="batch-usepoint"><div class="up-inspector">
      <div class="up-inspector-head"><span>模型响应</span><span class="up-secondary" aria-label="关闭">×</span></div>
    </div></div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['trajectory.inspector.panel'] }]
  },
  {
    id: 'usepoint-trajectory-timeline',
    label: '轨迹时间线：泳道、错误块与选区',
    evidence:
      'Windows 随包 TSX/CSS：TrajectoryTimeline.tsx 的事件/选区分支、CSS:1–111,120–329。样本块的位置和宽度为合成，仅示意三泳道、回合边界、错误色、选区边和区外弱化；不代表真实时长、事件联动或拖选。',
    markup: `<div class="batch-usepoint">
      <div class="up-timeline" role="img" aria-label="三条轨迹泳道，右段选区内有一个错误事件，选区外事件已弱化">
        <div class="up-time-lane"><i class="up-time-user"></i></div>
        <div class="up-time-lane"><i class="up-time-context"></i></div>
        <div class="up-time-lane"><i class="up-time-error"></i></div>
        <span class="up-time-boundary"></span><span class="up-time-selection"></span>
      </div>
      <div class="up-caption">输入／模型／工具泳道 · 合成位置</div>
    </div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['trajectory.timeline.lanes', 'trajectory.timeline.event-block', 'trajectory.timeline.selection'] }]
  },
  {
    id: 'usepoint-desktop-welcome',
    label: 'Desktop 独立欢迎：本地主次前景与操作',
    evidence:
      '独立 Windows renderer：welcome.html:8–15、welcome.css:4–37,59–77,141–189。按本地 prefers-color-scheme 色值显示，主填色读本地主前景。无窗底材质、拖拽、品牌素材、系统按钮或授权过程；不是应用内欢迎。',
    markup: `<div class="batch-usepoint"><div class="up-welcome">
      <div>欢迎使用</div><p>开始前，请选择一种方式继续。</p>
      <div class="up-welcome-actions"><span>主要操作</span><span>次要操作</span></div>
    </div></div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['desktop-welcome.actions'] }]
  },
  {
    id: 'usepoint-desktop-update',
    label: 'Desktop 普通更新：本地面板与粘底操作区',
    evidence:
      '独立 Windows renderer：update-dialog.html:8–22、CSS:7–27,39–42、JS:22–56。面板/动作区为本地 bg-layer-1，只有暗色内描边；仅常态，不画忙碌、关闭功能或安装结果，不存在借用强更横条的状态。',
    markup: `<div class="batch-usepoint"><div class="up-scrim"><div class="up-update">
      <div class="up-update-heading"><span>发现新版本</span><span aria-label="关闭">×</span></div>
      <div>已准备好安装示例更新。</div>
      <div class="up-update-actions"><span>安装并重启</span><span>稍后</span></div>
    </div></div></div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['desktop-update.heading', 'desktop-update.actions'] }]
  },
  {
    id: 'usepoint-desktop-mandatory-copy',
    label: 'Desktop 强制更新：只补检查与错误文字',
    evidence:
      '独立 Windows renderer：mandatory-update.html:14–23、CSS:1–3、JS:29–71。次级检查文案与错误字是独立局部，不组合为同一阶段；不重画已有下载确定横条，不造不定条、技术详情、回退或安装状态组合。',
    markup: `<div class="batch-usepoint">
      <div class="up-update up-mandatory"><div class="up-status-copy">正在检查更新…</div></div>
      <div class="up-update up-mandatory"><div class="up-error">下载更新失败。</div></div>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['desktop-mandatory-update.status'] }]
  },
  {
    id: 'usepoint-experiment-forge',
    label: '实验 Forge：已阅弧与独立读数',
    evidence:
      'Windows 随包 TSX/CSS：Forge ReviewControls.tsx:162–189、CSS:121–162、ChangesTab.tsx:1173–1248。14px SVG 轨用 border-l3，弧用 success；总数为零不挂，不是工作树步骤、下载条或执行结果。',
    markup: `<div class="batch-usepoint"><div class="up-forge-progress">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <circle class="up-forge-track" cx="7" cy="7" r="5.5"/><circle class="up-forge-arc" cx="7" cy="7" r="5.5" pathLength="1" stroke-dasharray="0.6 1"/>
      </svg>
      <span>已阅 3 / 5 个文件</span>
    </div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.forge.review-ring', 'experiment.forge.review-count'] }]
  },
  {
    id: 'usepoint-experiment-voice-download',
    label: '实验语音：模型下载读数与挂载留白',
    evidence:
      'Windows 随包 TSX/CSS：PreparationCard.tsx:22–31,90–105、VoiceInput.module.css:20–21。总量已知才挂确定型原生 progress；总量未知不挂。仅画读数，不画进度条平台轨道、填充或推定未知不定态。',
    markup: `<div class="batch-usepoint"><div class="up-voice-metric">12.0 / 20.0 MB · 60%</div><div class="up-caption">总量已知 · 此处留白原生 progress</div>
      <div class="up-voice-metric">12.0 MB</div><div class="up-caption">总量未知 · 不挂 progress</div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.voice.download-readout'] }]
  },
  {
    id: 'usepoint-experiment-import',
    label: '实验会话导入：完成摘要与读取态边界',
    evidence:
      'Windows 随包 TSX/CSS：ImportSessions.tsx:126–141,230–254、CSS:146–166。只画摘要，Host 读取阶段挂无 value 的原生 progress（异于语音未知总量不挂）；不画原生进度和文件选择，不执行迁移。',
    markup: `<div class="batch-usepoint"><div class="up-import-summary"><div>已导入 3 个会话到示例工作区</div><div>已跳过 1 个会话</div></div>
      <div class="up-caption">另一个阶段：读取时原生 progress 无 value，平台像素留白。</div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.import.result-summary'] }]
  },
  {
    id: 'usepoint-experiment-liveshare',
    label: '实验 Liveshare：观看页自己的横幅',
    evidence:
      'Windows 随包 DOM/CSS：viewer-status-banner.ts:32–67,87–151、CSS:4–8。只取连接状态文案、边底字；就绪隐藏。CSS 已加载时才有系统颜色回退，不模拟观看页主题传播、真实连接或所有者界面。',
    markup: `<div class="batch-usepoint"><div class="up-viewer-banner">正在连接到共享会话…</div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.liveshare.viewer-banner'] }]
  },
  {
    id: 'usepoint-experiment-inspector',
    label: '实验 Inspector / Session Inspector：底栏与日志局部',
    evidence:
      'Windows 随包 TSX/CSS：Inspector bottom/page.tsx:28–50、CSS:1–26；Session Inspector InspectorTable.tsx:280–319、inspector.module.css:15–37,79–91。两处不是同一面板；仅取底栏标题与顶边、日志表头与选中行。不画 DevTools iframe、实际日志、详情联动。',
    markup: `<div class="batch-usepoint">
      <div class="up-devtools-head">Node.js Inspector</div>
      <div class="up-caption">Session Inspector · 日志列节选</div>
      <table class="up-session-log"><thead><tr><th scope="col">ID</th><th scope="col">类型</th></tr></thead>
        <tbody><tr><td>18</td><td>示例事件 · 已选</td></tr></tbody></table>
    </div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.inspector.bottom-shell', 'experiment.session-inspector.log-view'] }]
  },
  {
    id: 'usepoint-experiment-stats',
    label: '实验 Statistics：独立空表反馈',
    evidence:
      'Windows 随包 TSX/CSS：StatsView.tsx:207–227、stats.module.css:32–35。只画空表次文；无回合不挂旧页区，不作轨迹账本无匹配、统计结果或分页错误示意。',
    markup: `<div class="batch-usepoint"><div class="up-stats-empty">暂无会话统计</div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.stats.table-feedback'] }]
  },
  {
    id: 'usepoint-experiment-translation',
    label: '实验推理翻译：失败回原文的文字',
    evidence:
      'Windows 随包 TSX/CSS：TranslationBody.tsx:48–59、Translation.module.css:1–10。失败提示取主前景，不是错误红；只取文字，不画忙碌动画、正文、切换或重试行为。',
    markup: `<div class="batch-usepoint"><div class="up-translation">翻译失败，显示原文。</div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.translation.feedback'] }]
  },
  {
    id: 'usepoint-experiment-cua',
    label: '实验 CUA：应用内权限说明与应用标记',
    evidence:
      'Windows 随包 TSX/CSS 的 macOS Host 分支：PermissionPanel.tsx:104–115,170–211、CSS:3–9,23–33。仅应用内卡边与前景，不模拟原生系统权限面板、应用图标、审批或认定 Windows 可达。',
    markup: `<div class="batch-usepoint"><div class="up-cua-row">
      <strong>辅助功能</strong><div class="up-secondary">检查 <span class="up-cua-app">示例应用</span> 的辅助功能权限。</div>
    </div></div>`,
    refs: [{ file: '版本清单设置与扩展.md', parts: ['experiment.cua.permission-rows'] }]
  },
  {
    id: 'usepoint-experiment-recommendations',
    label: '实验推荐：Action Card、创建输入与插件反馈',
    evidence:
      'Windows 随包 TSX/CSS：Action Card Card.tsx:98–146、CSS:1–7；创建推荐 Card.tsx:133–142、CSS:17–28；插件推荐 Card.tsx:111–141、CSS:1–13。三个独立局部，不模拟挂载、业务动作、生成页面或启用结果。',
    markup: `<div class="batch-usepoint">
      <div class="up-action-card"><strong>示例提议</strong><div>将本回合整理成一段摘要。</div></div>
      <div class="up-creation"><div class="up-secondary">自定义位置</div><div class="up-creation-field">示例工作区的侧栏</div></div>
      <div class="up-plugin-recommend"><div>插件推荐 · 官方</div><p>无法读取插件目录</p></div>
    </div>`,
    refs: [
      {
        file: '版本清单设置与扩展.md',
        parts: ['experiment.action-card.description', 'experiment.creation.location-input', 'experiment.plugin-recommendation.catalog-feedback']
      }
    ]
  }
] as const

export const usepointStyles = `
/* 随包 design-platform.css:49–71,184–222,281–286,316–322,336–374,433–438,467–473。
   内部色按消费用点命名；默认主题分支落值相同，不代表变量是同一个接口。 */
.specimen-light .batch-usepoint {
  --up-mask: rgb(0 0 0 / .24);
  --up-nav-current: #ebeef2;
  --up-menu: rgb(252 253 254 / .7);
  --up-choice-fill: #ebeef2;
  --up-choice-edge: #979da6;
  --up-card: #fafafa;
  --up-tile: rgb(255 255 255 / .5);
  --up-link: #4176e6;
  --up-trajectory-accent: #4176e6;
  --up-added-bg: #e6f4e7;
  --up-added-gutter: #edf7ed;
  --up-added-marker: #01a241;
  --up-deleted-bg: #fce6e2;
  --up-deleted-gutter: #fdece9;
  --up-deleted-marker: #ba2723;
  --up-module-platform: #f5f6f7;
  --up-update-secondary: #ebeef2;
  --up-update-on-primary: #fff;
  --up-update-stroke: none;
  /* 独立 welcome.css:4–16，非应用主题写入。 */
  --up-welcome-text: #0f1115;
  --up-welcome-detail: #61666b;
  --up-welcome-inverted: #fff;
  --up-welcome-secondary: #fff;
  --up-welcome-edge: #0000001a;
}
.specimen-dark .batch-usepoint {
  --up-mask: rgb(0 0 0 / .5);
  --up-nav-current: #43454a;
  --up-menu: rgb(48 49 54 / .64);
  --up-choice-fill: #43454a;
  --up-choice-edge: #81858c;
  --up-card: #212123;
  --up-tile: rgb(255 255 255 / .05);
  --up-link: #7aaaff;
  --up-trajectory-accent: #5686fe;
  --up-added-bg: #1f3124;
  --up-added-gutter: #132016;
  --up-added-marker: #41c977;
  --up-deleted-bg: #3c1f1b;
  --up-deleted-gutter: #28130e;
  --up-deleted-marker: #fa423e;
  --up-module-platform: #353638;
  --up-update-secondary: #43454a;
  --up-update-on-primary: #353638;
  --up-update-stroke: inset 0 0 0 1px var(--edge-2);
  /* 独立 welcome.css:25–37。 */
  --up-welcome-text: #f9fafb;
  --up-welcome-detail: #cfd3d6;
  --up-welcome-inverted: #353638;
  --up-welcome-secondary: #43454a;
  --up-welcome-edge: #ffffff1f;
}
.batch-usepoint {
  display: grid;
  gap: 8px;
  min-width: 0;
  color: var(--primary);
  font-size: 13px;
  line-height: 20px;
  /* design-platform.css:36,122,291,443：浅深 success 都取 green-500。 */
  --up-success: #22c55e;
}
.batch-usepoint *, .batch-usepoint *::before, .batch-usepoint *::after { box-sizing: border-box; }
.batch-usepoint .up-caption { color: var(--secondary); font-size: 11px; }
.batch-usepoint .up-secondary { color: var(--secondary); }
.batch-usepoint .up-good { color: var(--up-success); }
.batch-usepoint .up-error { color: var(--error); }
.batch-usepoint .up-scrim { min-width: 0; padding: 14px; background: var(--up-mask); }
.batch-usepoint .up-settings {
  --up-elevation-edge: var(--edge-4);
  display: grid;
  grid-template: 'title header' auto 'nav content' minmax(0, 1fr) / min(40%, 188px) minmax(0, 1fr);
  overflow: hidden;
  border-radius: 28px;
  background: var(--layer-2);
  box-shadow: 0 0 0 .5px var(--up-elevation-edge), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05);
}
.batch-usepoint .up-settings-title { grid-area: title; align-self: center; padding: 12px 0 6px 16px; font-size: 16px; font-weight: 500; }
.batch-usepoint .up-settings-close { grid-area: header; justify-self: end; padding: 10px 14px 4px; font-size: 18px; }
.batch-usepoint .up-settings-nav { display: grid; grid-area: nav; gap: 4px; min-width: 0; padding: 4px 12px 12px; }
.batch-usepoint .up-settings-nav span { display: flex; align-items: center; min-height: 40px; padding-inline: 10px; border-radius: 12px; white-space: nowrap; }
.batch-usepoint .up-settings-nav [aria-current] { background: var(--up-nav-current); }
.batch-usepoint .up-settings-content { grid-area: content; padding: 14px 10px; }
.batch-usepoint .up-settings-narrow { grid-template: 'title header' auto 'nav nav' auto / minmax(0, 1fr) auto; border-radius: 0; box-shadow: none; }
.batch-usepoint .up-settings-narrow .up-settings-nav { display: flex; overflow-x: auto; padding: 12px 16px 14px; scrollbar-width: none; }
.batch-usepoint .up-settings-narrow .up-settings-nav span { flex: 1 0 108px; justify-content: center; }
.batch-usepoint .up-provider-list { margin: 0; padding: 0; list-style: none; }
.batch-usepoint .up-provider-list li {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px;
  border: .5px solid var(--edge-4); border-radius: 16px; background: var(--layer-2);
}
.batch-usepoint .up-provider-list li + li { margin-top: 4px; }
.batch-usepoint .up-provider-dot { flex: none; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.batch-usepoint .up-field, .batch-usepoint .up-inventory-search {
  display: flex; align-items: center; height: 32px; padding-inline: 10px;
  border: .5px solid var(--edge-4); border-radius: 12px; background: var(--layer-1); font-size: 14px;
}
.batch-usepoint .up-catalog-select { justify-content: space-between; max-width: 240px; }
.batch-usepoint .up-catalog-select::after { width: 5px; height: 5px; margin-right: 5px; border: solid #81858c; border-width: 0 1.5px 1.5px 0; content: ''; transform: translateY(-2px) rotate(45deg); }
.batch-usepoint .up-model-error { color: var(--error); font-size: 12px; line-height: 18px; }
.batch-usepoint .up-inventory-search { height: 36px; color: var(--tertiary); font-size: 13px; }
.batch-usepoint .up-inventory-card {
  overflow: hidden; border: .5px solid var(--edge-4); border-radius: 20px; background: var(--layer-2);
}
.batch-usepoint .up-inventory-card div { min-height: 52px; padding: 12px 14px; }
.batch-usepoint .up-inventory-open { border-color: var(--edge-3); }
.batch-usepoint .up-inventory-open div { background: var(--hover); }
.batch-usepoint .up-discover-notice {
  display: flex; gap: 8px; padding: 10px 12px; border-radius: 12px;
  background: var(--warn-bg); color: var(--secondary); font-size: 12px; line-height: 18px;
}
.batch-usepoint .up-discover-notice [aria-hidden] { color: var(--warning); }
.batch-usepoint .up-picker {
  display: flex; width: fit-content; max-width: 100%; border-radius: 16px; background: var(--up-menu);
  box-shadow: 0 0 0 .5px var(--edge-1), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05);
  backdrop-filter: blur(40px) saturate(150%);
}
.batch-usepoint .up-calendar { flex-direction: column; gap: 4px; width: 232px; padding: 8px; }
.batch-usepoint .up-calendar-head { display: flex; align-items: center; justify-content: space-between; height: 26px; text-align: center; }
.batch-usepoint .up-calendar-head span[aria-hidden] { width: 26px; color: var(--secondary); font-size: 17px; }
.batch-usepoint .up-calendar-row { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; }
.batch-usepoint .up-weekdays { color: var(--tertiary); font-size: 11px; }
.batch-usepoint .up-calendar-row span { display: grid; place-items: center; height: 22px; }
.batch-usepoint .up-days span { height: 28px; border-radius: 8px; font-variant-numeric: tabular-nums; }
.batch-usepoint .up-day-today { box-shadow: inset 0 0 0 .5px var(--edge-3); }
.batch-usepoint .up-picked { background: var(--up-choice-fill); box-shadow: inset 0 0 0 1px var(--up-choice-edge); }
.batch-usepoint .up-focus { outline: 2px solid var(--business); outline-offset: -2px; }
.batch-usepoint .up-clock { gap: 2px; padding: 3px; }
.batch-usepoint .up-clock-column { display: grid; width: 52px; }
.batch-usepoint .up-clock-column span { display: grid; place-items: center; min-height: 32px; border-radius: 10px; font-variant-numeric: tabular-nums; }
.batch-usepoint .up-changes, .batch-usepoint .up-delivered {
  overflow: hidden; border: .5px solid var(--edge-2); border-radius: 16px; background: var(--layer-1);
}
.batch-usepoint .up-change-title { padding: 8px 10px; border-bottom: .5px solid var(--edge-2); background: var(--up-card); font-weight: 500; }
.batch-usepoint .up-change-row { display: flex; justify-content: space-between; gap: 6px; padding: 7px 12px; color: var(--tertiary); font-size: 12px; }
.batch-usepoint .up-delivered { display: flex; align-items: center; gap: 10px; min-height: 60px; padding: 8px 10px; border-color: var(--edge-1); background: var(--up-card); }
.batch-usepoint .up-file-tile { display: grid; place-items: center; width: 40px; height: 40px; border: .5px solid var(--edge-1); border-radius: 10px; background: var(--up-tile); color: var(--up-link); }
.batch-usepoint .up-reviewbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; min-height: 28px; padding-inline: 8px; font-size: 12px; }
.batch-usepoint .up-diff { font: 11px/22px monospace; }
.batch-usepoint .up-diff-row { display: grid; grid-template-columns: 3.5em 3.5em 1.2em minmax(0, 1fr); }
.batch-usepoint .up-diff-row span { color: var(--tertiary); text-align: center; }
.batch-usepoint .up-diff-row code { color: inherit; font: inherit; }
.batch-usepoint .up-diff-context code { color: var(--secondary); }
.batch-usepoint .up-diff-added { --up-gutter: var(--up-added-gutter); --up-marker: var(--up-added-marker); background: var(--up-added-bg); }
.batch-usepoint .up-diff-deleted { --up-gutter: var(--up-deleted-gutter); --up-marker: var(--up-deleted-marker); background: var(--up-deleted-bg); }
.batch-usepoint .up-diff-row:not(.up-diff-context) span { color: var(--up-marker); }
.batch-usepoint .up-diff-row:not(.up-diff-context) span:nth-child(-n+2) { background: var(--up-gutter); }
.batch-usepoint .up-diff-row:not(.up-diff-context) span:first-child { box-shadow: inset 3px 0 0 var(--up-marker); }
.batch-usepoint .up-ledger { background: var(--layer-1); }
.batch-usepoint .up-ledger-row { padding: 6px 12px; border-bottom: .5px solid var(--edge-2); }
.batch-usepoint .up-ledger-selected { box-shadow: inset 3px 0 var(--up-trajectory-accent); }
.batch-usepoint .up-request-error { display: inline-block; width: 5px; height: 5px; margin-right: 6px; border-radius: 50%; background: var(--error); vertical-align: middle; }
.batch-usepoint .up-inspector { min-height: 68px; border-left: .5px solid var(--edge-2); background: var(--layer-1); }
.batch-usepoint .up-inspector-head { display: flex; align-items: center; justify-content: space-between; height: 42px; padding-inline: 12px; border-bottom: .5px solid var(--edge-2); }
.batch-usepoint .up-timeline {
  position: relative; isolation: isolate; overflow: hidden; padding: 7px 0; background: var(--layer-2);
}
.batch-usepoint .up-time-lane { position: relative; z-index: 1; height: 14px; border-bottom: .5px solid var(--edge-1); }
.batch-usepoint .up-time-lane i { position: absolute; top: 2px; height: 8px; border-radius: 1px; }
.batch-usepoint .up-time-user { left: 10%; width: 15%; background: var(--business); opacity: .2; }
.batch-usepoint .up-time-context { left: 35%; width: 21%; background: color-mix(in srgb, var(--up-success) 68%, var(--secondary)); opacity: .78; }
.batch-usepoint .up-time-error { left: 57%; width: 14%; background: var(--error); }
.batch-usepoint .up-time-boundary { position: absolute; z-index: 2; inset: 0 auto 0 31%; width: .5px; background: var(--edge-2); }
.batch-usepoint .up-time-selection {
  position: absolute; inset: 0 17% 0 33%; border-inline: 3px solid var(--business);
  background: color-mix(in srgb, var(--business) 12%, transparent);
  box-shadow: -100vw 0 0 100vw color-mix(in srgb, var(--layer-1) 58%, transparent), 100vw 0 0 100vw color-mix(in srgb, var(--layer-1) 58%, transparent);
}
.batch-usepoint .up-welcome { display: grid; gap: 8px; padding: 10px; color: var(--up-welcome-text); }
.batch-usepoint .up-welcome p { margin: 0; color: var(--up-welcome-detail); }
.batch-usepoint .up-welcome-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.batch-usepoint .up-welcome-actions span { padding: 8px 14px; border: 1px solid transparent; border-radius: 10px; font-size: 14px; font-weight: 500; line-height: 22px; }
.batch-usepoint .up-welcome-actions span:first-child { background: var(--up-welcome-text); color: var(--up-welcome-inverted); }
.batch-usepoint .up-welcome-actions span:last-child { border-color: var(--up-welcome-edge); background: var(--up-welcome-secondary); }
/* update-dialog.html:8–9 加载的是独立文档的随包主题；按钮文字是 label-primary-inverted。 */
.batch-usepoint .up-update {
  max-width: 380px; padding: 22px 24px 24px; border-radius: 24px;
  background: var(--layer-1); box-shadow: var(--up-update-stroke); font-size: 14px; line-height: 22px;
}
.batch-usepoint .up-update-heading { display: flex; justify-content: space-between; min-height: 28px; margin-bottom: 12px; font-size: 16px; font-weight: 500; }
.batch-usepoint .up-update-actions { position: sticky; bottom: 0; display: grid; gap: 8px; margin-top: 20px; background: var(--layer-1); }
.batch-usepoint .up-update-actions span { display: grid; place-items: center; min-height: 44px; padding: 9px 16px; border-radius: 12px; font-weight: 500; }
.batch-usepoint .up-update-actions span:first-child { background: var(--brand); color: var(--up-update-on-primary); }
.batch-usepoint .up-update-actions span:last-child { background: var(--up-update-secondary); }
.batch-usepoint .up-mandatory { padding: 12px 24px; }
.batch-usepoint .up-status-copy { color: var(--secondary); }
.batch-usepoint .up-forge-progress { display: inline-flex; align-items: center; gap: 6px; padding-inline: 4px; color: var(--secondary); font-variant-numeric: tabular-nums; }
.batch-usepoint .up-forge-progress svg { flex: none; transform: rotate(-90deg); }
.batch-usepoint .up-forge-progress circle { fill: none; stroke-width: 2px; }
.batch-usepoint .up-forge-track { stroke: var(--edge-3); }
.batch-usepoint .up-forge-arc { stroke: var(--up-success); }
.batch-usepoint .up-voice-metric { color: var(--tertiary); font-size: 12px; }
.batch-usepoint .up-import-summary { color: var(--primary); }
.batch-usepoint .up-viewer-banner {
  justify-self: center; max-width: 100%; padding: 12px 16px; border: .5px solid var(--edge-2, CanvasText);
  border-radius: 10px; background: var(--layer-2, Canvas); color: var(--primary, CanvasText); text-align: center;
}
.batch-usepoint .up-devtools-head { padding: 6px 12px 4px; border-top: .5px solid var(--edge-3); background: var(--base); font-size: 12px; }
.batch-usepoint .up-session-log { width: 100%; border-collapse: collapse; font: 11px monospace; }
.batch-usepoint .up-session-log th, .batch-usepoint .up-session-log td {
  height: 30px; padding: 4px 8px; border-bottom: .5px solid var(--edge-1); text-align: left;
}
.batch-usepoint .up-session-log th { background: var(--up-module-platform); }
.batch-usepoint .up-session-log tbody tr { background: var(--hover); }
.batch-usepoint .up-stats-empty { padding-block: 24px; color: var(--secondary); }
.batch-usepoint .up-translation { min-height: 28px; color: var(--primary); }
.batch-usepoint .up-cua-row { padding: 16px; border: .5px solid var(--edge-3); border-radius: 12px; }
.batch-usepoint .up-cua-app { display: inline-block; padding: 2px 6px; border: .5px solid var(--edge-1); border-radius: 8px; color: var(--primary); }
.batch-usepoint .up-action-card {
  padding: 12px 20px 20px; border: .5px solid var(--edge-2); border-radius: 16px; background: var(--layer-1);
}
.batch-usepoint .up-action-card strong { font-size: 16px; font-weight: 500; }
.batch-usepoint .up-action-card div { margin-top: 8px; color: var(--secondary); }
.batch-usepoint .up-creation { display: grid; gap: 6px; padding-top: 16px; border-top: .5px solid var(--edge-1); }
.batch-usepoint .up-creation-field { min-height: 72px; padding: 8px 10px; border: .5px solid var(--edge-4); border-radius: 12px; background: var(--layer-1); }
.batch-usepoint .up-plugin-recommend { color: var(--secondary); font-size: 12px; }
.batch-usepoint .up-plugin-recommend div { padding: 10px 20px; background: var(--up-module-platform); }
.batch-usepoint .up-plugin-recommend p { margin: 16px 20px 0; padding-top: 12px; border-top: .5px solid var(--edge-1); }
`
