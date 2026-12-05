import { selectionMenuGapPx } from '../../selection-menu.ts'

// rc.5 Win：Menu 将 anchor-name 放在 inline-flex span；body portal 及其翻转候选在锚盒外再留 4px。
// 仅伸展已展开设置单选的锚盒，用等量负外距保持按钮和整行原位；不触碰任何 portal 或菜单项。
const nativeGapPx = 4
const extension = selectionMenuGapPx - nativeGapPx
// 功能包的 CSS Module 名可为 _row_hash 或 scope_row；Menu 本身沿用本版公共组件哈希。
const cssPart = (name: string) => `:is([class*="_${name}_"],[class$="_${name}"],[class*="_${name} "])`
const row = `html[data-windows-titlebar] body[data-dss-whale-scheme] [role="dialog"][data-shortcut-modal="settings"] [data-slot="settings.general.item"] > div${cssPart('row')}`

export const settingsMenuAnchorStyles = `
@media (forced-colors: none) {
  ${row} > span._root_70kcw_1:has(> button${cssPart('selector')}[aria-haspopup="menu"][aria-expanded="true"]) {
    padding-block: ${extension}px;
    margin-block: ${-extension}px;
  }
}`
