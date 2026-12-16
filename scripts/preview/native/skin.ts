import { prepareStyles, themeColors } from '../../../packages/ui/dsh/catalog.ts'
import { installMotion } from '../../../packages/ui/dsh/transitions.ts'
import type { SkinDefinition, SkinMotion } from '../../../packages/ui/index.ts'

// 调试时在两栏重放相同状态，不把键盘焦点移到另一窗口。
function simulate(css: string) {
  return css
    .replaceAll(':focus-within', ':is(:focus-within,[data-preview-focus] > *)')
    .replaceAll(/:(hover|active)\b/gu, ':is(:$1,[data-preview-pressed] > button)')
}

/** 这里只读与控件一起编译的 CSS Modules。Portal 挂在本栏的 body 下。 */
export function installSkin(skin: SkinDefinition, modules: Record<string, Record<string, string>>, debug?: SkinMotion, selection?: SkinMotion) {
  const { document } = globalThis
  const parts: Record<string, string> = {}
  for (const [name, sheet] of Object.entries(modules)) {
    for (const [key, value] of Object.entries(sheet)) parts[`${name}.${key}`] = value
  }
  const config = debug ?? selection
  const { styles, motion, bindings } = prepareStyles(config ? { ...skin, motion: config } : skin, { parts, tokens: Object.values(themeColors) }, true)
  const style = document.createElement('style')
  const css = styles.map((entry) => entry.css).join('\n')
  style.textContent = debug ? simulate(css) : css
  document.head.append(style)
  const stop = motion && bindings ? installMotion(motion, bindings, debug ? simulate : undefined) : undefined
  return () => {
    stop?.()
    style.remove()
  }
}
