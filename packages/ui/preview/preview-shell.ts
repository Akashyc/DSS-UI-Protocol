import { renderPill } from './preview-form.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

type Link = { href: string; label: string }

/** 离线导航、搜索结果和返回入口共用的行部位；客户端可直接应用到 DOM。 */
export const previewLinkParts = {
  row: 'dsh-preview-link',
  context: 'dsh-preview-link-context'
} as const

export function renderPreviewLink({ href, label }: Link): string {
  return `<a class="${previewLinkParts.row}" href="${escape(href)}">${escape(label)}</a>`
}

/** 保留浏览器的折叠与键盘语义；content 为调用方已构造的 HTML。 */
export function renderPreviewDisclosure(props: { label: string; content: string; id?: string; open?: boolean; navigation?: boolean }): string {
  const id = props.id === undefined ? '' : ` id="${escape(props.id)}"`
  const summaryClass = props.navigation ? ` ${previewLinkParts.row}` : ''
  return (
    `<details class="dsh-preview-disclosure"${id}${props.open ? ' open' : ''}>` +
    `<summary class="dsh-preview-summary${summaryClass}">${escape(props.label)}</summary>${props.content}</details>`
  )
}

/** 只呈现状态文字，不隐含选中、反馈级别或交互。 */
export function renderPreviewStatus(label: string): string {
  return renderPill(label)
}

/** 整卡只有一个链接；content 必须是非交互 HTML，缩略图不嵌入链接。 */
export function renderPreviewLinkCard({ href, label, content, filterKey }: Link & { content: string; filterKey?: string }): string {
  const filterAttr = filterKey === undefined ? '' : ` data-filter-item="${escape(filterKey)}"`
  return `<li class="dsh-preview-card"${filterAttr}><a class="dsh-preview-card-link" href="${escape(href)}">${escape(label)}</a>${content}</li>`
}
