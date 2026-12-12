import { watchWhaleTools } from '../dsh/tool-motion.ts'
import { whaleReducedMedia } from '../motion/timing.ts'

const tasks = [
  { name: '核对会话索引', detail: '按会话编号逐条检查索引，确认每条记录都能找到对应的消息。', start: 22, end: 3600, limit: 100 },
  { name: '检查写入顺序', detail: '依次比较消息的写入时间和序号，检查是否有跳号或倒序。', start: 13, end: 6500, limit: 100 },
  { name: '比对历史快照', detail: '按记录日期查找同一天的快照，缺少对应文件时保留已核对的进度。', start: 7, end: 8750, limit: 78 }
] as const

/** 仅用样片 B 的三条模拟记录。标题可独立展开，工具状态与展开状态分开更新。 */
export function toolFigure(styles: string) {
  const rows = tasks
    .map(
      ({ name, detail }, index) => `
    <div data-chat-call-id="demo-${index}">
      <div data-tool="read" data-variant="read" data-state="idle">
        <div>
          <div data-disclosure-header>
            <button type="button" data-disclosure-row aria-expanded="false" aria-controls="detail-${index}">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
              <span class="name">${name}</span>
              <progress aria-label="${name}进度" max="100" value="0"></progress>
              <span class="percent">0%</span>
              <output>待运行</output>
            </button>
          </div>
          <div id="detail-${index}" data-disclosure-body hidden>${detail}</div>
        </div>
      </div>
    </div>`
    )
    .join('')
  return `<figure class="spec" id="whale-tool-motion" data-skin-supplement="tool-motion">
    <figcaption>交互补充 · 并行工具反馈
      <span class="spec-note">三项同时运行，前两项完成，最后一项缺少快照。点击标题可展开详情。演示只使用模拟数据。</span>
      <span class="whale-options"><label><input type="checkbox" data-lite>轻量模式</label><button type="button" data-play>开始演示</button></span>
    </figcaption>
    <div class="stage" data-pad="md"><template shadowrootmode="open"><style>
      ${styles}
      [data-chat-flow]{width:min(100%,672px);container-type:inline-size;color:var(--dss-whale-host-ink);font:13px/1.55 system-ui,sans-serif}
      [data-step-process-body]{display:grid;gap:4px}
      [data-tool]{--tone:var(--dss-whale-host-secondary);--bar:var(--dss-whale-edge-3);background:var(--dss-whale-layer-2);border-radius:2px}
      [data-state=running]{--tone:var(--dss-whale-accent-text);--bar:var(--dss-whale-line)}
      [data-state=ok]{--bar:var(--dss-whale-host-success)}
      [data-state=error]{--tone:var(--dss-whale-danger-text);--bar:var(--tone)}
      button{display:grid;grid-template-columns:16px minmax(0,1fr) 26% 4ch 5em;align-items:center;gap:10px;box-sizing:border-box;
        width:100%;min-height:44px;padding:10px 14px;font:inherit;font-variant-numeric:tabular-nums;color:inherit;text-align:left;cursor:pointer;background:transparent;border:0;border-radius:2px}
      button:hover{background:var(--dss-whale-control-hover)}
      button:active{background:var(--dss-whale-control-pressed)}
      button:focus-visible{outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px}
      button[aria-expanded=true] svg{transform:rotate(90deg)}
      svg,.percent,output{color:var(--tone)}
      .percent,output{font-size:12px;text-align:right;white-space:nowrap}
      [data-disclosure-body]{padding:0 14px 12px 40px;color:var(--dss-whale-host-secondary)}
      progress{display:block;width:100%;min-width:0;height:5px}
      @media (forced-colors:none){
        progress{appearance:none;border:0;mask-image:repeating-linear-gradient(to right,#000 0 4px,transparent 4px 6px)}
        progress::-webkit-progress-bar{background:var(--dss-whale-edge-3)}
        progress::-webkit-progress-value{background:var(--bar)}
      }
      @media (forced-colors:active){button:focus-visible{outline-color:Highlight}}
      @container (width < 410px){
        button{grid-template-columns:16px minmax(0,1fr) 4ch 5em;gap:7px;padding:10px}
        progress{grid-row:2;grid-column:2/-1}
        [data-disclosure-body]{padding-inline:33px 10px}
      }
    </style><div data-chat-flow><div data-step-process data-chat-group-key="demo" role="group" aria-label="并行工具">
      <div data-step-process-body>${rows}</div>
    </div></div></template></div>
  </figure>`
}

export function bindToolExample(figure: HTMLElement) {
  const { window, document } = globalThis
  const stage = figure.querySelector<HTMLElement>('.stage')!
  const flow = stage.shadowRoot!.querySelector<HTMLElement>('[data-chat-flow]')!
  const play = figure.querySelector<HTMLButtonElement>('[data-play]')!
  const lite = figure.querySelector<HTMLInputElement>('[data-lite]')!
  const media = window.matchMedia(whaleReducedMedia)
  const reduced = () => lite.checked || media.matches || document.hidden
  const feedback = watchWhaleTools(flow, reduced)
  const jobs = [...flow.querySelectorAll<HTMLElement>('[data-tool]')].map((row, i) => {
    const trigger = row.querySelector('button')!
    const body = row.querySelector<HTMLElement>('[data-disclosure-body]')!
    trigger.onclick = () => {
      body.hidden = !body.hidden
      trigger.setAttribute('aria-expanded', String(!body.hidden))
    }
    return { row, task: tasks[i], progress: row.querySelector('progress')!, percent: row.querySelector('.percent')!, status: row.querySelector('output')! }
  })

  let timer: number | undefined
  function stop() {
    window.clearTimeout(timer)
    timer = undefined
    for (const { row, status } of jobs) {
      if (row.dataset.state !== 'running') continue
      row.dataset.state = 'stopped'
      status.value = '已停止'
    }
    play.textContent = '重新演示'
  }

  play.onclick = () => {
    if (timer !== undefined) return stop()
    const start = window.performance.now()
    play.textContent = '停止演示'
    // 只按进度更新模拟数据，动效由正式皮肤按标题可见性和运行状态决定。
    function advance() {
      const elapsed = window.performance.now() - start
      let pending = false
      for (const { row, status, progress, percent, task } of jobs) {
        const done = elapsed >= task.end
        const value = done ? task.limit : Math.floor(task.start + ((task.limit - task.start) * elapsed) / task.end)
        const state = !done ? 'running' : task.limit === 100 ? 'ok' : 'error'
        if (state !== row.dataset.state) {
          row.dataset.state = state
          status.value = !done ? '运行中' : state === 'ok' ? '已完成' : '缺少快照'
        }
        if (progress.value !== value) {
          progress.value = value
          percent.textContent = `${value}%`
        }
        if (!done) pending = true
      }
      if (pending) timer = window.setTimeout(advance, 125)
      else stop()
    }
    advance()
  }

  function refresh() {
    stage.toggleAttribute('data-dss-hud-lite', lite.checked)
    if (reduced()) feedback.settle()
  }

  lite.onchange = refresh
  media.addEventListener('change', refresh)
  document.addEventListener('visibilitychange', refresh)
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    window.clearTimeout(timer)
    media.removeEventListener('change', refresh)
    document.removeEventListener('visibilitychange', refresh)
    feedback.dispose()
  })
}
