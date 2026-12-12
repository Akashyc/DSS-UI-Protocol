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

/** 保留评审时的三个方案作独立对照，正式按钮由皮肤渲染器绘制。 */
export function renderButtonPage(api: typeof Whale, material: Whale.ExploreWhaleMaterial) {
  const comparison = buttonComparison(api, material)
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>按钮边界对照 · 探索鲸影</title>
  <style>${pageStyles}\n${comparison.css}</style>
</head>
<body>
  <div class="page">
    <header>
      <strong>探索鲸影</strong>
      <nav aria-label="组件预览">
        <a href="./primitives.html#button">查看正式按钮</a>
        <a href="./buttons.html" aria-current="page">按钮样片</a>
      </nav>
    </header>
    <div class="intro"><h1>按钮边界对照</h1><p>悬停或按下按钮，同一位置的六个样片同步响应。按 Tab 查看焦点。</p></div>
    <main class="comparison">${comparison.html}</main>
    <noscript>请启用 JavaScript 体验按钮联动。</noscript>
  </div>
  <script src="./buttons.js"></script>
</body>
</html>`
}
