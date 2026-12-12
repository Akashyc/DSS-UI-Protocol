import type * as Whale from '../index.ts'
import { buttonComparison } from './button-comparison.ts'

const pageStyles = `
  :root {
    color-scheme: light;
    font: 15px/1.6 system-ui, "Microsoft YaHei UI", sans-serif;
    --ink: #161b23;
    --muted: #525c6e;
    --rule: #d6dae2;
    --accent: #354ece;
    --wash: #e7ecff;
    --paper: #fff;
    --panel: #f3f5fa;
    scrollbar-color: var(--muted) var(--paper);
    scrollbar-width: thin;
  }
  :root[data-ds-dark-theme] {
    color-scheme: dark;
    --ink: #f2f4f7;
    --muted: #b9bfc7;
    --rule: #41454f;
    --accent: #adbeff;
    --wash: #2b3659;
    --paper: #1b1c20;
    --panel: #24262c;
  }
  * { box-sizing: border-box; }
  ::selection { background: var(--wash); color: var(--ink); }
  body { margin: 0; color: var(--ink); background: var(--paper); }
  .page { max-inline-size: 1250px; margin-inline: auto; padding: 0 clamp(16px, 3.25vw, 48px) 42px; }
  header, nav { display: flex; align-items: center; flex-wrap: wrap; }
  header { gap: 8px 24px; justify-content: space-between; padding-block: 18px; border-block-end: 1px solid var(--rule); }
  header strong { font-size: 16px; font-weight: 650; }
  nav { gap: 4px 22px; }
  nav a { color: var(--muted); padding-block: 6px; text-decoration: none; font-size: 14px; }
  nav a:hover, nav a[aria-current] { color: var(--accent); text-decoration: underline; text-underline-offset: 6px; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
  h1, h2, p, figure { margin: 0; }
  h1 { font-size: clamp(25px, 2.55vw, 33px); font-weight: 680; line-height: 1.3; letter-spacing: -.025em; }
  h2 { font-size: 18px; font-weight: 630; line-height: 1.5; }
  .intro { margin-block: 28px 22px; }
  .intro p { max-inline-size: 70ch; margin-block-start: 7px; text-wrap: pretty; color: var(--muted); font-size: 14px; }
  button { font: inherit; }
  button:enabled, input[type="radio"] { cursor: pointer; }
  @media (max-width: 600px) {
    header { padding-block: 12px; }
    nav { gap: 4px 14px; }
    .intro { margin-block: 20px 16px; }
  }
  @media (forced-colors: active) {
    :focus-visible { outline: 2px solid Highlight; }
  }
`

const formStyles = `
  .page { max-inline-size: 1080px; }
  .form section { display: grid; grid-template-columns: minmax(180px, 26%) minmax(0, 1fr); gap: 18px; align-items: center; padding-block: 24px; border-block-start: 1px solid var(--rule); }
  .form section:last-child { align-items: start; }
  .form code { color: var(--muted); font: 13px/1.6 Consolas, monospace; }
  .form .dss-switch-row, .select-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  .form .dss-switch-row { cursor: pointer; }
  .form .dss-select-box { inline-size: min(100%, 180px); }
  .form .dss-select-trigger { min-block-size: 36px; font-size: 14px; }
  .form .dss-select-trigger:hover:enabled { border-color: var(--dss-whale-line); }
  .form .dss-color-editor { margin-block-start: 22px; grid-template-columns: minmax(0, 15rem) minmax(0, 1fr); gap: clamp(16px, 2.5vw, 36px); }
  .form .dss-color-fields { gap: 12px; font-size: 14px; }
  .form .dss-color-fields p { font-size: 13px; line-height: 1.6; overflow-wrap: anywhere; }
  .form .dss-color-reset { padding-inline: 16px; min-block-size: 36px; border: 1px solid var(--dss-whale-edge-3, ButtonText); }
  .form .advice { margin-block-start: 12px; display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 16px; background: var(--panel); font-size: 14px; }
  .advice button { padding: 5px 12px; flex: none; color: inherit; border: 1px solid var(--rule); border-radius: 2px; background: var(--paper); }
  @media (max-width: 850px) {
    .form section { grid-template-columns: minmax(0, 1fr); }
    .form section > div:first-child { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
  }
  @media (max-width: 620px) {
    .form .dss-color-editor { grid-template-columns: minmax(0, 1fr); }
    .form .dss-color-picker { inline-size: min(100%, 20rem); }
    .form .dss-select-box { inline-size: min(58%, 180px); }
  }
`

/** 两个独立入口都只随鲸影图鉴生成，候选样式不进入组件库或原生标本。 */
export function renderSamplePages(api: typeof Whale) {
  const skin = api.createExploreWhaleSkin()
  if (!skin.ok) throw new Error(skin.error)
  const scopes = { base: ':root', light: ':root:not([data-ds-dark-theme])', dark: ':root[data-ds-dark-theme]', lite: ':root[data-dss-hud-lite]' }
  const form = [
    api.whaleControlLayout,
    api.renderWhaleInputStyles(skin.skin, scopes),
    api.renderWhaleSwitchStyles(skin.skin, scopes),
    api.renderWhaleButtonStyles(scopes),
    api.renderWhaleFormStyles(scopes),
    formStyles
  ].join('\n')
  const comparison = buttonComparison(api, skin.material)
  function page(buttons: boolean) {
    const title = buttons ? '按钮边界对照' : '通用表单控件'
    const introduction = buttons
      ? '悬停或按下按钮，同一位置的六个样片同步响应。按 Tab 查看焦点。'
      : '用下拉框切换明暗，选一种强调色，再试试开关和键盘。所有更改只在本页生效。'
    return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · 探索鲸影</title>
  <style>${pageStyles}\n${buttons ? comparison.css : form}</style>
</head>
<body>
  <div class="page">
    <header>
      <strong>探索鲸影</strong>
      <nav aria-label="组件预览">
        <a href="./primitives.html#g-controls">基础组件库</a>
        <a href="./controls.html"${buttons ? '' : ' aria-current="page"'}>通用控件</a>
        <a href="./buttons.html"${buttons ? ' aria-current="page"' : ''}>按钮样片</a>
      </nav>
    </header>
    <div class="intro"><h1>${title}</h1><p>${introduction}</p></div>
    <main class="${buttons ? 'comparison' : 'form'}">${buttons ? comparison.html : ''}</main>
    <noscript>请启用 JavaScript 试用控件。</noscript>
  </div>
  <script src="./${buttons ? 'buttons' : 'controls'}.js"></script>
</body>
</html>`
  }
  return { 'controls.html': page(false), 'buttons.html': page(true) }
}
