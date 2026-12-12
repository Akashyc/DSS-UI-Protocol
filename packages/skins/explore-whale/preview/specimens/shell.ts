import type { SurfaceBindings } from '../../../../ui/component-surfaces.ts'
import { compact, shellIcon, nativeShellScroll, menu, toolSeparator, outputToolbar, documentLoading, markdownTable } from './selectors.ts'

// 窗口框架、停靠区和文件视图的标本绑定。
const rightbarTab = '.c0-tab[data-dockkit-tab][role="tab"]'

const rightbarTabActive = `${rightbarTab}[aria-selected="true"]`

const fileTreeRow = '.c2-body li.c2-item > button.c2-row'

const imageButton = 'button:is(.frame,.error)[data-variant]'

const imageError = 'button.error[data-variant]'

const imageFrameBindings = {
  'image.frame': 'button.frame[data-variant]',
  'panel.edge': imageButton,
  'preview.image-error': imageError,
  'preview.image-error-hover': `${imageError}:hover`,
  'control.focus': `${imageButton}:focus-visible`
}

const imageLoadingBindings = {
  'label.secondary': 'button.frame[data-variant] > .loading',
  'status.spinner': 'button.frame[aria-busy="true"] > .loading > svg.spinner'
}

export const shellSpecimenBindings: Readonly<Record<string, SurfaceBindings>> = {
  'app-frame': {
    'shell.frame': '.frame',
    'shell.frame-wide': '.frame:not([data-sidebar-drawer],[data-rightbar-fullscreen])',
    'shell.left': '.frame:not([data-sidebar-drawer]) > .sidebarCol',
    'shell.left-plane': '.frame:not([data-sidebar-drawer]) > .sidebarCol',
    'shell.right': '.frame:not([data-rightbar-collapsed],[data-rightbar-fullscreen]) > .rightbarCol, .frame[data-rightbar-collapsed] > .rightbarCol > div',
    'shell.right-plane':
      '.frame:not([data-rightbar-collapsed],[data-rightbar-fullscreen]) > .rightbarCol, .frame[data-rightbar-collapsed] > .rightbarCol > div',
    'shell.center': '.frame > .centerCol',
    'shell.corner-marks': '.frame > .centerCol::before',
    'shell.bottom-band': '.frame > .bottomRow'
  },
  'header-leading-controls': { ...compact('.controls', '.controls > button.iconButton'), ...shellIcon('.controls > button.iconButton') },
  'expand-button': compact('button[data-sidebar-right-expand]'),
  'rightbar-seat': {
    ...shellIcon('button:is(.c0-tabClose,.c0-addTab,.c1-iconButton)'),
    'shell.right': '.c1-panel[data-sidebar-right-panel="push"]',
    'shell.right-plane': '.c1-panel[data-sidebar-right-panel="push"]',
    'shell.dock-clear': '.c1-panel[data-sidebar-right-panel="push"] [data-dockkit-host="dock"] > section[data-dockkit-pane]',
    'dock.tab': rightbarTab,
    'dock.tab-hover': `${rightbarTab}:is(:hover,:focus-visible)`,
    'dock.tab-active': rightbarTabActive,
    'dock.tab-line': `${rightbarTab}:is(:hover,:focus-visible,[aria-selected="true"])::after`,
    'control.focus': `${rightbarTab}:focus-visible, button:is(.c0-tabClose,.c0-addTab,.c1-iconButton):focus-visible`,
    'label.secondary': '.c1-tabBody > p.c1-unavailable'
  },
  'files-body': {
    ...shellIcon('.c2-header > button.c2-tool'),
    ...nativeShellScroll('.c2-body'),
    'shell.separator': '.c2-root > .c2-header',
    'dock.file': fileTreeRow,
    'dock.file-hover': `${fileTreeRow}:is(:hover,:focus-visible)`,
    'dock.file-line': `${fileTreeRow}:is(:hover,:focus-visible)::after`,
    'control.focus': `${fileTreeRow}:focus-visible, .c2-header > button.c2-tool:focus-visible`,
    'label.primary': '[data-path-label] .c0-name',
    'label.secondary': '[data-path-label] .c0-directory, .c2-note:not([data-files-row="failed"]), .c2-statusLine, .c2-other[aria-disabled="true"]',
    'shell.notice-error': '.c2-note[data-files-row="failed"]'
  },
  'message-feedback-actions': {
    ...shellIcon('button.action[aria-pressed]'),
    'shell.icon-button-pressed': 'button.action[data-active][aria-pressed="true"]',
    'shell.notice-error': 'span.failure[role="status"]'
  },
  'attachment-rail': {
    'image.frame': '.c0-rail[role="group"] button.c1-thumbnail',
    'panel.edge': '.c0-rail[role="group"] button.c1-thumbnail',
    'panel.border': '.c0-rail[role="group"] button.c1-thumbnail',
    'control.edge': '.c0-root > button.c0-arrow, .c1-imageItem > button.c1-remove',
    'shell.icon-button-float': '.c0-root > button.c0-arrow, .c1-imageItem > button.c1-remove',
    'shell.icon-button-hover': '.c0-root > button.c0-arrow:enabled:hover, .c1-imageItem > button.c1-remove:enabled:hover',
    'control.focus': 'button:is(.c0-arrow,.c1-thumbnail,.c1-remove):focus-visible'
  },
  'message-image': { ...imageFrameBindings, ...imageLoadingBindings, 'control.focus': `${imageButton}:is(:focus-visible,.forceFocus)` },
  'image-gallery': imageFrameBindings,
  'message-images-content': { ...imageFrameBindings, ...imageLoadingBindings },
  'frontmatter-fields': {
    'preview.metadata': '.c1-frontmatter[data-document-frontmatter]',
    'panel.edge': '.c1-frontmatter[data-document-frontmatter]',
    'panel.border': '.c1-frontmatter[data-document-frontmatter]',
    'label.primary': '[data-document-frontmatter] :is(.c0-value,.c0-block,.c1-frontmatterSource)',
    'label.secondary': '[data-document-frontmatter] dt.c0-key',
    'typography.monospace': '[data-document-frontmatter] :is(dt.c0-key,.c0-block,.c1-frontmatterSource)'
  },
  'image-body': {
    ...nativeShellScroll('[data-document-zoom-scrollport]'),
    'preview.viewport': '[data-image-preview]',
    'panel.edge': '[data-image-preview] img.c0-image',
    'label.secondary': '[data-image-preview] [data-document-loading]',
    'status.spinner': '[data-image-preview] [data-document-loading] > svg[data-state="ongoing"]',
    'shell.notice-error': 'p.c0-status[role="alert"]'
  },
  'text-body': {
    ...nativeShellScroll('.body[data-textpreview-body]'),
    'preview.viewport': '.body[data-textpreview-body]',
    'label.primary': '[data-textpreview-plain]',
    'typography.monospace': '[data-textpreview-page]',
    'preview.line-target': '[data-textpreview-line][data-textpreview-target]'
  }
}

export const dockBindings: Readonly<Record<string, SurfaceBindings>> = (() => {
  const tab = '[data-dockkit-tab][role="tab"]:not(.tabQuiet,.c1-tabQuiet,[data-dockkit-tab-quiet])'
  const activeTab = `${tab}[aria-selected="true"]`
  const frozenHoverTab = '.tab[data-dockkit-tab="tab-review"]:last-child'
  const stripAction = 'button:is([data-dockkit-tab-close],[data-dockkit-add-tab])'
  const floatTitle = '[data-dockkit-float-title]'
  const chrome =
    'button:is([data-dockkit-tab-close],[data-dockkit-add-tab],[data-dockkit-split-button],[data-dockkit-float-dock],[data-dockkit-float-close],[data-dockkit-strip-chrome] > .iconButton,[data-sidebar-right-mode],[data-sidebar-right-toggle])'
  const controls = shellIcon(chrome)
  const tabChrome = {
    ...controls,
    'dock.tab': tab,
    'dock.tab-hover': `${tab}:is(:hover,:focus-within)`,
    'dock.tab-active': activeTab,
    'dock.tab-line': `${tab}:is(:hover,:focus-within,[aria-selected="true"])::after`,
    'control.focus': `${controls['control.focus']}, ${tab}:focus-visible`
  }
  const floatHeader = {
    ...controls,
    'shell.separator': '[data-dockkit-float-grip]',
    'label.primary': floatTitle
  }
  const pane = 'section[data-dockkit-pane]:not([inert])'
  const panes = {
    ...tabChrome,
    ...nativeShellScroll(`${pane} > :is(.paneBody,.tabHostBody,.c1-tabHostBody)`),
    'shell.sidebar-paint': ':scope > div',
    'shell.dock-sample-bounds': ':scope > div',
    'shell.right': ':scope > div',
    'shell.right-plane': ':scope > div:not(:has([data-dockkit-float],[data-dockkit-dock-scrim]))',
    'shell.dock-clear': pane,
    'shell.separator': `${pane} [data-dockkit-strip][role="tablist"]`,
    'label.secondary': `${pane} :is(.paneBody,.tabHostBody) > .empty`
  }
  const dividers = { 'dock.divider': '[data-dockkit-divider]' }
  const dropCard = '[data-dockkit-dock-zone] > .dockHintCard'
  const drop = {
    'dock.drop-scrim': '[data-dockkit-dock-scrim]',
    'dock.drop-card': dropCard,
    'feedback.motion': `[data-dockkit-dock-scrim], ${dropCard}`,
    'dock.drop-active': '[data-dockkit-dock-zone][data-dockkit-drop-active] > .dockHintCard'
  }
  const guide = (prefix: string, keys: string): SurfaceBindings => {
    const entry = '[data-sidebar-right-guide] button[data-sidebar-right-guide-entry]'
    const hover = `${entry}:enabled:is(:hover,:focus-visible)`
    return {
      'panel.border': entry,
      'dock.guide-entry': entry,
      'dock.guide-corners': `${entry}::before`,
      'dock.guide-hover': hover,
      'dock.guide-hover-corners': `${hover}::before`,
      'dock.guide-line': `${hover}::after`,
      'control.focus': `${entry}:focus-visible`,
      'dock.guide-watermark': `[data-sidebar-right-guide] > .${prefix}hero`,
      'label.secondary': `${entry} :is(.${prefix}entryIcon,.${prefix}entryDescription), .${keys}key`,
      'shortcut.key': `kbd.${keys}key`
    }
  }
  const rightbar = '.c0-panel[data-sidebar-right-open]:not([data-sidebar-right-panel="fullscreen"])'
  const retry = '.notice[role="alert"] > button[type="button"]'
  const rename = 'input.name[type="text"]'
  return {
    'dock-surface': { ...panes, ...dividers, ...drop },
    'dock-layout': {
      ...panes,
      ...dividers,
      'shell.separator': `${panes['shell.separator']}, ${floatHeader['shell.separator']}`,
      'label.primary': floatTitle,
      'overlay.dock-float': 'section[data-dockkit-float]',
      'material.elevation': 'section[data-dockkit-float]',
      'popover.elevation.panel': 'section[data-dockkit-float]',
      'overlay.dock-float-active': 'section[data-dockkit-float][data-dockkit-float-active]'
    },
    'float-header': floatHeader,
    'pane-tree': { ...panes, ...dividers, 'progress.fill': '[data-dockkit-caret]::before' },
    'tab-layout': {
      ...panes,
      ...dividers,
      'preview.viewport': '.emptyTabHost[data-dockkit-empty="true"]',
      'label.secondary': `${panes['label.secondary']}, .emptyTabHost[data-dockkit-empty="true"] > .empty`
    },
    'pane-drop-hints': { ...panes, ...drop },
    'tab-panel': { ...panes, ...drop },
    'tab-strip': {
      'dock.tab': tab,
      'dock.tab-active': activeTab,
      'dock.tab-hover': `${tabChrome['dock.tab-hover']}, ${frozenHoverTab}`,
      'dock.tab-line': `${tabChrome['dock.tab-line']}, ${frozenHoverTab}::after`,
      'control.icon-action': stripAction,
      'control.icon-action.hover': `${stripAction}:enabled:is(:hover,:focus-visible)`,
      'control.focus': `${stripAction}:focus-visible, ${tab}:focus-visible`,
      'progress.fill': '[data-dockkit-caret]::before'
    },
    'tab-title': tabChrome,
    'rightbar-root': {
      ...panes,
      ...guide('c2-', 'c3-'),
      'shell.sidebar-paint': rightbar,
      'shell.right': rightbar,
      'shell.right-plane': rightbar,
      'control.focus': `${tabChrome['control.focus']}, [data-sidebar-right-guide] button[data-sidebar-right-guide-entry]:focus-visible`
    },
    'guide-body': { ...guide('c0-', 'c1-'), 'dock.guide-placeholder': 'svg.c0-placeholderInk' },
    'terminal-guide': {
      ...menu('.c3-surface[role="menu"]', 'c2'),
      'panel.border': 'div.c0-entry[data-sidebar-right-guide-entry]',
      'settings.card.surface': 'div.c0-entry[data-sidebar-right-guide-entry]',
      'label.primary': '.c0-entry .c0-title',
      'label.secondary': '.c0-entry :is(.c0-description,.c4-keys)',
      'icon.ink': '.c0-entry :is(.c0-icon,button.c0-trigger svg)',
      'shortcut.key': '.c0-entry kbd.c4-key',
      'control.focus': 'button.c0-trigger:focus-visible'
    },
    'guide-title': { ...floatHeader, 'label.primary': `[data-dockkit-tab-quiet], ${floatTitle}`, 'icon.ink': 'svg.c0-titleIcon' },
    'browser-title': tabChrome,
    'terminal-title': {
      'label.primary': `span.title, ${rename}`,
      'dock.inline-field': rename,
      'control.edge': rename,
      'field.text': rename,
      'field.focus': `${rename}:focus`,
      'control.focus': `${rename}:focus-visible`
    },
    'lazy-terminal-body': {
      'settings.overlay.surface': 'section[data-sidebar-terminal] > .c0-screen',
      'label.primary': 'section[data-sidebar-terminal]',
      'typography.monospace': 'section[data-sidebar-terminal] > .c0-screen > pre'
    },
    'terminal-cleanup': {
      ...shellIcon(retry),
      'shell.notice-panel': '.notice[role="alert"]',
      'panel.edge': '.notice[role="alert"]',
      'panel.border': `.notice[role="alert"], ${retry}`
    }
  }
})()

const providerSeat: SurfaceBindings = {
  'shell.frame': '[data-slot="root"] > .frame',
  'shell.frame-wide': '[data-slot="root"] > .frame:not([data-sidebar-drawer],[data-rightbar-fullscreen])',
  'shell.left': '[data-slot="root"] > .frame > .sidebarCol',
  'shell.left-plane': '[data-slot="root"] > .frame:not([data-sidebar-drawer]) > .sidebarCol',
  'shell.center': '[data-slot="root"] > .frame > .centerCol',
  'shell.right': '[data-slot="root"] > .frame > .rightbarCol',
  'shell.right-plane': '[data-slot="root"] > .frame:not([data-rightbar-fullscreen],[data-rightbar-collapsed]) > .rightbarCol'
}

const rootProviderSeat = { ...providerSeat, 'shell.bottom-band': '[data-slot="root"] > .frame > .bottomRow' }

const scopeProviderSeat = { ...providerSeat, 'shell.sidebar-paint': '[data-slot="root"] > .frame > :is(.sidebarCol,.rightbarCol)' }

const toolDetails = (prefix: string): SurfaceBindings => {
  const row = `[data-tool] [data-disclosure-header] > .${prefix}row[data-disclosure-row]`
  const action = `[data-tool] button.${prefix}inspectButton`
  return {
    'shimmer.tokens': ':scope',
    'shimmer.separator': toolSeparator,
    'chat.tool-running': '[data-tool][data-state="running"]',
    'control.edge': `${row}, ${action}`,
    'panel.border': action,
    'disclosure.trigger.hover': `:is(${row}):is(:hover,.forceHover)`,
    'label.primary': `[data-tool] .${prefix}title`,
    'label.secondary': `[data-tool] .${prefix}summary, [data-tool] .${prefix}summarySuffix, ${action}:not(:hover)`,
    'control.icon-action.hover': `${action}:enabled:hover`,
    'settings.card.surface': `${action}:not(:hover)`,
    'control.focus': `${action}:focus-visible, :is(${row}):focus-visible`
  }
}

export const dockContentBindings: Readonly<Record<string, SurfaceBindings>> = {
  'compass-glyph': { 'icon.ink': '.titleIcon, .entryIcon', 'dock.guide-watermark': '.hero, :scope([data-ds-dark-theme]) .hero' },
  'cube-glyph': {
    'panel.border': 'button.entry[data-sidebar-right-guide-entry]',
    'dock.guide-entry': 'button.entry[data-sidebar-right-guide-entry]',
    'dock.guide-corners': 'button.entry[data-sidebar-right-guide-entry]::before',
    'dock.guide-hover': 'button.entry[data-sidebar-right-guide-entry]:is(:hover,:focus-visible)',
    'control.focus': 'button.entry[data-sidebar-right-guide-entry]:focus-visible',
    'icon.ink': '.entryIcon',
    'dock.guide-placeholder': 'svg.placeholderInk',
    'label.primary': '.entryTitle',
    'label.secondary': '.entryDescription'
  },
  'terminal-icon': { 'icon.ink': 'div > svg', 'label.secondary': 'div > svg + span' },
  'terminal-recovery': {
    'control.edge': 'div > button[type="button"][title]',
    'disclosure.trigger': 'div > button[type="button"][title]',
    'disclosure.trigger.hover': 'div > button[type="button"][title]:hover',
    'control.focus': 'div > button[type="button"][title]:focus-visible',
    'label.secondary': 'div > button + span'
  },
  'details-row': {
    ...toolDetails('c3-'),
    'panel.border': `${toolDetails('c3-')['panel.border']}, [data-tool] .c3-bodyWrap > .c0-root, [data-tool] li.c0-item + li.c0-item`,
    'chat.output-surface': '[data-tool] :is(.c3-bodyWrap,.c3-detailsBodyWrap) > .c0-root',
    'chat.output-muted': '[data-tool] .c0-root :is(.c0-fields .c0-field > dt,.c0-caption)'
  },
  'file-mutation-row': {
    ...toolDetails('c4-'),
    ...outputToolbar('c0-'),
    'chat.output-surface': '[data-tool] [data-diff]',
    'chat.output-muted': '[data-diff] :is(.c1-path,.c1-context)',
    'chat.output-metadata': `${outputToolbar('c0-')['chat.output-metadata']}, [data-diff] :is(.c0-language,.c1-gap)`,
    'chat.output-link': '[data-tool] .c4-fileLink',
    'chat.output-diff-add': '[data-tool] :is(.c4-diffAdded,.c1-line.c1-add)',
    'chat.output-diff-delete': '[data-tool] :is(.c4-diffRemoved,.c1-line.c1-del)',
    'control.focus': `${toolDetails('c4-')['control.focus']}, ${outputToolbar('c0-')['control.focus']}`
  },
  'generic-tool-card': {
    ...toolDetails('c4-'),
    ...outputToolbar('c0-'),
    'chat.output-surface': '[data-tool] :is([data-read],.c4-errorBody)',
    'chat.output-metadata': `${outputToolbar('c0-')['chat.output-metadata']}, [data-read] .c1-gutter`,
    'chat.prose': '[data-read] .c1-content',
    'chat.output-link': '[data-tool] .c4-fileLink',
    'label.tag.danger': '[data-tool] .c4-errorSummary',
    'label.tag.warning': '[data-tool] .c4-stoppedSummary',
    'control.focus': `${toolDetails('c4-')['control.focus']}, ${outputToolbar('c0-')['control.focus']}, [data-tool] .c4-fileLink:focus-visible`
  },
  'search-row': {
    ...toolDetails('c3-'),
    'chat.output-surface': '[data-tool] [data-search]',
    'chat.output-banner': '[data-search] > .c0-header',
    'chat.output-metadata': '[data-search] :is(.c0-fileCount,.c0-lineNumber)',
    'chat.output-muted': '[data-search] :is(.c0-summary,.c0-empty), [data-tool] .c3-searchRecovery',
    'chat.prose': '[data-search] .c0-filePath',
    'chat.output-action': '[data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand)',
    'chat.output-action-hover': '[data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand):enabled:hover',
    'control.focus': `${toolDetails('c3-')['control.focus']}, [data-search] button:is(.c0-copyButton,.c0-fileHeader[aria-expanded],.c0-expand):focus-visible`
  },
  'todo-row': {
    ...toolDetails('c3-'),
    'panel.border': `${toolDetails('c3-')['panel.border']}, li.c0-item + li.c0-item, details.c0-unchanged, [data-tool] .c0-status > .c0-pending`,
    'chat.output-surface': '[data-tool] .c3-detailsBodyWrap > .c0-root',
    'chat.output-muted': '[data-tool] :is(.c0-caption,.c0-statusText,.c0-previous,details.c0-unchanged,li.c0-item[data-change="removed"] .c0-text)',
    'label.tag.success': '[data-tool] li.c0-item[data-change="added"] .c0-status',
    'label.tag.danger': '[data-tool] :is(li.c0-item[data-change="removed"] .c0-status,.c3-errorSummary)',
    'chat.output-focus-inset': '[data-tool] details.c0-unchanged > summary:focus-visible'
  },
  'web-row': {
    ...toolDetails('c3-'),
    'chat.output-surface': '[data-tool] [data-web]',
    'chat.prose': '[data-web] .c0-answer',
    'chat.output-link': '[data-web] :is(a.c0-sourceLink,a.c0-fetchUrl), [data-tool] a.c3-fileLink',
    'chat.output-muted': '[data-web] :is(.c0-snippet,.c0-status), [data-web] .c0-source::marker',
    'chat.output-metadata': '[data-web] :is(.c0-published,.c0-truncated)',
    'control.focus': `${toolDetails('c3-')['control.focus']}, [data-web] :is(a.c0-sourceLink,a.c0-fetchUrl):focus-visible, [data-tool] a.c3-fileLink:focus-visible`
  },
  'host-context': rootProviderSeat,
  'root-standard-provider': rootProviderSeat,
  'scope-provider': scopeProviderSeat,
  'scope-binding-provider': scopeProviderSeat,
  'folder-reference': { 'chat.prose': '.plainRun', 'chat.output-reference': 'span.refChip[data-ref-chip="folder"]' }
}

const fileOpenControls: SurfaceBindings = {
  'field.select': '.c0-split[data-open-target]',
  'control.edge': '.c0-split[data-open-target], .c0-split > button',
  'panel.border': '.c0-split[data-open-target], .c0-split > button.c0-chevron',
  'label.primary': '.c0-split > button.c0-main:enabled',
  'label.secondary': '.c0-split > button.c0-chevron:enabled:not(:hover,.forceHover,:focus-visible,[aria-expanded="true"])',
  'control.icon-action.hover': '.c0-split > button:enabled:is(:hover,.forceHover,:focus-visible,[aria-expanded="true"])',
  'control.focus.inset': '.c0-split > button:focus-visible',
  'control.disabled': '.c0-split > button:disabled',
  'preview.skeleton': '.c0-split [data-open-target-skeleton]'
}

export const fileViewBindings: Readonly<Record<string, SurfaceBindings>> = {
  'file-route-action': fileOpenControls,
  'open-in-app-action': fileOpenControls,
  'file-open-target': fileOpenControls,
  'open-path-action': fileOpenControls,
  'open-path-empty-action': fileOpenControls,
  'open-target-button': {
    ...fileOpenControls,
    ...menu('.c2-surface.c1-list[role="menu"]', 'c1'),
    'panel.border': `${fileOpenControls['panel.border']}, .c1-list .c1-footer`,
    'panel.edge': '.c2-surface.c1-list[role="menu"], .c2-surface > .c2-material',
    'control.edge': `${fileOpenControls['control.edge']}, .c1-list button.c1-item`,
    'control.focus': '.c1-list button.c1-item:focus-visible'
  },
  'official-brand-mark': { 'brand.tokens': ':scope', 'icon.ink': '.brandMark, .railMark', ...shellIcon('button.iconButton.toggle') },
  'official-brand-name': { 'brand.tokens': ':scope', 'label.primary': '.brandName' },
  'drop-overlay': {
    'dock.drop-scrim': '.mask[role="status"]',
    'icon.ink': '.mask .illustration',
    'label.primary': '.mask .title',
    'label.secondary': '.mask .desc'
  },
  'html-body': {
    ...documentLoading,
    'preview.viewport': 'iframe.c0-frame[data-html-preview]',
    'field.error': '.c0-status[role="alert"]'
  },
  'loading-indicator': documentLoading,
  'markdown-body': {
    ...markdownTable('.c1-tableScroll'),
    'preview.metadata': '[data-document-markdown] .c0-frontmatter',
    'panel.edge': '[data-document-markdown] .c0-frontmatter',
    'panel.border': '[data-document-markdown] .c0-frontmatter',
    'label.secondary': '[data-document-markdown] .c2-key',
    'chat.prose': '[data-document-markdown] .c1-markdown',
    'chat.prose-quote': '[data-document-markdown] .c1-markdown blockquote',
    'chat.output-inline-code': '[data-document-markdown] .c1-markdown :not(pre) > code:not(pre *)',
    'chat.output-surface': '[data-document-markdown] .c3-card',
    'chat.output-link': '[data-document-markdown] .c1-markdown a[href]'
  },
  'text-preview': {
    ...documentLoading,
    'panel.border': 'button.c0-more, p.c0-changed, button.c0-action',
    ...shellIcon('button.c0-tool'),
    'shell.icon-button-pressed': 'button.c0-tool[aria-pressed="true"]',
    'shell.separator': '.c0-preview > .c0-header',
    'preview.viewport': '.c0-preview > .c0-body',
    'settings.card.surface': 'p.c0-changed[data-textpreview-changed], button:is([data-textpreview-more],[data-textpreview-reload-now]):not(:hover:enabled)',
    'disclosure.trigger.hover': 'button:is([data-textpreview-more],[data-textpreview-reload-now]):enabled:hover',
    'label.primary': '[data-path-label] .c1-name, button[data-textpreview-reload-now], button[data-textpreview-more]:enabled:hover',
    'label.secondary':
      '[data-path-label] .c1-directory, [data-document-loading], p.c0-changed[data-textpreview-changed], button[data-textpreview-more]:not(:hover:enabled)',
    'control.focus': 'button:is(.c0-tool,[data-textpreview-more],[data-textpreview-reload-now]):focus-visible',
    'control.disabled': 'button:is([data-textpreview-more],[data-textpreview-reload-now]):disabled'
  },
  'text-title': { 'icon.ink': '.c0-titleIcon' },
  'lazy-excel-body': {
    ...documentLoading,
    'preview.viewport': '.c2-body',
    'label.tag.warning': 'button[data-excel-formula-warning]',
    'feedback.warning.surface': 'button[data-excel-formula-warning]:enabled:is(:hover,:focus-visible)',
    'control.focus': 'button[data-excel-formula-warning]:focus-visible',
    'label.secondary': '[data-document-loading]'
  }
}
