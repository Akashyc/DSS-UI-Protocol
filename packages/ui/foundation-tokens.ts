// 由 scripts/generate-tokens.ts 从 native/data/tokens.json（DSH-UIUX）自动生成，请勿手工改写。

export interface FoundationTokenSpec {
  readonly token: string
  readonly category: string
  readonly categoryLabel: string
  readonly light: string
  readonly dark: string
}

/** DSH 真实主题词元全表（418 项 --dsw-* 词元），皮肤可直接基于此覆盖全局通用样式。 */
export const dshFoundationTokens: readonly FoundationTokenSpec[] = [
  {
    token: '--dsw-static-amber-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(254, 245, 231)',
    dark: 'rgb(254, 245, 231)'
  },
  {
    token: '--dsw-static-amber-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(247, 173, 49)',
    dark: 'rgb(247, 173, 49)'
  },
  {
    token: '--dsw-static-amber-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(245, 158, 11)',
    dark: 'rgb(245, 158, 11)'
  },
  {
    token: '--dsw-static-amber-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(221, 134, 41)',
    dark: 'rgb(221, 134, 41)'
  },
  {
    token: '--dsw-static-amber-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(39, 36, 31)',
    dark: 'rgb(39, 36, 31)'
  },
  {
    token: '--dsw-static-blue-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(219, 234, 254)',
    dark: 'rgb(219, 234, 254)'
  },
  {
    token: '--dsw-static-blue-300',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(147, 197, 253)',
    dark: 'rgb(147, 197, 253)'
  },
  {
    token: '--dsw-static-blue-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(96, 165, 250)',
    dark: 'rgb(96, 165, 250)'
  },
  {
    token: '--dsw-static-blue-450',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(77, 147, 248)',
    dark: 'rgb(77, 147, 248)'
  },
  {
    token: '--dsw-static-blue-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(59, 130, 246)',
    dark: 'rgb(59, 130, 246)'
  },
  {
    token: '--dsw-static-blue-50',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(239, 246, 255)',
    dark: 'rgb(239, 246, 255)'
  },
  {
    token: '--dsw-static-blue-50p',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(234, 243, 255)',
    dark: 'rgb(234, 243, 255)'
  },
  {
    token: '--dsw-static-blue-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(37, 99, 235)',
    dark: 'rgb(37, 99, 235)'
  },
  {
    token: '--dsw-static-blue-75',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(229, 240, 255)',
    dark: 'rgb(229, 240, 255)'
  },
  {
    token: '--dsw-static-blue-800',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(30, 64, 175)',
    dark: 'rgb(30, 64, 175)'
  },
  {
    token: '--dsw-static-blue-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(14, 48, 116)',
    dark: 'rgb(14, 48, 116)'
  },
  {
    token: '--dsw-static-blue-950',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(23, 37, 84)',
    dark: 'rgb(23, 37, 84)'
  },
  {
    token: '--dsw-static-deepseek-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(228, 237, 253)',
    dark: 'rgb(228, 237, 253)'
  },
  {
    token: '--dsw-static-deepseek-200',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(211, 226, 255)',
    dark: 'rgb(211, 226, 255)'
  },
  {
    token: '--dsw-static-deepseek-300',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(183, 200, 254)',
    dark: 'rgb(183, 200, 254)'
  },
  {
    token: '--dsw-static-deepseek-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(122, 170, 255)',
    dark: 'rgb(122, 170, 255)'
  },
  {
    token: '--dsw-static-deepseek-450',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(86, 134, 254)',
    dark: 'rgb(86, 134, 254)'
  },
  {
    token: '--dsw-static-deepseek-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(65, 118, 230)',
    dark: 'rgb(65, 118, 230)'
  },
  {
    token: '--dsw-static-deepseek-50',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(237, 243, 254)',
    dark: 'rgb(237, 243, 254)'
  },
  {
    token: '--dsw-static-deepseek-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(72, 104, 178)',
    dark: 'rgb(72, 104, 178)'
  },
  {
    token: '--dsw-static-deepseek-700-delete',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(47, 76, 143)',
    dark: 'rgb(47, 76, 143)'
  },
  {
    token: '--dsw-static-deepseek-800',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(52, 65, 91)',
    dark: 'rgb(52, 65, 91)'
  },
  {
    token: '--dsw-static-deepseek-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(40, 49, 66)',
    dark: 'rgb(40, 49, 66)'
  },
  {
    token: '--dsw-static-green-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(230, 250, 237)',
    dark: 'rgb(230, 250, 237)'
  },
  {
    token: '--dsw-static-green-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(78, 209, 126)',
    dark: 'rgb(78, 209, 126)'
  },
  {
    token: '--dsw-static-green-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(34, 197, 94)',
    dark: 'rgb(34, 197, 94)'
  },
  {
    token: '--dsw-static-green-500-a08',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(34 197 94 / 8%)',
    dark: 'rgb(34 197 94 / 8%)'
  },
  {
    token: '--dsw-static-green-500-a12',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(34 197 94 / 12%)',
    dark: 'rgb(34 197 94 / 12%)'
  },
  {
    token: '--dsw-static-green-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(35, 60, 44)',
    dark: 'rgb(35, 60, 44)'
  },
  {
    token: '--dsw-static-neutral-00',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(255, 255, 255)',
    dark: 'rgb(255, 255, 255)'
  },
  {
    token: '--dsw-static-neutral-1000',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(0, 0, 0)',
    dark: 'rgb(0, 0, 0)'
  },
  {
    token: '--dsw-static-neutral-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(245, 245, 245)',
    dark: 'rgb(245, 245, 245)'
  },
  {
    token: '--dsw-static-neutral-150',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(237, 237, 237)',
    dark: 'rgb(237, 237, 237)'
  },
  {
    token: '--dsw-static-neutral-200',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(229, 229, 229)',
    dark: 'rgb(229, 229, 229)'
  },
  {
    token: '--dsw-static-neutral-250',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(220, 220, 220)',
    dark: 'rgb(220, 220, 220)'
  },
  {
    token: '--dsw-static-neutral-300',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(212, 212, 212)',
    dark: 'rgb(212, 212, 212)'
  },
  {
    token: '--dsw-static-neutral-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(162, 164, 166)',
    dark: 'rgb(162, 164, 166)'
  },
  {
    token: '--dsw-static-neutral-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(127, 130, 135)',
    dark: 'rgb(127, 130, 135)'
  },
  {
    token: '--dsw-static-neutral-50',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(250, 250, 250)',
    dark: 'rgb(250, 250, 250)'
  },
  {
    token: '--dsw-static-neutral-550',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(101, 103, 107)',
    dark: 'rgb(101, 103, 107)'
  },
  {
    token: '--dsw-static-neutral-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(84, 85, 87)',
    dark: 'rgb(84, 85, 87)'
  },
  {
    token: '--dsw-static-neutral-700',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(60, 60, 61)',
    dark: 'rgb(60, 60, 61)'
  },
  {
    token: '--dsw-static-neutral-800',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(41, 41, 41)',
    dark: 'rgb(41, 41, 41)'
  },
  {
    token: '--dsw-static-neutral-850',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(33, 33, 35)',
    dark: 'rgb(33, 33, 35)'
  },
  {
    token: '--dsw-static-neutral-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(15, 15, 15)',
    dark: 'rgb(15, 15, 15)'
  },
  {
    token: '--dsw-static-neutral-bluish-00',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(255, 255, 255)',
    dark: 'rgb(255, 255, 255)'
  },
  {
    token: '--dsw-static-neutral-bluish-1000',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(15, 17, 21)',
    dark: 'rgb(15, 17, 21)'
  },
  {
    token: '--dsw-static-neutral-bluish-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(235, 238, 242)',
    dark: 'rgb(235, 238, 242)'
  },
  {
    token: '--dsw-static-neutral-bluish-150',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(233, 236, 242)',
    dark: 'rgb(233, 236, 242)'
  },
  {
    token: '--dsw-static-neutral-bluish-200',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(225, 229, 238)',
    dark: 'rgb(225, 229, 238)'
  },
  {
    token: '--dsw-static-neutral-bluish-300',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(207, 211, 214)',
    dark: 'rgb(207, 211, 214)'
  },
  {
    token: '--dsw-static-neutral-bluish-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(173, 178, 184)',
    dark: 'rgb(173, 178, 184)'
  },
  {
    token: '--dsw-static-neutral-bluish-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(151, 157, 166)',
    dark: 'rgb(151, 157, 166)'
  },
  {
    token: '--dsw-static-neutral-bluish-50',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(249, 250, 251)',
    dark: 'rgb(249, 250, 251)'
  },
  {
    token: '--dsw-static-neutral-bluish-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(129, 133, 140)',
    dark: 'rgb(129, 133, 140)'
  },
  {
    token: '--dsw-static-neutral-bluish-60',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(245, 246, 247)',
    dark: 'rgb(249, 250, 251)'
  },
  {
    token: '--dsw-static-neutral-bluish-700',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(97, 102, 107)',
    dark: 'rgb(97, 102, 107)'
  },
  {
    token: '--dsw-static-neutral-bluish-750',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(67, 69, 74)',
    dark: 'rgb(67, 69, 74)'
  },
  {
    token: '--dsw-static-neutral-bluish-75',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(241, 243, 245)',
    dark: 'rgb(241, 243, 245)'
  },
  {
    token: '--dsw-static-neutral-bluish-800',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(53, 54, 56)',
    dark: 'rgb(53, 54, 56)'
  },
  {
    token: '--dsw-static-neutral-bluish-850',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(44, 44, 46)',
    dark: 'rgb(44, 44, 46)'
  },
  {
    token: '--dsw-static-neutral-bluish-875',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(35, 35, 36)',
    dark: 'rgb(35, 35, 36)'
  },
  {
    token: '--dsw-static-neutral-bluish-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(27, 27, 28)',
    dark: 'rgb(27, 27, 28)'
  },
  {
    token: '--dsw-static-neutral-bluish-950',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(21, 21, 23)',
    dark: 'rgb(21, 21, 23)'
  },
  {
    token: '--dsw-static-red-100',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(254, 226, 226)',
    dark: 'rgb(254, 226, 226)'
  },
  {
    token: '--dsw-static-red-400',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(242, 90, 90)',
    dark: 'rgb(242, 90, 90)'
  },
  {
    token: '--dsw-static-red-400-a12',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(242 90 90 / 12%)',
    dark: 'rgb(242 90 90 / 12%)'
  },
  {
    token: '--dsw-static-red-500',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(239, 68, 68)',
    dark: 'rgb(239, 68, 68)'
  },
  {
    token: '--dsw-static-red-50',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(254, 242, 242)',
    dark: 'rgb(254, 242, 242)'
  },
  {
    token: '--dsw-static-red-600',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(236, 19, 19)',
    dark: 'rgb(236, 19, 19)'
  },
  {
    token: '--dsw-static-red-600-a08',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(236 19 19 / 8%)',
    dark: 'rgb(236 19 19 / 8%)'
  },
  {
    token: '--dsw-static-red-900',
    category: 'static',
    categoryLabel: '静态色板',
    light: 'rgb(87, 12, 12)',
    dark: 'rgb(87, 12, 12)'
  },
  {
    token: '--dsw-alias-settings-card-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-alias-bg-layer-2)',
    dark: ''
  },
  {
    token: '--dsw-alias-settings-card-stroke',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-alias-border-l4)',
    dark: ''
  },
  {
    token: '--dsw-alias-bg-base',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-950)'
  },
  {
    token: '--dsw-alias-bg-document-preview',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-100)',
    dark: 'var(--dsw-static-neutral-bluish-950)'
  },
  {
    token: '--dsw-alias-bg-document-selection',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-blue-500) 40%, transparent)',
    dark: 'color-mix(in srgb, var(--dsw-static-blue-500) 40%, transparent)'
  },
  {
    token: '--dsw-alias-label-document-preview',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-700)',
    dark: 'var(--dsw-static-neutral-bluish-300)'
  },
  {
    token: '--dsw-alias-bg-layer-1',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-875)'
  },
  {
    token: '--dsw-alias-bg-layer-2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-alias-bg-layer-3',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-bg-mask-1',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.24)',
    dark: 'rgba(0, 0, 0, 0.5)'
  },
  {
    token: '--dsw-alias-bg-mask-2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.12)',
    dark: 'rgba(0, 0, 0, 0.2)'
  },
  {
    token: '--dsw-alias-bg-mask-3',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.48)',
    dark: 'rgba(0, 0, 0, 0.48)'
  },
  {
    token: '--dsw-alias-bg-mask-photo',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.88)',
    dark: 'rgba(0, 0, 0, 0.88)'
  },
  {
    token: '--dsw-alias-bg-mask-drop',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(255, 255, 255, 0.7)',
    dark: 'rgba(39, 39, 48, 0.7)'
  },
  {
    token: '--dsw-alias-bg-module-platform',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-60)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-bg-multi-select',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-60)',
    dark: 'var(--dsw-static-neutral-850)'
  },
  {
    token: '--dsw-alias-bg-overlay',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-150)',
    dark: 'var(--dsw-static-neutral-bluish-700)'
  },
  {
    token: '--dsw-alias-bg-skeleton',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.04)',
    dark: 'rgba(255, 255, 255, 0.08)'
  },
  {
    token: '--dsw-alias-border-inverted2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0)',
    dark: 'rgba(255, 255, 255, 0.08)'
  },
  {
    token: '--dsw-alias-border-inverted',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0)',
    dark: 'rgba(255, 255, 255, 0.06)'
  },
  {
    token: '--dsw-alias-border-l1',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.04)',
    dark: 'rgba(255, 255, 255, 0.06)'
  },
  {
    token: '--dsw-alias-border-l2-darkmode-thin',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(255, 255, 255, 0.06)'
  },
  {
    token: '--dsw-alias-border-l2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(255, 255, 255, 0.12)'
  },
  {
    token: '--dsw-alias-border-l3',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.12)',
    dark: 'rgba(255, 255, 255, 0.16)'
  },
  {
    token: '--dsw-alias-border-l4',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(0, 0, 0, 0.16)',
    dark: 'rgba(255, 255, 255, 0.2)'
  },
  {
    token: '--dsw-alias-brand-primary-invert',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-1000)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-brand-primary-new-colorprimary-new-color',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(65, 118, 230)',
    dark: 'var(--dsw-static-deepseek-450)'
  },
  {
    token: '--dsw-alias-brand-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-1000)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-brand-text',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-1000)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-button-contrast-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-700)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-button-elevated-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-button-floating-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-alias-button-floating-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-75)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-button-ghost-active-border',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-500)',
    dark: 'var(--dsw-static-neutral-bluish-600)'
  },
  {
    token: '--dsw-alias-button-ghost-active-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-100)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-button-ghost-active-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-150)',
    dark: 'var(--dsw-static-neutral-bluish-700)'
  },
  {
    token: '--dsw-alias-button-info-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-deepseek-500)',
    dark: 'var(--dsw-static-deepseek-400)'
  },
  {
    token: '--dsw-alias-button-info-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-deepseek-400)',
    dark: 'var(--dsw-static-deepseek-500)'
  },
  {
    token: '--dsw-alias-button-primary-dimmed',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-100)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-button-primary-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-alias-brand-primary)',
    dark: 'var(--dsw-alias-brand-primary)'
  },
  {
    token: '--dsw-alias-button-primary-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-750)',
    dark: 'var(--dsw-static-neutral-bluish-100)'
  },
  {
    token: '--dsw-alias-button-tool-bar-fill-invisible',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(31, 31, 31, 0.36)',
    dark: 'rgba(31, 31, 31, 0.36)'
  },
  {
    token: '--dsw-alias-button-tool-bar-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(84, 85, 87, 0.5)',
    dark: 'rgba(84, 85, 87, 0.5)'
  },
  {
    token: '--dsw-alias-button-tool-bar-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(84, 85, 87, 0.6)',
    dark: 'rgba(84, 85, 87, 0.6)'
  },
  {
    token: '--dsw-alias-interactive-bg-active',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(38, 49, 72, 0.1)',
    dark: 'rgba(255, 255, 255, 0.14)'
  },
  {
    token: '--dsw-alias-interactive-bg-hover-accent',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(38, 49, 72, 0.14)',
    dark: 'rgba(255, 255, 255, 0.24)'
  },
  {
    token: '--dsw-alias-interactive-bg-hover-danger',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(236, 19, 19, 0.05)',
    dark: 'rgba(242, 90, 90, 0.15)'
  },
  {
    token: '--dsw-alias-interactive-bg-hover-solid',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-75)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-interactive-bg-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(38, 49, 72, 0.06)',
    dark: 'rgba(255, 255, 255, 0.08)'
  },
  {
    token: '--dsw-alias-label-caption',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-400)',
    dark: 'var(--dsw-static-neutral-bluish-600)'
  },
  {
    token: '--dsw-alias-label-deep-diving',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-deepseek-500) 70%, var(--dsw-static-blue-950))',
    dark: 'color-mix(in srgb, var(--dsw-static-deepseek-450) 55%, var(--dsw-static-neutral-bluish-400))'
  },
  {
    token: '--dsw-alias-label-deep-diving-shimmer',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-deepseek-500) 30%, var(--dsw-static-blue-950))',
    dark: 'color-mix(in srgb, var(--dsw-static-blue-300) 65%, var(--dsw-static-deepseek-400))'
  },
  {
    token: '--dsw-alias-label-dimmed',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-200)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-label-primary-bluish',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-blue-900)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-label-primary-dimmed',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-950)',
    dark: 'var(--dsw-static-neutral-bluish-100)'
  },
  {
    token: '--dsw-alias-label-primary-foreground',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-1000)'
  },
  {
    token: '--dsw-alias-label-primary-inverted',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-label-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-1000)',
    dark: 'var(--dsw-static-neutral-bluish-50)'
  },
  {
    token: '--dsw-alias-label-secondary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-700)',
    dark: 'var(--dsw-static-neutral-bluish-300)'
  },
  {
    token: '--dsw-alias-label-shimmer',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-neutral-1000) 30%, transparent)',
    dark: 'color-mix(in srgb, var(--dsw-static-neutral-00) 45%, transparent)'
  },
  {
    token: '--dsw-alias-label-tertiary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-600)',
    dark: 'var(--dsw-static-neutral-bluish-400)'
  },
  {
    token: '--dsw-alias-menu-icon',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-800)',
    dark: 'var(--dsw-alias-label-primary-dimmed)'
  },
  {
    token: '--dsw-alias-link',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-deepseek-500)',
    dark: 'var(--dsw-static-deepseek-400)'
  },
  {
    token: '--dsw-alias-markdown-citation',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-100)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-markdown-code-block-banner',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-50)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-alias-markdown-code-block',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-50)',
    dark: 'var(--dsw-static-neutral-bluish-900)'
  },
  {
    token: '--dsw-alias-markdown-code-segment-selected',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-alias-markdown-code-segment-unselected',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-75)',
    dark: 'var(--dsw-static-neutral-bluish-900)'
  },
  {
    token: '--dsw-alias-markdown-inline-code',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-50)',
    dark: 'var(--dsw-static-neutral-800)'
  },
  {
    token: '--dsw-alias-markdown-placeholder',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-60)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-alias-markdown-tag',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-75)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-alias-scrollbar-bg-l1',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-200)',
    dark: 'var(--dsw-static-neutral-700)'
  },
  {
    token: '--dsw-alias-scrollbar-bg-l2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-200)',
    dark: 'var(--dsw-static-neutral-600)'
  },
  {
    token: '--dsw-alias-scrollbar-hover-l1',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-300)',
    dark: 'var(--dsw-static-neutral-600)'
  },
  {
    token: '--dsw-alias-scrollbar-hover-l2',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-300)',
    dark: 'var(--dsw-static-neutral-550)'
  },
  {
    token: '--dsw-alias-state-business-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-deepseek-500)',
    dark: 'var(--dsw-static-deepseek-400)'
  },
  {
    token: '--dsw-alias-state-business-tertiary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-deepseek-100)',
    dark: 'var(--dsw-static-deepseek-800)'
  },
  {
    token: '--dsw-alias-code-diff-added',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-green-500-a08)',
    dark: 'var(--dsw-static-green-500-a12)'
  },
  {
    token: '--dsw-alias-code-diff-deleted',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-red-600-a08)',
    dark: 'var(--dsw-static-red-400-a12)'
  },
  {
    token: '--dsw-alias-file-diff-added-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(230, 244, 231)',
    dark: 'rgb(31, 49, 36)'
  },
  {
    token: '--dsw-alias-file-diff-added-gutter',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(237, 247, 237)',
    dark: 'rgb(19, 32, 22)'
  },
  {
    token: '--dsw-alias-file-diff-added-marker',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(1, 162, 65)',
    dark: 'rgb(65, 201, 119)'
  },
  {
    token: '--dsw-alias-file-diff-deleted-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(252, 230, 226)',
    dark: 'rgb(60, 31, 27)'
  },
  {
    token: '--dsw-alias-file-diff-deleted-gutter',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(253, 236, 233)',
    dark: 'rgb(40, 19, 14)'
  },
  {
    token: '--dsw-alias-file-diff-deleted-marker',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(186, 39, 35)',
    dark: 'rgb(250, 66, 62)'
  },
  {
    token: '--dsw-alias-state-error-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-red-600)',
    dark: 'var(--dsw-static-red-400)'
  },
  {
    token: '--dsw-alias-state-error-secondary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-red-400)',
    dark: 'var(--dsw-static-red-400)'
  },
  {
    token: '--dsw-alias-state-idle-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-300)',
    dark: 'var(--dsw-static-neutral-600)'
  },
  {
    token: '--dsw-alias-state-success-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-green-500)',
    dark: 'var(--dsw-static-green-500)'
  },
  {
    token: '--dsw-alias-state-success-secondary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-green-400)',
    dark: 'var(--dsw-static-green-400)'
  },
  {
    token: '--dsw-alias-state-success-tertiary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-green-100)',
    dark: 'var(--dsw-static-green-900)'
  },
  {
    token: '--dsw-alias-state-warn-label',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-amber-600)',
    dark: 'var(--dsw-static-amber-600)'
  },
  {
    token: '--dsw-alias-state-warn-primary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-amber-500)',
    dark: 'var(--dsw-static-amber-500)'
  },
  {
    token: '--dsw-alias-state-warn-secondary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-amber-400)',
    dark: 'var(--dsw-static-amber-400)'
  },
  {
    token: '--dsw-alias-state-warn-tertiary',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-amber-100)',
    dark: 'var(--dsw-static-amber-900)'
  },
  {
    token: '--dsw-alias-switch-thumb',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-400)'
  },
  {
    token: '--dsw-alias-toast-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-800)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-toast-label',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-00)'
  },
  {
    token: '--dsw-alias-tooltip-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-850)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-alias-tooltip-key-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-alias-tooltip-bg), white 18%)',
    dark: 'color-mix(in srgb, var(--dsw-alias-tooltip-bg), white 18%)'
  },
  {
    token: '--dsw-alias-turn-trigger-bg',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-alias-markdown-code-block)',
    dark: 'var(--dsw-alias-interactive-bg-hover)'
  },
  {
    token: '--dsw-alias-turn-trigger-bg-hover',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-alias-interactive-bg-hover)',
    dark: 'var(--dsw-alias-interactive-bg-active)'
  },
  {
    token: '--dsw-alias-menu-group-header-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgba(248, 249, 250, 0.94)',
    dark: 'rgba(48, 49, 54, 0.94)'
  },
  {
    token: '--dsw-alias-onboarding-accent',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'rgb(57, 100, 254)',
    dark: ''
  },
  {
    token: '--dsw-alias-onboarding-card-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-neutral-bluish-00) 80%, transparent)',
    dark: 'color-mix(in srgb, var(--dsw-static-neutral-bluish-850) 80%, transparent)'
  },
  {
    token: '--dsw-alias-onboarding-secondary-fill',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'rgb(72, 73, 76)'
  },
  {
    token: '--dsw-alias-onboarding-checkbox-border',
    category: 'alias',
    categoryLabel: '语义别名',
    light: 'color-mix(in srgb, var(--dsw-static-neutral-bluish-1000) 20%, transparent)',
    dark: 'var(--dsw-alias-border-l2)'
  },
  {
    token: '--dsw-specific-bubble-highlight',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-deepseek-200)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-specific-bubble',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-deepseek-50)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-specific-input-major',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-00)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-specific-login-input',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-50)',
    dark: 'var(--dsw-static-neutral-bluish-900)'
  },
  {
    token: '--dsw-specific-menu',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-menu-surface-fill)',
    dark: 'var(--dsw-menu-surface-fill)'
  },
  {
    token: '--dsw-specific-selector',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-60)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-specific-sidebar-fill',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-50)',
    dark: 'var(--dsw-static-neutral-bluish-900)'
  },
  {
    token: '--dsw-specific-sidebar-nav-item-active-accent',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-deepseek-100)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-specific-sidebar-nav-item-active',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-100)',
    dark: 'var(--dsw-static-neutral-bluish-750)'
  },
  {
    token: '--dsw-specific-sidebar-nav-item-hover',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-75)',
    dark: 'var(--dsw-static-neutral-bluish-850)'
  },
  {
    token: '--dsw-specific-tip',
    category: 'specific',
    categoryLabel: '专属表面',
    light: 'var(--dsw-static-neutral-bluish-60)',
    dark: 'var(--dsw-static-neutral-bluish-800)'
  },
  {
    token: '--dsw-radius-xs',
    category: 'radius',
    categoryLabel: '圆角',
    light: '4px',
    dark: ''
  },
  {
    token: '--dsw-radius-sm',
    category: 'radius',
    categoryLabel: '圆角',
    light: '8px',
    dark: ''
  },
  {
    token: '--dsw-radius-md',
    category: 'radius',
    categoryLabel: '圆角',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-radius-lg',
    category: 'radius',
    categoryLabel: '圆角',
    light: '16px',
    dark: ''
  },
  {
    token: '--dsw-radius-xl',
    category: 'radius',
    categoryLabel: '圆角',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-radius-panel',
    category: 'radius',
    categoryLabel: '圆角',
    light: '28px',
    dark: ''
  },
  {
    token: '--dsw-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-font-family-text-default)',
    dark: ''
  },
  {
    token: '--dsw-font-family-brand',
    category: 'typography',
    categoryLabel: '字体排印',
    light: "'Montserrat', var(--dsh-font-family-text-default)",
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700 calc(21px + var(--dsh-content-font-delta)) / calc(30px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(30px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(21px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h1-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700 calc(19px + var(--dsh-content-font-delta)) / calc(28px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(28px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(19px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h2-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700 calc(18px + var(--dsh-content-font-delta)) / calc(26px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '700',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(26px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(18px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h3-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600 var(--dsh-content-font-size, 14px) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(24px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-h4-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(24px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600 var(--dsh-content-font-size, 14px) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(24px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic var(--dsh-content-font-size, 14px) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(24px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-italic-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic 600 var(--dsh-content-font-size, 14px) / calc(24px + var(--dsh-content-font-delta)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(24px + var(--dsh-content-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size, 14px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-base-strong-italic-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size-secondary, 13px)/calc(22px + var(--dsh-content-font-delta-secondary, 0px)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(22px + var(--dsh-content-font-delta-secondary, 0px))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size-secondary, 13px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 var(--dsh-content-font-size-secondary, 13px)/calc(22px + var(--dsh-content-font-delta-secondary, 0px)) var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(22px + var(--dsh-content-font-delta-secondary, 0px))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-content-font-size-secondary, 13px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-table-head-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600 12px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic 12px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-italic-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic 600 12px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-small-strong-italic-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'italic',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(12px + var(--dsh-code-font-delta)) / calc(19px + var(--dsh-code-font-delta)) var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(19px + var(--dsh-code-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(12px + var(--dsh-code-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-code-font-size, 11px) / calc(19px + var(--dsh-code-font-delta)) var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(19px + var(--dsh-code-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-code-font-size, 11px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-code-font-size, 11px) / calc(16px + var(--dsh-code-font-delta)) var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--ds-font-family-code)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'calc(16px + var(--dsh-code-font-delta))',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsh-code-font-size, 11px)',
    dark: ''
  },
  {
    token: '--dsw-font-markdown-code-block-small-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600 24px/32px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '600',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '32px',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '24px',
    dark: ''
  },
  {
    token: '--dsw-font-xl-24-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-l-20',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 20px/28px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-l-20-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-l-20-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-l-20-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '28px',
    dark: ''
  },
  {
    token: '--dsw-font-l-20-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-l-20-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-m-18',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 16px/28px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-m-18-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-m-18-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-m-18-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '28px',
    dark: ''
  },
  {
    token: '--dsw-font-m-18-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '16px',
    dark: ''
  },
  {
    token: '--dsw-font-m-18-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-base-16',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '16px/24px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-base-16-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-base-16-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-base-16-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '24px',
    dark: ''
  },
  {
    token: '--dsw-font-base-16-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '16px',
    dark: ''
  },
  {
    token: '--dsw-font-base-16-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 16px/24px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '24px',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '16px',
    dark: ''
  },
  {
    token: '--dsw-font-base-strong-16-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-s-14',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '14px/22px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-s-14-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-s-14-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-s-14-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '22px',
    dark: ''
  },
  {
    token: '--dsw-font-s-14-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '14px',
    dark: ''
  },
  {
    token: '--dsw-font-s-14-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 14px/22px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '22px',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '14px',
    dark: ''
  },
  {
    token: '--dsw-font-s-strong-14-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '13px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '13px',
    dark: ''
  },
  {
    token: '--dsw-font-xs-13-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 13px/20px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '20px',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '13px',
    dark: ''
  },
  {
    token: '--dsw-font-xs-strong-13-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px/18px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '18px',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-12-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 12px/18px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '18px',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '12px',
    dark: ''
  },
  {
    token: '--dsw-font-xxs-strong-12-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '11px/14px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '400',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '14px',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '11px',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-11-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500 11px/14px var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11-font-family',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'var(--dsw-font-family)',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11-font-weight',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '500',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11-line-height',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '14px',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11-font-size',
    category: 'typography',
    categoryLabel: '字体排印',
    light: '11px',
    dark: ''
  },
  {
    token: '--dsw-font-xxxs-strong-11-font-style',
    category: 'typography',
    categoryLabel: '字体排印',
    light: 'normal',
    dark: ''
  },
  {
    token: '--dsw-elevation-stroke-color',
    category: 'elevation',
    categoryLabel: '浮层描边与投影',
    light: 'var(--dsw-alias-border-l4)',
    dark: 'var(--dsw-alias-border-l3)'
  },
  {
    token: '--dsw-elevation-stroke',
    category: 'elevation',
    categoryLabel: '浮层描边与投影',
    light: '0 0 0 0.5px var(--dsw-elevation-stroke-color)',
    dark: ''
  },
  {
    token: '--dsw-elevation-panel',
    category: 'elevation',
    categoryLabel: '浮层描边与投影',
    light: 'var(--dsw-elevation-stroke), 0 3px 8px 0 rgba(0, 0, 0, 0.03), 0 0 16px 0 rgba(0, 0, 0, 0.02)',
    dark: ''
  },
  {
    token: '--dsw-elevation-prominent',
    category: 'elevation',
    categoryLabel: '浮层描边与投影',
    light: 'var(--dsw-elevation-stroke), 0 3px 8px 0 rgba(0, 0, 0, 0.04), 0 0 20px 0 rgba(0, 0, 0, 0.05)',
    dark: ''
  },
  {
    token: '--dsw-elevation-soft',
    category: 'elevation',
    categoryLabel: '浮层描边与投影',
    light: 'var(--dsw-elevation-stroke), 0 4px 16px 0 rgba(0, 0, 0, 0.03), 0 0 24px 0 rgba(0, 0, 0, 0.03)',
    dark: ''
  },
  {
    token: '--dsw-shadow-lv1',
    category: 'shadow',
    categoryLabel: '阴影',
    light: '0 2px 4px 0 rgba(0, 0, 0, 0.05)',
    dark: ''
  },
  {
    token: '--dsw-shadow-lv1-blur',
    category: 'shadow',
    categoryLabel: '阴影',
    light: '0 4px 12px 0 rgba(0, 0, 0, 0.02)',
    dark: ''
  },
  {
    token: '--dsw-shadow-lv2',
    category: 'shadow',
    categoryLabel: '阴影',
    light: '0 4px 12px 0 rgba(0, 0, 0, 0.02), 0 2px 8px 0 rgba(0, 0, 0, 0.04)',
    dark: ''
  },
  {
    token: '--dsw-shadow-lv3',
    category: 'shadow',
    categoryLabel: '阴影',
    light: '0 0 1px 0 rgba(0, 0, 0, 0.2), 0 0 4px 0 rgba(0, 0, 0, 0.02), 0 12px 32px 0 rgba(0, 0, 0, 0.08)',
    dark: ''
  },
  {
    token: '--dsw-linear-gradient-think',
    category: 'gradient',
    categoryLabel: '渐变',
    light: 'linear-gradient(180deg, #fff 20.19%, rgba(255, 255, 255, 0) 100%)',
    dark: 'linear-gradient(180deg, #151517 20.19%, rgba(21, 21, 23, 0) 100%)'
  },
  {
    token: '--dsw-gradient-onboarding-violet-stops',
    category: 'gradient',
    categoryLabel: '渐变',
    light: '#2a2fb6 33.102%, #8b76f6 50.954%, #c5c0ff 85.326%, #2a2fb6',
    dark: ''
  },
  {
    token: '--dsw-gradient-onboarding-blue-stops',
    category: 'gradient',
    categoryLabel: '渐变',
    light: '#3964fe 18.75%, #398efe 51.78%, #6dccff 86.252%, #3964fe',
    dark: ''
  },
  {
    token: '--dsw-gradient-onboarding-cyan-stops',
    category: 'gradient',
    categoryLabel: '渐变',
    light: '#0293b4 21.154%, #2dc8eb 50.954%, #aff0ff 85.326%, #0293b4',
    dark: ''
  },
  {
    token: '--dsw-menu-surface-fill',
    category: 'material',
    categoryLabel: '遮罩',
    light: 'rgba(248, 249, 250, 0.58)',
    dark: 'rgba(67, 69, 74, 0.45)'
  },
  {
    token: '--dsw-mask-blur',
    category: 'material',
    categoryLabel: '遮罩',
    light: 'none',
    dark: ''
  },
  {
    token: '--dsw-menu-backdrop-filter',
    category: 'material',
    categoryLabel: '遮罩',
    light: 'blur(40px) saturate(150%)',
    dark: ''
  },
  {
    token: '--dsw-focus-ring-width',
    category: 'focus',
    categoryLabel: '焦点环',
    light: '2px',
    dark: ''
  },
  {
    token: '--dsw-focus-ring-color',
    category: 'focus',
    categoryLabel: '焦点环',
    light: 'transparent',
    dark: ''
  },
  {
    token: '--dsw-corner-shape',
    category: 'shape',
    categoryLabel: '圆角形状',
    light: 'superellipse(1.5)',
    dark: ''
  },
  {
    token: '--dsh-font-family-text-default',
    category: 'host',
    categoryLabel: '宿主变量',
    light:
      "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    dark: ''
  },
  {
    token: '--dsh-font-family-code-default',
    category: 'host',
    categoryLabel: '宿主变量',
    light: "'SF Mono', 'JetBrains Mono', 'Fira Code', Consolas, 'Liberation Mono', Menlo, Courier, 'PingFang SC', 'Microsoft YaHei'",
    dark: ''
  },
  {
    token: '--ds-font-family-code',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'var(--dsh-font-family-code-default)',
    dark: ''
  },
  {
    token: '--ds-ease-in-out',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'cubic-bezier(0.4, 0, 0.2, 1)',
    dark: ''
  },
  {
    token: '--ds-transition-duration',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '0.2s',
    dark: ''
  },
  {
    token: '--ds-transition-duration-fast',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '0.1s',
    dark: ''
  },
  {
    token: '--ds-transition-duration-slow',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '0.3s',
    dark: ''
  },
  {
    token: '--dsh-content-font-delta',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'calc(var(--dsh-content-font-size, 14px) - 14px)',
    dark: ''
  },
  {
    token: '--dsh-content-font-size-secondary',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'min(calc(var(--dsh-content-font-size, 14px) - 1px), max(13px, calc(var(--dsh-content-font-size, 14px) - 2px)))',
    dark: ''
  },
  {
    token: '--dsh-content-font-delta-secondary',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'calc(var(--dsh-content-font-size-secondary) - 13px)',
    dark: ''
  },
  {
    token: '--dsh-code-font-delta',
    category: 'host',
    categoryLabel: '宿主变量',
    light: 'calc(var(--dsh-code-font-size, 11px) - 11px)',
    dark: ''
  },
  {
    token: '--dsh-scrollbar-thumb',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '',
    dark: 'var(--dsw-alias-scrollbar-bg-l1)'
  },
  {
    token: '--dsh-scrollbar-thumb-hover',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '',
    dark: 'var(--dsw-alias-scrollbar-hover-l1)'
  },
  {
    token: '--dsh-scrollbar-thumb-border',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '',
    dark: '0px'
  },
  {
    token: '--dsh-scrollbar-track-margin',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '',
    dark: '0px'
  },
  {
    token: '--dsh-scrollbar-width',
    category: 'host',
    categoryLabel: '宿主变量',
    light: '',
    dark: '5px'
  }
] as const
