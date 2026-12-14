/** 资料中的标识、文案和属性值只按纯文本插入，避免引号和尖括号改变页面结构。 */
export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

/** 说明允许成对的行内代码标记，其他内容（包括代码里的标签）保持转义。 */
export function description(value: string) {
  return escapeHtml(value).replace(/&lt;code&gt;([\s\S]*?)&lt;\/code&gt;/gu, '<code>$1</code>')
}

/** 两种图鉴使用同一套标本例外。计划条的空闲示例只有说明文字，实际没有控件。 */
export function specimenException(id: string, body: string) {
  if (id === 'onboarding-illustration' && !/<(?:button|input|select|svg)\b/iu.test(body) && /<img\b/iu.test(body)) return 'asset'
  if (id === 'account-avatar' && /<img\b/iu.test(body) && !/<svg\b/iu.test(body)) return 'asset'
  if (id === 'plan-chip' && !/<button\b/iu.test(body)) return 'not-rendered'
}
