import { readFile } from 'node:fs/promises'

import { exploreWhalePalette, staticSurfaces, type ExploreWhaleMaterial } from '../../packages/appearance/explore-whale.ts'
import type { GalleryCard, GalleryExample } from './gallery-types.ts'

type ExtractedSpecimen = { label: string; css: string; html: string }
type ExtractedEntry = { id: string; page: string; zh: string; name: string; group: string; specimens: ExtractedSpecimen[] }
type SpecimensFile = { entries: ExtractedEntry[] }

const curatedSections: Record<string, string> = {
  button: '基础控件',
  switch: '基础控件',
  checkbox: '基础控件',
  input: '基础控件',
  'segmented-control': '基础控件',
  'segmented-tabs': '基础控件',
  pill: '基础控件',
  tag: '基础控件',
  'shortcut-keys': '基础控件',
  'inline-editor': '基础控件',
  menu: '浮层与反馈',
  modal: '浮层与反馈',
  tooltip: '浮层与反馈',
  toast: '浮层与反馈',
  'hover-card': '浮层与反馈',
  'image-lightbox': '浮层与反馈',
  'disclosure-row': '浮层与反馈',
  'risk-confirmation': '浮层与反馈',
  'code-block': '内容与工具块',
  'markdown-text': '内容与工具块',
  'terminal-block': '内容与工具块',
  'read-block': '内容与工具块',
  'diff-block': '内容与工具块',
  'search-block': '内容与工具块',
  'web-block': '内容与工具块',
  'settings-form': '设置与表单',
  'config-field': '设置与表单'
}

/** 为真实 DSH Shadow DOM 组件注入探索鲸影覆盖样式（词元已在宿主层继承）。 */
function whaleShadowOverlay(id: string, material: ExploreWhaleMaterial): string {
  const accent = exploreWhalePalette[0].accent
  const textLight = material.text.light
  const textDark = material.text.dark
  if (id === 'switch') {
    return `
.switch { --_track-off: var(--dsw-alias-surface-l2); }
.switch .track { width: auto; min-width: 54px; height: 26px; padding: 0 10px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-surface-l1); display: inline-flex; align-items: center; justify-content: center; }
.switch .track::before { content: '关 · Off'; position: static; width: auto; height: auto; background: none; transform: none; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.switch input:checked + .track { background: color-mix(in srgb, ${accent} 14%, transparent); border-color: ${accent}; }
.switch input:checked + .track::before { content: '开 · On'; color: ${textLight}; }
:host-context(body[data-ds-dark-theme]) .switch input:checked + .track::before { color: ${textDark}; }
`
  }
  if (id === 'button') {
    return `
.button { border-radius: var(--dsw-radius-sm, 6px); }
.primary { background: transparent; color: ${textLight}; border: 1px solid ${accent}; }
.primary:hover:not(:disabled) { background: color-mix(in srgb, ${accent} 10%, transparent); }
:host-context(body[data-ds-dark-theme]) .primary { color: ${textDark}; }
`
  }
  if (id === 'input') {
    return `
.inputWrap, .wrap, .input { border-radius: var(--dsw-radius-sm, 6px); }
:is(.inputWrap, .wrap, input):focus-within, input:focus { border-color: ${accent}; box-shadow: 0 0 0 1px color-mix(in srgb, ${accent} 28%, transparent); }
`
  }
  if (id === 'checkbox') {
    return `.checkbox input { accent-color: ${accent}; }`
  }
  if (id === 'segmented-control') {
    return `
.control { border-radius: var(--dsw-radius-sm, 6px); }
.option[aria-pressed='true'], .item[aria-selected='true'] { color: ${textLight}; border-color: ${accent}; }
:host-context(body[data-ds-dark-theme]) .option[aria-pressed='true'], :host-context(body[data-ds-dark-theme]) .item[aria-selected='true'] { color: ${textDark}; }
`
  }
  if (id === 'pill') {
    return `.pill { border-radius: var(--dsw-radius-xs, 4px); }`
  }
  return ''
}

export const whaleMappedNativeIds = new Set([
  'button',
  'switch',
  'checkbox',
  'input',
  'segmented-control',
  'pill',
  'menu',
  'modal',
  'code-block',
  'terminal-block'
])

export async function loadNativeSpecimenCards(material?: ExploreWhaleMaterial): Promise<readonly GalleryCard[]> {
  const raw = await readFile(new URL('../../native/specimens.json', import.meta.url), 'utf8')
  const parsed = JSON.parse(raw) as SpecimensFile
  const byId = new Map(parsed.entries.map((entry) => [entry.id, entry] as const))
  const cards: GalleryCard[] = []

  for (const [id, section] of Object.entries(curatedSections)) {
    const entry = byId.get(id)
    if (!entry) continue
    const overlay = material ? whaleShadowOverlay(id, material) : ''
    const examples: GalleryExample[] = entry.specimens.map((spec) => ({
      title: spec.label,
      kind: 'static',
      refs: [],
      evidence: `DSH-UIUX (${entry.page})`,
      markup: `<div class="dsh-shadow-stage" style="--_stage-bg:${staticSurfaces.light}"><template shadowrootmode="open"><style>${spec.css}\n${overlay}</style>${spec.html}</template></div>`
    }))
    cards.push({
      id: `dsh-${entry.id}`,
      section,
      title: `${entry.zh} ${entry.name}`,
      keywords: `${entry.id} ${entry.name} ${entry.zh} ${entry.group}`,
      examples
    })
  }
  return cards
}
