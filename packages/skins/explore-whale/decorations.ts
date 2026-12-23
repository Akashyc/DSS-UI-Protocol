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
import { whaleInputFrame, whaleInputFocus, whaleProgressGrid } from './whale-primitives.ts'

const line = 'var(--dss-whale-line)'
const selected = `background-color:var(--dss-whale-control-selected);box-shadow:inset 0 2px ${line}`

// 只补通用部位。整面投影、文字开关和弹层材质各由一份绘制规则负责。
export const decorations: SkinDecoration[] = [
  { part: 'button.surface', variant: 'primary', css: 'color:var(--dss-whale-accent-text)' },
  { part: 'input.surface', css: whaleInputFrame },
  { part: 'input.surface', state: 'focus', css: whaleInputFocus },
  { part: 'input.surface', state: 'invalid', css: '--dss-whale-field-error:var(--dss-whale-mark-danger);border-color:var(--dss-whale-field-error)' },
  { part: 'field.error', css: 'color:var(--dss-whale-danger-text)' },
  { part: 'input.surface', state: 'disabled', css: 'background-color:var(--dss-whale-disabled-surface);color:var(--dss-whale-disabled-text);opacity:1' },
  { part: 'segment.option', css: 'border-radius:2px' },
  { part: 'segment.indicator', css: selected },
  { part: 'tabs.indicator', css: 'background:transparent;box-shadow:inset 0 -3px var(--dss-whale-accent)' },
  { part: 'tabs.item', state: 'selected', css: 'color:var(--dss-whale-accent-text)' },
  { part: 'choice.card', css: 'border-radius:2px' },
  { part: 'choice.card', state: 'selected', css: selected },
  { part: 'navigation.item', state: 'selected', css: selected },
  { part: 'sidebar.session', state: 'selected', css: selected },
  { part: 'tree.item', state: 'selected', css: selected },
  { part: 'progress.track', css: `${whaleProgressGrid}background-color:var(--dss-whale-edge-3)` }
]
