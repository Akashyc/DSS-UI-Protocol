/** 预览标题和皮肤元数据只按纯文本插入，避免引号和尖括号改变页面结构。 */
export function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}
