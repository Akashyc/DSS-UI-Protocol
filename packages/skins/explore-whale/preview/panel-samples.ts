/** 在已经着色的标本后处理。补例只复用冻结页面的结构、文案和图标，不计入原生样本数。 */
function example(figure: string, kind: string, title: string, hint: string, styles: string, body: string) {
  return figure
    .replace('<figure class="spec">', `<figure class="spec" id="whale-${kind}-motion" data-skin-supplement="${kind}-motion" data-whale-panel="${kind}">`)
    .replace(
      /<figcaption>[\s\S]*?<\/figcaption>/u,
      () => `<figcaption>交互补充 · ${title}<span class="spec-note">${hint}</span>
      <span class="whale-options"><label><input type="checkbox" data-lite>轻量模式</label></span></figcaption>`
    )
    .replace(/<\/style>[\s\S]*?<\/template>/u, () => `${styles}</style>${body}</template>`)
}

export function modelFigure(card: string, motion: string) {
  const [list, entry] = card.match(/<figure class="spec">[\s\S]*?<\/figure>/gu) ?? []
  const trigger = entry?.match(/<button\b[^>]*class="c0-trigger"[^>]*>[\s\S]*?<\/button>/u)?.[0]
  const cells = entry?.match(/<button\b[^>]*class="c0-cell"[^>]*>[\s\S]*?<\/button>/gu)
  const models = list?.match(/<section class="c2-group"[\s\S]*?<\/section>/u)?.[0]
  const check = models?.match(/<span class="c0-check">(<svg\b[\s\S]*?<\/svg>)<\/span>/u)?.[1]
  if (!trigger || cells?.length !== 2 || !models || !check) throw new Error('模型菜单缺少入口、模型或选中勾')
  const back = (label: string) => `<button type="button" class="c0-cell back" role="menuitem" aria-label="返回上一级，${label}">
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 3 5.5 8l5 5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>${label}</button>`
  const choices = cells.map((cell, i) => cell.replace('<button ', `<button aria-haspopup="menu" aria-controls="${i ? 'efforts' : 'models'}" `)).join('')
  const levels = ['低', '中等', '高']
    .map(
      (level) => `<button type="button" class="c0-option" role="menuitemradio" aria-checked="${level === '中等'}">
    <span class="c0-optionCopy">${level}</span><span class="c0-check">${level === '中等' ? check : ''}</span></button>`
    )
    .join('')
  const body = `<div class="model-example">
    <div class="excerpt"><strong>重构会话存储层</strong><span>先梳理索引，再核对写入顺序。</span><span>继续检查保存逻辑。</span></div>
    <div class="c0-root"><span class="caption">当前模型</span>
      ${trigger.replaceAll('deepseek-reasoner', 'deepseek-chat').replace("aria-expanded='true'", 'aria-expanded="false" aria-controls="picker"').replace('>中</span>', '>中等</span>')}
      <div class="c1-surface c0-menu" id="picker" role="menu" aria-label="模型与推理等级" hidden>
        <div aria-hidden="true" class="c1-material"></div>
        <div aria-hidden="true" class="model-plane"><span class="menu-edge-x"></span><span class="menu-edge-y"></span></div>
        <div id="choices">${choices.replace('deepseek-reasoner', 'deepseek-chat').replace('>中</span>', '>中等</span>')}</div>
        <div id="models" role="group" aria-label="模型" hidden>${back('模型')}${models}</div>
        <div id="efforts" role="group" aria-label="推理等级" hidden>${back('推理等级')}${levels}</div>
      </div>
    </div>
  </div>`
  const styles = `${motion}
    .model-example{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;width:min(100%,496px);min-width:0;color:var(--dss-whale-host-ink);font:13px/1.55 system-ui,sans-serif}
    .excerpt{display:grid;align-content:center;gap:8px;min-height:172px;padding:16px 18px;box-sizing:border-box;background:var(--dss-whale-layer-2)}
    .excerpt strong{font-size:15px;font-weight:600}
    .excerpt span:last-child{justify-self:end;margin-top:10px;padding:8px 12px;background:var(--dss-whale-control-selected);border-radius:2px}
    .model-example .c0-root{position:relative;display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;width:100%}
    .model-example .caption{color:var(--dss-whale-host-secondary);white-space:nowrap}
    .model-example .c0-trigger{max-width:100%;overflow:hidden}
    @media(max-width:460px){.model-example .caption{display:none}.model-example .c0-root{justify-content:flex-end}}
    :host #picker{position:absolute;inset:auto 0 calc(100% + 6px) auto;box-sizing:border-box;width:min(312px,100%);min-width:0;max-width:100%;max-height:none}
    #picker[hidden],#picker [hidden]{display:none!important}
    #picker[inert]{pointer-events:none}
    #picker .model-plane{z-index:1}
    #picker .back{justify-content:flex-start;gap:8px}
    #picker .c0-cellValue{min-width:0}
    #picker .c0-option,#picker .c0-cell{cursor:pointer}
    :host([data-dss-hud-lite]) .c0-chevron{transition:none}
    @media (prefers-reduced-motion:reduce),(forced-colors:active){.c0-chevron{transition:none}}
    @media (forced-colors:active){#picker{background:Canvas;border:1px solid CanvasText}#picker [aria-checked=true]{text-decoration:underline}}`
  return example(entry, 'model', '模型与推理等级', '点击下方模型名展开。左右键切换层级，上下键移动，回车选择，Esc 返回。选择只在本页生效。', styles, body)
}

export function confirmationFigure(card: string, task: boolean, triggerProps: string) {
  const figures = card.match(/<figure class="spec">[\s\S]*?<\/figure>/gu) ?? []
  const figure = figures.find((f) => f.includes(task ? 'c0-confirmDialog" role="dialog"' : 'c2-archiveActivity" aria-label='))
  const layer = figure?.match(/<div class="c[12]-root snapshotStatic" role="presentation">[\s\S]*?<\/div>(?=<\/div>\s*<\/template>)/u)?.[0]
  if (!figure || !layer) throw new Error('缺少确认弹窗标本')
  const title = task ? '删除任务' : '归档会话'
  const icon = task ? 'M12 6v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0' : 'M3 4h18v5H3zM5 9v11h14V9M10 13h4'
  const context = task ? '每天 09:30 运行 pnpm run test:gui' : '重构会话存储层'
  const dialog = layer
    .replace('role="dialog"', 'role="dialog" id="confirmation" hidden')
    .replace(/(<div class="c[12]-dialog[^"]*"[^>]*>)/u, '$1<span aria-hidden="true" class="dialog-plane"></span>')
    .replace(/(<div class="c[12]-mask")/u, '$1 hidden')
  const body = `<div class="confirm-example">
    <div class="context">
      <svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" fill="none"/></svg>
      <strong>${context}</strong>
      <button ${triggerProps} type="button" data-trigger aria-haspopup="dialog" aria-controls="confirmation" aria-expanded="false">${title}</button>
      <output aria-live="polite"></output>
    </div>${dialog}
  </div>`
  const styles = `
    .confirm-example{display:grid;grid-template-columns:minmax(0,1fr);isolation:isolate;width:min(100%,560px);min-width:0;overflow:hidden;container-type:inline-size;
      background:radial-gradient(var(--dss-whale-edge-3) .55px,transparent .9px) 0 0 / 15px 15px}
    .context{display:grid;grid-area:1/1;place-self:center;justify-items:center;gap:14px;padding:24px;color:var(--dss-whale-host-ink);text-align:center}
    .context>svg{color:var(--dss-whale-focus-ink)}
    .context strong{font:600 15px/1.55 system-ui,sans-serif;overflow-wrap:anywhere}
    .context output{min-height:20px;font:13px/20px system-ui,sans-serif;color:var(--dss-whale-host-secondary)}
    .confirm-example>[role=presentation].snapshotStatic{position:relative;inset:auto;grid-area:1/1;min-width:0;padding:24px;pointer-events:none}
    .confirm-example [role=presentation]>*{pointer-events:auto}
    .confirm-example [role=presentation]:has([inert])>*,.confirm-example [role=presentation]>[hidden]{pointer-events:none}
    .confirm-example [role=dialog][hidden]{display:flex!important;visibility:hidden}
    .confirm-example [aria-hidden=true][hidden]{display:none!important}
    .confirm-example [role=dialog]>[class$="-content"],.confirm-example [role=dialog]>.c0-confirmContent{min-height:0;overflow:auto}
    #confirmation [class$="-body"]{overflow-wrap:anywhere}
    #confirmation [class$="-footer"] button{white-space:nowrap}
    .confirm-example [role=dialog]>[class$="-footer"]{flex-shrink:0;flex-wrap:wrap}
    :host .confirm-example #confirmation{max-height:max(245px,calc(100dvh - 56px));isolation:isolate;overflow:visible;box-shadow:none;background:transparent;backdrop-filter:none}
    :host .confirm-example #confirmation::after{content:none}
    .confirm-example [role=presentation]>[aria-hidden]::after,.confirm-example #confirmation{animation:none}
    /* 动画背板属于当前弹窗，继承它的材质。内容区内的子浮层仍用实色。 */
    #confirmation > .dialog-plane{--dss-whale-overlay-bg:inherit;--dss-whale-overlay-filter:inherit}
    .dialog-plane{position:absolute;inset:0;z-index:-1;border-radius:inherit;box-shadow:var(--dss-whale-elevation-prominent);pointer-events:none;
      background:var(--dss-whale-overlay-bg);backdrop-filter:var(--dss-whale-overlay-filter);transform-origin:center}
    @container (width < 408px){
      .confirm-example>[role=presentation].snapshotStatic{padding:12px}
      #confirmation [class$="-description"],#confirmation [class$="-body"],#confirmation [class$="-footer"]{padding-inline:14px}
      #confirmation [class$="-header"]{padding-inline:14px 8px}
    }
    @media (forced-colors:active){.dialog-plane{background:Canvas;border:1px solid CanvasText;backdrop-filter:none}}
  `
  return example(
    figure,
    task ? 'delete' : 'archive',
    `${title}确认`,
    '打开后焦点落在「取消」。按 Tab 切换操作，Esc 关闭。确认只结束演示，不改动真实数据。',
    styles,
    body
  )
}
