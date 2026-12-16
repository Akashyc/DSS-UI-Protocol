/*!
 * Adapted from DSS-Operation-UI/src/material.css (MIT).
 * Copyright (c) 2026 Paper Skin contributors
 * Copyright (c) 2026 Yuu (Akashyc) (DSS-Operation-UI changes)
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
 * to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
 * and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
 * IN THE SOFTWARE.
 */
import type { SkinDecoration } from '../../ui/index.ts'
import type { whaleProjection } from './explore-whale.ts'

export const studCorners = ['left', 'right'].flatMap((x) => ['top', 'bottom'].map((y) => `${x} 3px ${y} 3px`))

const accent = 'var(--dss-skin-accent, #4c6afc)'
const line = `color-mix(in oklab, ${accent} 74%, currentColor)`
const edge = 'color-mix(in srgb, currentColor 22%, transparent)'
const selected = `background-color:color-mix(in srgb, ${accent} 14%, transparent);box-shadow:inset 0 3px ${line}`
const pin = 'color-mix(in srgb, currentColor 47%, transparent)'
const studs = `background-image:${studCorners.map(() => `linear-gradient(${pin},${pin})`).join(',')};
  background-position:${studCorners.join(',')};background-repeat:no-repeat;background-size:3px 3px`
const frame = `box-shadow:inset 0 0 0 1px ${edge};${studs}`
const wide = '(min-width:761px) and (prefers-reduced-motion:no-preference)'

// 只在背板上做投影，避免改变锚点、光标和内部固定浮层的坐标系。
export function decorations(p: typeof whaleProjection): SkinDecoration[] {
  const result: SkinDecoration[] = [
    { part: 'button.surface', css: frame },
    { part: 'button.surface', state: 'hover', css: 'box-shadow:inset 0 0 0 1px color-mix(in srgb,currentColor 68%,transparent)' },
    { part: 'button.surface', variant: 'primary', when: 'light', css: `color:oklch(from ${accent} min(l,0.45) c h);box-shadow:inset 0 0 0 1px ${line}` },
    { part: 'button.surface', variant: 'primary', when: 'dark', css: `color:oklch(from ${accent} max(l,0.8) c h);box-shadow:inset 0 0 0 1px ${line}` },
    { part: 'button.surface', variant: 'toolbar', css: 'background-image:none' },
    { part: 'select.trigger', css: `box-shadow:inset 0 0 0 1px ${edge}` },
    { part: 'composer.action', css: `box-shadow:inset 0 0 0 1px ${edge}` },
    { part: 'navigation.item', css: `${studs};border-radius:2px` },
    { part: 'sidebar.session', css: 'border-radius:2px' },
    { part: 'segment.indicator', css: selected },
    { part: 'tabs.indicator', css: `background:transparent;box-shadow:inset 0 -3px ${line}` },
    { part: 'sidebar.surface', css: 'position:relative' },
    { part: 'composer.surface', css: 'isolation:isolate' },
    {
      part: 'composer.surface',
      pseudo: 'before',
      media: '(prefers-reduced-transparency:no-preference)',
      css: 'inset:0;z-index:-1;border-radius:inherit;backdrop-filter:blur(18px) saturate(130%)'
    },
    { part: 'sidebar.surface', state: 'collapsed', css: '--whale-side-transform:none' },
    { part: 'progress.fill', css: 'mask-image:repeating-linear-gradient(90deg,#000 0 4px,transparent 4px 6px)' }
  ]
  for (const part of ['navigation.item', 'sidebar.session', 'tree.item', 'menu.item', 'choice.card'] as const)
    result.push({ part, state: 'selected', css: selected })
  for (const part of ['button.surface', 'select.trigger', 'switch.track', 'checkbox.control', 'icon.button', 'input.surface', 'composer.surface'] as const)
    result.push({ part, state: 'focus', css: `outline:2px solid ${line};outline-offset:-2px` })
  for (const part of ['dialog.surface', 'hover.surface', 'toast.surface'] as const)
    result.push({ part, media: '(prefers-reduced-transparency:no-preference)', css: 'backdrop-filter:blur(18px) saturate(130%)' })
  for (const part of ['input.surface', 'sidebar.surface', 'composer.surface', 'dialog.surface', 'hover.surface', 'menu.surface', 'toast.surface'] as const) {
    const inverted = part === 'toast.surface'
    const media = '(prefers-reduced-transparency:reduce)'
    result.push(
      { part, media, when: 'light', css: inverted ? 'background-color:#1b1c20' : 'background-color:#f6f7fa' },
      { part, media, when: 'dark', css: inverted ? 'background-color:#f2f3f6' : 'background-color:#1b1c20' }
    )
  }
  const perspective = `perspective(${p.depth}px)`
  const planes = {
    'sidebar.surface': `var(--whale-side-transform,${perspective} rotateY(${p.side}deg) skewY(-${p.sideRake}deg))`,
    'composer.surface': `${perspective} rotateX(${p.chat}deg) skewX(-1deg)`,
    'dialog.surface': `${perspective} rotateY(-${p.panel}deg) rotateX(1.6deg)`,
    'menu.surface': `rotate(${p.float}deg)`,
    'toast.surface': `rotate(-${p.float}deg)`
  }
  for (const part of Object.keys(planes) as (keyof typeof planes)[]) {
    result.push({
      part,
      pseudo: 'after',
      media: wide,
      css: `inset:${part === 'menu.surface' ? 1 : 3}px;border-radius:inherit;transform:${planes[part]};
        box-shadow:inset 0 0 0 1px ${edge},inset 0 1px rgb(255 255 255 / 25%);
        background:linear-gradient(128deg,rgb(255 255 255 / 8%),transparent 30%,transparent 74%,rgb(12 14 20 / 5%))`
    })
  }
  return result
}
