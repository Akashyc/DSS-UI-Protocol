/** 资料中的标识、文案和属性值只按纯文本插入，避免引号和尖括号改变页面结构。 */
export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

/** 仅在资料正文中还原一层已有的文本实体。类型示例里的尖括号仍以实体输出。 */
export function materialText(value: string, inline = false) {
  const text = escapeHtml(value)
  // 先识别资料中显式写出的成对标签，再处理实体，避免把 &lt;code&gt; 等字面量变成标签。
  const content = inline
    ? text.replace(/&lt;code&gt;([\s\S]*?)&lt;\/code&gt;/gu, '<code>$1</code>').replace(/&lt;b&gt;([\s\S]*?)&lt;\/b&gt;/gu, '<b>$1</b>')
    : text
  return content.replace(/&amp;(lt|gt|amp|quot|#39);/gu, '&$1;')
}

/** 说明和图注仅支持行内代码与加粗，不接收带属性的标签。 */
export function description(value: string) {
  return materialText(value, true)
}

/** 只标明皮肤页沿用的原生尺寸说明，皮肤改写的参数和补例保持原样。 */
export function markNativeParameters(original: string, preview: string) {
  const descriptions = /<p class="(?:summary|notes)">[^\n]*?<\/p>|<figcaption>[^\n]*?<\/figcaption>|<tr><td><code>[^\n]*?<\/tr>/gu
  const parameters = new Set(original.match(descriptions)?.filter((text) => /\bR\d+\b|\d+(?:\.\d+)?px\b|\d+\s*×\s*\d+/u.test(text)))
  const label = '<span class="native-parameter">原生参数</span>'
  return preview.replace(descriptions, (text) => {
    if (!parameters.has(text)) return text
    if (text.startsWith('<tr>')) return text.replace(/<td>(?!.*<td>)/u, `<td>${label}`)
    return text.replace('>', `>${label}`)
  })
}

/** 两种图鉴使用同一套标本例外。计划条的空闲示例只有说明文字，实际没有控件。 */
export function specimenException(id: string, body: string) {
  if (id === 'onboarding-illustration' && !/<(?:button|input|select|svg)\b/iu.test(body) && /<img\b/iu.test(body)) return 'asset'
  if (id === 'account-avatar' && /<img\b/iu.test(body) && !/<svg\b/iu.test(body)) return 'asset'
  if (id === 'plan-chip' && !/<button\b/iu.test(body)) return 'not-rendered'
}
