import { bindWhaleToolFeedback } from '../motion/feedback.ts'

const tool = '[data-tool][data-variant]'
const running = `${tool}[data-state="running"]`

/** 只屏蔽标题中为文字扫光复制的装饰层，保留原文、辅助状态和输出区。 */
export function staticToolTitles(scope: string) {
  return `${scope} :is(${tool} > * > [data-disclosure-header], ${tool} > [data-disclosure-header], [data-sample="bash"][data-variant="bash"])
    [data-shimmer] > [aria-hidden="true"][inert] {display:none;}`
}

const header = ':scope > [data-disclosure-header], :scope > * > [data-disclosure-header]'
const hidden = [
  '[hidden]',
  '[inert]',
  '[aria-hidden="true"]',
  '[data-turn-process-hidden="true"]',
  '[data-chat-motion="collapse"]',
  '[data-conversation-content][data-content-phase]:not([data-content-phase="active"])'
].join(',')

type Job = {
  title: HTMLElement
  owner: HTMLElement
  call: string | undefined
  visible: boolean
  played: boolean
}

function decorate(title: HTMLElement, kind: 'sweep' | 'pins') {
  const mark = title.ownerDocument.createElement('span')
  mark.dataset.dssWhaleTool = kind
  mark.setAttribute('aria-hidden', 'true')
  return title.appendChild(mark)
}

/** 每个过程组共用一条前台线。已完成行的角钉可以和下一行的扫光同时结束。 */
function createGroup(release: () => void) {
  const motion = bindWhaleToolFeedback()
  const pins = new Map<HTMLElement, HTMLElement>()
  let sweep: { job: Job; track: HTMLElement } | undefined

  function clearSweep() {
    if (!sweep) return
    motion.foreground(null)
    sweep.track.remove()
    sweep = undefined
  }

  return {
    update(front: Job | undefined, reduced: boolean) {
      if (sweep?.job !== front) clearSweep()
      for (const [row, mark] of pins) {
        if (!mark.isConnected || !row.contains(mark) || row.dataset.state !== 'ok' || row.closest(hidden)) {
          mark.remove()
          pins.delete(row)
        }
      }
      if (front && !front.played) {
        front.played = true
        if (!reduced) {
          const track = decorate(front.title, 'sweep')
          const line = track.appendChild(track.ownerDocument.createElement('span'))
          sweep = { job: front, track }
          motion.foreground(line, false, clearSweep)
        }
      }
      if (!front && !pins.size) release()
    },
    success(row: HTMLElement, title: HTMLElement) {
      const mark = decorate(title, 'pins')
      pins.set(row, mark)
      motion.success(mark, false, () => {
        mark.remove()
        if (pins.get(row) === mark) pins.delete(row)
        if (!pins.size && !sweep) release()
      })
    },
    dispose() {
      motion.dispose()
      sweep?.track.remove()
      for (const mark of pins.values()) mark.remove()
      pins.clear()
    }
  }
}

/** 只观察实际运行项的标题。正文流式更新不重查历史调用，不改标题、进度、焦点或折叠状态。 */
export function watchWhaleTools(root: HTMLElement, reduced: () => boolean) {
  const view = root.ownerDocument.defaultView!
  const jobs = new Map<HTMLElement, Job>()
  const groups = new Map<HTMLElement, ReturnType<typeof createGroup>>()

  function group(owner: HTMLElement) {
    let current = groups.get(owner)
    if (!current) {
      current = createGroup(() => {
        groups.get(owner)?.dispose()
        groups.delete(owner)
      })
      groups.set(owner, current)
    }
    return current
  }

  function reconcile() {
    const quiet = reduced()
    const fronts = new Map<HTMLElement, Job>()
    for (const [row, job] of jobs) {
      const attached = root.contains(row) && row.contains(job.title) && job.owner.contains(row)
      const visible = attached && job.visible && !job.title.closest(hidden)
      if (!attached || row.dataset.state !== 'running') {
        jobs.delete(row)
        intersection.unobserve(job.title)
        if (visible && !quiet && row.dataset.state === 'ok' && job.call === row.closest<HTMLElement>('[data-chat-call-id]')?.dataset.chatCallId)
          group(job.owner).success(row, job.title)
        continue
      }
      if (!visible) continue
      const first = fronts.get(job.owner)
      if (!first || job.title.compareDocumentPosition(first.title) & view.Node.DOCUMENT_POSITION_FOLLOWING) fronts.set(job.owner, job)
    }
    for (const [owner, front] of fronts) if (!front.played) group(owner)
    for (const [owner, feedback] of groups) feedback.update(fronts.get(owner), quiet)
  }

  const intersection = new view.IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const row = entry.target.closest<HTMLElement>(tool)
        const job = row && jobs.get(row)
        if (job?.title === entry.target) job.visible = entry.isIntersecting && entry.intersectionRatio > 0
      }
      reconcile()
    },
    { threshold: [0, 0.001] }
  )

  function register(row: HTMLElement) {
    const owner = row.closest<HTMLElement>('[data-step-process][data-chat-group-key]') ?? row.closest<HTMLElement>('[data-chat-flow]')
    const title = row.querySelector<HTMLElement>(header)
    if (!owner || !title || !root.contains(row)) return
    const call = row.closest<HTMLElement>('[data-chat-call-id]')?.dataset.chatCallId
    const old = jobs.get(row)
    if (old?.title === title && old.call === call && old.owner === owner) return
    if (old) intersection.unobserve(old.title)
    jobs.set(row, { title, owner, call, visible: false, played: old?.call === call && Boolean(old?.played) })
    intersection.observe(title)
  }

  const changes = new view.MutationObserver((records) => {
    let dirty = false
    for (const record of records) {
      const target = record.target as HTMLElement
      if (record.type === 'attributes') {
        if (record.attributeName === 'data-state') {
          if (!target.matches(tool)) continue
          if (target.matches(running)) register(target)
        } else if (record.attributeName === 'data-chat-call-id') target.querySelectorAll<HTMLElement>(running).forEach(register)
        dirty = true
        continue
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof view.HTMLElement) || node.hasAttribute('data-dss-whale-tool')) continue
        if (node.matches(running)) register(node)
        if (node.firstElementChild) node.querySelectorAll<HTMLElement>(running).forEach(register)
        // 同一调用也可能只替换标题容器。进度文本和正文子树变化无需重新查找标题。
        if (node.matches('[data-disclosure-header]') || target.matches(running)) {
          const row = target.closest<HTMLElement>(running)
          if (row) register(row)
        }
      }
      if (!dirty && (jobs.size || groups.size)) {
        for (const node of record.removedNodes) {
          if (!(node instanceof view.HTMLElement) || node.hasAttribute('data-dss-whale-tool')) continue
          if (node.matches('[data-disclosure-header], [data-tool]') || node.querySelector('[data-disclosure-header]')) {
            dirty = true
            break
          }
        }
      }
    }
    if (dirty && (jobs.size || groups.size)) reconcile()
  })
  root.querySelectorAll<HTMLElement>(running).forEach(register)
  changes.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-state', 'data-chat-call-id', 'data-chat-motion', 'data-content-phase', 'data-turn-process-hidden', 'hidden', 'inert', 'aria-hidden']
  })

  function settle() {
    for (const feedback of groups.values()) feedback.dispose()
    groups.clear()
  }

  return {
    settle,
    dispose() {
      changes.disconnect()
      intersection.disconnect()
      jobs.clear()
      settle()
    }
  }
}
