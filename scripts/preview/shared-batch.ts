import {
  renderButtonSpecimen,
  renderCheckbox,
  renderCodeBlock,
  renderCodeBody,
  renderMarkdown,
  renderMarkdownDiff,
  renderMarkdownTable,
  renderPill,
  renderTerminalBlock,
  renderTerminalOutput,
  renderToast,
  renderToolDiff
} from '../../packages/ui/preview/preview.ts'

const markdownExcerpt = `<h4>示例笔记</h4>
  <p>使用 <code>preview</code> 标记预览内容。</p>
  <ul><li>普通列表项</li><li class="shared-task"><input type="checkbox" checked inert>已记录示例</li></ul>
  <blockquote>引用只展示标线与文字。</blockquote>`

const comparisonRows = [
  { kind: 'context', text: 'name: preview' },
  { kind: 'deletion', text: 'state: draft' },
  { kind: 'addition', text: 'state: ready' }
] as const

export const sharedMarkdownExcerpt = renderMarkdown(markdownExcerpt)
export const sharedToolDiffSample = renderToolDiff({
  rows: [{ kind: 'path', text: 'preview.txt' }, ...comparisonRows],
  label: '工具差异行'
})
export const sharedTerminalSample = renderTerminalBlock({
  cwd: '~/demo',
  command: 'preview --summary',
  error: '退出码 1',
  outputHtml: renderTerminalOutput('Loading preview summary…\nNo summary was found.', '合成的只读终端输出')
})

export const sharedPanels = [
  {
    id: 'shared-buttons',
    label: '共用按钮：四种变体与状态',
    evidence:
      'Windows 随包主包 1ulci（JS/CSS；dsh-ui-forms/index-CSAdOBx6.css.txt:52–65、dsh-shared-mapping.txt:201–202）。取 36/28px、各变体常态/悬停、仅 ghost 按压及共用禁用弱化。Outline 只画默认描边回退，不借业务覆盖；图标用合成符号展示继承色，不模拟按钮动作或忙碌。',
    markup: `<div class="batch-shared">
      <ul class="shared-states">
        <li><b>Primary</b>${renderButtonSpecimen({ label: '常态', variant: 'primary' })}${renderButtonSpecimen({ label: '悬停', variant: 'primary', state: 'hover' })}${renderButtonSpecimen({ label: '禁用', variant: 'primary', state: 'disabled' })}</li>
        <li><b>Ghost</b>${renderButtonSpecimen({ label: '常态', variant: 'ghost' })}${renderButtonSpecimen({ label: '悬停', variant: 'ghost', state: 'hover' })}${renderButtonSpecimen({ label: '按压', variant: 'ghost', state: 'pressed' })}</li>
        <li><b>Outline</b>${renderButtonSpecimen({ label: '常态' })}${renderButtonSpecimen({ label: '悬停', state: 'hover' })}</li>
        <li><b>Toolbar · 28px</b>${renderButtonSpecimen({ label: '常态', variant: 'toolbar', small: true, icon: '+' })}${renderButtonSpecimen({ label: '悬停', variant: 'toolbar', small: true, state: 'hover' })}</li>
      </ul>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['button.surface', 'button.label', 'button.icon'] }]
  },
  {
    id: 'shared-checkbox',
    label: '复选框：原生输入盒与标签',
    evidence:
      'Windows 随包主包 1wz3s（JS/CSS；dsh-shared-mapping.txt:9–13、198–199；随包 focus.css:1–12）。16px 原生盒、品牌强调色、禁用标签整体 0.5、静态焦点环。浏览器自行绘勾形及禁用盒，不把本预览的绘制当作 Windows 或其他端的原生像素；不联动。',
    markup: `<div class="batch-shared">
      <ul class="shared-states">
        <li><span class="dsh-checkbox"><input type="checkbox" inert>未勾选</span></li>
        <li><span class="dsh-checkbox"><input type="checkbox" checked inert>已勾选</span></li>
        <li><span class="dsh-checkbox"><input class="is-focus" type="checkbox" checked inert>已勾选 · 静态焦点环</span></li>
        <li>${renderCheckbox({ label: '已勾选 · 禁用', checked: true, disabled: true })}</li>
      </ul>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['checkbox.mark', 'checkbox.focus-ring'] }]
  },
  {
    id: 'shared-pill',
    label: '胶囊标签：普通、悬停与已选',
    evidence:
      'Windows 随包主包 rs966（JS/CSS；dsh-shared-mapping.txt:28–31、204–206）；星期多选用点见随包 TaskRuleControls.tsx:32–46。普通和交互分支分列，已选有独立底与描边；不画通用禁用或模拟多选。',
    markup: `<div class="batch-shared">
      <ul class="shared-states">
        <li>${renderPill('普通标签')}</li>
        <li><b>星期多选用点</b>${renderPill('周一 · 未选')}<span class="dsh-preview-pill is-hover">周二 · 悬停</span><span class="dsh-preview-pill is-selected">周三 · 已选</span></li>
      </ul>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['pill.surface', 'pill.label'] }]
  },
  {
    id: 'shared-segmented',
    label: '两套分段控件：轨、滑块与焦点对照',
    evidence:
      'Windows 随包主包 1lga9 与 1ocp1（JS/CSS；dsh-ui-forms/index-CSAdOBx6.css.txt:31–51、dsh-shared-mapping.txt:208–210）。SegmentedTabs 的 layer-3 滑块有发丝边、焦点是下划线；SegmentedControl 的 layer-1 滑块用柔投影、焦点是内缩环。只画静态构形，不实现选择、键盘、尺寸测量或过渡。',
    markup: `<div class="batch-shared">
      <div class="shared-comparison">
        <figure><figcaption>SegmentedTabs · 常规 34px</figcaption>
          <ul class="shared-segments dsh-segment-tabs"><li class="is-selected">已选</li><li>普通</li><li class="is-focus">焦点</li></ul>
        </figure>
        <figure><figcaption>SegmentedTabs · 紧凑 30px</figcaption>
          <ul class="shared-segments dsh-segment-tabs dsh-segment-tabs-small"><li class="is-selected">已选</li><li>普通</li><li class="is-hover">悬停</li></ul>
        </figure>
        <figure><figcaption>SegmentedControl · 28px</figcaption>
          <ul class="shared-segments dsh-segment-control"><li class="is-selected">已选</li><li>普通</li><li class="is-focus">焦点</li><li class="is-dim">禁用</li></ul>
        </figure>
      </div>
    </div>`,
    refs: [
      {
        file: '版本清单共用基元与外壳.md',
        parts: [
          'segmented-tabs.track',
          'segmented-tabs.indicator',
          'segmented-tabs.tab',
          'segmented-control.track',
          'segmented-control.indicator',
          'segmented-control.tab'
        ]
      }
    ]
  },
  {
    id: 'shared-tooltip',
    label: '工具提示：正文与快捷键帽',
    evidence:
      'Windows 随包主包 gm1ra/38b9q（dsh-shared-mapping.txt:50–56、213–214）；会话无键帽用点见随包 InputBar.tsx:506–519，设置入口键帽见随包 SettingsRoot.tsx:225–241；按键取官方 9c2670d 固定 ui-settings-general/src/client/index.ts:213–220 的 Windows Desktop 默认绑定，仅示其键帽。无触发器、定位、portal 或全局按键模拟。',
    markup: `<div class="batch-shared">
      <ul class="shared-states">
        <li><span class="shared-tooltip">命令</span></li>
        <li><span class="shared-tooltip">设置 <span class="shared-keys"><kbd>Ctrl</kbd><span>+</span><kbd>,</kbd></span></span></li>
      </ul>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['tooltip.surface', 'tooltip.text', 'shortcut.keycap'] }]
  },
  {
    id: 'shared-toast',
    label: '轻提示：普通图标与成功图标',
    evidence:
      'Windows 随包主包 af3m1（dsh-shared-mapping.txt:58–64、216–217），随包 FeedbackDialog.tsx:67–84 对照默认分支的警示图标与显式 success。普通图标用内部 state-warn-label，并非 warning tone；图形为合成符号；不画未见业务用点的动作、播报、定位、叠放或动效。',
    markup: `<div class="batch-shared">
      <ul class="shared-states">
        <li><b>普通 · 带警示图标</b>${renderToast({ message: '示例：反馈未送达', icon: 'ordinary' })}</li>
        <li><b>成功</b>${renderToast({ message: '示例：反馈已记录', icon: 'success' })}</li>
      </ul>
    </div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['toast.surface', 'toast.message', 'toast.icon'] }]
  },
  {
    id: 'shared-markdown',
    label: 'Markdown：正文、任务、表格与带行号的代码',
    evidence:
      'Windows 随包主包 13jw0/kjs70（dsh-shared-mapping.txt:82–105、115–124、229–230），默认字号来自随包 gradient-shadow-text.css:57–98、121–133、164–175。普通正文局部；任务盒读次文字色、勾形由浏览器绘；宽表交互、贴顶行为、解析、语法主题、复制和换行控件不模拟。',
    markup: `<div class="batch-shared">
      ${renderMarkdown(
        `${markdownExcerpt}<hr><h5>状态表</h5>${renderMarkdownTable(
          `<table><thead><tr><th scope="col">部位</th><th scope="col">状态</th></tr></thead>
          <tbody><tr><td>正文</td><td>已记录</td></tr><tr><td>主题</td><td>静态示意</td></tr></tbody></table>`,
          '示例状态表'
        )}`
      )}
      ${renderCodeBlock({ language: 'text', bodyHtml: renderCodeBody(['title = preview', 'state = ready']) })}
    </div>`,
    refs: [
      {
        file: '版本清单共用基元与外壳.md',
        parts: [
          'markdown.heading',
          'markdown.paragraph',
          'markdown.list',
          'markdown.quote',
          'markdown.rule',
          'markdown.inline-code',
          'markdown.task-marker',
          'markdown.table-scroll',
          'markdown.table-head',
          'markdown.table-cell',
          'code-block.header',
          'code-block.body',
          'code-block.line-number'
        ]
      }
    ]
  },
  {
    id: 'shared-diffs',
    label: '差异对照：Markdown Diff 与工具 DiffBlock',
    evidence:
      'Windows 随包主包 kjs70/1cyuy（dsh-shared-mapping.txt:115–140、234–238；工具卡壳另见 dsh-tool-delivery-trajectory-evidence/compiled.txt:15、165–169）。Markdown 的底与符号/标线走内部 file-diff 键，正文仍是默认字；工具的整行字与标线走成功/错误色，底是 code-diff 键。只画合成路径、上下文及增删；非 FileDiff 文件审阅，不模拟折叠门槛、复制、语法主题或待应用逻辑。',
    markup: `<div class="batch-shared">
      <div class="shared-comparison">
        <figure><figcaption>Markdown Diff</figcaption>${renderMarkdownDiff(comparisonRows)}</figure>
        <figure><figcaption>工具 DiffBlock</figcaption>${sharedToolDiffSample}</figure>
      </div>
    </div>`,
    refs: [
      {
        file: '版本清单共用基元与外壳.md',
        parts: ['markdown-diff.header', 'markdown-diff.change-line', 'diff-block.path', 'diff-block.line', 'diff-block.change-mark', 'diff-block.body']
      }
    ]
  },
  {
    id: 'shared-terminal',
    label: '只读终端块：命令、错误与输出',
    evidence:
      'Windows 随包主包 15hvo（JS/CSS；dsh-shared-mapping.txt:142–156、240–241），工具用点见盘点 67 行。分列目录、命令、错误色、正文存在时的 L2 分隔及输出底；均为合成文本，不执行命令，不模拟运行点、复制、展开、ANSI 或 xterm 屏幕。',
    markup: `<div class="batch-shared">${sharedTerminalSample}</div>`,
    refs: [{ file: '版本清单共用基元与外壳.md', parts: ['terminal-block.header', 'terminal-block.status', 'terminal-block.output'] }]
  },
  {
    id: 'shared-dockkit',
    label: 'Dockkit：页签、停靠窗格与落区',
    evidence:
      'Windows 随包主包 123xe（dsh-shared-mapping.txt:165–192、211）；官方 9c2670d 固定 dockkit.module.css:39–121、170–177、239–249、325–457、622–733、781–828 对照。静态画活动/非活动页签、关闭符号露出、空窗格、分隔、浮窗与落区。示意布局不代表右栏实际比例、层级、命中、拖放、平台窗口操作或动态业务正文。',
    markup: `<div class="batch-shared">
      <div class="shared-dock-panes">
        <div class="shared-dock-pane">
          <ul class="shared-dock-strip" aria-label="停靠页签的静态对照">
            <li class="shared-dock-tab is-selected"><span class="shared-dock-title">活动页签</span><span class="shared-dock-close" aria-hidden="true">×</span></li>
            <li class="shared-dock-tab">非活动页签</li>
          </ul>
          <p class="shared-dock-body">停靠窗格示意</p>
        </div>
        <div class="shared-dock-pane"><p class="shared-dock-empty">空窗格</p></div>
      </div>
      <div class="shared-comparison">
        <figure><figcaption>浮窗外框</figcaption>
          <div class="shared-dock-float"><div class="shared-dock-strip"><span class="shared-dock-tab">浮动页签</span></div><p class="shared-dock-body">正文不模拟</p></div>
        </figure>
        <figure><figcaption>落区提示 · 静态对照</figcaption>
          <div class="shared-dock-zones"><p class="shared-dock-zone">未激活</p><p class="shared-dock-zone is-active">已激活</p></div>
        </figure>
      </div>
    </div>`,
    refs: [
      {
        file: '版本清单共用基元与外壳.md',
        parts: ['dock.tab-strip', 'dock.tab', 'dock.tab-close', 'dock.pane', 'dock.empty-pane', 'dock.separator', 'dock.float-window', 'dock.drop-indicator']
      }
    ]
  }
] as const

export const sharedStyles = `
  /* Windows 随包 design-platform.css：静态色 5–84 / 91–170，别名 177–304 / 329–458。
     仅复现这些默认内部值；例如按钮反色、分段轨和 Dockkit 强调色不改绑为公开换肤入口。 */
  .specimen-light .batch-shared {
    --shared-tooltip-fill: #2c2c2e;
    --shared-dock-tab: #f1f3f5;
    --shared-dock-accent: #4176e6;
  }
  .specimen-dark .batch-shared {
    --shared-tooltip-fill: #43454a;
    --shared-dock-tab: #2c2c2e;
    --shared-dock-accent: #5686fe;
  }
  .specimen-light .batch-shared, .specimen-dark .batch-shared {
    --shared-overlay-ink: #fff;
  }
  .batch-shared {
    min-width: 0;
    color: var(--primary);
  }
  .batch-shared figure, .batch-shared p { margin: 0; }
  .batch-shared .shared-comparison { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); gap: 12px; }
  .batch-shared .shared-comparison > figure { min-width: 0; }
  .batch-shared .shared-comparison > figure > figcaption { margin-block-end: 6px; color: var(--secondary); font-size: 13px; }
  .batch-shared .shared-states { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
  .batch-shared .shared-states > li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .batch-shared .shared-states b { min-width: 5rem; color: var(--secondary); font-size: 13px; font-weight: 500; }

  .batch-shared .shared-segments { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); width: max-content; margin: 0; list-style: none; }
  .batch-shared .shared-segments > li { white-space: nowrap; }
  .batch-shared .dsh-segment-tabs { gap: 0; }
  .batch-shared .dsh-segment-control > li { padding-inline: clamp(4px, 2vw, 16px); }

  .batch-shared .shared-tooltip {
    display: inline-flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 3px 7px; border-radius: 8px; background: var(--shared-tooltip-fill); color: var(--shared-overlay-ink); font-size: 13px; line-height: 20px;
  }
  .batch-shared .shared-keys { display: inline-flex; gap: 3px; color: var(--tertiary); font-size: 12px; line-height: 16px; }
  .batch-shared .shared-keys kbd {
    min-width: 16px; height: 16px; padding-inline: 2px; border-radius: 4px; background: color-mix(in srgb, var(--shared-tooltip-fill), white 18%); font: inherit; text-align: center;
  }

  .batch-shared :is(.shared-code-block, .shared-terminal) { margin-block: 16px; }

  .batch-shared .shared-dock-panes { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); margin-block-end: 12px; }
  .batch-shared .shared-dock-pane { min-width: 0; background: var(--base); }
  .batch-shared .shared-dock-pane + .shared-dock-pane { border-inline-start: .5px solid var(--edge-4); }
  .batch-shared .shared-dock-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0; padding: 10px 6px 0 10px; list-style: none; }
  .batch-shared .shared-dock-tab {
    position: relative; display: flex; align-items: center; min-width: min(80px, 100%); max-width: 170px; height: 28px; padding-inline: 10px; border-radius: 8px; color: var(--secondary); font-size: 13px; line-height: 1.4;
  }
  .batch-shared .shared-dock-tab.is-selected { min-width: min(112px, 100%); padding-inline-end: 24px; color: var(--primary); background: var(--shared-dock-tab); }
  .batch-shared .shared-dock-title { min-width: 0; overflow: hidden; white-space: nowrap; }
  .batch-shared .shared-dock-close { position: absolute; inset: 4px 4px auto auto; display: grid; width: 20px; height: 20px; place-items: center; color: var(--tertiary); font-size: 14px; line-height: 1; }
  .batch-shared :is(.shared-dock-body, .shared-dock-empty) { padding: 12px; font-size: 13px; }
  .batch-shared .shared-dock-empty { color: var(--tertiary); }
  /* 随包 gradient-shadow-text.css:33–37（prominent），Dockkit 重绑描边到 L2。 */
  .batch-shared .shared-dock-float { overflow: hidden; border-radius: 28px; background: var(--layer-2); box-shadow: 0 0 0 .5px var(--edge-2), 0 3px 8px rgb(0 0 0 / 4%), 0 0 20px rgb(0 0 0 / 5%); }
  .batch-shared .shared-dock-zones { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; padding: 8px; background: color-mix(in srgb, var(--base) 72%, transparent); }
  .batch-shared .shared-dock-zone { display: grid; place-items: center; min-width: 0; padding: 12px; border: 1.5px dashed var(--edge-2); border-radius: 16px; color: var(--tertiary); text-align: center; font-size: 13px; }
  .batch-shared .shared-dock-zone.is-active { border-color: var(--shared-dock-accent); color: var(--secondary); background: color-mix(in srgb, var(--shared-dock-accent) 8%, transparent); }
`
