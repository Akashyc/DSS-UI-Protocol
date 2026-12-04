const build = 'Windows Desktop 0.2.2-rc.5 / 3f85d888b1297107937d9bd5b853f7e733e179a4'
const conversationSource = '.TMP/dsh-final-shell-source/ui-conversation/src/client/skeleton/'
const filesSource = '.TMP/dsh-right-pane/dsh-client-ui-sidebar-files/src/client/'
const toolSource = '.TMP/dsh-tool-delivery-trajectory-evidence/compiled.txt'
const themeSource = '.TMP/dsh-ui-sources/dsh-client-ui-theme/'

// 合成图形只区分动作；不复用安装包图标素材，也没有可激活控件。
const send = '<span class="chat-submit" aria-hidden="true">↑</span>'
const stop = '<span class="chat-submit chat-stop" aria-hidden="true"><span></span></span>'
const busy = `<span class="chat-submit" aria-hidden="true">
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="8" cy="8" r="6" opacity=".35"/><path d="M8 2a6 6 0 0 1 6 6" stroke-linecap="round"/>
  </svg>
</span>`
const ring = `<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
  <circle class="chat-ring-track" cx="7" cy="7" r="5.5"/>
  <circle class="chat-ring-fill" cx="7" cy="7" r="5.5" pathLength="100" stroke-dasharray="48 100" transform="rotate(-90 7 7)"/>
</svg>`
const tree = `<ul class="chat-tree" role="list">
  <li><div class="chat-tree-row"><span class="chat-folder" aria-hidden="true">▾</span><span class="chat-tree-name">src</span></div>
    <ul role="list">
      <li><div class="chat-tree-row is-current"><span class="chat-tree-name" aria-current="true">readme.md</span></div></li>
      <li><div class="chat-tree-row is-unavailable"><span class="chat-tree-name">archive.bin</span></div></li>
    </ul>
  </li>
  <li><div class="chat-tree-row"><span class="chat-folder" aria-hidden="true">▸</span><span class="chat-tree-name">docs</span></div></li>
</ul>`

export const chatPanels = [
  {
    id: 'chat-composer',
    label: '会话输入区 · 外框与发送／停止',
    evidence:
      `${build}，包内用点。DSH原生预览查漏.md:35,56 → DSH会话交互映射核对.md:28 → ${conversationSource}` +
      `InputBar.tsx:164,366–394,458–466,489–504,536–591；同目录 InputBar.module.css:54–85,186–202,231–249,273–283,395–444。` +
      `${themeSource}design-platform.css:26–28,112–114,212–213,254,314,364–365,406,465；gradient-shadow-text.css:31–39。` +
      '只画停靠外框、合成草稿与主操作外观。局部 info 色取实际变量，非注释色值或共享主按钮。未模拟续跑、其他工具席位、输入法、拖放、锁定判定或发送／停止。',
    markup: `<div class="batch-chat">
  <div class="chat-composer-card">
    <p class="chat-draft">请概述这份示例文件。</p>
    <div class="chat-composer-row">${send}</div>
  </div>
  <ul class="chat-submit-states" role="list">
    <li>${send}发送 · 可用</li>
    <li class="is-hover">${send}发送 · 悬停</li>
    <li class="is-disabled">${send}发送 · 空稿禁用</li>
    <li>${busy}发送中 · 旋转 SVG 的静止帧</li>
    <li>${stop}停止 · 可用</li>
    <li class="is-disabled">${stop}停止 · 动作不可用</li>
  </ul>
</div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['conversation.composer.editor', 'conversation.composer.submit'] }]
  },
  {
    id: 'chat-context-meter',
    label: '上下文计量 · 环、百分比与分段明细',
    evidence:
      `${build}，包内用点。DSH原生预览查漏.md:35,56 → DSH会话交互映射核对.md:20 → ${conversationSource}` +
      `ContextMeter.tsx:17–33,82–170；同目录 ContextMeter.module.css:9–175；${themeSource}design-platform.css:13,63,86,223–225,316–318,` +
      '375–377,467–469 及 gradient-shadow-text.css:20,31–37。明细读 specific-menu，不把共享 Menu 或上传条当此用点；' +
      '48% 及令牌数为合成值。无数据时不挂载，0% 不画横条填段；未模拟读数、挂载、滚动上限、浮层定位、Tooltip 或焦点。',
    markup: `<div class="batch-chat">
  <div class="chat-meter-states">
    <div><span class="chat-meter-trigger">${ring}48%</span><span class="chat-state-label">常态</span></div>
    <div><span class="chat-meter-trigger is-open">${ring}48%</span><span class="chat-state-label">展开态</span></div>
  </div>
  <div class="chat-meter-detail">
    <p class="chat-meter-head"><span>上下文已用 <strong>48%</strong></span><strong>~48K / 100K</strong></p>
    <div class="chat-meter-bar" aria-hidden="true">
      <span class="chat-system"></span><span class="chat-tools"></span><span class="chat-messages"></span>
    </div>
    <dl class="chat-meter-rows">
      <div><dt><span class="chat-system" aria-hidden="true"></span>系统提示</dt><dd>~12K</dd></div>
      <div><dt><span class="chat-tools" aria-hidden="true"></span>工具</dt><dd>~8K</dd></div>
      <div><dt><span class="chat-messages" aria-hidden="true"></span>对话</dt><dd>~28K</dd></div>
    </dl>
  </div>
</div>`,
    refs: [
      {
        file: '版本清单会话与右栏.md',
        parts: [
          'conversation.context-meter.ring-track',
          'conversation.context-meter.ring-fill',
          'conversation.context-meter.percent',
          'conversation.context-meter.detail',
          'conversation.context-meter.segments'
        ]
      }
    ]
  },
  {
    id: 'chat-read-result',
    label: 'Read · 纯文本与行号',
    evidence:
      `${build}，主包绑定。DSH原生预览查漏.md:37,56 → DSH工具结果交付与轨迹映射核对.md:11 → ` +
      `${toolSource}:1,79,165–180（index-Ciz7DZxv.js / index-CSAdOBx6.css；data-read → cf6qc，卡体绑定 1mqf1）。` +
      `${themeSource}design-platform.css:65,75,267,419。合成文件仅取路径标题、正文和独立沟槽；` +
      '未模拟语法主题、复制、读取窗口、截取与换行切换，不补独立空态或非结构化回退。',
    markup: `<div class="batch-chat">
  <div class="chat-read-card">
    <p class="chat-read-title">src/readme.md</p>
    <pre class="chat-read-body" role="region" aria-label="Read 文件正文（示例）" tabindex="0"><code><span class="chat-read-line"><span class="chat-read-gutter" aria-hidden="true">12</span><span># Sample</span></span><span class="chat-read-line"><span class="chat-read-gutter" aria-hidden="true">13</span><span>  mode: text</span></span><span class="chat-read-line"><span class="chat-read-gutter" aria-hidden="true">14</span><span>  name: preview</span></span></code></pre>
  </div>
</div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['tool.result.read-use', 'tool.result.shared-rendering'] }]
  },
  {
    id: 'chat-search-result',
    label: 'Search · 文件头、命中原文与空态',
    evidence:
      `${build}，主包绑定。DSH原生预览查漏.md:37,56 → DSH工具结果交付与轨迹映射核对.md:12 → ` +
      `${toolSource}:2–8,183–195（index-Ciz7DZxv.js / index-CSAdOBx6.css；data-search → 74wpx）。` +
      `${themeSource}design-platform.css:65,73,75,266–267,418–419。摘要标题带有底，文件头自身透明；` +
      '命中行只用原文与行号，不单独高亮命中词。合成结果仅示意展开／收起和明确空态，不模拟折叠切换、复制、回执截断或本地中段展开。',
    markup: `<div class="batch-chat">
  <div class="chat-search-card">
    <p class="chat-search-head">3 处匹配 · 2 个文件</p>
    <div class="chat-search-body" role="region" aria-label="Search 命中正文（示例）" tabindex="0">
      <div class="chat-search-file"><code>src/readme.md</code><span>2</span></div>
      <p class="chat-search-line"><span>12: </span><code># Sample</code></p>
      <p class="chat-search-line"><span>14: </span><code>name: Sample</code></p>
      <div class="chat-search-file"><code>docs/intro.md</code><span>1</span></div>
    </div>
  </div>
  <p class="chat-state-label">src/readme.md 已展开（两处命中），docs/intro.md 已收起（一处命中）。</p>
  <div class="chat-search-card">
    <p class="chat-search-head">0 处匹配</p>
    <p class="chat-search-empty">无搜索结果</p>
  </div>
</div>`,
    refs: [{ file: '版本清单会话与右栏.md', parts: ['tool.result.search-use', 'tool.result.shared-rendering'] }]
  },
  {
    id: 'chat-file-tree',
    label: '右栏文件树 · 整页／并排／覆盖与行状态',
    evidence:
      `${build}，包内用点。DSH原生预览查漏.md:38,56 → DSH右栏业务映射核对.md:22–26 → ${filesSource}` +
      `FileNavigator.tsx:74–76,277–347,392–421；同目录 FilesBody.module.css:27–145,178–188，FileTree.tsx:204–270，` +
      `FileTree.module.css:2–119；${themeSource}design-platform.css:238,390 与 gradient-shadow-text.css:27–39。` +
      '整页底为 bg-base，push／overlay 均为 bg-layer-1，卡影描边亮 border-l2／暗 border-l3。' +
      '预览席位仅标关系，不是预览正文或宿主断点。未模拟调宽柄、滚动、文件类型图标、加载与搜索选项；不将当前行底当作命中文字。',
    markup: `<div class="batch-chat">
  <p class="chat-state-label">src 已展开，docs 已收起；readme.md 是当前文件，archive.bin 不可打开。</p>
  <div class="chat-tree-states">
    <div><h4>整页 · 导航填满</h4><div class="chat-tree-pane">${tree}</div></div>
    <div><h4>并排（push）· 挤窄预览</h4><div class="chat-tree-stage is-push">
      <span class="chat-preview-seat">预览席位</span><div class="chat-tree-pane is-raised">${tree}</div>
    </div></div>
    <div><h4>覆盖（overlay）· 浮在预览上</h4><div class="chat-tree-stage is-overlay">
      <span class="chat-preview-seat">预览席位</span><div class="chat-tree-pane is-raised">${tree}</div>
    </div></div>
  </div>
  <p class="chat-state-label">树内搜索命中（非当前行）：只给「readme」着色，背景仍透明。</p>
  <div class="chat-tree-pane">
    <ul class="chat-tree" role="list"><li><div class="chat-tree-row">
      <span class="chat-tree-name"><mark>readme</mark>.md</span>
    </div></li></ul>
  </div>
</div>`,
    refs: [
      {
        file: '版本清单会话与右栏.md',
        parts: ['rightbar.files.navigator', 'rightbar.files.tree-directory', 'rightbar.files.tree-file', 'rightbar.files.tree-match']
      }
    ]
  }
] as const

export const chatStyles = `
  /* design-platform.css:26–28,112–114,212–225,238,254,266–267,314–318,364–377,390,406,418–419,465–469。
     同值不合并消费路径：info 按钮不同于 business 文本；specific-menu 在 Windows 是 menu-surface-fill 的代理。 */
  .specimen-light .batch-chat {
    --chat-info-fill: #4176e6;
    --chat-info-hover: #7aaaff;
    --chat-code-surface: #f9fafb;
    --chat-search-banner: #f9fafb;
    --chat-specific-menu: rgb(252 253 254 / .7);
    --chat-tree-active: rgb(38 49 72 / .1);
    --chat-tree-rim: var(--edge-2);
  }
  .specimen-dark .batch-chat {
    --chat-info-fill: #7aaaff;
    --chat-info-hover: #4176e6;
    --chat-code-surface: #1b1b1c;
    --chat-search-banner: #2c2c2e;
    --chat-specific-menu: rgb(48 49 54 / .64);
    --chat-tree-active: rgb(255 255 255 / .14);
    --chat-tree-rim: var(--edge-3);
  }
  .batch-chat {
    --chat-on-color: #fff;
    --chat-system: #adb2b8;
    --chat-tools: #a78bfa;
    --chat-messages: #4d93f8;
    --chat-code-font: 11px/19px ui-monospace, Consolas, monospace;
    min-inline-size: 0;
  }
  .batch-chat .chat-state-label { margin: 0; color: var(--secondary); font-size: 12px; }

  .batch-chat .chat-composer-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-block-start: 8px;
    border-radius: 28px;
    background: var(--input-major);
    box-shadow: 0 0 0 .5px var(--edge-2), 0 4px 16px rgb(0 0 0 / .03), 0 0 24px rgb(0 0 0 / .03);
  }
  .batch-chat .chat-draft {
    min-block-size: 36px;
    margin: 0;
    padding: 4px 12px 0 14px;
    color: var(--primary);
    font: 14px/24px system-ui, sans-serif;
  }
  .batch-chat .chat-composer-row { display: flex; justify-content: flex-end; padding: 2px 8px 6px; }
  .batch-chat .chat-composer-row .chat-submit { transform: translateY(-2px); }
  .batch-chat .chat-submit {
    display: inline-grid;
    flex: none;
    place-items: center;
    inline-size: 34px;
    block-size: 34px;
    border-radius: 50%;
    background: var(--chat-info-fill);
    color: var(--chat-on-color);
    font: 22px/1 system-ui, sans-serif;
  }
  .batch-chat .chat-stop > span { inline-size: 10px; block-size: 10px; border-radius: 3px; background: currentColor; }
  .batch-chat .is-hover > .chat-submit { background: var(--chat-info-hover); }
  .batch-chat .is-disabled > .chat-submit { opacity: .4; }
  .batch-chat .chat-submit-states {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
    gap: 8px 12px;
    margin: 12px 0 0;
    padding: 0;
    list-style: none;
  }
  .batch-chat .chat-submit-states li { display: flex; gap: 8px; align-items: center; color: var(--secondary); font-size: 12px; }

  .batch-chat .chat-meter-states { display: flex; flex-wrap: wrap; gap: 8px 16px; margin-block-end: 8px; }
  .batch-chat .chat-meter-states > div { display: flex; gap: 6px; align-items: center; }
  .batch-chat .chat-meter-trigger {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    padding: 1px 8px;
    border-radius: 8px;
    color: var(--tertiary);
    font: 13px/20px system-ui, sans-serif;
    font-variant-numeric: tabular-nums;
  }
  .batch-chat .chat-meter-trigger.is-open { background: var(--hover); color: var(--secondary); }
  .batch-chat .chat-ring-track { fill: none; stroke: var(--edge-3); stroke-width: 2; }
  .batch-chat .chat-ring-fill { fill: none; stroke: var(--tertiary); stroke-width: 2; stroke-linecap: round; }
  .batch-chat .chat-meter-detail {
    inline-size: min(264px, 100%);
    padding: 12px;
    border-radius: 16px;
    background: var(--chat-specific-menu);
    backdrop-filter: blur(40px) saturate(150%);
    box-shadow: 0 0 0 .5px var(--edge-1), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05);
    color: var(--secondary);
    font: 12px/20px system-ui, sans-serif;
  }
  .batch-chat .chat-meter-head { display: flex; flex-wrap: wrap; gap: 0 6px; justify-content: space-between; margin: 0; color: var(--tertiary); }
  .batch-chat .chat-meter-head strong { color: var(--primary); font-weight: 500; font-variant-numeric: tabular-nums; }
  .batch-chat .chat-meter-bar { display: flex; gap: 1px; block-size: 4px; overflow: hidden; margin: 10px 0 12px; border-radius: 999px; background: var(--hover); }
  .batch-chat .chat-system { --chat-segment: var(--chat-system); --chat-share: 12%; }
  .batch-chat .chat-tools { --chat-segment: var(--chat-tools); --chat-share: 8%; }
  .batch-chat .chat-messages { --chat-segment: var(--chat-messages); --chat-share: 28%; }
  .batch-chat .chat-meter-bar > span { flex: 0 0 var(--chat-share); min-inline-size: 2px; border-radius: 1px; background: var(--chat-segment); }
  .batch-chat .chat-meter-rows { margin: 6px 0 0; padding: 0; border: 0; }
  .batch-chat .chat-meter-rows > div { display: flex; gap: 12px; align-items: center; justify-content: space-between; padding-block: 2px; }
  .batch-chat .chat-meter-rows dt { font-weight: 400; }
  .batch-chat .chat-meter-rows dt span {
    display: inline-block;
    inline-size: 8px;
    block-size: 8px;
    margin-inline-end: 6px;
    border-radius: 2px;
    background: var(--chat-segment);
  }
  .batch-chat .chat-meter-rows dd { margin: 0; color: var(--primary); font-variant-numeric: tabular-nums; }

  /* compiled.txt:165–180 和 183–195 的正文分开；11px/19px 默认来自 gradient-shadow-text.css:170。 */
  .batch-chat .chat-read-card { border-radius: 16px; background: var(--chat-code-surface); color: var(--primary); }
  .batch-chat .chat-read-title { margin: 0; padding: 10px 18px 8px 22px; color: var(--tertiary); font: 11px/18px system-ui, sans-serif; }
  .batch-chat .chat-read-body { margin: 0; padding: 6px 22px 20px; overflow-x: auto; font: var(--chat-code-font); }
  .batch-chat .chat-read-body code { font: inherit; }
  .batch-chat .chat-read-line { display: flex; min-block-size: 1lh; white-space: pre; }
  .batch-chat .chat-read-gutter { flex: 0 0 3ch; margin-inline-end: 12px; color: var(--tertiary); text-align: end; user-select: none; }

  .batch-chat .chat-search-card { border-radius: 16px; background: var(--chat-code-surface); color: var(--primary); }
  .batch-chat .chat-search-head {
    margin: 0;
    padding: 9px 14px;
    border-start-start-radius: inherit;
    border-start-end-radius: inherit;
    background: var(--chat-search-banner);
    color: var(--secondary);
    font: 13px/20px system-ui, sans-serif;
  }
  .batch-chat .chat-search-body { padding: 8px 14px 12px 0; overflow-x: auto; font: var(--chat-code-font); }
  .batch-chat .chat-search-body code { font: inherit; }
  .batch-chat .chat-search-file { display: flex; gap: 8px; align-items: baseline; min-block-size: 22px; padding-inline: 14px; white-space: pre; }
  .batch-chat .chat-search-file code { font-weight: 600; }
  .batch-chat .chat-search-file span, .batch-chat .chat-search-line span { color: var(--tertiary); }
  .batch-chat .chat-search-line { min-block-size: 22px; margin: 0; padding-inline-start: 14px; white-space: pre; }
  .batch-chat .chat-search-empty { margin: 0; padding: 12px 14px; color: var(--tertiary); font: var(--chat-code-font); }
  .batch-chat .chat-search-card + .chat-state-label { margin-block: 6px 10px; }

  /* FilesBody.module.css:29–53,110–145。布局只冻结两个宽窗分支，不在预览页套用宿主窗口条件。 */
  .batch-chat .chat-tree-states { display: grid; gap: 10px; margin-block: 8px 12px; }
  .batch-chat .chat-tree-states h4 { margin: 0 0 4px; color: var(--secondary); font-size: 12px; }
  .batch-chat .chat-tree-stage { display: grid; min-inline-size: 0; }
  .batch-chat .chat-tree-stage.is-push { grid-template-columns: minmax(0, 1fr) minmax(0, 65%); }
  .batch-chat .chat-tree-stage.is-overlay > * { grid-area: 1 / 1; }
  .batch-chat .chat-tree-stage.is-overlay > .chat-tree-pane { z-index: 1; inline-size: calc(65% - 16px); justify-self: end; }
  /* 虚线仅定位示意中的预览席位；push 收窄虚线框，overlay 遮在完整虚线框上。 */
  .batch-chat .chat-preview-seat { min-inline-size: 0; padding: 12px 8px; border: 1px dashed var(--edge-3); color: var(--secondary); font-size: 12px; }
  .batch-chat .chat-tree-pane { min-inline-size: 0; background: var(--base); color: var(--primary); font: 13px/1.5 system-ui, sans-serif; }
  .batch-chat .chat-tree-pane.is-raised {
    margin: 8px;
    border-radius: 16px;
    background: var(--layer-1);
    box-shadow: 0 0 0 .5px var(--chat-tree-rim), 0 3px 8px rgb(0 0 0 / .04), 0 0 20px rgb(0 0 0 / .05);
  }
  .batch-chat .chat-tree { padding: 8px; }
  .batch-chat .chat-tree, .batch-chat .chat-tree ul { margin: 0; list-style: none; }
  .batch-chat .chat-tree ul { padding: 0 0 0 18px; }
  .batch-chat .chat-tree-row { display: flex; gap: 6px; align-items: center; min-inline-size: 0; padding: 5px 10px; border-radius: 12px; }
  .batch-chat .chat-folder { flex: 0 0 16px; color: var(--tertiary); text-align: center; }
  .batch-chat .chat-tree-name { min-inline-size: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .batch-chat .chat-tree-row.is-current { background: var(--chat-tree-active); }
  .batch-chat .chat-tree-row.is-unavailable { color: var(--tertiary); }
  .batch-chat .chat-tree-row mark { background: transparent; color: var(--business); }
`
