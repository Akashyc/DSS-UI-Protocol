import { defineSkin, type SkinDefinition } from '../../ui/index.ts'
import { decorations } from './decorations.ts'
import { whaleDrawing } from './drawing/window.ts'
import { controlPressed, exploreWhaleColors, parseExploreWhaleAccent, whaleMaterial, type ExploreWhaleMaterial } from './material.ts'
import { whaleActions, whaleMotion } from './motion/timing.ts'
import { whaleButtonSurface, whaleControlHover } from './whale-primitives.ts'

export * from './material.ts'

type AccentResult = ReturnType<typeof parseExploreWhaleAccent>

/** 离线生成稳定组件声明；不读取设置或挂载宿主，颜色非法时不生成皮肤。 */
export function createExploreWhaleSkin(input?: unknown):
  | Extract<AccentResult, { ok: false }>
  | (Extract<AccentResult, { ok: true }> & {
      skin: SkinDefinition
      material: ExploreWhaleMaterial
    }) {
  const parsed = parseExploreWhaleAccent(input)
  if (!parsed.ok) return parsed

  const { accent } = parsed.options
  const material = whaleMaterial(accent)
  const square = { radius: 2 }
  const panel = { light: { background: '#f6f7faf5', radius: 4 }, dark: { background: '#0c0e14e6', radius: 4 } }
  const hover = { light: { background: '#14161a0d' }, dark: { background: '#ffffff0f' } }
  const skin = defineSkin(
    {
      actions: whaleActions,
      motion: whaleMotion,
      settings: {
        accent: { type: 'color', label: '强调色', default: accent },
        settingsMotion: {
          type: 'select',
          label: '设置窗动效',
          default: 'follow',
          options: [
            { value: 'follow', label: '轻微跟随' },
            { value: 'drag', label: '仅拖转' },
            { value: 'still', label: '仅动背景' }
          ]
        }
      },
      global: {
        light: { foreground: exploreWhaleColors.label.light, background: exploreWhaleColors.base.light },
        dark: { foreground: exploreWhaleColors.label.dark, background: exploreWhaleColors.base.dark }
      },
      rules: [
        { part: 'button.surface', light: square, dark: square },
        { part: 'icon.button', light: square, dark: square },
        { part: 'icon.button', state: 'disabled', light: square, dark: square },
        // DSH 主操作默认继承页面底色。组合键的两段和普通按钮共用实底。
        { part: 'button.surface', variant: 'primary', light: { background: whaleButtonSurface[0] }, dark: { background: whaleButtonSurface[1] } },
        { part: 'button.surface', state: 'hover', light: { background: whaleControlHover[0] }, dark: { background: whaleControlHover[1] } },
        { part: 'button.surface', state: 'pressed', light: { background: controlPressed.light }, dark: { background: controlPressed.dark } },
        { part: 'input.surface', property: 'borderColor', state: 'focus', value: '$accent' },
        { part: 'select.trigger', state: 'hover', ...hover },
        { part: 'checkbox.control', light: square, dark: square },
        { part: 'checkbox.control', state: 'checked', light: { background: '$accent' }, dark: { background: '$accent' } },
        {
          part: 'composer.action',
          light: { background: '$accent', foreground: '#ffffff/$accent' },
          dark: { background: '$accent', foreground: '#ffffff/$accent' }
        },
        { part: 'navigation.item', state: 'hover', ...hover },
        { part: 'segment.surface', light: square, dark: square },
        { part: 'segment.indicator', light: square, dark: square },
        { part: 'tabs.surface', light: square, dark: square },
        { part: 'tabs.item', light: square, dark: square },
        { part: 'tabs.indicator', light: square, dark: square },
        { part: 'menu.surface', ...panel },
        { part: 'menu.item', light: square, dark: square },
        { part: 'menu.item', state: 'hover', ...hover },
        { part: 'hover.surface', ...panel },
        { part: 'progress.fill', light: { background: '$accent' }, dark: { background: '$accent' } }
      ]
    },
    decorations,
    whaleDrawing
  )
  return { ...parsed, skin, material }
}
