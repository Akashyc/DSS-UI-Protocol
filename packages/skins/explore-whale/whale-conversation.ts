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
import type { SurfaceRule } from '../../ui/component-surfaces.ts'
import { exploreWhaleColors as colors, staticSurfaces, whaleProjection } from './explore-whale.ts'

const tint = (percent: number) => `color-mix(in srgb, var(--dss-whale-accent) ${percent}%, transparent)`
const ease = 'cubic-bezier(.22,.88,.24,1)'
const draw = `transform-origin:left center; animation:dss-whale-draw 200ms ${ease} both;`
const topLine = `content:''; position:absolute; inset:0 0 auto; pointer-events:none; background:var(--dss-whale-line);`
const edge = 'var(--dss-chat-edge)'
const line = 'var(--dss-whale-line)'
const treeInk = 'color-mix(in srgb, var(--dss-whale-focus-ink) 42%, transparent)'
const treeMark = `content:''; position:absolute; pointer-events:none;`
const composerCorner = 'linear-gradient(var(--dss-chat-corner-ink) 0 0)'
const composerStroke = 'inset 0 0 0 var(--dss-chat-stroke-width,1px) var(--dss-chat-stroke-ink)'
const composerButtonShape = 'border-radius:var(--dss-whale-radius-sm,3px); corner-shape:round;'
const square = 'linear-gradient(currentColor 0 0)'
const selected = 'color:var(--dss-chat-ink); background-color:var(--dss-whale-active);'
const plate = `background-color:var(--dss-chat-rest); border-radius:2px;`
const bubble = `box-shadow:inset -1.5px 0 ${tint(45)};`
const palette = (mode: 'light' | 'dark') => `
  --dss-chat-ink:${colors.label[mode]}; --dss-chat-muted:${colors.secondary[mode]};
  --dss-chat-link:${mode === 'dark' ? '#a3b5ff' : '#3558c6'};
  --dss-chat-edge:${colors.edge1[mode]}; --dss-chat-overlay:${colors.overlay[mode]}; --dss-chat-frame:${staticSurfaces[mode]};
  --dss-chat-rest:${mode === 'dark' ? 'rgb(255 255 255 / 5%)' : 'rgb(20 22 26 / 5%)'};
  --dss-chat-raised:${mode === 'dark' ? 'rgb(255 255 255 / 13%)' : 'rgb(20 22 26 / 10%)'};
  --dss-chat-code-fill:${mode === 'dark' ? 'rgb(6 7 9 / 72%)' : 'var(--dss-whale-code-block)'};
  --dss-chat-shadow:${mode === 'dark' ? '4px 10px 26px rgb(0 0 0 / 40%)' : '4px 10px 26px rgb(15 18 24 / 14%)'};`

export const whaleConversationRules: readonly SurfaceRule[] = [
  { part: 'chat.palette', when: 'light', css: palette('light') },
  { part: 'chat.palette', when: 'dark', css: palette('dark') },

  // The window's reserved drag/chrome padding stays as laid out by the host.
  { part: 'chat.header', css: `background:transparent; border-bottom:.5px solid ${edge};` },
  { part: 'chat.header-title', css: 'font-size:13px; font-weight:500; letter-spacing:.05em;' },
  { part: 'chat.header-utilities', css: 'gap:10px; color:var(--dss-chat-muted); font-size:11px; letter-spacing:.06em; text-transform:uppercase;' },
  { part: 'chat.tab-active', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'chat.navigation-accent', css: `background-color:${line};` },
  {
    part: 'chat.navigation-mark',
    css: '--dsw-alias-border-l4:var(--dss-whale-edge-4); --dsw-alias-label-tertiary:var(--dss-chat-muted); --dsw-focus-ring-color:var(--dss-whale-focus-ink);'
  },
  { part: 'chat.frame-surface', css: 'background-color:var(--dss-chat-frame); --dsw-alias-bg-base:var(--dss-chat-frame); color:var(--dss-chat-ink);' },
  { part: 'chat.width-handle', css: `--dsw-alias-scrollbar-bg-l1:${line};` },
  { part: 'chat.tab-line', css: `${topLine} height:2px; border-radius:0;` },
  { part: 'chat.tab-line', when: 'motion', css: draw },

  // User turns open the rule; a steering echo, an answered question and an assistant step do not.
  { part: 'chat.user-turn', css: `position:relative; margin-top:18px; padding-top:16px; border-top:.5px solid ${edge};` },
  {
    part: 'chat.user-tick',
    css: `content:''; position:absolute; top:-3px; left:0; inline-size:var(--dss-whale-user-tick-size,6px); block-size:var(--dss-whale-user-tick-size,6px); background:${line}; pointer-events:none;`
  },
  { part: 'chat.user-bubble', css: bubble },
  { part: 'chat.reply-bubble', css: bubble },
  { part: 'chat.message-bubble-face', css: 'background-color:var(--dss-chat-raised); color:var(--dss-chat-ink); border-radius:var(--dss-whale-radius-panel);' },
  {
    part: 'chat.message-attachment',
    css: `background-color:var(--dss-chat-rest); border-color:${edge}; border-radius:var(--dss-whale-radius-panel);`
  },
  { part: 'chat.running-status', css: 'color:var(--dss-whale-focus-ink);' },
  { part: 'chat.running-divider', css: `background-color:${edge};` },
  { part: 'chat.prose', css: 'color:var(--dss-chat-ink);' },
  { part: 'chat.prose-quote', css: 'border-inline-start-color:var(--dss-whale-line);' },
  { part: 'chat.prose-callout', css: 'background-color:var(--dss-whale-layer-3);' },
  { part: 'chat.prose-divider', css: 'background-color:var(--dss-whale-rule);' },
  { part: 'table.heading', css: 'background-color:var(--dss-whale-layer-3);color:var(--dss-whale-label);' },
  { part: 'table.heading-rule', css: 'border-block-end-color:var(--dss-whale-edge-3);' },
  { part: 'table.cell-rule', css: 'border-block-end-color:var(--dss-whale-rule);' },
  { part: 'chat.reasoning', css: `border-inline-start:1px solid ${edge};` },
  { part: 'chat.reasoning-active', css: `box-shadow:inset 0 1px ${tint(40)};` },
  // Process Tree owns row pseudo-elements. Paint the old sweep in the row's top padding instead.
  {
    part: 'chat.process-row',
    when: 'motion',
    css: `
    padding-block-start:6px; background-image:linear-gradient(90deg,transparent,${tint(85)},transparent);
    background-size:40% 2px; background-repeat:no-repeat; background-position:-40% 0;
    animation:dss-whale-tool-run 1.9s linear infinite;
  `
  },
  {
    part: 'chat.streaming',
    when: 'motion',
    css: `background:linear-gradient(90deg,transparent,${tint(65)},transparent) 0 0 / 60% 2px no-repeat; animation:dss-whale-stream 1.8s linear infinite;`
  },
  {
    part: 'chat.answer-cursor',
    css: `content:''; display:inline-block; width:.5em; height:1em; vertical-align:-.12em; margin-inline-start:.18em; background:${line}; pointer-events:none;`
  },
  { part: 'chat.answer-cursor', when: 'motion', css: 'animation:dss-whale-cursor 1.1s step-end infinite;' },
  { part: 'chat.tool-running', css: `background:linear-gradient(90deg,transparent,${tint(85)},transparent) 50% 0 / 40% 2px no-repeat;` },
  { part: 'chat.tool-running', when: 'motion', css: 'animation:dss-whale-tool-run 1.9s linear infinite;' },
  {
    part: 'chat.code-block',
    css: `background:var(--dss-chat-code-fill); padding:12px 14px; border:.5px solid ${edge}; border-top:1.5px solid ${tint(45)}; border-radius:2px;`
  },
  { part: 'chat.code-body', css: 'background-color:var(--dss-chat-code-fill); color:var(--dss-chat-ink);' },
  { part: 'chat.code-text', css: 'font-size:12.5px; line-height:1.55;' },
  { part: 'chat.inline-code', css: 'padding:.1em .35em; border-color:var(--dss-whale-edge-3); border-radius:2px; background:var(--dss-whale-inline-code);' },
  { part: 'chat.monospace', css: 'text-shadow:none;' },
  {
    part: 'chat.output-surface',
    css: `background-color:var(--dss-chat-code-fill); color:var(--dss-chat-ink); border-color:transparent;
    border-radius:var(--dss-whale-radius-xs); box-shadow:inset 0 0 0 .5px ${edge};`
  },
  {
    part: 'chat.output-banner',
    css: `background-color:var(--dss-chat-rest); border-start-start-radius:inherit; border-start-end-radius:inherit;
    box-shadow:inset 0 1.5px ${tint(45)}, inset 0 -.5px ${edge};`
  },
  {
    part: 'chat.output-inline-code',
    css: `background-color:var(--dss-whale-inline-code); border-color:${edge}; border-radius:var(--dss-whale-radius-xs);`
  },
  { part: 'chat.output-error-dot', css: 'background-color:var(--dss-whale-host-danger);' },
  { part: 'chat.output-muted', css: 'color:var(--dss-chat-muted);' },
  { part: 'chat.output-metadata', css: 'color:color-mix(in srgb, var(--dss-chat-muted) 92%, transparent);' },
  { part: 'chat.output-action', css: 'color:var(--dss-chat-muted); border-radius:var(--dss-whale-radius-xs);' },
  { part: 'chat.output-action-hover', css: 'color:var(--dss-chat-ink); background-color:var(--dss-chat-raised);' },
  {
    part: 'chat.output-sticky-action',
    css: `background-color:var(--dss-whale-menu-lite);
    &:enabled:hover {background-color:color-mix(in srgb,var(--dss-chat-ink) 12%,var(--dss-whale-menu-lite));}`
  },
  { part: 'chat.output-action-pressed', css: `color:var(--dss-whale-accent-text); box-shadow:inset 0 -1px ${line};` },
  { part: 'chat.output-focus-inset', css: 'outline:2px solid var(--dss-whale-focus-ink); outline-offset:-2px;' },
  { part: 'chat.output-link', css: 'color:var(--dss-chat-link);' },
  { part: 'chat.output-link-underline', css: 'text-decoration-color:currentColor;' },
  { part: 'chat.output-link-focus', css: 'box-shadow:0 0 0 2px var(--dss-whale-focus-ink);' },
  { part: 'chat.output-reference', css: 'color:var(--dss-whale-accent-text);' },
  { part: 'chat.output-diff-add', css: 'color:var(--dss-whale-host-success); background-color:color-mix(in srgb, currentColor 12%, transparent);' },
  { part: 'chat.output-diff-delete', css: 'color:var(--dss-whale-host-danger); background-color:color-mix(in srgb, currentColor 12%, transparent);' },

  { part: 'chat.composer-seat', css: 'border-top:0; padding-bottom:14px;' },
  { part: 'chat.composer-aligned', css: '--dss-chat-dock-inset:0px;' },
  {
    part: 'chat.composer-controls',
    css: `--dsw-specific-selector:var(--dss-chat-rest); --dsw-alias-label-primary:var(--dss-chat-ink); --dsw-alias-label-secondary:var(--dss-chat-muted);
    --dsw-alias-label-dimmed:color-mix(in srgb,var(--dss-chat-muted) 65%,transparent);
    --dsw-alias-state-business-tertiary:var(--dss-whale-nav-active); --dsw-alias-state-business-primary:var(--dss-whale-accent-text);
    --dsw-alias-border-l4:var(--dss-whale-edge-4); --dsw-focus-ring-color:var(--dss-whale-focus-ink);
    --dsw-alias-interactive-bg-hover:var(--dss-whale-hover); --dsw-alias-interactive-bg-hover-solid:var(--dss-chat-raised);`
  },
  {
    part: 'chat.composer',
    css: `position:relative; --dss-chat-stroke-ink:color-mix(in srgb,var(--dss-chat-ink) 38%,transparent);
    --dss-chat-corner-ink:var(--dss-chat-ink);
    border-top-left-radius:0; border-bottom-right-radius:0;
    background:${composerCorner} left top / 12px 1px no-repeat, ${composerCorner} left top / 1px 12px no-repeat,
      ${composerCorner} right bottom / 12px 1px no-repeat, ${composerCorner} right bottom / 1px 12px no-repeat,var(--dss-chat-overlay);
    background-origin:border-box;
    box-shadow:${composerStroke},var(--dss-chat-shadow);`
  },
  {
    part: 'chat.composer',
    when: 'motion',
    css: `transition:box-shadow 160ms ease, background-color 160ms ease;
    @media (min-width:761px) and (pointer:fine) {transform:perspective(max(${whaleProjection.depth}px,400vw,400vh)) rotateX(${whaleProjection.chat}deg) skewY(atan2(5px,100vw));}`
  },
  { part: 'chat.composer', when: 'lite', css: 'transform:none;' },
  // Only in-tree fixed overlays need the viewport as containing block; portals and top-layer panels already have it.
  { part: 'chat.composer-open', css: 'transform:none;' },
  { part: 'chat.composer-picker', css: '--dss-chat-stroke-width:0px; &:focus-within::after {color:var(--dss-whale-focus-ink);}' },
  {
    part: 'chat.composer-focus',
    css: `--dss-chat-corner-ink:var(--dss-whale-focus-ink); --dss-chat-stroke-ink:${tint(55)}; box-shadow:${composerStroke},0 0 22px ${tint(18)},var(--dss-chat-shadow);`
  },
  { part: 'chat.composer-active', css: `--dss-chat-corner-ink:${line}; --dss-chat-stroke-ink:${tint(55)};` },
  { part: 'chat.draft', css: `caret-color:${line};` },
  // Inline editing is the existing queue/goal editor or the editable question answer, not a new
  // "edit sent message" action. Don't change textarea sizing, composition, disabled or scroll rules.
  { part: 'chat.editor', css: `caret-color:${line};` },
  { part: 'chat.editor-focus', css: `box-shadow:inset 0 -1px ${line};` },
  {
    part: 'chat.question-card',
    css: `background-color:var(--dss-chat-overlay); box-shadow:var(--dss-whale-panel-inner),0 0 0 .5px ${edge},var(--dss-chat-shadow);`
  },
  { part: 'chat.question-choice', css: `box-shadow:inset 0 2px ${line};` },
  { part: 'chat.composer-add', css: composerButtonShape },
  {
    part: 'chat.send',
    css: `position:relative; ${composerButtonShape} --dss-chat-send-fill:var(--dss-whale-accent); --dss-chat-send-ink:var(--dss-whale-on-accent); --dss-chat-send-hover:var(--dss-whale-button-tint-hover);`
  },
  { part: 'chat.send', when: 'motion', css: 'transition:background-color 100ms ease, translate 90ms ease, scale 90ms ease;' },
  { part: 'chat.send-pressed', when: 'motion', css: 'translate:0 1px; scale:.985;' },
  {
    part: 'chat.send-ripple',
    when: 'motion',
    css: `content:''; position:absolute; inset:15%; pointer-events:none; border-radius:50%; background:radial-gradient(circle,rgb(255 255 255 / 55%),transparent 70%); animation:dss-whale-send-ripple 260ms ease-out both;`
  },

  // The active row follows the listbox's keyboard state. A motionless pointer must not paint a
  // second selection. The separate check icon, retry actions, navigation controls and scroll stay native.
  {
    part: 'chat.suggestions',
    css: `background-color:var(--dss-whale-menu); box-shadow:var(--dss-whale-prominent-inner),0 0 0 .5px ${edge},var(--dss-whale-prominent-outer);`
  },
  { part: 'chat.suggestion-scroll', css: 'scrollbar-width:none;' },
  { part: 'chat.option', css: `${plate} position:relative;` },
  { part: 'chat.option-idle', css: 'background-color:var(--dss-chat-rest);' },
  { part: 'chat.option-active', css: selected },
  { part: 'chat.option-line', css: `${topLine} height:2px;` },
  { part: 'chat.option-line', when: 'motion', css: draw },
  { part: 'chat.option-hover-child', when: 'motion', css: `transform-origin:left center; scale:1.03; transition:scale 150ms ${ease};` },

  { part: 'dock.tab', css: `${plate} color:var(--dss-chat-muted);` },
  { part: 'dock.tab-hover', css: 'background-color:var(--dss-chat-raised); color:var(--dss-chat-ink);' },
  { part: 'dock.tab-active', css: 'background-color:var(--dss-chat-raised); color:var(--dss-chat-ink);' },
  { part: 'dock.tab-line', css: `${topLine} height:3px;` },
  { part: 'dock.tab-line', when: 'motion', css: draw },
  { part: 'dock.guide-entry', css: `${plate} position:relative;` },
  { part: 'dock.guide-entry', when: 'motion', css: 'perspective:900px; perspective-origin:100% 50%;' },
  {
    part: 'dock.guide-corners',
    css: `content:''; position:absolute; inset:3px; pointer-events:none; opacity:.45; color:var(--dss-chat-muted);
    background:${square} 0 0 / 3px 3px no-repeat, ${square} 100% 0 / 3px 3px no-repeat, ${square} 0 100% / 3px 3px no-repeat, ${square} 100% 100% / 3px 3px no-repeat;`
  },
  {
    part: 'dock.guide-corners',
    when: 'motion',
    css: 'transform:rotateY(-3deg) rotateX(.4deg); transform-origin:100% 50%; transition:transform 150ms ease; box-shadow:0 0 0 .5px var(--dss-whale-edge-3);'
  },
  { part: 'dock.guide-hover', css: 'background-color:var(--dss-chat-raised); color:var(--dss-chat-ink);' },
  { part: 'dock.guide-hover-corners', when: 'motion', css: 'transform:rotateY(-1deg) rotateX(.2deg) translateZ(6px);' },
  { part: 'dock.guide-line', css: `${topLine} height:3px;` },
  { part: 'dock.guide-line', when: 'motion', css: draw },
  { part: 'dock.file', css: 'position:relative; border-radius:2px;' },
  { part: 'dock.file-hover', css: 'background-color:var(--dss-chat-raised);' },
  { part: 'dock.file-hover-label', when: 'motion', css: `transform-origin:left center; scale:1.012; transition:scale 150ms ${ease};` },
  { part: 'dock.file-current', css: 'background-color:var(--dss-chat-raised);' },
  { part: 'dock.file-line', css: `${topLine} height:2px;` },
  { part: 'dock.file-line', when: 'motion', css: draw },

  // The direct-row margin keeps the static decoration outside the sweep's background box.
  {
    part: 'chat.process-tree.row',
    css: `position:relative; anchor-scope:--dss-whale-subcall-rail;
    --dss-chat-tree-anchor:min(50%, max(10px, calc(15px + var(--dss-chat-tree-font-delta) / 2)));`
  },
  {
    part: 'chat.process-tree.direct',
    css: `margin-inline-start:16px; --dss-chat-tree-inset:10px;
    --dss-chat-tree-axis:calc(0px - var(--dss-chat-tree-inset));`
  },
  {
    part: 'chat.process-tree.subcalls',
    css: `margin-inline:var(--dss-chat-tree-subcall-shift) 0;
    padding-inline:var(--dss-chat-tree-inset) 0; border-inline:0;`
  },
  {
    part: 'chat.process-tree.rail',
    css: `${treeMark} inset-inline-start:var(--dss-chat-tree-axis); inline-size:1px;
    inset-block:var(--dss-chat-tree-start, calc(0px - var(--dss-chat-tree-gap))) var(--dss-chat-tree-end, 0px); background:${treeInk};`
  },
  { part: 'chat.process-tree.rail-first', css: '--dss-chat-tree-start:var(--dss-chat-tree-anchor);' },
  {
    part: 'chat.process-tree.rail-last',
    css: `--dss-chat-tree-end:calc(100% - var(--dss-chat-tree-anchor));
    @supports (anchor-scope:--dss-whale-subcall-rail) and (bottom:anchor(--dss-whale-subcall-rail top)) {
      inset-block-end:calc(anchor(--dss-whale-subcall-rail top, calc(100% - var(--dss-chat-tree-anchor) - 4px)) + 4px);
    }`
  },
  {
    part: 'chat.process-tree.echo',
    css: `${treeMark} inset-inline-start:calc(var(--dss-chat-tree-axis) - 2px);
    inset-block-start:calc(var(--dss-chat-tree-anchor) - 2px); box-sizing:border-box; inline-size:5px; block-size:5px;
    border:1px solid var(--dss-whale-focus-ink); border-radius:50%; background:${treeInk};`
  },
  {
    part: 'chat.process-tree.branch',
    css: `${treeMark} inset-inline-start:var(--dss-chat-tree-axis); inset-block-start:var(--dss-chat-tree-anchor);
    inline-size:3px; block-size:1px; background:${treeInk};`
  },
  { part: 'chat.process-tree.junction', css: 'position:relative; anchor-name:--dss-whale-subcall-rail;' },
  // Start on the parent rail and overlap the child rail by its 1px width at the container's padding edge.
  {
    part: 'chat.process-tree.junction-elbow',
    css: `${treeMark} box-sizing:border-box;
    inset-inline-start:calc(var(--dss-chat-tree-axis) - var(--dss-chat-tree-subcall-shift)); inset-block-start:-4px;
    inline-size:calc(var(--dss-chat-tree-subcall-shift) - var(--dss-chat-tree-axis) + 1px); block-size:4px;
    border-inline-start:1px solid ${treeInk}; border-block-end:1px solid ${treeInk}; border-end-start-radius:4px;`
  },
  { part: 'chat.process-tree.junction-first', css: '--dss-chat-tree-start:0px;' }
]
