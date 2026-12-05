/** 触发框外缘到单选面板的候选距离（CSS px）；不是选项行距，待桌面视觉确认。 */
export const selectionMenuGapPx = 6

const chevronMask =
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E` +
  `%3Cpath d='M1.25 1.25 5 4.75 8.75 1.25' fill='none' stroke='black' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`

export const renderSelectionPickerCss = (select: string) => `
@media (forced-colors: none) {
  @supports (appearance: base-select) and selector(select::picker(select)) and selector(option::checkmark) {
    ${select}, ${select}::picker(select) { appearance: base-select; }
    ${select} { display: flex; align-items: center; }
    ${select}::picker(select) {
      box-sizing: border-box;
      inline-size: min(anchor-size(width), calc(100dvi - 1rem));
      min-inline-size: 0;
      max-inline-size: calc(100dvi - 1rem);
      max-block-size: min(20rem, calc(100dvb - 1rem));
      overflow: auto;
      margin-block: ${selectionMenuGapPx}px;
      padding: 4px;
      border: 1px solid var(--dss-whale-edge-3);
      border-radius: var(--dss-whale-radius-lg, 2px);
      background: var(--dss-whale-menu);
      color: var(--dss-whale-label);
      box-shadow: var(--dss-whale-shadow-2, none);
      backdrop-filter: var(--dss-whale-menu-filter, none);
      font: inherit;
    }
    ${select} option { display: flex; align-items: center; column-gap: .5em; padding: .25rem .5rem; white-space: normal; overflow-wrap: anywhere; }
    ${select} option::checkmark { order: 1; margin-inline-start: auto; }
    ${select} option:enabled:checked { background: var(--dss-whale-selection); color: var(--dss-whale-accent-text); }
    ${select} option:enabled:not(:checked):is(:hover, :focus-visible) { background: var(--dss-whale-hover); }
    ${select} option:focus-visible { outline: 2px solid var(--dss-whale-focus-ink); outline-offset: -2px; }
    ${select} option:disabled { color: GrayText; }
    @supports selector(select::picker-icon) {
      ${select}::picker-icon {
        flex: none; align-self: center; inline-size: 10px; block-size: 6px; margin-block: 0;
        background-color: currentColor; color: inherit; mask: ${chevronMask} center / contain no-repeat;
        pointer-events: none; content: '';
      }
    }
  }
}`

export const selectionPickerCss = renderSelectionPickerCss('select.dss-appearance-select')
