import type * as Whale from '../index.ts'
import { whaleDangerText, whaleStuds } from '../whale-primitives.ts'

const proposals = [
  ['a', '清晰描边', '已采用。用完整细框区分主次。'],
  ['b', '微填充', '浅底细框，保留四角方钉。'],
  ['c', '四角刻线', '悬停时，短线沿边展开。']
] as const

const rows = [
  [
    ['primary', '主操作'],
    ['ghost', '次要'],
    ['outline', '描边'],
    ['toolbar', '工具条'],
    ['danger', '删除']
  ],
  [
    ['primary', '保存'],
    ['ghost', '取消'],
    ['outline', '重置'],
    ['ghost', '继续'],
    ['primary', '不可用']
  ]
] as const

const arrow =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 8h11m-5-5 5 5-5 5"/></svg>'

/** 固定一套文字、图标与原生按钮尺寸。只有候选边界和局部反馈参与对照。 */
export function buttonComparison(api: typeof Whale, material: Whale.ExploreWhaleMaterial) {
  const items = rows
    .map((row, i) => {
      const controls = row.map(([variant, label], j) => {
        const size = i === 1 && j < 3 ? 'sm' : 'md'
        const attributes = Object.entries(api.whaleButtonProps(variant, size))
          .map(([key, value]) => `${key}="${value}"`)
          .join(' ')
        return `<button type="button" ${attributes} data-key="${i}-${j}"${label === '不可用' ? ' disabled' : ''}>${label === '继续' ? arrow : ''}${label}</button>`
      })
      return `<div class="row">${controls.join('')}</div>`
    })
    .join('')
  const variants = proposals
    .map(
      ([key, name, description]) => `
    <section data-proposal="${key}" aria-labelledby="name-${key}">
      <div class="label">
        <h2 id="name-${key}"><span>${key.toUpperCase()}</span> ${name}</h2>
        <p>${description}</p>
      </div>
      <figure class="sample light" aria-label="浅色">${items}</figure>
      <figure class="sample dark" aria-label="深色">${items}</figure>
    </section>`
    )
    .join('')
  const html = `
    <form aria-label="比较方式">
      <fieldset aria-label="按钮状态">
        <label><input type="radio" name="state" value="auto" checked>跟随操作</label>
        <label><input type="radio" name="state" value="hover">悬停</label>
        <label><input type="radio" name="state" value="press">按下</label>
        <label><input type="radio" name="state" value="focus">键盘焦点</label>
      </fieldset>
      <label class="reduce"><input type="checkbox" name="reduce">减少动态</label>
    </form>
    <div class="sheet">${variants}</div>
    <footer>
      <p>常规 36 px　紧凑 28 px</p>
      <output aria-live="polite">正式按钮采用 A「清晰描边」。</output>
    </footer>`

  const { durationMs, exitDurationMs } = api.whaleActions.feedback
  const css = `
  .comparison form, .comparison footer {
    display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px 18px;
  }
  .comparison form { margin-block-end: 18px; }
  .comparison fieldset { display: flex; flex-wrap: wrap; gap: 2px; padding: 3px; margin: 0; min-inline-size: 0; border: 1px solid var(--rule); border-radius: 4px; }
  .comparison label { display: inline-flex; align-items: center; padding: 7px 14px; font-size: 14px; color: var(--muted); cursor: pointer; }
  .comparison fieldset input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .comparison label:has(input[type=radio]:checked) { color: var(--accent); background: var(--wash); font-weight: 600; }
  .comparison label:has(input[type=radio]:focus-visible) { outline: 2px solid var(--accent); outline-offset: -2px; }
  .comparison label:has(input[type=radio]:not(:checked)):hover { background: var(--panel); color: var(--ink); }
  .comparison .reduce { gap: 8px; padding-inline: 0; }
  .reduce input { width: 16px; height: 16px; margin: 0; accent-color: var(--accent); }
  .sheet { border-block: 1px solid var(--rule); }
  .sheet section { display: grid; grid-template-columns: minmax(150px, .42fr) repeat(2, minmax(0, 1fr)); align-items: center; gap: 18px; padding-block: 16px; }
  .sheet section + section { border-block-start: 1px solid var(--rule); }
  .label h2 { display: flex; align-items: baseline; gap: 10px; }
  .label h2 span { color: var(--accent); font-weight: 650; }
  .label p, .comparison footer { font-size: 13px; line-height: 1.65; color: var(--muted); }
  .label p { max-inline-size: 13em; margin-block-start: 6px; text-wrap: pretty; }
  .comparison footer { margin-block-start: 14px; }
  .comparison output { color: var(--ink); }
  .sample {
    display: grid; align-content: center; gap: 16px; padding: 22px 14px;
    min-inline-size: 0; align-self: stretch; border: 1px solid var(--rule); border-radius: 4px;
    background: var(--surface); color: var(--tone);
  }
  .light { color-scheme: light; --surface: #fff; --tone: ${material.label.light}; --soft: #646c79; --risk: ${whaleDangerText[0]}; ${api.whalePaint(material, 'light')} }
  .dark { color-scheme: dark; --surface: ${api.staticSurfaces.dark}; --tone: ${material.label.dark}; --soft: #a2a9b6; --risk: ${whaleDangerText[1]}; ${api.whalePaint(material, 'dark')} border-color: var(--surface); }
  .row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 12px; }
  .row button {
    --pen: var(--tone);
    --edge: 35%;
    --fill: 0%;
    --dss-whale-stud-ink: color-mix(in srgb, var(--pen) 74%, transparent);
    --duration: 160ms;
    --ease: cubic-bezier(.19, 1, .25, 1);
    --line: color-mix(in srgb, var(--pen) var(--edge), transparent);
    position: relative; flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    block-size: 36px; padding: 0 15px; font-size: 14px; font-weight: 500; line-height: 1;
    border: 1px solid var(--line); border-radius: 2px; color: var(--pen);
    background: ${whaleStuds};
    background-color: color-mix(in srgb, var(--pen) var(--fill), var(--surface));
    transition: background-color var(--duration) var(--ease), border-color var(--duration) var(--ease);
  }
  .row [data-dss-whale-button-size="sm"] { block-size: 28px; padding-inline: 12px; font-size: 13px; }
  .row [data-dss-whale-button="primary"] { --pen: var(--dss-whale-accent-text); --edge: 78%; --dss-whale-stud-ink: var(--pen); }
  .row [data-dss-whale-button="danger"] { --pen: var(--risk); --edge: 64%; --dss-whale-stud-ink: var(--pen); }
  .row [data-dss-whale-button="outline"] { --edge: 52%; }
  .row [data-dss-whale-button="toolbar"] { --edge: 26%; --fill: 5%; }
  [data-proposal="b"] button { --edge: 22%; --fill: 3%; --dss-whale-stud-ink: color-mix(in srgb, var(--pen) 54%, transparent); }
  [data-proposal="b"] [data-dss-whale-button="primary"] { --edge: 50%; --fill: 8%; --dss-whale-stud-ink: var(--pen); }
  [data-proposal="b"] [data-dss-whale-button="danger"] { --edge: 42%; --fill: 6%; --dss-whale-stud-ink: var(--pen); }
  [data-proposal="b"] [data-dss-whale-button="outline"] { --edge: 40%; --fill: 0%; }
  [data-proposal="b"] [data-dss-whale-button="toolbar"] { --edge: 17%; --fill: 5%; }
  [data-proposal="c"] button:enabled {
    --edge: 12%;
    --mark: linear-gradient(currentColor 0 0);
    --reach: 7px;
    background-image: none;
    border-radius: 0;
  }
  [data-proposal="c"] [data-dss-whale-button="primary"]:enabled { --fill: 5%; --edge: 20%; }
  [data-proposal="c"] [data-dss-whale-button="danger"]:enabled { --fill: 3%; --edge: 18%; }
  [data-proposal="c"] button:enabled::before, [data-proposal="c"] button:enabled::after {
    content: ''; position: absolute; inset: -1px; pointer-events: none; opacity: .7;
    background: var(--mark) left top, var(--mark) right top, var(--mark) left bottom, var(--mark) right bottom;
    background-size: var(--reach) 1px; background-repeat: no-repeat;
    transition: background-size var(--duration) var(--ease), opacity var(--duration) var(--ease);
  }
  [data-proposal="c"] button:enabled::after { background-size: 1px 6px; }
  .sample .row button[data-state="hover"]:enabled {
    --edge: 64%; --fill: 11%; --duration: ${durationMs}ms; --reach: 19px;
  }
  .sample .row button[data-state="press"]:enabled {
    --edge: 85%; --fill: 16%; --duration: ${exitDurationMs}ms; --reach: 12px;
  }
  .sample .row button[data-release]:enabled { --duration: 160ms; }
  .sample .row button[data-state]:enabled::before, .sample .row button[data-state]:enabled::after { opacity: 1; }
  .sample .row button:disabled {
    --edge: 15%; --pen: var(--soft);
    background-image: none; background-color: color-mix(in srgb, var(--tone) 3%, var(--surface));
    border-color: color-mix(in srgb, var(--tone) var(--edge), transparent);
    cursor: not-allowed; opacity: 1; transition: none;
  }
  .sample .row button:is(:focus-visible, [data-state="focus"]):enabled { outline: 2px solid var(--dss-whale-focus-ink); outline-offset: -2px; }
  .comparison:has([name="reduce"]:checked) .row button { --duration: 0ms !important; }
  @media (prefers-reduced-motion: reduce) {
    .comparison .row button { --duration: 0ms !important; }
  }
  @media (max-width: 1100px) {
    .sheet section { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
    .label { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: baseline; }
    .label p { margin-block: 0; max-inline-size: none; }
    .sample { padding: 18px 10px; }
    .row { gap: 8px; }
  }
  @media (max-width: 830px) {
    .sheet section { grid-template-columns: minmax(0, 1fr); }
    .comparison label:not(.reduce) { padding: 8px 10px; }
  }
  @media (max-width: 420px) {
    .row button, .row [data-dss-whale-button-size="sm"] { padding-inline: 10px; }
    .comparison fieldset { display: grid; grid-template-columns: repeat(2, 1fr); }
    .comparison label { justify-content: center; }
  }
  @media (pointer: coarse) {
    .row button, .row [data-dss-whale-button-size="sm"] { min-block-size: 44px; }
  }
  @media (forced-colors: active) {
    .sheet .sample .row button { border-color: ButtonText; transition: none; }
    .sheet .sample .row button:disabled { color: GrayText; border-color: GrayText; }
    .sheet .sample .row button:is(:focus-visible, [data-state="focus"]):enabled,
    .comparison label:has(input[type=radio]:focus-visible) { outline: 2px solid Highlight; }
    .comparison label:has(input:checked) { text-decoration: underline; }
  }`
  return { html, css }
}
