import {
  renderBrowserPreviewCarrier,
  renderBrowserPreviewFeedback,
  renderBrowserPreviewToolbar,
  renderButton,
  renderChangedFilesCard,
  renderDocumentPreviewFrame,
  renderDocumentPreviewImage,
  renderDocumentPreviewStatus,
  renderDocumentPreviewViewport,
  renderFileDiff,
  renderFileDiffStatus,
  renderHoverCard,
  renderHtmlPreviewCarrier,
  renderOfficeFontNotice,
  renderPdfPreviewPage,
  renderPresentedFileCard,
  renderPresentToolRow,
  renderReviewSummary,
  renderReviewToolbar,
  renderRightbarDirectory,
  renderRightbarFileNavigator,
  renderRightbarFileRow,
  renderSubagentLineageFeedback,
  renderSubagentLineageRows,
  renderSubagentReadOnlyComposer,
  renderTerminalBlock,
  renderTerminalCopyAction,
  renderTerminalDisclosure,
  renderTerminalFeedback,
  renderTerminalGuide,
  renderTerminalOutput,
  renderTerminalScreenSurface,
  renderToolCallTree,
  renderToolDetails,
  renderToolDiffBody,
  renderToolImageResult,
  renderToolIo,
  renderToolQuestionReceipt,
  renderToolQuestionTranscript,
  renderToolReadResult,
  renderToolRow,
  renderToolRowLinks,
  renderToolSearchResult,
  renderToolSkillRow,
  renderToolWebResult,
  renderTrajectoryBody,
  renderTrajectoryEventRow,
  renderTrajectoryInspectorDetails,
  renderTrajectoryInspectorPanel,
  renderTrajectoryLedger,
  renderTrajectoryLedgerGroup,
  renderTrajectoryLedgerLoading,
  renderTrajectoryTimeline,
  renderTrajectoryTimelineEvent,
  renderTrajectoryTimelineHistory,
  renderTrajectoryToolbar,
  renderTrajectoryToolbarSearch,
  renderBrowserIsolationNotice,
  renderCheckbox,
  renderDocumentCodePreview,
  renderDocumentFrontMatter,
  renderDocumentMarkdownPreview,
  renderDocumentTextPreview,
  renderDocumentViewerPicker,
  renderMenu,
  renderMenuItem,
  renderMenuSurface,
  renderRightbarDirectoryAction,
  renderRightbarDirectoryStatus,
  renderRightbarFileSearchField,
  renderRightbarFileTool,
  renderRightbarFileTypeIcon,
  renderRightbarSearchStatus,
  renderRightbarWorkspaceHeader,
  renderRightbarWorkspaceMissing,
  renderTerminalRecoveryAction,
  renderTooltip
} from '../../packages/ui/preview/preview.ts'
import { chatPanels } from './chat-batch.ts'
import type { GalleryCard, GalleryExample, GalleryMigrationMark, GalleryPack } from './gallery-types.ts'
import { sharedMarkdownExcerpt, sharedTerminalSample, sharedToolDiffSample } from './shared-batch.ts'
import { usepointPanels } from './usepoint-batch.ts'

const tools = '工具与结果'
const review = '交付与审阅'
const trajectory = '轨迹'
const rightbar = '右栏与预览'

const example = (
  title: string,
  evidence: string,
  refs: readonly string[],
  markup: string,
  kind: GalleryExample['kind'] = 'interactive',
  migration?: readonly GalleryMigrationMark[]
): GalleryExample => ({ title, evidence, refs, markup: `<div class="gt">${markup}</div>`, kind, ...(migration ? { migration } : {}) })
const reuse = (refs: readonly string[], entry: keyof typeof import('../../packages/ui/preview/preview.ts')): GalleryMigrationMark[] =>
  refs.map((ref) => ({ ref, status: 'reuse', library: { export: entry } }))
const toolLibrary = (refs: readonly string[], entry: keyof typeof import('../../packages/ui/preview/preview.ts')): GalleryMigrationMark[] =>
  refs.map((ref) => ({ ref, status: 'library', library: { export: entry } }))
const card = (id: string, title: string, section: string, ...examples: GalleryExample[]): GalleryCard => ({ id: `tool-${id}`, title, section, examples })
const button = (label: string, attrs = '') => `<button type="button"${attrs ? ` ${attrs}` : ''}>${label}</button>`
const pick = (key: string, label: string, active = false) => button(label, `data-select="${key}" aria-pressed="${active}"`)
const panel = (key: string, content: string, active = false) => `<div data-panel="${key}"${active ? '' : ' hidden'}>${content}</div>`
const bar = (content: string) => `<div class="gt-bar">${content}</div>`
const result = '<output class="gt-note" data-result aria-live="polite"></output>'
const simulate = (label: string, value: string) => renderButton({ label, small: true, resultText: `模拟：${value}` })
const disclosure = (label: string, body: string, open = false, className = '') =>
  `<details${className ? ` class="${className}"` : ''}${open ? ' open' : ''}><summary>${label}</summary>${body}</details>`
const dialog = (key: string, title: string, content: string) =>
  `<dialog class="gt-dialog" data-dialog="${key}" aria-label="${title}"><h4>${title}</h4>${content}${button('关闭', 'data-close-dialog')}</dialog>`
const launch = (key: string, label: string) => button(label, `data-open="${key}"`)
const status = (text: string, action = '', type = 'status') => `<div class="gt-status" role="${type}">${text}${action ? ` ${action}` : ''}</div>`
const dot = '<span class="gt-dot" aria-hidden="true"></span>'
const switcher = (variants: readonly (readonly [key: string, label: string, content: string])[]) =>
  `<div class="gt-bar" data-demo-controls>${variants.map(([key, label], i) => pick(key, label, i === 0)).join('')}</div>${variants.map(([key, , content], i) => panel(key, content, i === 0)).join('')}`
const io = (input: string, output = '', error = false) => renderToolIo({ input: input || undefined, output: output || undefined, error })
const toolHeading = (name: string, summary: string) =>
  `<span class="gt-tool-leading" aria-hidden="true">◇</span><span class="gt-tool-name">${name}</span><span class="gt-tool-separator" aria-hidden="true"></span><span class="gt-summary">${summary}</span>`
const toolRow = (heading: string, body: string, open = false) => disclosure(heading, `<div class="gt-tool-body">${body}</div>`, open, 'gt-tool')
const imageSrc =
  'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27168%27 height=%2796%27%3E%3Cpath fill=%27%2399b9db%27 d=%27M0 0h168v96H0z%27/%3E%3Cpath fill=%27%2352769f%27 d=%27M0 96 52 30l40 40 30-22 46 48z%27/%3E%3C/svg%3E'
const imageAlt = '合成示例图片：两段色块'
const image = `<img class="gt-fixture" width="168" height="96" alt="${imageAlt}" src="${imageSrc}">`

const readSample = chatPanels[2].markup
const fileTreeSample = chatPanels[4].markup
const reviewSample = usepointPanels[7].markup
const terminalSample = `<div class="batch-shared">${sharedTerminalSample}</div>`
const diffSample = sharedToolDiffSample
const markdownSample = `<div class="batch-shared">${sharedMarkdownExcerpt}</div>`
const wrapCheckbox = renderCheckbox({ label: '换行' })
const readActions = `<span class="gt-bar">${wrapCheckbox}${simulate('复制', '合成 Read 正文已选入复制示意。')}</span>`

const toolCards = [
  card(
    'row',
    '工具行 · 标题、摘要、展开',
    tools,
    example(
      '准备、运行、成功、失败、停止及纯标题',
      'ToolRow.tsx:215–330、420–439；ToolRow.module.css:1–43、165–173、243–313。准备不展开；输入、输出分别滚动，失败只给输出与摘要着错误色。离线仅静态模拟摘要状态，不复刻宿主 Shimmer。',
      ['tool.row.header', 'tool.row.expansion', 'tool.result.generic-io', 'tool.result.error-output'],
      `<div>
      ${renderToolRow({ name: 'Read', summary: '准备中' })}
      ${renderToolRow({ name: 'Read', summary: '正在读取 src/readme.md', bodyHtml: io('路径：src/readme.md') })}
      ${renderToolRow({ name: 'Tool', summary: '整理目录摘要', bodyHtml: io('路径：demo/docs\n格式：纯文本', '已汇总 12 项'), open: true })}
      ${renderToolRow({ name: 'Read', summary: '未找到文件', tone: 'error', bodyHtml: io('路径：src/missing.md', '未找到文件\n请检查文件路径。', true) })}
      ${renderToolRow({ name: 'Search', summary: '已停止', tone: 'stopped', bodyHtml: io('查询：preview', '操作已停止') })}
      ${renderToolRow({ name: 'Tool' })}</div>`,
      'interactive',
      [
        ...toolLibrary(['tool.row.header', 'tool.row.expansion'], 'renderToolRow'),
        ...toolLibrary(['tool.result.generic-io', 'tool.result.error-output'], 'renderToolIo')
      ]
    ),
    example(
      '路径与网页链接用点',
      'ToolRow.tsx:235–308、ToolRow.module.css:91–163；路径和网页入口同区，有条件才出现。按钮只打开本地合成文件，网页不导航。',
      ['tool.row.link'],
      `${renderToolRowLinks('Read', { files: [{ label: 'src/readme.md:12', dialog: 'source' }] })}
      ${renderToolRowLinks('Edit', { files: [{ from: 'src/draft.md', label: 'src/readme.md' }, { label: 'docs/index.md' }] })}
      ${renderToolRowLinks('WebFetch', { url: 'https://example.invalid/notes' })}
      ${dialog('source', 'src/readme.md:12', readSample)}`,
      'interactive',
      toolLibrary(['tool.row.link'], 'renderToolRowLinks')
    ),
    example(
      '提问工具入口与原始记录回退',
      '随包 QuestionToolRow.tsx:24–59、QuestionToolRow.module.css:1–31；官方 9c2670d 的 AskQuestionCard.tsx:11–40 与配套 CSS。展开显示只读已答（逐条答案或跳过）／未答（结论和问题列表）；原始 IO 回退与离线入口不模拟会话问卷。',
      ['tool.question.row'],
      `${renderToolQuestionReceipt({ summary: '选择摘要格式', panel: { dialog: 'question-record', label: '查看提问' } })}
      ${renderToolQuestionReceipt({
        summary: '已答记录',
        open: true,
        recordHtml: renderToolQuestionTranscript({
          kind: 'answered',
          skippedLabel: '已跳过',
          questions: [
            { question: '请选择摘要格式', answers: ['简短摘要'] },
            { question: '摘要中要保留哪些内容？', answers: ['主要结论', '后续步骤'] },
            { question: '需要附上原始材料吗？', answers: [] }
          ]
        })
      })}
      ${renderToolQuestionReceipt({
        summary: '未答记录',
        open: true,
        recordHtml: renderToolQuestionTranscript({
          kind: 'unanswered',
          verdict: '未作答',
          questions: ['请选择摘要格式', '摘要中要保留哪些内容？']
        })
      })}
      ${renderToolQuestionReceipt({ summary: '原始记录', recordHtml: io('选择摘要格式', '选择：简短摘要'), open: true })}
      ${dialog('question-record', '提问记录', '<p>请选择摘要格式</p><p>选择：简短摘要</p>')}`,
      'interactive',
      toolLibrary(['tool.question.row'], 'renderToolQuestionTranscript')
    )
  ),
  card(
    'terminal-output',
    '工具结果 · 只读终端与退出 Tag',
    tools,
    example(
      '命令、目录、输出、复制与终态',
      'ToolRow.tsx:223–229,320,336–344；ExitCodeBadge.tsx:10–16、CSS:1–14；主包 15hvo。中性 Tag 仅失败点使用错误色；聊天传 maxLines=Infinity，因此展开只在下方单列基元状态。',
      ['tool.result.terminal-use', 'tool.result.exit-code'],
      `${renderToolRow({ name: 'Terminal', summary: 'preview --summary', exitLabel: '退出码 1', bodyHtml: terminalSample, open: true })}
      ${switcher([
        [
          'running',
          '运行中',
          `<div class="batch-shared">${renderTerminalBlock({ command: 'preview --summary', cwd: '~/demo', headerHtml: dot, outputHtml: renderTerminalOutput('正在读取示例…') })}</div>`
        ],
        [
          'success',
          '正常退出',
          `<div class="batch-shared">${renderTerminalBlock({ command: 'preview --summary', headerHtml: renderTerminalCopyAction('复制', '模拟：已复制合成输出；未写入剪贴板。'), outputHtml: renderTerminalOutput('Summary ready.') })}</div>`
        ],
        ['empty', '无输出', `<div class="batch-shared">${renderTerminalBlock({ command: 'preview --summary' })}</div>`]
      ])}${result}${renderTerminalDisclosure('展开终端输出（共用块）', renderTerminalOutput('第一段\n第二段\n末段'))}`,
      'interactive',
      [...reuse(['tool.result.terminal-use'], 'renderTerminalBlock'), ...toolLibrary(['tool.result.exit-code'], 'renderToolExitBadge')]
    )
  ),
  card(
    'diff',
    '工具 DiffBlock · 路径、增删、折叠与换行',
    tools,
    example(
      '聊天用点：首尾与中段',
      'ToolRow.tsx:345–358、diff-card-model.ts:7–8；DiffBlock.tsx / CSS 同主包 1cyuy。默认横向滚动，聊天 maxLines=9，基元默认 16；模拟复制包含折叠行，不读写剪贴板。',
      ['tool.diff.row-mark', 'tool.diff.viewport'],
      toolRow(
        toolHeading('Edit', '<span class="gt-good">+3</span> <span class="gt-error">−1</span>'),
        `<div class="batch-shared gt-wrap-area">
      <div class="gt-bar">${wrapCheckbox}${simulate('复制', '复制内容包含全部差异行。')}</div>
      ${diffSample}<div class="shared-tool-diff">${renderToolDiffBody(
        Array.from({ length: 4 }, (_, i) => ({ kind: 'context', text: `item-${i + 1}: ${'preview '.repeat(14)}` })),
        '工具差异前段'
      )}
      ${disclosure(
        '展开中间 5 行',
        renderToolDiffBody(
          Array.from({ length: 5 }, (_, i) => ({ kind: 'context', text: `middle-${i + 1}: preview` })),
          '工具差异中段'
        )
      )}
      ${renderToolDiffBody(
        [
          { kind: 'deletion', text: 'footer: old' },
          { kind: 'addition', text: 'footer: ready' }
        ],
        '工具差异后段'
      )}</div></div>${result}`,
        true
      ),
      'interactive',
      reuse(['tool.diff.row-mark', 'tool.diff.viewport'], 'renderToolDiffBody')
    )
  ),
  card(
    'read-search',
    '工具结果 · Read 与 Search',
    tools,
    example(
      'Read：路径、读取窗口、行号与定长预览',
      'ToolRow.tsx:359–361、主包 cf6qc / 1mqf1。[ReadBlock](https://github.com/deepseek-ai/deepseek-harness/blob/9c2670d3bce5275e0d1610272958121af87787bb/packages/client/ui-primitives/src/ReadBlock.tsx) 有词元时逐片着色，否则保留原文；亮暗色取随包 shiki.css。仅演示调用方提供的合成词元，不载入语法引擎；本分支无独立空态。',
      ['tool.result.read-use', 'tool.result.shared-rendering'],
      renderToolRow({
        name: 'Read',
        summary: 'src/readme.md:12',
        open: true,
        bodyHtml: `<div class="gt-wrap-area">
      ${renderToolReadResult({
        path: 'src/readme.md',
        windowLabel: '第 12–14 行 · 共 82 行',
        actionsHtml: readActions,
        lines: [
          { number: 12, text: '# preview' },
          { number: 13, text: '' },
          { number: 14, text: 'name: preview' }
        ],
        more: {
          label: '显示更多行',
          lines: [
            { number: 15, text: 'mode: preview' },
            { number: 16, text: 'end: true' }
          ]
        }
      })}
      ${renderToolReadResult({
        path: 'src/status.ts',
        windowLabel: '合成词元 · TypeScript',
        lines: [
          { number: 1, text: 'const ready = true', tokens: [{ text: 'const', kind: 'keyword' }, { text: ' ready = ' }, { text: 'true', kind: 'constant' }] }
        ]
      })}
      </div>${result}`
      }),
      'interactive',
      toolLibrary(['tool.result.read-use', 'tool.result.shared-rendering'], 'renderToolReadResult')
    ),
    example(
      'Search：文件折叠、路径、空态与回执截断',
      'ToolRow.tsx:383–406、ToolRow.module.css:333–342、search-card-model.ts:50–98；主包 74wpx。文件头可分别折叠；行号和原文不加树搜索的 mark；本地展开不恢复被截断的回执。',
      ['tool.result.search-use', 'tool.result.search-truncation', 'tool.result.shared-rendering'],
      renderToolRow({
        name: 'Search',
        summary: 'preview',
        open: true,
        bodyHtml:
          switcher([
            [
              'hits',
              '文本命中',
              renderToolSearchResult({
                summary: '3 处匹配 · 2 个文件',
                copyHtml: simulate('复制', '合成命中已选入复制示意。'),
                files: [
                  {
                    path: 'src/readme.md',
                    count: 2,
                    open: true,
                    hits: [{ number: 12, text: '# preview' }],
                    more: { label: '显示本地折叠行', hits: [{ number: 14, text: 'name: preview' }] }
                  },
                  { path: 'docs/intro.md', count: 1, hits: [{ number: 7, text: 'preview notes' }] }
                ]
              })
            ],
            ['paths', '路径列表', renderToolSearchResult({ summary: '2 个文件', paths: ['src/readme.md', 'docs/intro.md'] })],
            [
              'capped',
              '回执截断',
              renderToolSearchResult({
                summary: '已显示 200 处匹配',
                recovery: '结果超出返回上限；可缩小搜索范围重新查看。',
                files: [{ path: 'src/readme.md', count: 1, open: true, hits: [{ number: 12, text: '# preview' }] }]
              })
            ],
            ['empty', '空结果', renderToolSearchResult({ summary: '0 处匹配', empty: '未找到匹配项。' })],
            ['error', '失败', io('', '无法读取搜索范围', true)]
          ]) + result
      }),
      'interactive',
      toolLibrary(['tool.result.search-use', 'tool.result.search-truncation', 'tool.result.shared-rendering'], 'renderToolSearchResult')
    )
  ),
  card(
    'web-image',
    '工具结果 · Web 与图片',
    tools,
    example(
      'Web 搜索回答、来源、空态与抓取',
      'ToolRow.tsx:408–410、web-card-model.ts:34–91；主包 1j4y1。回答复用 Markdown，来源链接只示意焦点与下划线。抓取 URL 无实际链接；HTTP 是普通次文字，「预览说明」留作样例注释。',
      ['tool.result.web-use', 'tool.result.shared-rendering'],
      renderToolRow({
        name: 'WebSearch',
        summary: '示例文档',
        open: true,
        bodyHtml: switcher([
          [
            'search',
            '搜索与来源',
            renderToolWebResult({
              kind: 'search',
              answerHtml: '<p>示例回答：预览内容来自以下条目。</p>',
              sources: [{ label: '示例文档', published: '2026-01-01', snippet: '这是一条来源摘要。' }]
            })
          ],
          ['none', '无结果', renderToolWebResult({ kind: 'search', empty: '没有搜索结果。' })],
          [
            'fetch',
            '抓取',
            `${renderToolWebResult({
              kind: 'fetch',
              url: 'https://example.invalid/notes',
              status: 'HTTP 200',
              truncated: '内容已截断'
            })}<p class="gt-note">预览说明</p>`
          ]
        ])
      }),
      'interactive',
      toolLibrary(['tool.result.web-use', 'tool.result.shared-rendering'], 'renderToolWebResult')
    ),
    example(
      '图片展示槽、路径、正常与缩放后尺寸',
      'ToolRow.tsx:207–209,361–390、ToolRow.module.css:323–365；图片槽与元数据分开，空槽仍显示路径和尺寸。合成图片只示意槽内容，无聊天画廊外观或灯箱。',
      ['tool.result.image-use'],
      `${renderToolRow({
        name: 'Read',
        summary: 'preview.svg',
        open: true,
        bodyHtml: renderToolImageResult({
          path: 'assets/preview.svg',
          sizes: ['168 × 96 · 220 B'],
          slotHtml: image
        })
      })}
      ${renderToolRow({
        name: 'Read',
        summary: 'preview-large.png',
        bodyHtml: renderToolImageResult({
          path: 'assets/preview-large.png',
          sizes: ['960 × 540（原始 1920 × 1080）· 128 KB'],
          extra: '示例图片的附加说明。'
        })
      })}`,
      'interactive',
      toolLibrary(['tool.result.image-use'], 'renderToolImageResult')
    )
  ),
  card(
    'details',
    '工具详情、子调用与技能',
    tools,
    example(
      '可解析详情和检查用点',
      'ToolDetails.tsx:48–139、ToolDetails.module.css:1–39,125–151、ToolRow.tsx:408–451、ToolRow.module.css:185–233。可解析记录才显示结构化字段；检查仅打开本地合成文本，不进入轨迹。',
      ['tool.result.structured-detail'],
      `${renderToolRow({
        name: 'Tool',
        summary: '文件操作',
        open: true,
        bodyHtml: renderToolDetails({
          fields: [
            { label: '路径', value: 'docs/index.md' },
            { label: '结果', value: '完成' }
          ],
          inspect: { label: '检查', dialog: 'inspect-tool' }
        })
      })}
      ${dialog('inspect-tool', '检查工具记录', '<pre>{ "path": "docs/index.md", "status": "ok" }</pre>')}`,
      'interactive',
      toolLibrary(['tool.result.structured-detail'], 'renderToolDetails')
    ),
    example(
      '阶段、嵌套子调用与技能正文',
      'ToolCallTree.tsx:9–11,62–101、ToolCallTree.module.css:5–12；固定源码 SkillRow.tsx:102–169、SkillRow.module.css:112–149。子调用在原子行之后；技能指引为纯文本，输入候选和引用 Chip 仍归会话。',
      ['tool.call-tree', 'tool.skill.use'],
      `${renderToolCallTree(renderToolRow({ name: 'Tool', summary: '准备中' }))}
      ${renderToolCallTree(renderToolRow({ name: 'Tool', summary: '2 个子调用' }), [
        renderToolCallTree(renderToolRow({ name: 'Read', summary: 'docs/index.md', bodyHtml: status('运行中') })),
        renderToolCallTree(renderToolRow({ name: 'Search', summary: 'preview', bodyHtml: io('preview', '2 处匹配'), open: true }))
      ])}
      ${renderToolSkillRow({ summary: '准备中', phase: 'preparing' })}
      ${renderToolSkillRow({ summary: '示例笔记', phase: 'running' })}
      ${renderToolSkillRow({ summary: '示例笔记', phase: 'result', instructions: { label: '技能指引', text: '整理并呈现示例笔记。' } })}
      ${renderToolSkillRow({ summary: '未找到指引', phase: 'error', instructions: { label: '技能指引', text: '未找到指引' } })}
      ${renderToolSkillRow({ summary: '已停止', phase: 'stopped' })}`,
      'interactive',
      [...toolLibrary(['tool.call-tree'], 'renderToolCallTree'), ...toolLibrary(['tool.skill.use'], 'renderToolSkillRow')]
    )
  )
]

const fileDiff = (split = false) =>
  `<div class="batch-usepoint">${
    split
      ? renderFileDiff({
          label: '文件差异 · 双栏',
          columns: [
            [{ kind: 'context', from: 3, text: '标题' }, { kind: 'deletion', from: 4, text: '旧版摘要' }, null],
            [
              { kind: 'context', to: 3, text: '标题' },
              { kind: 'addition', to: 4, text: '新版摘要' },
              { kind: 'addition', to: 5, text: '更长的示例内容 '.repeat(7) }
            ]
          ]
        })
      : renderFileDiff({
          label: '文件差异 · 统一',
          rows: [
            { kind: 'context', from: 3, to: 3, text: '标题' },
            { kind: 'deletion', from: 4, text: '旧版摘要' },
            { kind: 'addition', to: 4, text: '新版摘要 '.repeat(12) }
          ]
        })
  }</div>`

const reviewCards = [
  card(
    'subagents',
    '子代理 · 子会话、来源与只读',
    tools,
    example(
      '资源挂载与只读编辑区替换',
      'sidebar-chat/index.tsx:120–164、SubagentReadOnlyComposer.tsx:5–28 与 CSS:1–20。迁入只读替换提示；样例只放合成会话内容，实际挂载属宿主，无资源分支不挂会话。',
      ['tool.subagent.conversation-body', 'tool.subagent.read-only-composer'],
      switcher([
        [
          'embedded',
          '有子会话资源',
          `<section class="gt-frame" aria-label="子会话用点">${markdownSample}${renderSubagentReadOnlyComposer('只读会话', '此子会话不能在这里继续编辑。')}</section>`
        ],
        ['missing', '无子会话资源', '<div class="gt-carrier" aria-label="无会话正文"></div>']
      ]),
      'interactive',
      [
        ...toolLibrary(['tool.subagent.read-only-composer'], 'renderSubagentReadOnlyComposer'),
        {
          ref: 'tool.subagent.conversation-body',
          status: 'host',
          evidence: 'sidebar-chat/index.tsx:120–164；映射核对:15。',
          reason: '子会话资源决定实际会话挂载；不迁聊天正文或跨扩展内容。'
        }
      ]
    ),
    example(
      '来源菜单：当前、外部、分支及读取失败',
      'SubagentHeaderLineage.tsx:263–278,354–425、同名 CSS:247–515。复用菜单面；当前项有标记，外部不可选，右栏是当前项之外的本地来源动作。选择、打开及重试均为合成。',
      ['tool.subagent.lineage-rows', 'tool.subagent.lineage-feedback'],
      `${disclosure(
        '子代理来源',
        renderSubagentLineageRows(
          [
            { label: '当前 · 摘要助手', selection: 'this-agent', current: true },
            { label: '同会话 · 文件整理', selection: 'branch-agent', aside: { label: '在右栏打开', dialog: 'agent' } },
            { label: '外部会话 · 不可选', external: true },
            { label: '分支 · 2 个子会话', children: ['子会话 A', '子会话 B'] }
          ],
          renderSubagentLineageFeedback({ error: '无法读取来源。', retry: '重试', result: '模拟：已请求重新读取来源；没有读取宿主。' })
        ) +
          panel('this-agent', status('当前来源：摘要助手'), true) +
          panel('branch-agent', status('已选来源：文件整理')),
        true
      )}
      ${result}${dialog('agent', '子会话 · 文件整理', markdownSample)}`,
      'interactive',
      [
        ...toolLibrary(['tool.subagent.lineage-rows'], 'renderSubagentLineageRows'),
        ...toolLibrary(['tool.subagent.lineage-feedback'], 'renderSubagentLineageFeedback')
      ]
    )
  ),
  card(
    'delivery',
    '回合尾 · 变更卡、交付轨与 Present',
    review,
    example(
      '单／多文件变更与悬停差异预览',
      'ChangedFiles.tsx:37–120、ChangedFiles.module.css:2–43；HoverCard 是差异预览载体，不是 Tooltip。悬停和聚焦只显示合成差异，不复刻宿主延迟、取数与定位；点击打开本地审阅。',
      ['review.changed-files.card', 'review.changed-files.expansion', 'review.changed-files.hover-use'],
      `${renderChangedFilesCard({
        title: '2 个变更文件',
        counts: { added: '+5', removed: '−1' },
        files: [
          { path: '示例／记录.md', added: '+2', removed: '−1' },
          { path: '示例／摘要.md', added: '+3' }
        ]
      })}
      <div class="gt-hover">
      ${renderChangedFilesCard({ title: '示例／索引.md', counts: { added: '+1' }, previewAttributes: 'data-open="review-changed"', previewLabel: '预览差异' })}
      <div class="gt-hovercard">${renderHoverCard('document', `<p class="gt-note">示例／索引.md</p>${fileDiff()}`)}</div></div>
      ${dialog('review-changed', '审阅：示例／索引.md', fileDiff())}
      ${renderChangedFilesCard({
        title: '8 个变更文件',
        counts: { added: '+2', removed: '−1' },
        files: [{ path: '示例／目录.md', added: '+2' }, { path: '示例／索引.md', removed: '−1' }, { path: '示例／第 1 节.md' }, { path: '示例／第 2 节.md' }],
        more: { label: '显示其余文件', files: ['第 3 节', '第 4 节', '附录', '参考'].map((name) => ({ path: `示例／${name}.md` })) }
      })}`,
      'interactive',
      [
        ...toolLibrary(['review.changed-files.card', 'review.changed-files.expansion'], 'renderChangedFilesCard'),
        ...reuse(['review.changed-files.hover-use'], 'renderHoverCard')
      ]
    ),
    example(
      '交付轨的打开反馈与交付工具行',
      'Deliverables.tsx:69–126、PresentedFileCard.tsx:23–57、Deliverables.module.css:2–25、PresentRow.tsx:30–57、PresentRow.module.css:1–5。只迁单文件声明卡、局部反馈和独立的 Present 记录；动作不调宿主，不包含真实外开或多文件轨。',
      ['review.deliverables.rail', 'review.deliverables.open-feedback', 'review.deliverables.present-row'],
      `${switcher([
        ['ready', '可打开', renderPresentedFileCard({ file: '示例交付.md', actionsHtml: simulate('原生打开', '原生打开已请求；未打开系统应用。') })],
        [
          'busy',
          '打开中',
          renderPresentedFileCard({
            file: '示例交付.md',
            phase: 'busy',
            status: '打开中',
            actionsHtml: renderButton({ label: '原生打开', small: true, disabled: true })
          })
        ],
        ['offline', '宿主不可用', renderPresentedFileCard({ file: '示例交付.md', phase: 'unavailable', status: '此环境无法原生打开' })],
        [
          'fail',
          '失败与重试',
          renderPresentedFileCard({ file: '示例交付.md', phase: 'error', status: '打开失败', actionsHtml: simulate('重试', '只重置合成打开状态。') })
        ]
      ])}${result}${renderPresentToolRow({ name: '交付文件', status: '已交付', paths: '示例交付.md', output: '输出／示例交付.md' })}
      ${renderPresentToolRow({ name: '交付文件' })}`,
      'interactive',
      [
        ...toolLibrary(['review.deliverables.rail', 'review.deliverables.open-feedback'], 'renderPresentedFileCard'),
        ...toolLibrary(['review.deliverables.present-row'], 'renderPresentToolRow')
      ]
    )
  ),
  card(
    'file-review',
    '文件审阅 · 顶栏与 FileDiff',
    review,
    example(
      '文件、外开、摘要与视图切换',
      'Windows 随包 ReviewTab.tsx:55–155、ReviewTab.module.css:5–27；FileDiff.tsx:177–257、CSS:2–30。归并选择触发、工具及摘要；换行只作用于正文，外开只记录离线反馈，不验证原生结果。',
      [
        'review.toolbar.file-selector',
        'review.toolbar.view-actions',
        'review.toolbar.external-open',
        'review.toolbar.summary',
        'review.file-diff.layout',
        'review.file-diff.gutter',
        'review.file-diff.rows'
      ],
      `<div class="gt-frame gt-wrap-area batch-usepoint">${renderReviewToolbar(
        '选择文件 ▾',
        renderMenu(
          renderMenuItem('记录.md', 'data-select="unified" aria-pressed="true"') + renderMenuItem('附录.md', 'data-select="second" aria-pressed="false"')
        ),
        button('统一', 'class="dsh-review-action" data-select="unified" aria-pressed="true"') +
          button('双栏', 'class="dsh-review-action" data-select="split" aria-pressed="false"') +
          wrapCheckbox +
          button('在外部打开', 'class="dsh-review-action" data-result-text="模拟：仅记录一次外开操作；没有打开文件。"')
      )}
      ${panel('unified', renderReviewSummary('记录.md', '+1', '−1') + fileDiff(), true)}
      ${panel('split', renderReviewSummary('记录.md', '+2', '−1') + fileDiff(true))}
      ${panel('second', renderReviewSummary('附录.md', '+1') + renderFileDiff({ label: '附录文件差异', rows: [{ kind: 'addition', to: 1, text: '附录' }] }))}${result}</div>`,
      'interactive',
      [
        ...toolLibrary(['review.toolbar.file-selector', 'review.toolbar.view-actions', 'review.toolbar.external-open'], 'renderReviewToolbar'),
        ...toolLibrary(['review.toolbar.summary'], 'renderReviewSummary'),
        ...reuse(['review.file-diff.layout', 'review.file-diff.gutter', 'review.file-diff.rows'], 'renderFileDiff')
      ]
    ),
    example(
      '加载、缺失、失败、二进制与超大',
      'FileDiff.tsx:141–157、FileDiff.module.css:4。加载是状态段落，缺失、失败和格式回退分别显示；仅失败有小尺寸重试按钮，不读本机文件。',
      ['review.file-diff.load-status', 'review.file-diff.format-fallback'],
      `${switcher([
        ['loading', '加载', renderFileDiffStatus('loading', '正在读取文件差异…')],
        ['missing', '缺失', renderFileDiffStatus('missing', '没有可用的文件差异。')],
        [
          'error',
          '失败',
          renderFileDiffStatus(
            'error',
            '读取差异失败。',
            renderButton({
              label: '重试',
              small: true,
              resultText: '模拟：已重试合成差异读取。'
            })
          )
        ],
        ['binary', '二进制', renderFileDiffStatus('binary', '二进制文件无法显示文本差异。')],
        ['large', '过大', renderFileDiffStatus('oversized', '文件过大，无法预览差异。')]
      ])}${result}${reviewSample}`,
      'interactive',
      toolLibrary(['review.file-diff.load-status', 'review.file-diff.format-fallback'], 'renderFileDiffStatus')
    )
  )
]

const trajectoryEvents = [
  ['input', '输入', '消息', '用户请求', '合成请求：整理示例笔记。'],
  ['model', '模型', '模型响应', '模型响应', '正在整理摘要。'],
  ['tool', '工具', '工具结果', '搜索失败', '未能读取合成搜索范围。']
] as const

type InspectorTab = Parameters<typeof renderTrajectoryInspectorDetails>[0][number]
const inspectorTabs = (key: string, body: string): readonly InspectorTab[] =>
  key === 'tool'
    ? [
        { label: '摘要', bodyHtml: '<dl><dt>状态</dt><dd>失败</dd></dl>' },
        { label: '参数', rawText: '{ "query": "preview" }' },
        {
          label: '结果',
          bodyHtml: `<section><h5>原始结果</h5><p class="dsh-trajectory-detail-empty">没有可用的输出明细。</p></section><section><h5>渲染结果</h5><p class="gt-error">${body}</p></section>`
        },
        { label: '定义', emptyLabel: '未记录工具定义。' },
        { label: '耗时', bodyHtml: '<dl><dt>持续时间</dt><dd>240 ms</dd></dl>' }
      ]
    : [
        { label: '摘要', bodyHtml: `<p>${body}</p>` },
        { label: '预览', bodyHtml: `<div class="batch-shared"><div class="shared-markdown"><p>${body}</p></div></div>` },
        { label: '原文', rawText: body }
      ]

const inspectorSpecimens: readonly (readonly [string, readonly InspectorTab[]])[] = [
  ['系统提示 · 仅提示词', [{ label: '系统提示词', emptyLabel: '没有记录系统提示词。' }]],
  ['系统提示 · 含工具目录', [{ label: '系统提示词' }, { label: '工具', emptyLabel: '没有记录工具定义。' }]],
  [
    '系统更新',
    [
      {
        label: '差异',
        bodyHtml:
          '<section><h5>系统提示词</h5><pre>@@ -1 +1 @@\n<span class="gt-error">- 整理示例</span>\n<span class="gt-good">+ 汇总示例</span></pre></section>'
      },
      { label: '系统提示词' },
      { label: '工具' }
    ]
  ],
  ['压缩记录', [{ label: '摘要' }, { label: '原始输出', rawText: '已汇总前序示例。' }]],
  ['有来源的消息', [{ label: '摘要' }, { label: '预览' }, { label: '原文' }, { label: '来源', rawText: '{ "kind": "goal", "round": 2 }' }]],
  ['代码工具', [{ label: '摘要' }, { label: '源码', rawText: 'const summary = "preview"' }, { label: '结果' }, { label: '定义' }, { label: '耗时' }]],
  ['请求 · 有选项记录', [{ label: '摘要' }, { label: '选项', rawText: '{ "model": "preview" }' }, { label: '用量' }, { label: '耗时' }]],
  ['请求 · 无选项记录', [{ label: '摘要' }, { label: '用量', emptyLabel: '未报告用量。' }, { label: '耗时' }]]
]

const trajectoryInspectorSelect = (key: string) => `data-select="event-${key}" data-select-group="trajectory-inspector"`
const trajectoryEventSelect = (key: string) => `${trajectoryInspectorSelect(key)} aria-pressed="${key === 'model'}"`

const trajectoryScene = (mode: 'duration' | 'equal' | 'range') => {
  const lanes = trajectoryEvents.map(([key, lane, detail, label], i) => ({
    label: lane,
    eventHtml: renderTrajectoryTimelineEvent({
      label,
      kind: key === 'tool' ? 'tool' : key === 'model' ? 'message' : 'user',
      error: key === 'tool',
      current: key === 'model',
      outside: mode === 'range' && key === 'input',
      attributes: `${trajectoryEventSelect(key)} data-filter-dim="trajectory-events" data-filter-text="${lane} ${detail} ${label}"
        style="--dsh-trajectory-event-start:${[26, 39, 62][i]}%;--dsh-trajectory-event-size:${mode === 'equal' ? 17 : [16, 41, 24][i]}%"`
    })
  }))
  const events = trajectoryEvents.map(([key, lane, detail, label]) =>
    renderTrajectoryEventRow({
      contentHtml: button(label, trajectoryEventSelect(key)),
      detail,
      state: key === 'tool' ? 'error' : key === 'model' ? 'running' : undefined,
      outside: mode === 'range' && key === 'input',
      attributes: `data-filter-item="trajectory-events" data-filter-text="${lane} ${detail} ${label}"`
    })
  )
  const request = renderTrajectoryLedgerGroup(
    'request',
    '请求 01',
    events[0] + events[1] + renderTrajectoryLedgerGroup('call', '子调用', events[2], true),
    true
  )
  return {
    mode,
    timeline: renderTrajectoryTimeline({ label: '轨迹时间线', lanes, boundary: 31, selection: mode === 'range' ? { start: 33, size: 50 } : undefined }),
    ledger: renderTrajectoryLedger(renderTrajectoryLedgerGroup('turn', '回合 1', request, true))
  }
}

const trajectoryScenes = (['duration', 'equal', 'range'] as const).map(trajectoryScene)
const trajectoryToggle = (key: string, label: string, active = false) =>
  button(label, `class="dsh-trajectory-toggle" data-select="${key}" aria-pressed="${active}"`)
const trajectoryFold = (key: string, label: string) =>
  `<label class="dsh-trajectory-fold"><input type="checkbox" class="gt-collapse-${key}"><span aria-hidden="true"></span>${label}</label>`

const trajectoryCards = [
  card(
    'trajectory',
    '轨迹 · 同屏与事件检查器',
    trajectory,
    example(
      '时长、三层折叠、搜索和区间联动',
      '随包 TrajectoryView.tsx:544–615；TrajectoryToolbar.tsx:58–143、CSS:1–114,149–230；TrajectoryTable.tsx:2600–3270、CSS:1–158,181–395,888–982；' +
        'TrajectoryTimeline.tsx:432–730、CSS:1–329。搜索过滤合成账本、淡化时间线未匹配块；区间外行只弱化。真实时间开关隐藏。' +
        '检查器参考 TrajectoryTable.tsx:3011–3140、CSS:888–984,2069–2080；调宽命中条透明且由宿主处理。' +
        '详情采用随包 TSX:231–244,993–1027,3140–3165,3291–3369,3536–3601 与 CSS:986–1062,2062–2067 的标签、正文槽和缺数据提示。只切换预先给出的合成内容；不实时读取记录，不重做 JSON 树、来源追溯或事件分派。',
      [
        'trajectory.body',
        'trajectory.toolbar.duration-mode',
        'trajectory.toolbar.collapse',
        'trajectory.toolbar.search',
        'trajectory.ledger.grouping',
        'trajectory.ledger.event-row',
        'trajectory.inspector.panel',
        'trajectory.inspector.detail',
        'trajectory.timeline.lanes',
        'trajectory.timeline.event-block',
        'trajectory.timeline.selection'
      ],
      `<div class="gt-frame gt-trace">${renderTrajectoryBody(
        renderTrajectoryToolbar(
          trajectoryToggle('duration', '<span aria-hidden="true">◷</span> 时长', true) +
            trajectoryToggle('equal', '等宽') +
            trajectoryFold('turn', '回合') +
            trajectoryFold('request', '请求') +
            trajectoryFold('call', '子调用') +
            trajectoryToggle('range', '示例选区'),
          renderTrajectoryToolbarSearch('搜索事件', '搜索事件，例如：失败', 'trajectory-events')
        ),
        trajectoryScenes.map(({ mode, timeline }) => panel(mode, timeline, mode === 'duration')).join(''),
        trajectoryScenes.map(({ mode, ledger }) => panel(mode, ledger, mode === 'duration')).join(''),
        trajectoryEvents
          .map(([key, , detail, label, body]) =>
            renderTrajectoryInspectorPanel({
              title: `${detail} · ${label}`,
              location: '回合 1 · 请求 01',
              bodyHtml: renderTrajectoryInspectorDetails(inspectorTabs(key, body), `trajectory-detail-${key}`),
              closeAttributes: `${trajectoryInspectorSelect('closed')} data-return-select="event-${key}"`,
              attributes: `data-panel="event-${key}" data-panel-group="trajectory-inspector"${key === 'model' ? '' : ' hidden'}`
            })
          )
          .join('')
      )}<p class="gt-sr" data-panel="event-closed" data-panel-group="trajectory-inspector" tabindex="-1" hidden>事件检查器已关闭</p></div>${disclosure(
        '其他详情类别（合成静态对照）',
        inspectorSpecimens
          .map(([label, tabs]) => `<section class="gt-frame" aria-label="${label}"><h5>${label}</h5>${renderTrajectoryInspectorDetails(tabs)}</section>`)
          .join('')
      )}`,
      'interactive',
      [
        ...toolLibrary(['trajectory.body'], 'renderTrajectoryBody'),
        ...toolLibrary(['trajectory.ledger.grouping'], 'renderTrajectoryLedgerGroup'),
        ...toolLibrary(['trajectory.inspector.panel'], 'renderTrajectoryInspectorPanel'),
        ...toolLibrary(['trajectory.inspector.detail'], 'renderTrajectoryInspectorDetails'),
        ...reuse(['trajectory.timeline.selection'], 'renderTrajectoryTimeline'),
        { ref: 'trajectory.toolbar.duration-mode', status: 'library', library: { export: 'renderTrajectoryToolbar' } },
        { ref: 'trajectory.toolbar.collapse', status: 'library', library: { export: 'renderTrajectoryToolbar' } },
        { ref: 'trajectory.toolbar.search', status: 'library', library: { export: 'renderTrajectoryToolbarSearch' } },
        { ref: 'trajectory.ledger.event-row', status: 'library', library: { export: 'renderTrajectoryEventRow' } },
        { ref: 'trajectory.timeline.lanes', status: 'library', library: { export: 'renderTrajectoryTimeline' } },
        { ref: 'trajectory.timeline.event-block', status: 'library', library: { export: 'renderTrajectoryTimelineEvent' } }
      ]
    ),
    example(
      '账本加载与时间线历史／空态分列',
      '随包 TrajectoryTable.tsx:2653–2723、CSS:25–85；TrajectoryTimeline.tsx:202–236,355–407,607–618、CSS:64–113。账本初始提示和补旧页按钮分列；时间线历史忙态是绘图区左缘省略号，不请求分页。无时序不是搜索无匹配。',
      ['trajectory.ledger.loading', 'trajectory.timeline.empty', 'trajectory.timeline.history-loading'],
      switcher([
        ['initial', '账本初始', renderTrajectoryLedger(renderTrajectoryLedgerLoading('initial', '正在加载事件…'))],
        [
          'older',
          '账本补旧页',
          renderTrajectoryLedger(
            renderTrajectoryLedgerLoading('older', '正在加载较早事件…') + renderTrajectoryEventRow({ contentHtml: '用户请求', detail: '' })
          )
        ],
        ['timeline-empty', '时间线无时序', renderTrajectoryTimeline({ label: '轨迹时间线', empty: '无时序数据' })],
        [
          'timeline-old',
          '时间线历史加载',
          renderTrajectoryTimeline({
            label: '轨迹时间线',
            lanes: trajectoryEvents.map(([, label]) => ({ label, eventHtml: '' })),
            historyHtml: renderTrajectoryTimelineHistory('正在加载较早历史…')
          })
        ]
      ]),
      'interactive',
      [
        ...toolLibrary(['trajectory.ledger.loading'], 'renderTrajectoryLedgerLoading'),
        ...reuse(['trajectory.timeline.empty'], 'renderTrajectoryTimeline'),
        ...toolLibrary(['trajectory.timeline.history-loading'], 'renderTrajectoryTimelineHistory')
      ]
    )
  )
]

const rightbarLibrary = (
  refs: readonly string[],
  entry: keyof typeof import('../../packages/ui/preview/preview-rightbar.ts'),
  status: 'library' | 'reuse' = 'library'
): GalleryMigrationMark[] => refs.map((ref) => ({ ref, status, library: { export: entry } }))

const markdownFileGlyph = renderRightbarFileTypeIcon('markdown')
const imageFileGlyph = renderRightbarFileTypeIcon('image')
const otherFileGlyph = renderRightbarFileTypeIcon('other')
const navTree = `<div class="gt-tree">${renderRightbarDirectory(
  'docs',
  `
  ${renderRightbarFileRow(pick('readme', `${markdownFileGlyph} readme.md`, true), {
    accessoryHtml: button('⋯', 'aria-label="文件附加动作" data-open="file-actions"')
  })}
  ${renderRightbarFileRow(pick('image', `${imageFileGlyph} preview.svg`))}
  ${renderRightbarFileRow(`<span aria-disabled="true">${otherFileGlyph} archive.bin</span>`)}
  ${renderRightbarFileRow(pick('config', `${otherFileGlyph} .sample`), { hidden: true })}`,
  true
)}
  ${renderRightbarDirectory('loading', renderRightbarDirectoryStatus('正在读取目录…'))}
  ${renderRightbarDirectory('denied', renderRightbarDirectoryStatus('无法读取目录。'))}
  ${renderRightbarDirectory('empty', renderRightbarDirectoryStatus('此目录为空。'))}
  ${renderRightbarDirectory('hidden-only', renderRightbarDirectoryStatus('此目录仅包含隐藏条目。'))}
  ${renderRightbarDirectory(
    'archive',
    renderRightbarFileRow(`<span aria-disabled="true">${otherFileGlyph} listing.bin</span>`) + renderRightbarDirectoryStatus('目录内容已截断。')
  )}</div>`
const rightbarGlyph = (path: string) =>
  `<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const fileRefresh = rightbarGlyph('M13.2 5.8A5.5 5.5 0 1 0 13 10.5M13.2 2.8v3.3H9.9')
const fileSearch = rightbarGlyph('M9.8 9.8 13.6 13.6M11.3 7a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0Z')
const fileSearchHint = (id: string) =>
  renderTooltip({
    id,
    trigger: button(
      rightbarGlyph('M8 3.2a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6Zm0 4.4v2.8m0-5.1v.2'),
      `class="dsh-files-search-info" aria-label="关于结果过滤" aria-describedby="${id}"`
    ),
    content: '隐藏项目和排除规则可能影响结果。'
  })
const searchNavigator = `<div class="gt-frame">${renderRightbarFileNavigator(`
  ${renderRightbarFileSearchField({ label: '搜索文件', placeholder: '搜索文件，例如：readme', filterKey: 'tree-files' })}
  ${bar(
    disclosure(
      '搜索选项',
      `<div class="gt-search-options">${renderCheckbox({ label: '显示隐藏文件' })}${renderCheckbox({ label: '应用排除规则', checked: true })}
    <div class="gt-search-rule"><label>排除 <input type="text" value="*.bak"></label>${simulate('添加', '演示规则未写入设置。')}</div></div>`
    )
  )}
  ${switcher([
    [
      'hits',
      '结果',
      `<div class="gt-file-search-results">${[0, 1, 2, 3].map((count) => `<div class="gt-file-count-${count}">${renderRightbarSearchStatus('count', `${count} 项合成结果`)}</div>`).join('')}<div class="gt-tree">
      <div data-filter-item="tree-files" data-filter-text="docs/readme.md">${renderRightbarFileRow(`<span>${markdownFileGlyph} docs/<mark>readme</mark>.md</span>`)}</div>
      <div data-filter-item="tree-files" data-filter-text="docs/preview.svg">${renderRightbarFileRow(`<span>${imageFileGlyph} docs/preview.svg</span>`)}</div>
      <div data-filter-item="tree-files" data-filter-text="src/status.ts typescript">${renderRightbarFileRow(`<span>${renderRightbarFileTypeIcon('placeholder')} src/status.ts · TypeScript（分类占位）</span>`)}</div>
      <div class="gt-file-search-hint" data-filter-empty="tree-files" hidden>${renderRightbarSearchStatus('empty', '未找到匹配项', fileSearchHint('gt-file-search-filter-hint'))}</div></div></div>`
    ],
    ['loading', '加载', renderRightbarSearchStatus('loading', '正在搜索…')],
    [
      'empty',
      '无结果',
      `<div class="gt-file-search-hint">${renderRightbarSearchStatus('empty', '未找到匹配项', fileSearchHint('gt-file-search-empty-hint'))}</div>`
    ],
    [
      'incomplete',
      '不完整',
      `<div class="gt-tree">${renderRightbarSearchStatus('incomplete', '匹配结果不完整')}${renderRightbarFileRow(`<span>${markdownFileGlyph} docs/readme.md</span>`)}</div>`
    ],
    [
      'truncated',
      '截断',
      `<div class="gt-tree">${renderRightbarSearchStatus('truncated', '结果已达上限，仅显示部分匹配项。')}${renderRightbarFileRow(`<span>${markdownFileGlyph} docs/readme.md</span>`)}</div>`
    ],
    [
      'failed',
      '失败',
      renderRightbarSearchStatus(
        'failed',
        '无法完成文件搜索。',
        button('重试', 'class="dsh-button dsh-button-outline dsh-button-small" data-select="loading" aria-pressed="false"')
      )
    ]
  ])}${result}`)}</div>`

const previewWrap = bar(wrapCheckbox)
const previewText = renderDocumentTextPreview({
  lines: ['第一行：示例笔记', '第二行：从文件用点定位该源行', `第三行：${'可横向滚动的示例正文 '.repeat(9)}`],
  markedLine: 2,
  controlsHtml: previewWrap,
  footerHtml: `<div class="dsh-document-text-count">第 1–3 行 · 共 8 行</div>${disclosure(
    '读取更多',
    '<pre class="dsh-document-text-page"><span class="dsh-document-line">第四行：新一页的内容</span><span class="dsh-document-line">第五行：示例段落</span></pre>',
    false,
    'dsh-document-text-more'
  )}`
})
const previewCode = `<div class="batch-shared">${renderDocumentCodePreview('typescript', ['const preview = true'], previewWrap)}</div>`
const previewMarkdown = renderDocumentMarkdownPreview(
  markdownSample,
  disclosure(
    'YAML 元数据',
    renderDocumentFrontMatter({ fieldsHtml: '<dl><dt>title</dt><dd>示例笔记</dd><dt>published</dt><dd>false</dd></dl>' }),
    false,
    'gt-yaml'
  ) + disclosure('元数据原文回退', renderDocumentFrontMatter({ source: 'title: [示例笔记' }), false, 'gt-yaml')
)
const viewerOptions = [
  ['markdown', 'Markdown'],
  ['text', '纯文本'],
  ['code', '代码']
] as const
const viewerPicker = renderDocumentViewerPicker(
  viewerOptions.length,
  viewerOptions.map(([key, label], index) => `<span data-panel="${key}"${index ? ' hidden' : ''}>${label}</span>`).join(''),
  renderMenu(viewerOptions.map(([key, label], index) => renderMenuItem(label, `data-select="${key}" aria-pressed="${index === 0}"`)).join(''))
)
const zoom = (body: string) => `<div class="gt-zoom">${renderDocumentPreviewViewport(bar(renderCheckbox({ label: '固定比例' })), body, '文档缩放视口')}</div>`
const documentFrame = (path: string, bodyHtml: string, actionsHtml?: string, label?: string) =>
  `<div class="gt-frame">${renderDocumentPreviewFrame({ path, bodyHtml, actionsHtml, label })}</div>`

const fileOpenGlyph = rightbarGlyph('M4.5 11.5 11.5 4.5M6 4.5h5.5V10')
const fileDirectoryAction = (mode?: 'single' | 'split' | 'busy') =>
  mode
    ? renderRightbarDirectoryAction({
        label: '在示例应用 A 中打开',
        iconHtml: fileOpenGlyph,
        attributes: 'data-result-text="模拟：未启动示例应用 A。"',
        busy: mode === 'busy',
        menuHtml:
          mode === 'single'
            ? undefined
            : renderMenu(
                renderMenuItem(`${fileOpenGlyph}<span>示例应用 A（默认）</span>`, 'data-close-local-action-menu data-result-text="模拟：未启动示例应用 A。"') +
                  renderMenuItem(`${fileOpenGlyph}<span>示例应用 B</span>`, 'data-close-local-action-menu data-result-text="模拟：未启动示例应用 B。"')
              )
      })
    : ''
const fileWorkspacePage = (key: string, mode?: 'single' | 'split' | 'busy', searchOpen = false) => {
  const searchId = `gt-files-page-search-${key}`
  const search = renderRightbarFileSearchField({ label: '搜索文件', placeholder: '搜索文件', id: searchId, hidden: !searchOpen })
  return `<div class="gt-frame">${renderRightbarWorkspaceHeader(
    '~/',
    'demo',
    renderRightbarFileTool('刷新', fileRefresh, 'data-result-text="模拟：刷新合成工作区。"') +
      renderRightbarFileTool('搜索', fileSearch, `aria-controls="${searchId}" aria-expanded="${searchOpen}" data-toggle-local-panel`) +
      fileDirectoryAction(mode)
  )}
    ${renderRightbarFileNavigator(search + fileTreeSample)}
    <div class="gt-file-stage">${renderRightbarFileNavigator(renderRightbarFileRow('▾ docs') + renderRightbarFileRow('▤ readme.md'), 'push')}
    <div class="gt-status">readme.md</div></div></div>`
}

const rightbarCards = [
  card(
    'file-tree',
    '文件树 · 工作区、目录与预览联动',
    rightbar,
    example(
      '文件整页、并排与覆盖导航座',
      'Windows 随包 FilesBody.tsx:63–116 与 CSS:162–269,277–328；刷新、搜索状态原地展示，隐藏的自动刷新不绘。固定源码 ui-open-in-app/src/client/index.ts 把 OpenInAppAction 注册至精确目录槽；OpenInAppAction／OpenTargetButton 及其 CSS 证明无应用不绘、单应用纯图标、多应用分体、忙碌禁用。仅合成回显，不查询或启动应用。调宽留宿主。',
      [
        'rightbar.files.workspace-path',
        'rightbar.files.workspace-missing',
        'rightbar.files.page-actions',
        'rightbar.files.navigator',
        'rightbar.files.navigator-resize'
      ],
      `${switcher([
        ['workspace', '有工作区', fileWorkspacePage('workspace')],
        ['workspace-search', '搜索已展开', fileWorkspacePage('workspace-search', undefined, true)],
        ['directory-single', '目录 · 单应用', fileWorkspacePage('directory-single', 'single')],
        ['directory-split', '目录 · 多应用', fileWorkspacePage('directory-split', 'split')],
        ['directory-busy', '目录 · 忙碌', fileWorkspacePage('directory-busy', 'busy')],
        ['no-workspace', '无工作区', `<div class="gt-frame">${renderRightbarWorkspaceMissing('当前会话没有工作区。')}</div>`]
      ])}${result}`,
      'interactive',
      [
        ...rightbarLibrary(['rightbar.files.workspace-path'], 'renderRightbarWorkspaceHeader'),
        ...rightbarLibrary(['rightbar.files.workspace-missing'], 'renderRightbarWorkspaceMissing'),
        ...rightbarLibrary(['rightbar.files.navigator'], 'renderRightbarFileNavigator'),
        ...rightbarLibrary(['rightbar.files.page-actions'], 'renderRightbarDirectoryAction'),
        {
          ref: 'rightbar.files.navigator-resize',
          status: 'host',
          evidence: 'Windows 随包 FileNavigator.tsx:280–347、FilesBody.module.css:86–145',
          reason: '分隔柄无独立颜色；调整宽度和拖拽／布局联动由原生处理，离线不绘假柄。'
        }
      ]
    ),
    example(
      '目录展开、行选择、图标、附加席位与目录反馈',
      'Windows 随包 FileTree.tsx:204–297、FileTree.module.css:71–113。16px 文件图标独立于目录开合；隐藏字色不改图标。按固定提交 9c2670d 的 FileTypeIcon.tsx／CSS 采用 MIT 的 Markdown、Image、Other 三种 DSH 页形；采用范围与许可见《右栏文件图标许可》。附加席位仅覆盖布局。',
      [
        'rightbar.files.tree-directory',
        'rightbar.files.tree-file',
        'rightbar.files.tree-icon',
        'rightbar.files.tree-row-actions',
        'rightbar.files.tree-directory-status'
      ],
      `<div class="gt-file-stage">${renderRightbarFileNavigator(navTree, 'push')}
      <div class="gt-preview-seat">${panel('readme', documentFrame('docs/readme.md', markdownSample), true)}
      ${panel('image', documentFrame('docs/preview.svg', image))}${panel('config', documentFrame('docs/.sample', '<pre>preview=true</pre>'))}</div></div>
      ${dialog('file-actions', 'readme.md', '<p>本地附加席位示例，不访问文件系统。</p>')}`,
      'interactive',
      [
        ...rightbarLibrary(['rightbar.files.tree-directory'], 'renderRightbarDirectory'),
        ...rightbarLibrary(['rightbar.files.tree-file', 'rightbar.files.tree-row-actions'], 'renderRightbarFileRow'),
        ...rightbarLibrary(['rightbar.files.tree-icon'], 'renderRightbarFileTypeIcon'),
        ...rightbarLibrary(['rightbar.files.tree-directory-status'], 'renderRightbarDirectoryStatus')
      ]
    ),
    example(
      '搜索设置、命中与搜索反馈',
      'Windows 随包 FileNavigator.tsx:119–160,392–421、FilesBody.module.css:197–220,335–379；12px 忙碌环参照固定源码 StateDot，空结果说明复用 Tooltip 外观。数量随合成记录筛选，保留截断、不完整与失败重试。TypeScript 仅用自绘分类占位，不移植标志；不接原生 Tooltip portal、计时同步或 Host 查询。',
      ['rightbar.files.navigator', 'rightbar.files.search-status', 'rightbar.files.tree-match'],
      searchNavigator,
      'interactive',
      [
        ...rightbarLibrary(['rightbar.files.navigator'], 'renderRightbarFileNavigator', 'reuse'),
        ...rightbarLibrary(['rightbar.files.search-status'], 'renderRightbarSearchStatus'),
        ...rightbarLibrary(['rightbar.files.tree-match'], 'renderRightbarFileRow', 'reuse')
      ]
    )
  ),
  card(
    'preview-frame',
    '预览 · 路径、查看器、首读与保留正文',
    rightbar,
    example(
      '预览框与多查看器切换',
      '官方固定源码 TextPreview.tsx:138–183,298–339,384–446、TextPreview.module.css:71–155,239–331，及 CodeBody、MarkdownBody 同名 CSS。多查看器触发显示当前格式，单查看器不绘工具；文本页、源行淡出、代码透明滚动层与 Markdown/YAML 外层分开。仅使用合成内容，不实现 Host 读取或格式发现。',
      [
        'rightbar.preview.frame',
        'rightbar.preview.viewer-picker',
        'rightbar.preview.text-layout',
        'rightbar.preview.text-line-highlight',
        'rightbar.preview.code-wrapper',
        'rightbar.preview.markdown-wrapper',
        'rightbar.preview.markdown-front-matter'
      ],
      documentFrame('docs/readme.md', panel('markdown', previewMarkdown, true) + panel('text', previewText) + panel('code', previewCode), viewerPicker) +
        documentFrame('docs/notes.txt', previewText, renderDocumentViewerPicker(1, '纯文本', ''), '单查看器'),
      'interactive',
      [
        ...rightbarLibrary(['rightbar.preview.frame'], 'renderDocumentPreviewFrame'),
        ...rightbarLibrary(['rightbar.preview.viewer-picker'], 'renderDocumentViewerPicker'),
        ...rightbarLibrary(['rightbar.preview.text-layout', 'rightbar.preview.text-line-highlight'], 'renderDocumentTextPreview'),
        ...rightbarLibrary(['rightbar.preview.code-wrapper'], 'renderDocumentCodePreview'),
        ...rightbarLibrary(['rightbar.preview.markdown-wrapper'], 'renderDocumentMarkdownPreview'),
        ...rightbarLibrary(['rightbar.preview.markdown-front-matter'], 'renderDocumentFrontMatter')
      ]
    ),
    example(
      '首读和已有正文的通知',
      '官方固定源码 TextPreview.tsx:227–297,384–446、TextPreview.module.css:56–69,157–283、LoadingIndicator.tsx:11–18。首读反馈和保留正文通知分层；亮点只表示忙碌，不计进度。',
      ['rightbar.preview.initial-status', 'rightbar.preview.loaded-notice'],
      documentFrame(
        'docs/readme.md',
        switcher([
          ['unsupported', '不可预览', renderDocumentPreviewStatus('此文件不能预览。')],
          ['loading', '初次加载', renderDocumentPreviewStatus(`${dot} 正在读取文件…`)],
          ['error', '首读失败', renderDocumentPreviewStatus(`读取文件失败。 ${pick('loading', '重新加载')}`, { alert: true })],
          ['changed', '文件变化', renderDocumentPreviewStatus(`文件已变化。 ${pick('loading', '重新加载')}`, { notice: true }) + markdownSample],
          [
            'retained-error',
            '正文保留',
            renderDocumentPreviewStatus(`读取更新失败，仍显示上一次正文。 ${pick('loading', '重新加载')}`, {
              notice: true,
              alert: true
            }) + markdownSample
          ]
        ])
      ),
      'interactive',
      rightbarLibrary(['rightbar.preview.initial-status', 'rightbar.preview.loaded-notice'], 'renderDocumentPreviewStatus')
    )
  ),
  card(
    'format-pdf-office',
    'PDF 与 Office · 载体、页状态和字体',
    rightbar,
    example(
      'PDF 打开、单页绘制与文本选择层',
      '官方固定源码 pdf.tsx:66–102,127–212、PdfBody.module.css:1–58,90–134。打开／绘制重试分开；页错误字、页外底、骨架、DOM 选区均为内部键，不绘画布。',
      ['rightbar.preview.pdf.open-status', 'rightbar.preview.pdf.page-status', 'rightbar.preview.pdf.text-layer'],
      documentFrame(
        'docs/notes.pdf',
        switcher([
          ['opening', '打开等待', renderDocumentPreviewStatus(`${dot} 正在打开 PDF…`)],
          ['open-error', '打开失败', renderDocumentPreviewStatus(`无法打开 PDF。 ${pick('opening', '重试')}`, { alert: true })],
          ['page-pending', '页占位', zoom(renderPdfPreviewPage('pending', '', 'PDF 页占位'))],
          ['page-error', '页绘制失败', zoom(renderPdfPreviewPage('error', `第 1 页绘制失败。 ${pick('page-pending', '重试本页')}`))],
          ['text-layer', '文本层', zoom(renderPdfPreviewPage('text-layer', '<span>此行仅演示 DOM 文本选择。</span>'))]
        ])
      ),
      'interactive',
      [
        ...rightbarLibrary(['rightbar.preview.pdf.open-status'], 'renderDocumentPreviewStatus', 'reuse'),
        ...rightbarLibrary(['rightbar.preview.pdf.page-status', 'rightbar.preview.pdf.text-layer'], 'renderPdfPreviewPage')
      ]
    ),
    example(
      'Office 转换、缺字体按钮与面板',
      '官方固定源码 OfficeBody.tsx:44–77、OfficeFontAction.tsx:16–20、FontNotice.tsx:20–63、FontNotice.module.css:1–88。缺字体提示不表示转换失败；弹层开合仍是离线示例。',
      ['rightbar.preview.office.conversion-feedback', 'rightbar.preview.office.font-notice'],
      documentFrame(
        'docs/report.docx',
        switcher([
          ['converting', '转换中', renderDocumentPreviewStatus(`${dot} 正在转换为 PDF…`)],
          ['failed', '转换失败', renderDocumentPreviewStatus(`无法转换文档。 ${pick('converting', '重试')}`, { alert: true })],
          ['converted', '已转换', zoom(renderPdfPreviewPage('carrier', '', '转 PDF 视口；不绘画布'))]
        ]) + dialog('fonts', '缺少字体', renderOfficeFontNotice('预览使用替代字体，原文件保持不变。', ['示例宋体', '示例黑体'])),
        button('字体缺失', 'class="dsh-office-font-action" data-open="fonts"')
      ),
      'interactive',
      [
        ...rightbarLibrary(['rightbar.preview.office.conversion-feedback'], 'renderDocumentPreviewStatus', 'reuse'),
        ...rightbarLibrary(['rightbar.preview.office.font-notice'], 'renderOfficeFontNotice')
      ]
    )
  ),
  card(
    'format-sheet-html-image',
    '表格、HTML 与图片 · 正文外框与反馈',
    rightbar,
    example(
      '表格加载、解析失败与兼容提示',
      '固定源码 excel.tsx:12–67、ExcelBody.module.css:1–129。成功仅留第三方工作簿区域，不模拟工作表、公式栏或单元格像素。',
      ['rightbar.preview.sheet.feedback'],
      documentFrame(
        'docs/report.xlsx',
        switcher([
          ['loading', '加载', renderDocumentPreviewStatus(`${dot} 正在读取工作簿…`)],
          ['failure', '解析失败', renderDocumentPreviewStatus(`无法解析工作簿。 ${pick('loading', '重试')}`, { alert: true })],
          [
            'compat',
            '已载入 · 兼容提示',
            `${renderDocumentPreviewStatus('部分公式可能无法正确显示。', { warning: true })}<div class="gt-carrier" aria-label="第三方工作簿区域"></div>`
          ]
        ])
      ),
      'interactive',
      rightbarLibrary(['rightbar.preview.sheet.feedback'], 'renderDocumentPreviewStatus', 'reuse')
    ),
    example(
      'HTML 静态与交互载体',
      '固定源码 HtmlBody.tsx:34–103、HtmlBody.module.css:1–15。iframe 仅画外框，不创建 iframe、srcDoc、Blob 或网页；生成失败时无就地重试。',
      ['rightbar.preview.html.status'],
      documentFrame(
        'docs/sample.html',
        switcher([
          ['static', '静态预览', renderHtmlPreviewCarrier('静态预览 iframe 外框')],
          ['interactive', '交互预览', renderHtmlPreviewCarrier('交互预览 iframe 外框')],
          ['loading', '生成中', renderDocumentPreviewStatus(`${dot} 正在生成 HTML 预览…`)],
          ['failure', '生成失败', renderDocumentPreviewStatus('无法生成 HTML 预览。', { alert: true })]
        ])
      ),
      'interactive',
      rightbarLibrary(['rightbar.preview.html.status'], 'renderHtmlPreviewCarrier')
    ),
    example(
      '图片加载、解码失败与缩放视口',
      '官方固定源码 ImageBody.tsx:65–179、ImageBody.module.css:4–57、ZoomViewport.tsx:69–211、ZoomViewport CSS:1–30。库提供图片盒、滚动视口和反馈；合成原图、比例演示留用点，原生缩放和平移留宿主。',
      ['rightbar.preview.image.body', 'rightbar.preview.image.feedback'],
      documentFrame(
        'docs/preview.svg',
        switcher([
          ['ready', '图片', zoom(renderDocumentPreviewImage({ src: imageSrc, alt: imageAlt, width: 168, height: 96 }))],
          ['loading', '加载', renderDocumentPreviewStatus(`${dot} 正在加载图片…`)],
          ['failure', '解码失败', renderDocumentPreviewStatus('无法解码图片。', { alert: true })]
        ])
      ),
      'interactive',
      [
        ...rightbarLibrary(['rightbar.preview.image.body'], 'renderDocumentPreviewImage'),
        ...rightbarLibrary(['rightbar.preview.image.feedback'], 'renderDocumentPreviewStatus', 'reuse')
      ]
    )
  )
]

const browserTool = (text: string, attrs: string) => button(text, `class="dsh-browser-tool" ${attrs}`)
const browserAddress = (address: string, unknown = false, isolationHtml?: string) =>
  renderBrowserPreviewToolbar({
    address,
    unknown,
    isolationHtml,
    historyHtml:
      browserTool('←', `aria-label="后退"${unknown ? ' disabled' : ' data-select="restore" aria-pressed="false"'}`) +
      browserTool('→', 'aria-label="前进" disabled') +
      browserTool('⟳', `aria-label="刷新"${unknown ? ' disabled' : ' data-select="loading" aria-pressed="false"'}`),
    goHtml: browserTool('前往', 'data-select="loading" aria-pressed="false"'),
    externalHtml: browserTool('↗', `aria-label="在外部打开"${unknown ? ' disabled' : ' data-result-text="模拟：未启动外部应用。"'}`)
  })
const browserIsolation = (enabled: boolean) => {
  const mark = enabled ? 'M5.4 7.7 7.4 9.6 10.8 6.2' : 'm6 5.9 4 4m0-4-4 4'
  const { actionHtml, warningHtml } = renderBrowserIsolationNotice({
    enabled,
    label: enabled ? '关闭隔离' : '开启隔离',
    warning: '此页签的隔离已关闭。',
    iconHtml: rightbarGlyph(`M8 2.1 13 4v3.4c0 3-2.2 5.2-5 6.5-2.8-1.3-5-3.5-5-6.5V4L8 2.1Z ${mark}`),
    attributes: `data-select="${enabled ? 'not-isolated' : 'isolated'}"`
  })
  return browserAddress('https://example.invalid/notes', false, actionHtml) + warningHtml + renderBrowserPreviewCarrier('Web 载体外框')
}
const terminalScreen = renderTerminalScreenSurface('交互终端屏幕容器；不绘 xterm 像素')
const terminalStatus = (text: string, action?: string) => renderTerminalFeedback('status', text, action)
const terminalMissingIcon =
  '<svg width="36" height="36" viewBox="0 0 28 28" fill="none" aria-hidden="true">' +
  '<rect x="3" y="5" width="22" height="19" rx="3" fill="#17191d"/><path d="m8 10 4 4-4 4M15 18h5" stroke="#fff" ' +
  'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const terminalCases: readonly (readonly [string, string, string])[] = [
  ['connecting', '连接中', terminalStatus('连接终端中…') + terminalScreen],
  ['loading', '读取状态', terminalStatus('正在读取终端状态…')],
  ['creating', '创建中', terminalStatus('正在创建终端…')],
  ['connected', '已连接', terminalScreen],
  ['disconnected', '连接断开', terminalStatus('终端连接已断开。', pick('connecting', '重新连接')) + terminalScreen],
  ['failed', '启动失败', terminalStatus('无法启动终端。', pick('loading', '重试')) + renderTerminalFeedback('error', '无法启动：终端服务不可用。')],
  ['readonly', '只读与接管', terminalStatus('终端为只读。', launch('takeover', '接管')) + terminalScreen],
  ['exited', '已退出', terminalStatus('进程已退出 · 退出码 0', pick('creating', '＋ 新建终端')) + terminalScreen],
  ['closed', '已关闭', terminalStatus('终端已关闭。', pick('creating', '＋ 新建终端'))],
  ['unavailable', '不可用', terminalStatus('终端不可用。') + terminalScreen],
  ['missing', '缺失', renderTerminalFeedback('missing', '原终端已不存在。', pick('creating', '＋ 新建终端'), terminalMissingIcon)]
]

const browserTerminalCards = [
  card(
    'browser',
    '浏览器 · 地址、业务反馈与载体外框',
    rightbar,
    example(
      'Web 历史、草稿、恢复、校验、失败和隔离',
      '官方固定源码 BrowserBody.tsx:49–130、IframePresentation.ts:22–79；Windows 随包 Browser.module.css:1–244 只作规则证据。库仅呈现应用工具和反馈，不导航、外开、恢复页面或改变隔离。',
      [
        'rightbar.browser.history-actions',
        'rightbar.browser.address-input',
        'rightbar.browser.address-validation',
        'rightbar.browser.external-open',
        'rightbar.browser.recovery-card',
        'rightbar.browser.placeholder',
        'rightbar.browser.load-failure',
        'rightbar.browser.warning-bar',
        'rightbar.browser.isolation-notice'
      ],
      `<div class="gt-frame gt-browser">${switcher([
        ['blank', '无地址', browserAddress('', true) + renderBrowserPreviewFeedback('placeholder', '输入地址以打开网页')],
        ['unknown', '地址未知', browserAddress('地址未知', true) + renderBrowserPreviewCarrier('Web 载体外框')],
        [
          'restore',
          '恢复',
          browserAddress('https://example.invalid/notes') +
            renderBrowserPreviewFeedback(
              'recovery',
              `恢复浏览器<strong>上次打开的网页</strong><code>https://example.invalid/notes</code>${pick('loading', '恢复')}`
            )
        ],
        ['loading', '加载', browserAddress('https://example.invalid/notes') + renderBrowserPreviewFeedback('placeholder', `<span>${dot} 正在加载网页…</span>`)],
        ['bad-address', '地址校验', browserAddress('无效地址') + renderBrowserPreviewFeedback('failure', '请输入有效的网址。', true)],
        ['failed', '载入失败', browserAddress('https://example.invalid/notes') + renderBrowserPreviewFeedback('failure', '网页加载失败。')],
        ['isolated', '隔离提示', browserIsolation(true)],
        ['not-isolated', '隔离关闭', browserIsolation(false)]
      ])}${result}</div>`,
      'interactive',
      [
        ...rightbarLibrary(
          ['rightbar.browser.history-actions', 'rightbar.browser.address-input', 'rightbar.browser.external-open'],
          'renderBrowserPreviewToolbar'
        ),
        ...rightbarLibrary(
          [
            'rightbar.browser.address-validation',
            'rightbar.browser.recovery-card',
            'rightbar.browser.placeholder',
            'rightbar.browser.load-failure',
            'rightbar.browser.warning-bar'
          ],
          'renderBrowserPreviewFeedback'
        ),
        ...rightbarLibrary(['rightbar.browser.isolation-notice'], 'renderBrowserIsolationNotice')
      ]
    ),
    example(
      'Desktop guest：只画应用工具栏与承载外框',
      '官方固定源码 BrowserBody.tsx:49–130、ElectronWebviewPresentation.ts:47–81；Windows 随包 Browser.module.css:190–204 只作规则证据。Desktop 不显示 Web 隔离切换，不创建 guest 或模拟其指针、导航、保活。',
      ['rightbar.browser.history-actions', 'rightbar.browser.address-input', 'rightbar.browser.external-open'],
      `<div class="gt-frame gt-browser">${switcher([
        [
          'loading',
          'Desktop 加载',
          browserAddress('https://example.invalid/notes') + renderBrowserPreviewFeedback('placeholder', `<span>${dot} 正在加载网页…</span>`)
        ],
        [
          'restore',
          'Desktop 恢复',
          browserAddress('https://example.invalid/notes') +
            renderBrowserPreviewFeedback('recovery', `<strong>恢复上次打开的网页</strong>${pick('loading', '恢复')}`)
        ],
        ['guest', 'Desktop 正文外框', browserAddress('https://example.invalid/notes') + renderBrowserPreviewCarrier('Electron guest 外框')]
      ])}${result}</div>`,
      'interactive',
      rightbarLibrary(
        ['rightbar.browser.history-actions', 'rightbar.browser.address-input', 'rightbar.browser.external-open'],
        'renderBrowserPreviewToolbar',
        'reuse'
      )
    )
  ),
  card(
    'interactive-terminal',
    '交互终端 · 屏幕外壳和业务反馈',
    rightbar,
    example(
      '连接、断开、失败、只读、终态与缺失',
      'Windows 随包 terminal.tsx:24–69,140–155、terminal.module.css:1–9。状态、错误文字和缺失布局与屏幕分开；未证 bg-l2 的定义，不等同公开层级色。xterm、输出与宿主操作均不模拟。',
      [
        'rightbar.terminal.screen-surface',
        'rightbar.terminal.connection',
        'rightbar.terminal.error-retry',
        'rightbar.terminal.takeover',
        'rightbar.terminal.missing'
      ],
      `<div class="gt-frame gt-terminal">${switcher(terminalCases)}${result}
      <dialog class="gt-dialog" data-dialog="takeover" aria-label="接管模拟"><p>仅演示接管反馈，不改变任何终端的访问权。</p>
      ${button('关闭', 'data-close-dialog data-result-text="模拟：已关闭接管预览；没有改变权限。"')}</dialog></div>`,
      'interactive',
      [
        ...rightbarLibrary(['rightbar.terminal.screen-surface'], 'renderTerminalScreenSurface'),
        ...rightbarLibrary(
          ['rightbar.terminal.connection', 'rightbar.terminal.error-retry', 'rightbar.terminal.takeover', 'rightbar.terminal.missing'],
          'renderTerminalFeedback'
        )
      ]
    ),
    example(
      '引导菜单、恢复失败与根级清理告警',
      'Windows 随包 TerminalGuide.tsx:39–82 与 CSS:1–12、TerminalCleanup.tsx:22–29 与 CSS:1–3。TerminalRecovery.tsx:18–29 只在会话标题动作区失败时显示普通重试按钮，错误在 title，不绘终端内失败条。',
      ['rightbar.terminal.guide', 'rightbar.terminal.recovery', 'rightbar.terminal.cleanup-warning'],
      `<div class="gt-frame">
      ${renderTerminalGuide(
        '终端',
        '▣',
        renderMenuSurface(
          switcher([
            ['guide-wait', '引导加载', status(`${dot} 正在加载终端…`)],
            ['guide-error', '引导失败', status('无法加载终端列表。', pick('guide-wait', '重试'), 'alert')],
            ['guide-empty', '无终端', status('没有可用的终端。')],
            ['guide-ready', '已有终端', `<ul>${renderMenuItem('终端 1', 'data-result-text="模拟：仅选择合成终端。"')}</ul>`]
          ])
        ),
        true
      )}${bar(renderTerminalRecoveryAction('重试恢复', '恢复失败：无法列出示例终端。', 'data-result-text="模拟：已请求模拟恢复。"'))}${result}</div>
      ${renderTerminalFeedback('cleanup', '无法清理终端。请稍后重试。')}`,
      'interactive',
      [
        ...rightbarLibrary(['rightbar.terminal.guide'], 'renderTerminalGuide'),
        ...rightbarLibrary(['rightbar.terminal.recovery'], 'renderTerminalRecoveryAction'),
        ...rightbarLibrary(['rightbar.terminal.cleanup-warning'], 'renderTerminalFeedback')
      ]
    )
  )
]

export const toolsPack: GalleryPack = {
  files: ['版本清单会话与右栏.md'],
  cards: [...toolCards, ...reviewCards, ...trajectoryCards, ...rightbarCards, ...browserTerminalCards],
  gaps: [
    { refs: ['tool.diff.content-policy'], status: 'host', reason: '待应用和实际变更由原生工具生成；预览仅演示合成差异和包含中段的复制反馈。' },
    { refs: ['review.deliverables.native-open'], status: 'host', reason: '原生外开和外部应用结果由宿主管理；仅模拟打开反馈。' },
    { refs: ['trajectory.toolbar.real-time-toggle'], status: 'na', reason: '当前工具栏组合源码明确隐藏真实时间开关。' },
    { refs: ['trajectory.ledger.no-match-row'], status: 'unverified', reason: '未定位账本专用无匹配插行；不以时间线空态代替。' },
    { refs: ['trajectory.ledger.page-error'], status: 'unverified', reason: '未定位账本专用分页失败横幅；上层错误提示也未核实。' },
    {
      refs: ['trajectory.interaction.sync'],
      status: 'host',
      reason:
        '原生缩放、平移、区间拖选、搜索、历史与宽度联动由 DSH 处理；TrajectoryTable.tsx:3000–3081 与 CSS:888–918 确认调宽命中条透明、指针及键盘调整由宿主负责。离线不画假柄。'
    },
    {
      refs: ['rightbar.preview.pdf.page-pixels'],
      status: 'na',
      reason: 'PDF／Office 页画布像素由文档渲染决定，不属应用外观；本地仅显示外框、页状态和选择层。'
    },
    { refs: ['rightbar.preview.office.conversion'], status: 'host', reason: 'Office 转 PDF、转换结果和字体依赖由 Host 处理。' },
    {
      refs: ['rightbar.preview.sheet.workbook'],
      status: 'unverified',
      reason: '已知使用独立浅色的第三方 FortuneSheet；应用主题对网格、公式栏及单元格实际像素的稳定路径未证。'
    },
    { refs: ['rightbar.preview.sheet.copy'], status: 'host', reason: '工作簿只读及真实单元格复制由原生查看器提供。' },
    { refs: ['rightbar.preview.html.document'], status: 'na', reason: '静态和交互预览都是独立 iframe；网页像素不属应用外观。' },
    {
      refs: ['rightbar.preview.zoom.interaction'],
      status: 'host',
      reason: '真实比例、溢出平移、PDF 文本选择及跨端手势由原生处理；样本只提供本地固定比例与滚动。'
    },
    {
      refs: ['rightbar.browser.web-page', 'rightbar.browser.desktop-page'],
      status: 'na',
      reason: 'Web iframe 和 Desktop Electron guest 的网页像素、第三方界面不属应用外观。'
    },
    { refs: ['rightbar.browser.carrier-behavior'], status: 'host', reason: '站点授权、真实导航、地址探知、拖动屏蔽及保活由相应载体负责。' },
    {
      refs: ['rightbar.terminal.xterm-selection', 'rightbar.terminal.xterm-cursor', 'rightbar.terminal.xterm-ansi', 'rightbar.terminal.xterm-rendering'],
      status: 'unverified',
      reason: '已证默认前后景间接映射并有选区／光标派生；刷新、对比及 ANSI／终端指定颜色的最终 xterm 像素未验。'
    },
    { refs: ['rightbar.terminal.runtime-control'], status: 'host', reason: '连接、接管、恢复和清理的真实操作由 DSH 管理，不启用终端业务。' }
  ],
  styles: `
/* Alias fallbacks reuse preview values or the fixed design-platform.css palette (5–14, 36, 58, 77, 178–192, 239, 277–297, 330–344, 391, 429–449). */
.gt { --gt-primary: var(--dsw-alias-label-primary, var(--primary, CanvasText));
  --gt-muted: var(--dsw-alias-label-secondary, var(--secondary, GrayText)); --gt-border: var(--dsw-alias-border-l2, var(--edge-2, transparent));
  --gt-base: var(--dsw-alias-bg-base, var(--base, Canvas)); --gt-layer: var(--dsw-alias-bg-layer-1, var(--layer-1, Canvas));
  --gt-tint: var(--dsw-alias-bg-layer-2, var(--layer-2, Canvas)); --gt-hover: var(--dsw-alias-interactive-bg-hover, var(--hover, transparent));
  --gt-business: var(--dsw-alias-state-business-primary, var(--business, Highlight)); --gt-error: var(--dsw-alias-state-error-primary, var(--error, CanvasText));
  --gt-good: var(--dsw-alias-state-success-primary, rgb(34 197 94));
  display: grid; gap: 8px; min-inline-size: 0; }
.gt [hidden] { display: none !important; }
.gt p:not(:where(.dsh-file-diff-status, .dsh-files-missing > p, .dsh-files-search-note)) { margin-block: .35em; }
:where(.gt button) { padding: 3px 8px; font: inherit; color: inherit; background: transparent; border: 1px solid var(--gt-border); border-radius: 6px; cursor: pointer; }
:where(.gt button:is(:hover:not(:disabled), [aria-pressed="true"])) { background: var(--gt-tint); }
:where(.gt button:disabled) { cursor: default; opacity: .5; }
:where(.gt :is(button, summary, a, [tabindex]):focus-visible) { outline: 2px solid var(--gt-business); outline-offset: 2px; }
.gt summary { cursor: pointer; }
.gt pre { margin: 0; overflow: auto; white-space: pre; }
.gt-bar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 6px 8px; font-size: .9em; }
.gt-note, .gt-summary, .gt-status, .gt small { color: var(--gt-muted); }
.gt-status { padding: 8px 10px; background: var(--gt-layer); }
.gt output:empty { display: none; }
.gt-status button { margin-inline-start: 4px; }
.gt .gt-error { color: var(--gt-error); }
.gt .gt-good { color: var(--gt-good); }
.gt-dot { display: inline-block; inline-size: 6px; block-size: 6px; border-radius: 50%; background: currentColor; vertical-align: .12em; }
.gt-frame { overflow: clip; background: var(--gt-base); border: 1px solid var(--gt-border); border-radius: 8px; }
.gt-frame > .gt-bar { border-block-end: 1px solid var(--gt-border); }
.gt-tool { min-inline-size: 0; }
.gt .gt-tool { margin: 0; }
.gt-tool > summary {
  display: flex; align-items: center; block-size: 24px; padding-inline: 4px;
  color: var(--tertiary); font-size: 13px; line-height: 24px;
}
.gt-tool > summary { list-style: none; }
.gt-tool > summary::-webkit-details-marker { display: none; }
.gt-tool > summary::after {
  flex: none; inline-size: 5px; block-size: 5px; margin-inline: 6px 3px;
  border-block-end: 1px solid currentColor; border-inline-end: 1px solid currentColor; rotate: 45deg; content: '';
}
.gt-tool[open] > summary::after { rotate: 225deg; }
.gt-tool[open] > summary, .gt-tool > summary:hover { color: var(--gt-muted); }
.gt-tool-leading { flex: none; inline-size: 16px; margin-inline-end: 6px; text-align: center; }
.gt-tool-name { flex: none; font-weight: 400; }
.gt-tool-separator { flex: none; inline-size: 2px; block-size: 2px; margin-inline: 8px; border-radius: 1px; background: var(--caption); }
.gt-tool .gt-summary { flex: 1 1 auto; min-inline-size: 0; overflow: hidden; color: inherit; text-overflow: ellipsis; white-space: nowrap; }
.gt-tool-body { min-inline-size: 0; margin: 4px 0 4px 4px; }
.gt-wrap-area:has(input[type="checkbox"]:checked) :is(pre, pre > code, .shared-diff-line, .up-diff-row > code, .dsh-file-diff-row > code) { white-space: pre-wrap; overflow-wrap: anywhere; }
.gt-wrap-area:has(input[type="checkbox"]:checked) .dsh-file-diff-split { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.gt-wrap-area:has(input[type="checkbox"]:checked) .shared-tool-body > code { grid-template-columns: minmax(0, 1fr); }
.gt-wrap-area:has(input[type="checkbox"]:checked) .dsh-tool-read-content { overflow-wrap: anywhere; }
.gt-search-options { display: grid; gap: 4px; padding: 6px; background: var(--gt-base); border: 1px solid var(--gt-border); border-radius: 8px; }
.gt-search-rule, .gt-search-rule > label { display: flex; align-items: center; min-inline-size: 0; gap: 6px; }
.gt-search-rule { min-block-size: 32px; border-block-start: .5px solid var(--gt-border); }
.gt-search-rule:focus-within { border-block-start-color: var(--gt-business); }
.gt-search-rule > label { flex: 1; white-space: nowrap; }
.gt-search-rule input { flex: 1; min-inline-size: 0; padding: 0; font: inherit; color: var(--gt-primary); background: transparent; border: 0; }
.dsh-review-selector .fnd-menu-item[aria-pressed="true"] { font-weight: 600; }
.gt-dialog { box-sizing: border-box; inline-size: min(420px, 90vw); max-block-size: 85vh; padding: 14px; color: inherit; background: var(--gt-layer); border: 1px solid var(--gt-border); border-radius: 10px; }
.gt-dialog::backdrop { background: #0006; }
.gt-dialog h4 { margin-block: 0 8px; }
.gt-dialog > button:last-child { margin-block-start: 8px; }
.gt-hover { position: relative; }
.gt-hovercard { display: none; position: relative; z-index: 1; }
.gt-hover:is(:hover, :focus-within) > .gt-hovercard { display: block; }
.gt .up-diff.gt-review-body { overflow: auto; }
.gt-split { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.gt-split > div + div { border-inline-start: 1px solid var(--gt-border); }
.gt-blank-line { min-block-size: 1.4em; }
.gt-trace .gallery-unmatched[data-filter-dim="trajectory-events"] { --dsh-trajectory-search-opacity: .14; }
.gt-trace:has(.gt-collapse-turn:checked) .dsh-trajectory-group-turn > :not(summary),
.gt-trace:has(.gt-collapse-request:checked) .dsh-trajectory-group-request > :not(summary),
.gt-trace:has(.gt-collapse-call:checked) .dsh-trajectory-group-call > :not(summary) { display: none; }
.gt-sr { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.gt-file-stage { display: grid; grid-template-columns: minmax(7rem, 36%) minmax(0, 1fr); background: var(--gt-base); border: 1px solid var(--gt-border); }
.gt-tree { max-block-size: 15rem; padding: 5px; overflow: auto; }
.gt-file-search-hint:has(.fnd-hint:is(:hover, :focus-within)) { min-block-size: 4rem; }
.gt-file-search-results > :is(.gt-file-count-0, .gt-file-count-1, .gt-file-count-2, .gt-file-count-3) { display: none; }
.gt-file-search-results:not(:has([data-filter-item]:not([hidden]))) > .gt-file-count-0,
.gt-file-search-results:has(:nth-child(1 of [data-filter-item]:not([hidden]))):not(:has(:nth-child(2 of [data-filter-item]:not([hidden])))) > .gt-file-count-1,
.gt-file-search-results:has(:nth-child(2 of [data-filter-item]:not([hidden]))):not(:has(:nth-child(3 of [data-filter-item]:not([hidden])))) > .gt-file-count-2,
.gt-file-search-results:has(:nth-child(3 of [data-filter-item]:not([hidden]))) > .gt-file-count-3 { display: block; }
.gt-preview-seat { min-inline-size: 0; overflow: hidden; }
.gt-yaml { margin: 7px; }
.gt-yaml dl { display: grid; grid-template-columns: max-content 1fr; gap: 3px 8px; margin-block: 6px; }
.gt-yaml dd { margin: 0; }
.gt-zoom .dsh-document-viewport { min-block-size: 8rem; padding: 10px; }
.gt-fixture { display: block; max-inline-size: 100%; block-size: auto; border-radius: 4px; }
.gt-zoom:has(input:checked) .dsh-document-image { inline-size: 46rem; max-inline-size: none; flex: none; }
.gt-carrier { min-block-size: 6rem; background: var(--gt-base); }
.gt .dsh-html-preview-carrier { min-block-size: 6rem; }
.gt-browser :is(.dsh-browser-carrier, .dsh-browser-placeholder) { min-block-size: 6rem; }
.gt-terminal :is(.dsh-terminal-screen-surface, .dsh-terminal-missing) { min-block-size: 10rem; }
`
}
