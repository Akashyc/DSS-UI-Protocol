const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const chevron =
  '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true"><path d="m3.5 5 3.5 3.5L10.5 5"/></svg>'
const fileGlyph =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path d="M4 2h5l3 3v9H4zM9 2v3h3"/></svg>'

/** Forge 会话标题的共享紧凑按钮及专属激活态；选择键只交给离线页面。 */
export function renderForgeHeaderButton({ label, panel, active }: { label: string; panel: string; active: boolean }): string {
  return `<button class="dsh-button dsh-button-ghost dsh-button-small dsh-forge-trigger" type="button" aria-label="${escape(label)}" data-select="${escape(panel)}" data-forge-active="${active}">
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><circle cx="4" cy="4" r="1.5"/><circle cx="4" cy="12" r="1.5"/><circle cx="12" cy="4" r="1.5"/><path d="M4 5.5v5M12 5.5c0 4-4 4-8 4"/></svg></button>`
}

/** 会话头以外的右栏座位；body 是调用方提供的可信 HTML，分支、选项和菜单仍由调用方决定。 */
export function renderForgePane(kind: 'forge' | 'changes' | 'files', body: string): string {
  return `<div class="dsh-forge-${kind}-pane">${body}</div>`
}

/** Forge 变更文件节点与独立线程计数；不计算或查询线程。 */
export function renderForgeFileRow({ label, panel, current = false, threads }: { label: string; panel: string; current?: boolean; threads?: number }): string {
  return `<button class="dsh-forge-file-row" type="button" data-select="${escape(panel)}" aria-pressed="${current}"><span>${escape(label)}</span>${
    threads ? `<span class="dsh-forge-thread-count" aria-label="${threads} 条线程">${threads}</span>` : ''
  }</button>`
}

type ForgeDiffCard = { path: string; body: string } & (
  | { summary: string; open?: boolean }
  | { bodyId: string; directory: string; added: number; removed: number; viewedLabel: string; menu: string }
)

/** Forge 专用差异卡。body、menu 是可信 HTML，折叠、菜单与已阅动作由调用方管理。 */
export function renderForgeDiffCard(props: ForgeDiffCard): string {
  const { path, body } = props
  if ('summary' in props) {
    return `<details class="dsh-forge-diff-card dsh-forge-diff-branch"${props.open ? ' open' : ''}><summary><code>${escape(path)}</code> · ${escape(props.summary)}</summary>${body}</details>`
  }
  return `<section class="dsh-forge-diff-card" aria-label="${escape(props.directory + path)} 文件差异">
    <header class="dsh-forge-diff-head"><button class="dsh-forge-diff-toggle" type="button" aria-expanded="true" aria-label="${escape(`展开或折叠 ${path}`)}" aria-controls="${escape(props.bodyId)}">${chevron}</button>
      <span class="dsh-forge-diff-path" title="${escape(props.directory + path)}">${fileGlyph}<span><span class="dsh-forge-diff-directory">${escape(props.directory)}</span>${escape(path)}</span></span>
      <span class="dsh-forge-diff-count"><span class="dsh-forge-added">+${props.added}</span> <span class="dsh-forge-removed">−${props.removed}</span></span>
      <label class="dsh-forge-diff-viewed"><input type="checkbox" aria-label="${escape(props.viewedLabel)}"><span>已阅</span></label>
      <details class="dsh-forge-diff-menu"><summary aria-label="${escape(path)} 文件操作">···</summary>${props.menu}</details></header>
    <div class="dsh-forge-diff-code" id="${escape(props.bodyId)}">${body}</div></section>`
}

/** Forge 单栏标本；代码为普通文本，增删行、沟槽与符号不复用通用差异构件。 */
export function renderForgeDiffLine(kind: 'add' | 'del' | 'context', before: number | '', after: number | '', code: string): string {
  return `<div class="dsh-forge-diff-line" data-forge-line="${kind}"><span>${before}</span><span>${after}</span><span>${kind === 'add' ? '+' : kind === 'del' ? '−' : ''}</span><code>${escape(code)}</code></div>`
}

/** Changes 的居中反馈座；body 是可信 HTML，加载点与恢复动作由调用方提供。 */
export function renderForgeChangesFeedback(body: string): string {
  return `<div class="dsh-forge-changes-feedback">${body}</div>`
}

/** 已阅轨与弧；总量不为正时无图形，不充当工作树进度。 */
export function renderForgeReviewRing(count: number, total: number): string {
  if (!(total > 0)) return ''
  return `<svg class="dsh-forge-review-ring" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
    <circle cx="7" cy="7" r="5.5"/><circle cx="7" cy="7" r="5.5" pathLength="1" stroke-dasharray="${Math.max(0, Math.min(1, count / total))} 1"/></svg>`
}

/** 读数独立于 SVG 弧线；宽、窄文案由调用方提供。 */
export function renderForgeReviewCount(label: string, total: number): string {
  return total > 0 ? `<span class="dsh-forge-review-count">${escape(label)}</span>` : ''
}

/** 行内编辑与已发表线程为不同表面；正文、动作均为可信 HTML。 */
export function renderForgeReviewSurface(kind: 'editor' | 'thread', body: string, actions = ''): string {
  return `<div class="dsh-forge-review-${kind}">${body}${actions ? `<div class="dsh-forge-review-actions">${actions}</div>` : ''}</div>`
}

type WorktreeStep = { state: 'waiting' | 'running' | 'done' | 'failed'; text: string }

/** 工作树步骤与失败明细；仅呈现阶段，不运行命令，actions 为可信 HTML。 */
export function renderForgeWorktreeCard({
  title,
  steps,
  note,
  error,
  actions = ''
}: {
  title: string
  steps: readonly WorktreeStep[]
  note?: string
  error?: string
  actions?: string
}): string {
  return `<section class="dsh-forge-worktree"><strong>${escape(title)}</strong>${note ? `<p class="dsh-forge-worktree-note"><span aria-hidden="true">⚠</span> ${escape(note)}</p>` : ''}
    <ul>${steps
      .map(
        ({ state, text }) =>
          `<li data-step="${state}"${state === 'running' ? ' aria-current="step"' : ''}><span aria-hidden="true">${
            state === 'done' ? '✓' : state === 'failed' ? '×' : ''
          }</span>${escape(text)}</li>`
      )
      .join('')}</ul>
    ${error ? `<details><summary>错误详情</summary><p>${escape(error)}</p></details>` : ''}${actions ? `<footer>${actions}</footer>` : ''}</section>`
}

/** 仅 Node Inspector 宿主底栏。close、body 为可信 HTML，不实例化 DevTools 或 resize 服务。 */
export function renderInspectorBottomShell({ title, close, body }: { title: string; close: string; body: string }): string {
  return `<section class="dsh-inspector-bottom"><div class="dsh-inspector-bottom-handle" tabindex="0" role="separator" aria-label="顶部大小调整柄示意"></div>
    <header><strong>${escape(title)}</strong>${close}</header><div class="dsh-inspector-bottom-content">${body}</div></section>`
}

/** 会话日志座，不实现宿主跟随、筛选数据或定位。toolbar 和 body 为可信 HTML。 */
export function renderSessionInspectorLog(toolbar: string, body: string): string {
  return `<section class="dsh-session-inspector-log"><div class="dsh-session-inspector-toolbar">${toolbar}</div>${body}</section>`
}

/** 日志详情座独立于日志行；body 为可信 HTML，调整行为由宿主或离线页面决定。 */
export function renderSessionInspectorDetails(body: string): string {
  return `<section class="dsh-session-inspector-details"><div class="dsh-session-inspector-handle" tabindex="0" role="separator" aria-label="详情调整柄示意"></div>${body}</section>`
}

/** Statistics 视图自己的表头、数据工作区与汇总，表体及页脚为可信 HTML。 */
export function renderStatsTable({ label, headers, rows, totals }: { label: string; headers: readonly string[]; rows: string; totals: string }): string {
  return `<div class="dsh-stats-scroll"><table class="dsh-stats-table" aria-label="${escape(label)}"><thead><tr>${headers.map((header) => `<th scope="col">${escape(header)}</th>`).join('')}</tr></thead>
    <tbody>${rows}</tbody>${totals}</table></div>`
}

/** 耗时可视化，不是进度条；分段权重为调用方提供的固定读数。 */
export function renderStatsDuration(label: string, parts: readonly [ttft: number, decode: number, tool: number, rest: number]): string {
  return `<span class="dsh-stats-duration" role="img" aria-label="${escape(label)}">${parts.map((part) => `<span style="flex-grow:${Number.isFinite(part) ? Math.max(0, part) : 0}"></span>`).join('')}</span>`
}

/** 空表、旧页读数和可重试按钮对应不同座位；按钮只接离线选择键。 */
export function renderStatsFeedback(kind: 'empty' | 'older', label: string, panel?: string): string {
  const content = panel
    ? `<button class="dsh-stats-feedback-button" type="button" data-select="${escape(panel)}">${escape(label)}</button>`
    : `<span role="status">${escape(label)}</span>`
  return `<div class="dsh-stats-feedback-${kind}">${content}</div>`
}
