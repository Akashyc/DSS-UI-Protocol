import { prepareStyles, themeColors } from '../../../packages/ui/dsh/catalog.ts'
import type { SkinDefinition } from '../../../packages/ui/index.ts'

/** 这里只读与控件一起编译的 CSS Modules。Portal 挂在本栏的 body 下。 */
export function installSkin(skin: SkinDefinition, modules: Record<string, Record<string, string>>) {
  const { document } = globalThis
  const parts: Record<string, string> = {}
  for (const [name, sheet] of Object.entries(modules)) {
    for (const [key, value] of Object.entries(sheet)) parts[`${name}.${key}`] = value
  }
  const { styles } = prepareStyles(skin, { parts, tokens: Object.values(themeColors) }, true)
  const style = document.createElement('style')
  style.textContent = styles.map((entry) => entry.css).join('\n')
  document.head.append(style)
  return () => style.remove()
}
