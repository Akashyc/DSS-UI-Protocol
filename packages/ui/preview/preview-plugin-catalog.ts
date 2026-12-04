const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

const chevron =
  '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="m3 4.5 3 3 3-3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
const search =
  '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"/><path d="m12 12 5 5" stroke-linecap="round"/></svg>'
const warning =
  '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true"><path d="M10 2 19 17H1Z M10 7v5m0 2v1" stroke-linejoin="round" stroke-width="1.5"/></svg>'
const close =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" stroke-linecap="round"/></svg>'
const check =
  '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="7"/><path d="m4.5 8 2.5 2.5L11.5 6" stroke-linecap="round" stroke-linejoin="round"/></svg>'

/** 可证的业务布局部位，只提供离线类名，不注册宿主变量或控制来源。 */
export const pluginCatalogParts = {
  installDialog: 'dsh-plugin-install-dialog',
  installBody: 'dsh-plugin-install-body',
  installNotice: 'dsh-plugin-install-notice',
  discoverToolbar: 'dsh-plugin-discover-toolbar',
  discoverSearch: 'dsh-plugin-discover-search-label',
  discoverSourcesDialog: 'dsh-plugin-discover-sources'
} as const

/** Bundle 详情的中性版本标识；运行中的原生详情不额外显示状态 Tag。 */
export function renderPluginBundleIdentity(version: string): string {
  return `<small class="dsh-plugin-bundle-version">${escape(version)}</small>`
}

/** 管理／发现／库存的反馈行。调用方区分空、不可用和失败并提供可信重试按钮，不读取清单。 */
export function renderPluginCatalogFeedback({
  surface,
  state = 'muted',
  text,
  retryHtml
}: {
  surface: 'managed' | 'discover' | 'inventory'
  state?: 'muted' | 'unavailable' | 'pending' | 'error'
  text: string
  retryHtml?: string
}): string {
  const mark = state === 'muted' ? '' : '<span class="dsh-plugin-catalog-feedback-mark" aria-hidden="true"></span>'
  const tone = state === 'error' ? 'error' : 'muted'
  const message = `<p class="dsh-plugin-${surface}-${tone} dsh-plugin-catalog-feedback" data-state="${state}" role="${state === 'error' ? 'alert' : 'status'}">${mark}${escape(text)}</p>`
  return retryHtml ? `<div class="dsh-plugin-catalog-failure">${message}${retryHtml}</div>` : message
}

/** 只画版本拒绝摘要；不把详情文档、注册表检查或尝试记录算作同一个部位。 */
export function renderPluginVersionFailure(text: string, retryHtml: string): string {
  return `<div class="dsh-plugin-version-failure"><p role="status"><span aria-hidden="true">${close}</span>${escape(text)}</p>${retryHtml}</div>`
}

/** 安装检查的静态反馈；图形为装饰且不表示进度，结果不明使用独立说明。 */
export function renderPluginInstallMark(state: 'pending' | 'success' | 'error' | 'unknown', text: string): string {
  const mark =
    state === 'pending'
      ? '<span class="dsh-plugin-catalog-feedback-mark" aria-hidden="true"></span>'
      : state === 'success'
        ? check
        : state === 'error'
          ? warning
          : ''
  return `<p class="dsh-plugin-install-mark" data-state="${state}" role="${state === 'error' || state === 'unknown' ? 'alert' : 'status'}">${mark}${escape(text)}</p>`
}

type ManagedCard = {
  title: string
  icon: string
  trailingHtml?: string
  diagnosis?: string
  subdued?: boolean
} & ({ kind: 'package'; detailsHtml: string } | { kind: 'component' })

/** 已安装包／组件行的图标、标识和诊断；可信 HTML 插槽中的详情、开关状态及行为由调用方提供。 */
export function renderPluginManagedCard(props: ManagedCard): string {
  const { title, icon, trailingHtml = '', diagnosis, subdued } = props
  const heading = `<span class="dsh-plugin-catalog-icon" aria-hidden="true">${escape(icon)}</span><span class="dsh-plugin-managed-title">${escape(title)}</span>`
  const classes = `dsh-plugin-managed-card is-${props.kind}${subdued ? ' is-subdued' : ''}`
  if (props.kind === 'package') {
    return `<details class="${classes}"><summary class="dsh-plugin-managed-head">${heading}${chevron}</summary><div class="dsh-plugin-managed-details">${props.detailsHtml}</div></details>`
  }
  const reason = diagnosis ? `<p class="dsh-plugin-managed-reason">${escape(diagnosis)}</p>` : ''
  return `<div class="${classes}"><div class="dsh-plugin-managed-head">${heading}${trailingHtml}</div>${reason}</div>`
}

/** 已安装列表与发现列表共用图标／文字骨架的形状；数量和加载提示由调用方选定。 */
export function renderPluginCatalogSkeleton(count: number): string {
  const row = `<li class="dsh-plugin-catalog-skeleton-row"><span class="dsh-plugin-catalog-icon"></span><span class="dsh-plugin-catalog-skeleton-text"><span></span><span></span></span></li>`
  return `<ul class="dsh-plugin-catalog-skeleton" aria-hidden="true">${row.repeat(count)}</ul>`
}

const pluginMark =
  '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m10 2.5 6.5 3.8v7.4L10 17.5l-6.5-3.8V6.3L10 2.5Zm0 7.5 6.5-3.7M10 10 3.5 6.3M10 10v7.5" stroke-linejoin="round"/></svg>'

type DiscoverCard = {
  title: string
  meta?: string
  icon?: string
  iconLabel?: string
  actionsHtml?: string
  noticeHtml?: string
  attrs?: string
}

/** 发现结果的无描边悬停行；可信 HTML／属性插槽保留调用方的操作与筛选钩子，不读取目录。 */
export function renderPluginDiscoverCard({ title, meta, icon, iconLabel, actionsHtml, noticeHtml, attrs }: DiscoverCard): string {
  const iconName = iconLabel ? ` role="img" aria-label="${escape(iconLabel)}"` : ' aria-hidden="true"'
  return `<article class="dsh-plugin-discover-card"${attrs ? ` ${attrs}` : ''}>
    <span class="dsh-plugin-catalog-icon"${iconName}>${icon === undefined ? pluginMark : escape(icon)}</span>
    <div class="dsh-plugin-discover-main"><strong>${escape(title)}</strong>${meta ? `<span class="dsh-plugin-discover-meta">${escape(meta)}</span>` : ''}${noticeHtml ?? ''}</div>
    ${actionsHtml ? `<div class="dsh-plugin-discover-actions">${actionsHtml}</div>` : ''}
  </article>`
}

/** 市场警示图标、正文和底色独立于普通图标回退；不判定兼容性。 */
export function renderPluginDiscoverNotice(text: string): string {
  return `<p class="dsh-plugin-discover-notice" role="note">${warning}<span>${escape(text)}</span></p>`
}

/** 库存自己的搜索外观；filter 为调用方已有的本地筛选键，可省略。 */
export function renderPluginInventorySearch({ label, placeholder, filter }: { label: string; placeholder: string; filter?: string }): string {
  return `<label>${escape(label)}<span class="dsh-plugin-inventory-search">${search}<input type="search" placeholder="${escape(placeholder)}"${filter ? ` data-local-filter="${escape(filter)}"` : ''}></span></label>`
}

/** 只读库存折叠卡；可信状态与详情 HTML 由调用方装配，浏览器管理本地展开。 */
export function renderPluginInventoryCard({
  title,
  statusHtml,
  detailsHtml,
  open
}: {
  title: string
  statusHtml: string
  detailsHtml: string
  open?: boolean
}): string {
  return `<details class="dsh-plugin-inventory-card"${open ? ' open' : ''}>
    <summary class="dsh-plugin-inventory-content"><strong>${escape(title)}</strong><span class="dsh-plugin-inventory-trailing">${statusHtml}${chevron}</span></summary>
    <div class="dsh-plugin-inventory-details">${detailsHtml}</div>
  </details>`
}
