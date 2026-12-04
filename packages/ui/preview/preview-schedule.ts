const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const pad = (value: number) => String(value).padStart(2, '0')
const clock =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5" stroke-linecap="round"/></svg>'
const calendar =
  '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><rect x="2" y="3.5" width="12" height="10" rx="2"/><path d="M2 7h12M5 2v3m6-3v3" stroke-linecap="round"/></svg>'
const chevron = (path: string, size = 12) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="${path}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
const down = 'm3 4.5 3 3 3-3'
const up = 'm3 7.5 3-3 3 3'
const warning =
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path d="M12 3 22 20H2L12 3Zm0 6v4m0 3v1" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const trash =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M2.5 4h11m-8-1.5h5M4 4l.6 9h6.8l.6-9M6.5 6v4m3-4v4" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** 管理列表的状态筛选；只渲染调用方提供的合成分支键。 */
export function renderScheduleManagerFilters({
  label,
  filters
}: {
  label: string
  filters: readonly { label: string; panel: string; group?: string; selected?: boolean }[]
}): string {
  return `<div class="dsh-schedule-filters" role="group" aria-label="${escape(label)}">${filters
    .map(
      (filter) =>
        `<button class="dsh-schedule-filter" type="button" data-select="${escape(filter.panel)}"${filter.group ? ` data-select-group="${escape(filter.group)}"` : ''}
      aria-pressed="${Boolean(filter.selected)}">${escape(filter.label)}</button>`
    )
    .join('')}</div>`
}

const scheduleLoading = (label: string) => `<div class="dsh-schedule-empty" role="status" aria-label="${escape(label)}">
  <svg class="dsh-schedule-loading" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M8 2a6 6 0 1 1-6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></div>`

/** 管理页新建分裂按钮；主操作与可信菜单内容都只连接离线样例。 */
export function renderScheduleManagerCreate({
  label,
  moreLabel,
  open,
  menuHtml
}: {
  label: string
  moreLabel: string
  open: string
  menuHtml: string
}): string {
  return `<div class="dsh-schedule-create" role="group" aria-label="${escape(label)}">
    <button type="button" class="dsh-button dsh-button-primary dsh-button-small" data-open="${escape(open)}"><span aria-hidden="true">＋</span>${escape(label)}</button>
    <details><summary class="dsh-button dsh-button-primary dsh-button-small" aria-label="${escape(moreLabel)}">${chevron(down)}</summary>${menuHtml}</details></div>`
}

/** 管理列表的初载、空与读取异常；已有记录时使用紧凑的异常提示。 */
export function renderScheduleListFeedback(
  props:
    | { kind: 'loading'; label: string }
    | {
        kind: 'empty'
        label: string
        illustration?: string
        actionHtml: string
      }
    | { kind: 'error'; label: string; retryHtml: string; populated?: boolean }
): string {
  if (props.kind !== 'empty') return renderScheduleHistoryFeedback(props)
  return `<div class="dsh-schedule-empty">${props.illustration ?? ''}<h4 role="status">${escape(props.label)}</h4>${props.actionHtml}</div>`
}

/** 列表行的普通、已结束及选中外观；离线用展开态显示选中，详情 HTML 由调用方提供。 */
export function renderScheduleTaskRow({
  title,
  summary,
  ended,
  detailsHtml
}: {
  title: string
  summary: string
  ended?: boolean
  detailsHtml: string
}): string {
  return `<details class="dsh-schedule-task${ended ? ' is-ended' : ''}">
    <summary class="dsh-schedule-task-row"><span class="dsh-schedule-task-glyph">${clock}</span><span class="dsh-schedule-task-copy">
      <span class="dsh-schedule-task-title">${escape(title)}</span><span class="dsh-schedule-task-summary">${escape(summary)}</span></span></summary>
    ${detailsHtml ? `<section class="dsh-schedule-task-detail" aria-label="${escape(title)}"><h4>${escape(title)}</h4>${detailsHtml}</section>` : ''}</details>`
}

/** 指令和高级规则均使用任务原生 textarea；禁用只表达控件状态，不校验规则。 */
export function renderScheduleInstruction({
  label,
  value = '',
  placeholder,
  required,
  disabled
}: {
  label: string
  value?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
}): string {
  return `<label class="dsh-schedule-instruction-label">${escape(label)}<textarea class="dsh-schedule-instruction"
    ${placeholder ? ` placeholder="${escape(placeholder)}"` : ''}${required ? ' aria-required="true"' : ''}${disabled ? ' disabled' : ''}>${escape(value)}</textarea></label>`
}

/** 新建与编辑的共用字段布局；共享 Input、指令和规则控件由调用方提供可信 HTML。 */
export function renderScheduleEditorFields({
  nameHtml,
  instructionHtml,
  deliveryHtml,
  ruleTitle,
  ruleHtml,
  disabled
}: {
  nameHtml: string
  instructionHtml: string
  deliveryHtml: string
  ruleTitle: string
  ruleHtml: string
  disabled?: boolean
}): string {
  return `<fieldset class="dsh-schedule-editor"${disabled ? ' disabled' : ''}>${nameHtml}${instructionHtml}
    <div class="dsh-schedule-editor-rows">${deliveryHtml}</div><section aria-label="${escape(ruleTitle)}">
    <h4>${escape(ruleTitle)}</h4><div class="dsh-schedule-editor-rows">${ruleHtml}</div></section></fieldset>`
}

/** 草稿正文区的无效、操作失败、版本冲突及执行锁定说明；不校验或重新应用真实规则。 */
export function renderScheduleDraftFeedback({
  kind,
  label,
  actionHtml
}: {
  kind: 'invalid' | 'failure' | 'conflict' | 'locked'
  label: string
  actionHtml?: string
}): string {
  if (kind === 'conflict') return `<div class="dsh-schedule-notice dsh-schedule-conflict"><p role="alert">${escape(label)}</p>${actionHtml ?? ''}</div>`
  return `<p class="${kind === 'locked' ? 'dsh-schedule-lock-notice' : 'dsh-schedule-save-failure'}"
    role="${kind === 'failure' ? 'alert' : 'status'}">${escape(label)}</p>`
}

/** 保存或创建的独立页脚；未保存提示、按钮状态及可信动作由调用方给出。 */
export function renderScheduleSubmitActions({ draftLabel, busy, actionsHtml }: { draftLabel?: string; busy?: boolean; actionsHtml: string }): string {
  return `<footer class="dsh-schedule-save-footer"${busy ? ' aria-busy="true"' : ''}>
    <span class="dsh-schedule-save-notice">${escape(draftLabel ?? '')}</span>${actionsHtml}</footer>`
}

interface RuleChoice {
  readonly label: string
  readonly description?: string
  readonly checked?: boolean
  readonly disabled?: boolean
  readonly separatorAfter?: boolean
}

/** 任务菜单的独立卡壳、当前值和选中记号；不复现宿主菜单导航、关闭或回焦。 */
export function renderScheduleRuleMenu({
  label,
  current,
  name,
  options,
  filter,
  headerHtml,
  emptyLabel,
  disabled
}: {
  label: string
  current: string
  name: string
  options: readonly RuleChoice[]
  filter?: string
  headerHtml?: string
  emptyLabel?: string
  disabled?: boolean
}): string {
  const checkedMark = chevron('m2.5 6 2.2 2.2 5-5', 14)
  const group = escape(name)
  const filterKey = filter ? escape(filter) : ''
  const key = (index: number) => `${group}-${index}`
  const currentFace = `<span class="dsh-schedule-menu-current">${escape(current)}</span>${chevron(down)}`
  if (disabled)
    return `<div class="dsh-schedule-menu"><button type="button" class="dsh-schedule-menu-trigger dsh-schedule-trigger-locked" disabled>
    <span>${escape(label)}</span><span class="dsh-schedule-menu-face">${currentFace}</span></button></div>`
  const choices = options
    .map(
      ({ label, description, checked, disabled, separatorAfter }, index) => `<div${filterKey ? ` data-filter-item="${filterKey}"` : ''}>
    <button type="button" class="dsh-schedule-menu-choice" data-select="${key(index)}" aria-pressed="${Boolean(checked)}"${disabled ? ' disabled' : ''}>
      <span class="dsh-schedule-menu-copy"><span>${escape(label)}</span>${description ? `<small>${escape(description)}</small>` : ''}</span>
      <span class="dsh-schedule-menu-check">${checkedMark}</span></button>${separatorAfter ? '<hr class="dsh-schedule-menu-separator">' : ''}</div>`
    )
    .join('')
  const readouts = options
    .map(
      ({ label, checked }, index) => `<span class="dsh-schedule-menu-current"
    data-panel="${key(index)}" data-panel-group="${group}"${checked ? '' : ' hidden'}>${escape(label)}</span>`
    )
    .join('')
  return `<details class="dsh-schedule-menu${filterKey ? ' is-zone' : ''}" data-select-group="${group}">
    <summary class="dsh-schedule-menu-trigger"><span>${escape(label)}</span><span class="dsh-schedule-menu-face">
      ${
        options.some((option) => option.checked)
          ? ''
          : `<span class="dsh-schedule-menu-current" data-panel="${group}-initial"
        data-panel-group="${group}">${escape(current)}</span>`
      }${readouts}${chevron(down)}</span></summary>
    <div class="dsh-schedule-menu-surface">${headerHtml ?? ''}<div class="dsh-schedule-menu-choices" role="group" aria-label="${escape(label)}">
      ${choices}${filterKey && emptyLabel ? `<p class="dsh-schedule-menu-empty" data-filter-empty="${filterKey}" role="status" hidden>${escape(emptyLabel)}</p>` : ''}
    </div></div></details>`
}

/** 时区菜单专属搜索框与头部分隔；只提供调用方的离线过滤键，不读取时区目录。 */
export function renderScheduleZoneSearch({ label, placeholder, filter }: { label: string; placeholder: string; filter: string }): string {
  return `<div class="dsh-schedule-zone-header"><input class="dsh-schedule-zone-search" type="search" aria-label="${escape(label)}"
    placeholder="${escape(placeholder)}" data-local-filter="${escape(filter)}"></div>`
}

/** 原生数字输入与任务自绘箭头；调用方拥有离线步进事件和业务边界校验。 */
export function renderScheduleNumberStepper({
  label,
  value,
  min,
  max,
  upLabel,
  downLabel,
  disabled
}: {
  label: string
  value: number
  min: number
  max?: number
  upLabel: string
  downLabel: string
  disabled?: boolean
}): string {
  return `<span class="dsh-schedule-stepper" data-number-stepper style="--schedule-digits:${String(value).length}">
    <input type="number" min="${min}"${max === undefined ? '' : ` max="${max}"`} step="1" value="${value}"
      aria-label="${escape(label)}"${disabled ? ' disabled' : ''}>
    <span class="dsh-schedule-arrows"><button type="button" data-number-step="up" aria-label="${escape(upLabel)}"
      ${disabled || (max !== undefined && value >= max) ? 'disabled' : ''}>${chevron(up, 9)}</button>
    <button type="button" data-number-step="down" aria-label="${escape(downLabel)}"
      ${disabled || value <= min ? 'disabled' : ''}>${chevron(down, 9)}</button></span></span>`
}

/** 日期与时间才共用 PickerPopover 的可见壳；可信子内容不携带定位、关闭或返焦。 */
export function renderSchedulePickerSurface({ contentHtml, label }: { contentHtml: string; label?: string }): string {
  return `<div class="dsh-schedule-picker-surface"${label ? ` role="group" aria-label="${escape(label)}"` : ''}>${contentHtml}</div>`
}

/** 以原生 disclosure 承载离线挑选，并保留编辑器只读值触发面的图标与顺序。 */
export function renderSchedulePickerDisclosure({
  kind,
  label,
  value,
  contentHtml
}: {
  kind: 'date' | 'time'
  label: string
  value: string
  contentHtml: string
}): string {
  return `<details class="dsh-schedule-picker-disclosure" data-picker="${kind}">
    <summary class="dsh-schedule-picker-trigger"><span class="dsh-schedule-sr">${escape(label)} </span>
      <span data-picker-value>${escape(value)}</span>${kind === 'date' ? calendar : clock}</summary>${contentHtml}</details>`
}

interface CalendarMonth {
  readonly key: string
  readonly label: string
  readonly year: number
  readonly month: number
  readonly leading: number
  readonly days: number
  readonly today?: number
  readonly selected?: number
  readonly previousLabel: string
  readonly nextLabel: string
}

/** 有限月份的月导航、空格、今日与选中；读取调用方日历格数据，不处理日期或时区规则。 */
export function renderScheduleCalendar({
  weekdays,
  months,
  dayLabel
}: {
  weekdays: readonly string[]
  months: readonly CalendarMonth[]
  dayLabel: (month: number, day: number) => string
}): string {
  const nav = (target: CalendarMonth | undefined, label: string, path: string) => `<button type="button" class="dsh-schedule-calendar-nav"
    aria-label="${escape(label)}"${target ? ` data-select="${escape(target.key)}" aria-pressed="false"` : ' disabled'}>${chevron(path, 16)}</button>`
  const panel = (month: CalendarMonth, index: number) => ` data-panel="${escape(month.key)}"${index === 0 ? '' : ' hidden'}`
  const heads = months
    .map(
      (month, index) => `<div class="dsh-schedule-calendar-head"${panel(month, index)}>
    ${nav(months[index - 1], month.previousLabel, 'm7.5 3-3 3 3 3')}<span>${escape(month.label)}</span>
    ${nav(months[index + 1], month.nextLabel, 'm4.5 3 3 3-3 3')}</div>`
    )
    .join('')
  const grids = months
    .map(
      (month, index) => `<div class="dsh-schedule-calendar-grid"${panel(month, index)}>
    ${'<span class="dsh-schedule-calendar-blank" aria-hidden="true"></span>'.repeat(month.leading)}
    ${Array.from({ length: month.days }, (_, i) => {
      const day = i + 1
      return `<button type="button" class="dsh-schedule-calendar-day"${day === month.today ? ' aria-current="date"' : ''}
        aria-pressed="${day === month.selected}" aria-label="${escape(dayLabel(month.month, day))}"
        data-picker-date="${month.year}/${pad(month.month)}/${pad(day)}">${day}</button>`
    }).join('')}</div>`
    )
    .join('')
  return `<div class="dsh-schedule-calendar">${heads}<div class="dsh-schedule-calendar-grid dsh-schedule-weekdays">
    ${weekdays.map((day) => `<span>${escape(day)}</span>`).join('')}</div>${grids}</div>`
}

/** 每列独立滚动；离线使用原生单选承载当前数字，不模拟滚动吸附或宿主键盘事件。 */
export function renderScheduleClock(columns: readonly { name: string; unit: string; values: readonly number[]; value: number }[]): string {
  return `<div class="dsh-schedule-clock">${columns
    .map(
      ({ name, unit, values, value }) => `<fieldset class="dsh-schedule-clock-column">
    <legend class="dsh-schedule-sr">${escape(unit)}</legend><div class="dsh-schedule-clock-scroll">${values
      .map(
        (item) => `<label>
    <input type="radio" name="${escape(name)}" data-picker-time="${pad(item)}" aria-label="${escape(`${item} ${unit}`)}"${item === value ? ' checked' : ''}>
    <span>${pad(item)}</span></label>`
      )
      .join('')}</div></fieldset>`
    )
    .join('')}</div>`
}

/** 仅渲染记录的时间线和文字；列表面板、记录读取和分页由调用方处理。 */
export function renderScheduleHistoryRows(rows: readonly { dateTime: string; time: string; caption?: string }[]): string {
  return `<ol class="dsh-schedule-history">${rows
    .map(
      ({ dateTime, time, caption }) => `<li>
    <span class="dsh-schedule-history-glyph">${clock}</span><span class="dsh-schedule-history-copy"><time datetime="${escape(dateTime)}">${escape(time)}</time>
      ${caption ? `<span>${escape(caption)}</span>` : ''}</span></li>`
    )
    .join('')}</ol>`
}

/** 执行记录的居中初载、空态与失败重试；已有记录时只使用紧凑失败提示。 */
export function renderScheduleHistoryFeedback(
  props:
    | { kind: 'loading' | 'empty'; label: string }
    | {
        kind: 'error'
        label: string
        retryHtml: string
        populated?: boolean
      }
): string {
  if (props.kind === 'loading') return scheduleLoading(props.label)
  const label = escape(props.label)
  if (props.kind === 'error') {
    const alert = `<p role="alert">${label}</p>`
    if (props.populated) return `<div class="dsh-schedule-notice">${alert}${props.retryHtml}</div>`
    return `<div class="dsh-schedule-empty">${warning}${alert}${props.retryHtml}</div>`
  }
  return `<div class="dsh-schedule-empty dsh-schedule-history-empty" role="status">${clock}<h4>${label}</h4></div>`
}

/** 历史加载到底时显示保留说明；说明不定义宿主实际保留策略。 */
export function renderScheduleHistoryRetention({ label, summary, explanation }: { label: string; summary: string; explanation: readonly string[] }): string {
  return `<footer class="dsh-schedule-retention"><span>${escape(label)}</span><details>
    <summary aria-label="${escape(summary)}"><span aria-hidden="true">ⓘ</span></summary>
    <div>${explanation.map((text) => `<p>${escape(text)}</p>`).join('')}</div></details></footer>`
}

/** 单项删除在普通 Modal 内预览原指令；不决定风险等级、确认提交或初焦。 */
export function renderScheduleDeletePrompt(prompt: string): string {
  return `<p class="dsh-schedule-delete-prompt">${escape(prompt)}</p>`
}

/** 清理已结束任务的 Modal 确认按钮局部使用错误字与描边；不改变 Modal 与取消键行为。 */
export function renderScheduleDeleteAction({ label, closeResult }: { label: string; closeResult: string }): string {
  return `<button class="dsh-button dsh-button-outline dsh-schedule-delete" type="button" data-close-dialog="${escape(closeResult)}">${escape(label)}</button>`
}

/** 回合尾纵排只接收调用方筛好的可信任务卡 HTML。 */
export function renderScheduleTurnStack(cardsHtml: string): string {
  return `<div class="dsh-schedule-turn-stack">${cardsHtml}</div>`
}

/** 只呈现成功创建及其已删除后续态，open 为离线详情键；不接创建失败原始输出。 */
export function renderScheduleCreatedCard(
  props: { title: string; caption: string } & ({ deleted: true } | { open: string; openLabel: string; openText: string })
): string {
  const action = 'open' in props ? props : undefined
  const trigger = action ? ` data-open="${escape(action.open)}"` : ''
  return `<div class="dsh-schedule-created">
    ${action ? `<button class="dsh-schedule-created-hit" type="button" aria-label="${escape(action.openLabel)}"${trigger}></button>` : ''}
    <div class="dsh-schedule-created-row"><span class="dsh-schedule-created-icon">${clock}</span>
      <span class="dsh-schedule-created-copy"><strong>${escape(props.title)}</strong><span>${escape(props.caption)}</span></span>
      ${action ? `<button class="dsh-button dsh-button-outline dsh-button-small dsh-schedule-created-action" type="button"${trigger}>${escape(action.openText)}</button>` : ''}
    </div></div>`
}

/** 左栏前导时钟只渲染已判定可达的标记，不读取会话或任务。 */
export function renderScheduleSessionClock(label: string): string {
  return `<span class="dsh-schedule-session-clock" role="img" aria-label="${escape(label)}">${clock}</span>`
}

type ScheduleTiming = { title: string; frequency: string; dateTime: string; time: string; relative: string }

/** 左栏 Hover 的只读任务贡献区；顺序及省略文案由调用方给出，不读取或计时。 */
export function renderScheduleSessionHover({ rows, omitted }: { rows: readonly ScheduleTiming[]; omitted?: string }): string {
  return `<div class="dsh-schedule-hover-tasks">${rows
    .slice(0, 2)
    .map(
      (row) => `<div class="dsh-schedule-hover-task">
    <span class="dsh-schedule-hover-icon">${clock}</span><div class="dsh-schedule-hover-body">
      <span class="dsh-schedule-hover-name">${escape(row.title)}</span>
      <span class="dsh-schedule-hover-timing">${escape(row.frequency)} · <time datetime="${escape(row.dateTime)}">${escape(row.time)}</time>
        <span class="dsh-schedule-hover-relative">${escape(row.relative)}</span></span></div></div>`
    )
    .join('')}
    ${omitted ? `<div class="dsh-schedule-hover-relative">${escape(omitted)}</div>` : ''}</div>`
}

/** 标题栏独立时钟：单条打开合成详情，多条或失败用离线折叠承载目录。 */
export function renderScheduleCatalogEntry(props: { label: string } & ({ open: string } | { contentHtml: string })): string {
  const label = escape(props.label)
  if ('open' in props) {
    return `<button type="button" class="dsh-schedule-catalog-trigger" data-open="${escape(props.open)}" aria-label="${label}">${clock}</button>`
  }
  return `<details class="dsh-schedule-catalog-entry"><summary class="dsh-schedule-catalog-trigger" aria-label="${label}">${clock}</summary>
    ${props.contentHtml}</details>`
}

/** 标题目录的独立面板，只接收可信列表项；不定位到宿主视口。 */
export function renderScheduleCatalogSurface({ label, rowsHtml }: { label: string; rowsHtml: string }): string {
  return `<ul class="dsh-schedule-catalog" aria-label="${escape(label)}">${rowsHtml}</ul>`
}

/** 目录项保留详情入口、单独删除按钮和逾期色；动作参数都仅是预览键或合成文案。 */
export function renderScheduleCatalogRow(
  props: ScheduleTiming & {
    open: string
    openLabel: string
    deleteLabel: string
    deleteResult?: string
    overdue?: boolean
    deleting?: boolean
    panel?: { key: string; group: string; hidden?: boolean }
    deleteFeedback?: { key: string; group: string }
  }
): string {
  const panel = props.panel
    ? ` data-panel="${escape(props.panel.key)}" data-panel-group="${escape(props.panel.group)}"${props.panel.hidden ? ' hidden' : ''}`
    : ''
  const selection = props.deleteFeedback ? ` data-select="${escape(props.deleteFeedback.key)}" data-select-group="${escape(props.deleteFeedback.group)}"` : ''
  return `<li class="dsh-schedule-catalog-row dsh-schedule-catalog-task${props.overdue ? ' is-overdue' : ''}"${panel}>
    <div class="dsh-schedule-catalog-copy"><button type="button" class="dsh-schedule-catalog-open"
      data-open="${escape(props.open)}" aria-label="${escape(props.openLabel)}">${escape(props.title)}</button>
      <span class="dsh-schedule-catalog-meta">${escape(props.frequency)}</span>
      <span class="dsh-schedule-catalog-meta"><time datetime="${escape(props.dateTime)}">${escape(props.time)}</time> ${escape(props.relative)}</span></div>
    <button type="button" class="dsh-schedule-catalog-delete" aria-label="${escape(props.deleteLabel)}"
      ${props.deleting ? 'disabled' : `data-result-text="${escape(props.deleteResult ?? '')}"${selection}`}>${trash}</button></li>`
}

/** 目录刷新或失败提示行；重试为可信离线动作，不承载删除结果。 */
export function renderScheduleCatalogReadFeedback(props: { label: string; retryHtml?: string; panel?: string; group?: string; hidden?: boolean }): string {
  const panel = props.panel ? ` data-panel="${escape(props.panel)}"` : ''
  const group = props.group ? ` data-panel-group="${escape(props.group)}"` : ''
  return `<li class="dsh-schedule-catalog-row"${panel}${group}${props.hidden ? ' hidden' : ''}
    ${props.retryHtml ? '' : ' role="status"'}>${
      props.retryHtml ? `<span role="alert">${escape(props.label)}</span>${props.retryHtml}` : escape(props.label)
    }</li>`
}
