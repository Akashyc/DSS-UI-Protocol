import { zh as deliverables } from '@deepseek-ai/dsh-client-ui-deliverables/src/client/locales.ts'
import {
  Checkbox,
  CodeBlock,
  CommandText,
  ImageLightbox,
  SearchBlock,
  WebBlock,
  DiffBlock,
  JsonBlock,
  JsonTree,
  MarkdownText,
  ReadBlock,
  SegmentedControl,
  TerminalBlock
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { structuredPatch } from 'diff'
import { useId } from 'react'

import FileDiff from '#preview/host/deliverables/FileDiff'

import { labels as localize, noop } from './fixtures.ts'
import { useSampleState } from './sample-state.ts'
import { Sample } from './shared.tsx'

const toolbar = { codeLabel: '代码', wrapLabel: '自动换行', unwrapLabel: '取消换行' }
const copy = { copyLabel: '复制', copiedLabel: '已复制', toolbarLabels: toolbar }
const expand = (n: number) => `展开余下 ${n} 行`
const labels = { ...toolbar, copy: '复制', copied: '已复制', collapse: '收起', collapseAria: '收起', expand, expandAria: expand }
const example = "const theme = 'light'\nconst size = 14\nexport { theme, size }"

export function Text({ text }: { text: string }) {
  return <MarkdownText text={text} labels={{ code: copy, footnotes: '脚注' }} />
}
const change = {
  path: 'src/theme.ts',
  oldText: `${example}\n`,
  newText: `${example.replace('light', 'dark').replace('14', '16\nexport const compact = true')}\n`
}
const comparison = {
  kind: 'text',
  path: change.path,
  before: true,
  after: true,
  hunks: structuredPatch(change.path, change.path, change.oldText, change.newText).hunks
}
export function Changes() {
  const [mode, setMode] = useSampleState('changes.mode', '双栏')
  return (
    <div className="stack">
      <div className="line">
        <span>{mode !== '行内' && change.path}</span>
        <SegmentedControl
          id={useId()}
          label="差异视图"
          options={['行内', '单栏', '双栏'].map((value) => ({ value, label: value }))}
          value={mode}
          onChange={setMode}
        />
      </div>
      {mode === '行内' ? (
        <DiffBlock diffs={[change]} labels={labels} />
      ) : (
        <FileDiff state={comparison} split={mode === '双栏'} wrap retry={noop} t={localize(deliverables)} />
      )}
    </div>
  )
}
export function Source() {
  return (
    <ReadBlock
      label="src/theme.ts"
      lines={example.split('\n').map((text, i) => ({ text, number: i + 1 }))}
      totalLines={3}
      lang="typescript"
      labels={{ ...labels, window: (shown, total) => `${shown} / ${total}` }}
    />
  )
}
export function Terminal() {
  return (
    <TerminalBlock
      command="pnpm run build"
      cwd="workspace"
      output={'✓ 预览已生成\ndist/preview/native/index.html'}
      exitCode={0}
      labels={{
        ...labels,
        commandLine: (n) => `命令 ${n}`,
        signal: (s) => s,
        exitCode: (code) => `退出码 ${code}`,
        noExitCode: '已退出',
        running: '运行中',
        failed: '失败',
        done: '完成',
        noOutput: '暂无输出'
      }}
    />
  )
}
const config = { theme: 'light', fontSize: 14, states: ['默认', '悬停', '禁用'], enabled: true }
export function Tree() {
  const [long, setLong] = useSampleState('tree.long', false)
  return (
    <div className="stack">
      <JsonTree
        label="配置"
        data={config}
        expandTopLevel
        labels={{
          copyValue: '复制值',
          copyJson: '复制 JSON',
          copyPath: '复制路径',
          copyPrettyJson: '复制格式化结果',
          copyCompactJson: '复制紧凑结果',
          copied: '已复制',
          copyFailed: '复制失败',
          collapseNode: '折叠',
          expandNode: '展开',
          copyButtonTitle: (s) => s
        }}
      />
      <Checkbox label="长数据" checked={long} onChange={setLong} />
      <JsonBlock
        label={long ? '配置列表' : '配置详情'}
        payload={long ? Array.from({ length: 180 }, () => config) : config}
        defaultOpen
        truncatedLabel={(total) => `已截断，共 ${total} 个字符`}
      />
    </div>
  )
}
const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160"><path fill="#bcd5ef" d="M0 0h300v160H0z"/><circle fill="#fff1c5" cx="210" cy="48" r="28"/><path fill="#7699bb" d="M0 160V95l72-44 108 89 73-57 47 38v39z"/><path fill="#284e76" d="M0 160v-37l49-28 81 35 74-29 96 52v7z"/></svg>')}`
export function Picture() {
  const [visible, show] = useSampleState('picture.visible', false)
  return (
    <>
      <button className="picture" onClick={() => show(true)} aria-label="预览山景">
        <img width="120" height="64" src={picture} alt="山景" />
      </button>
      {visible && <ImageLightbox src={picture} alt="山景" labels={{ dialog: '图片预览', close: '关闭' }} onClose={() => show(false)} />}
    </>
  )
}

export function Search() {
  const matches = example
    .split('\n')
    .map((line, i) => ({ line, lineNumber: i + 1 }))
    .filter((item) => item.line.includes('theme'))
  return (
    <SearchBlock
      kind="matches"
      files={[{ path: 'src/theme.ts', matches }]}
      total={matches.length}
      truncated={false}
      labels={{ ...labels, noResults: '没有匹配项', pathsSummary: (n) => `${n} 个文件`, matchesSummary: (n, _total, files) => `${files} 个文件 · ${n} 处匹配` }}
    />
  )
}
export function Web() {
  return (
    <WebBlock
      kind="search"
      sources={[{ url: 'preview:docs/theme', title: '主题设置', snippet: '浅色、深色、跟随系统' }]}
      answer="支持三种外观选项。"
      truncated={false}
      labels={{
        noResults: '没有匹配项',
        http: 'HTTP',
        sourcesTruncated: '部分来源',
        contentTruncated: '部分内容',
        markdown: { code: copy, footnotes: '脚注' }
      }}
    />
  )
}
export function Content() {
  return (
    <>
      <Sample name="富文本" wide>
        <Text
          text={
            '### 项目记录\n\n选择 **主题**，调整 `fontSize`。\n\n- 浅色\n- 深色\n\n> 跟随系统\n\n| 名称 | 字号 |\n| --- | --- |\n| 正文 | 14 |\n| 标题 | 20 |\n\n```math\nr = \\frac{20}{14} \\approx 1.43\n```'
          }
        />
      </Sample>
      <Sample name="代码块" wide>
        <CodeBlock code={example} lang="typescript" lineNumbers {...copy} />
      </Sample>
      <Sample name="图片">
        <Picture />
      </Sample>
      <Sample name="命令">
        <CommandText label="命令" text="pnpm run preview:native" />
      </Sample>
      <Sample name="终端输出" wide>
        <Terminal />
      </Sample>
      <Sample name="JSON 树与折叠块" wide>
        <Tree />
      </Sample>
    </>
  )
}
