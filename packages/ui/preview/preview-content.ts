const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const modifier = (name?: string) => (name ? ` ${escape(name)}` : '')
const scrollRegion = (label?: string) => (label ? ` role="region" aria-label="${escape(label)}" tabindex="0"` : '')

/** 只包裹已渲染、安全的 Markdown HTML，不解析或清理输入。 */
export function renderMarkdown(html: string, { compact = false, className }: { compact?: boolean; className?: string } = {}): string {
  return `<div class="shared-markdown${compact ? ' shared-markdown-compact' : ''}${modifier(className)}">${html}</div>`
}

/** 用具名滚动区包住调用方提供的安全原生表格 HTML。 */
export function renderMarkdownTable(html: string, label: string, className?: string): string {
  return `<div class="shared-table${modifier(className)}"${scrollRegion(label)}>${html}</div>`
}

type CodeBlock = { language: string; bodyHtml: string; actionsHtml?: string; className?: string; headingClassName?: string }

/** 渲染语言栏和外壳；安全正文及操作 HTML 由调用方组成，不接管换行或复制。 */
export function renderCodeBlock({ language, bodyHtml, actionsHtml = '', className, headingClassName }: CodeBlock): string {
  return `<figure class="shared-code-block${modifier(className)}"><figcaption class="shared-code-heading${modifier(headingClassName)}"><code>${escape(language)}</code>${actionsHtml}</figcaption>${bodyHtml}</figure>`
}

/** 普通代码栏的换行和复制；复制只返回调用方的离线提示。 */
export function renderCodeBlockActions({ wrapLabel, copyLabel, resultText }: { wrapLabel: string; copyLabel: string; resultText: string }): string {
  return `<span class="dsh-code-actions"><label><input class="dsh-code-wrap" type="checkbox" checked>${escape(wrapLabel)}</label>
    <button class="dsh-code-copy" type="button" data-result-text="${escape(resultText)}">${escape(copyLabel)}</button></span>`
}

/** 字符串是原样正文；行数组带行号。传 label 时加入键盘可达的具名滚动区。 */
export function renderCodeBody(
  text: string | readonly string[],
  { label, className, firstLine = 1 }: { label?: string; className?: string; firstLine?: number } = {}
): string {
  const content =
    typeof text === 'string'
      ? escape(text)
      : text.map((line, index) => `<span class="shared-numbered"><span aria-hidden="true">${firstLine + index}</span> ${escape(line)}</span>`).join('\n')
  return `<pre${className ? ` class="${escape(className)}"` : ''}${scrollRegion(label)}><code>${content}</code></pre>`
}

type ChangeKind = 'context' | 'addition' | 'deletion'
type DiffLine = { kind: ChangeKind; text: string }
type ToolDiffLine = DiffLine | { kind: 'path'; text: string }
const marks = { context: ' ', addition: '+', deletion: '-' } as const

/** Markdown 差异只给增删符号着色，正文继承代码块前景。 */
export function renderMarkdownDiff(rows: readonly DiffLine[]): string {
  const lines = rows
    .map(({ kind, text }) => {
      const mark = kind === 'context' ? marks[kind] : `<span>${marks[kind]}</span>`
      return `<span class="shared-diff-line is-${kind}">${mark} ${escape(text)}</span>`
    })
    .join('')
  return renderCodeBlock({ language: 'diff', className: 'shared-markdown-diff', bodyHtml: `<pre><code>${lines}</code></pre>` })
}

/** 只渲染已经分好类的工具差异行；调用方可在行组之间插入展开控件。 */
export function renderToolDiffRows(rows: readonly ToolDiffLine[]): string {
  return rows
    .map(({ kind, text }) =>
      kind === 'path'
        ? `<span class="shared-diff-line shared-path">${escape(text)}</span>`
        : `<span class="shared-diff-line is-${kind}">${marks[kind]} ${escape(text)}</span>`
    )
    .join('')
}

/** 工具差异的滚动正文。不给 label 时适用于不需要额外 Tab 停靠的静态标本。 */
export function renderToolDiffBody(rows: readonly ToolDiffLine[], label?: string): string {
  return `<pre class="shared-tool-body"${scrollRegion(label)}><code>${renderToolDiffRows(rows)}</code></pre>`
}

/** 行组及折叠共用一个滚动区；内容为调用方构造的可信 HTML。 */
export function renderToolDiffViewport(content: string, label: string): string {
  return `<div class="shared-tool-body"${scrollRegion(label)}>${content}</div>`
}

/** DiffBlock 中间行组的展开入口，不把差异正文从浏览器查找中排除。 */
export function renderToolDiffDisclosure(label: string, rows: readonly ToolDiffLine[]): string {
  return `<details class="dsh-tool-diff-disclosure"><summary>${escape(label)}</summary><code>${renderToolDiffRows(rows)}</code></details>`
}

/** 独立工具差异外壳；不复用 Markdown Diff 的语言栏、状态色或文件审阅行号槽。 */
export function renderToolDiff({ rows, label, className }: { rows: readonly ToolDiffLine[]; label?: string; className?: string }): string {
  return `<div class="shared-code-block shared-tool-diff${modifier(className)}">${renderToolDiffBody(rows, label)}</div>`
}

/** 只读输出使用纯文本，不解释 ANSI，也不运行命令。 */
export function renderTerminalOutput(text: string, label = '只读终端输出'): string {
  return renderCodeBody(text, { label })
}

/** 只读终端头部的复制键；resultText 只供离线调用方报告。 */
export function renderTerminalCopyAction(label: string, resultText: string): string {
  return `<button class="dsh-terminal-copy" type="button" data-result-text="${escape(resultText)}">${escape(label)}</button>`
}

/** 只画展开入口与内容，原生 details 不模拟宿主日志拉取。 */
export function renderTerminalDisclosure(label: string, content: string): string {
  return `<details class="dsh-terminal-disclosure"><summary>${escape(label)}</summary>${content}</details>`
}

type TerminalBlock = { command: string; cwd?: string; runningLabel?: string; error?: string; headerHtml?: string; outputHtml?: string }

/** 只读头区和输出容器；运行态与退出错误由调用方提供，不启动任何命令。 */
export function renderTerminalBlock({ command, cwd, runningLabel, error, headerHtml = '', outputHtml = '' }: TerminalBlock): string {
  const directory = cwd ? `<code class="shared-cwd">${escape(cwd)}</code>` : ''
  const status = error ? `<span class="shared-terminal-error">${escape(error)}</span>` : ''
  const running =
    runningLabel && !error
      ? `<span class="shared-terminal-running" role="status"><span class="shared-terminal-running-label">${escape(runningLabel)}</span></span>`
      : ''
  return `<div class="shared-terminal"><header class="shared-terminal-heading">${running}${directory}<code>${escape(command)}</code>${status}${headerHtml}</header>${outputHtml}</div>`
}

export type FileDiffLine = DiffLine & { from?: number; to?: number }
type FileDiff = { label?: string; className?: string } & (
  | { rows: readonly FileDiffLine[] }
  | { columns: readonly [readonly (FileDiffLine | null)[], readonly (FileDiffLine | null)[]] }
)

function renderFileDiffRow(line: FileDiffLine | null | undefined, side?: 'from' | 'to'): string {
  if (!line) return '<div class="dsh-file-diff-blank" aria-hidden="true"></div>'

  const gutter = (number?: number) => `<span class="dsh-file-diff-gutter">${number ?? ''}</span>`
  const numbers = `${side === 'to' ? '' : gutter(line.from)}${side === 'from' ? '' : gutter(line.to)}`
  const sign = line.kind === 'deletion' ? '−' : marks[line.kind].trim()
  return `<div class="dsh-file-diff-row is-${line.kind}">${numbers}<span class="dsh-file-diff-sign">${sign}</span><code>${escape(line.text)}</code></div>`
}

/** 文件审阅的统一／双栏正文；双栏只接收已对齐数据，不计算差异或读取文件。 */
export function renderFileDiff(props: FileDiff): string {
  let body: string
  if ('rows' in props) {
    body = props.rows.map((line) => renderFileDiffRow(line)).join('')
  } else {
    const [left, right] = props.columns
    const rows = Array.from(
      { length: Math.max(left.length, right.length) },
      (_, index) => renderFileDiffRow(left[index], 'from') + renderFileDiffRow(right[index], 'to')
    ).join('')
    body = `<div class="dsh-file-diff-split">${rows}</div>`
  }
  return `<div class="dsh-file-diff${modifier(props.className)}"${scrollRegion(props.label)}>${body}</div>`
}
