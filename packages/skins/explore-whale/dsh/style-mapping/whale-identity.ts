import { followSoulIdentity } from '../../../../ui/soul-identity.ts'
import type { SoulIdentityCard, SoulIdentityLookup } from '../../../../ui/soul-identity.ts'
import { whaleIdentityStyles } from '../../whale-identity.ts'

// SidebarRoot.footArea/settingsArea → AccountMenu.trigger；无宽栏菜单就不找替身。
const accountButton =
  '[class*="_footArea"] > [class*="_settingsArea"] button[class*="_trigger"][data-signed-out][data-collapsed="false"][aria-haspopup="menu"][aria-label]'
// ConversationContent.tsx 和 ChatNodeSeat.tsx (9c2670d)：会话边界、持久行键及业务回合号均由宿主标记。
const conversation = '[data-conversation-content][data-conversation-region="chat"][data-conversation-session]'
const flow = '[data-chat-flow]'
const row = '[data-chat-node-key][data-chat-flow-key][data-chat-flow-kind]'
const directRows = `:scope > ${row}, :scope > [data-slot="conversation.chat.flow"] > ${row}`
const watchAnchor = '[data-chat-flow-key], [data-chat-flow], [data-conversation-session], button[data-signed-out], [data-liveshare-origin], .dss-whale-identity'
const styles = `${whaleIdentityStyles}
:is([data-chat-flow-kind="user"], [data-chat-flow-kind="steering"]):has(> .dss-whale-identity--user:not([hidden])) {
  --dss-whale-user-tick-size: 0px;
}`

type Part = 'account' | 'user' | 'assistant'
type Mark = { badge: HTMLElement; card: SoulIdentityCard; part: Part }

function badgeFor(doc: Document, part: Part, card: SoulIdentityCard): HTMLElement {
  const badge = doc.createElement('span')
  badge.className = `dss-whale-identity dss-whale-identity--${part}`
  // 菜单保留自己的可见文字、动作及读屏名称。消息署名则作为普通文本可读。
  if (part === 'account') badge.setAttribute('aria-hidden', 'true')
  if (card.avatarDataUrl) {
    const face = doc.createElement('img')
    face.alt = ''
    face.draggable = false
    face.addEventListener(
      'error',
      () => {
        face.hidden = true
        if (!card.name) badge.hidden = true
      },
      { once: true }
    )
    face.src = card.avatarDataUrl
    badge.append(face)
  }
  if (card.name) {
    const label = doc.createElement('bdi')
    label.textContent = card.name
    badge.append(label)
  }
  return badge
}

function touchesAnchors(record: MutationRecord): boolean {
  if (record.type === 'attributes') return true
  return [...record.addedNodes, ...record.removedNodes].some((node) => {
    if (node.nodeType !== 1) return false
    const element = node as Element
    return element.matches(watchAnchor) || element.querySelector(watchAnchor) !== null
  })
}

/** 由正在运行的鲸影引擎挂载；仅消费 Soul Core 主动交付的显示投影。空源不挂 DOM／样式／观察器。 停用、换肤均调用返回函数；它只移除这次挂载创建的节点，不回写资料或复原宿主属性。 */
export function mountWhaleIdentity(doc: Document): () => void {
  const Observer = doc.defaultView?.MutationObserver
  if (!Observer || !doc.body || !doc.head) return () => {}
  const marks = new Map<HTMLElement, Mark>()
  const observer = new Observer((records) => {
    if (records.some(touchesAnchors)) sync()
  })
  let lookup: SoulIdentityLookup | undefined
  let style: HTMLStyleElement | undefined

  function refresh() {
    const kept = new Set<HTMLElement>()
    function show(host: HTMLElement, part: Part, card: SoulIdentityCard | undefined) {
      if (!card) return
      kept.add(host)
      const old = marks.get(host)
      if (old?.card === card && old.part === part && old.badge.parentElement === host) return
      old?.badge.remove()
      const badge = badgeFor(doc, part, card)
      if (part === 'account') host.append(badge)
      else host.prepend(badge)
      marks.set(host, { badge, card, part })
    }
    // 短暂断开，避免自己的插入、撤销又触发一次聊天行扫描。
    observer.disconnect()
    if (lookup) {
      const user = lookup({ place: 'account' })
      if (user) {
        for (const button of doc.querySelectorAll<HTMLElement>(accountButton)) {
          if (!button.closest(`${flow}, [contenteditable="true"]`)) show(button, 'account', user)
        }
      }
      for (const column of doc.querySelectorAll(`${conversation} [data-conversation-scroll] ${flow}`)) {
        // 只在主聊天列的直接行落笔，不进入消息内容、折叠过程内部或嵌入的伪造锚点。
        if (column.parentElement?.closest(`${flow}, ${row}`)) continue
        const owner = column.closest('[data-conversation-content]')
        if (!owner?.matches(conversation) || column.closest('[data-conversation-scroll]')?.closest('[data-conversation-content]') !== owner) continue
        const sessionId = owner.getAttribute('data-conversation-session')
        if (!sessionId) continue
        const signedTurns = new Set<number>()
        for (const node of column.querySelectorAll<HTMLElement>(directRows)) {
          const { chatFlowKind: kind, chatFlowKey: messageKey } = node.dataset
          if (!messageKey || node.hidden || node.dataset.turnProcessHidden === 'true') continue
          if (kind === 'user' || kind === 'steering') {
            const author = lookup({ place: kind, sessionId, messageKey })
            if (author && !node.querySelector('[data-liveshare-origin]')) show(node, 'user', author)
          } else if (kind === 'assistant-step' && node.dataset.chatGroupPart !== 'reasoning') {
            const value = node.dataset.chatTurn
            if (!value || !/^(?:0|[1-9]\d*)$/u.test(value)) continue
            const turn = Number(value)
            if (!Number.isSafeInteger(turn) || signedTurns.has(turn)) continue
            signedTurns.add(turn)
            show(node, 'assistant', lookup({ place: 'assistant', sessionId, turn }))
          }
        }
      }
    }
    for (const [host, mark] of marks) {
      if (kept.has(host)) continue
      mark.badge.remove()
      marks.delete(host)
    }
    if (marks.size && !style) {
      style = doc.createElement('style')
      style.textContent = styles
      doc.head.append(style)
    } else if (!marks.size && style) {
      style.remove()
      style = undefined
    }
    if (lookup)
      observer.observe(doc.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: [
          'data-conversation-content',
          'data-conversation-region',
          'data-conversation-session',
          'data-conversation-scroll',
          'data-slot',
          'data-chat-flow',
          'data-chat-flow-key',
          'data-chat-node-key',
          'data-chat-flow-kind',
          'data-chat-turn',
          'data-chat-group-part',
          'data-turn-process-hidden',
          'data-liveshare-origin',
          'data-signed-out',
          'data-collapsed',
          'aria-haspopup',
          'hidden'
        ]
      })
  }

  function clear() {
    observer.disconnect()
    for (const { badge } of marks.values()) badge.remove()
    marks.clear()
    style?.remove()
    style = undefined
  }

  function sync() {
    if (!lookup) return clear()
    try {
      refresh()
    } catch {
      // 宿主结构或展示面不可用时清除部分标记，等待来源下次发布，不阻塞其它皮肤。
      clear()
    }
  }

  const stop = followSoulIdentity(doc, (next) => {
    lookup = next
    sync()
  })
  return () => {
    stop()
    lookup = undefined
    clear()
  }
}
