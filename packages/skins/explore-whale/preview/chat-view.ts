/** 在会话视图内复用原消息行。五轮本地示例对应已有的五枚刻度，只操作此标本的滚动区。 */
export function bindChatView(stage: HTMLElement) {
  const root = stage.shadowRoot
  const scroll = root?.querySelector<HTMLElement>('.c0-scroll')
  const bottom = root?.querySelector<HTMLButtonElement>('button.c0-toBottom')
  if (!root || !scroll || !bottom) return
  const caption = stage.closest('figure')?.querySelector('figcaption')
  const note = caption?.querySelector('.spec-note')
  const flow = scroll.querySelector<HTMLElement>('[data-chat-flow] > [data-slot="conversation.chat.flow"]')
  const user = flow?.querySelector<HTMLElement>('[data-chat-flow-kind="user"]')
  const assistant = flow?.querySelector<HTMLElement>('[data-chat-flow-kind="assistant-step"]')
  bottom.hidden = true
  if (!flow) {
    if (caption?.firstChild && scroll.querySelector('.c0-openError')) {
      caption.firstChild.textContent = '历史加载失败：错误行'
      note?.append('。当前内容未超过视口，回底键隐藏。')
    }
    return
  }
  if (!user?.querySelector('.c2-bubble') || !assistant?.querySelector('.c4-markdown')) return

  const { document, window } = globalThis
  /** 复制消息行时同步更新三个定位键，原有用户问题和回复保留在第三轮。 */
  const turn = (index: number, question: string, lines: string[]) => {
    const prompt = user.cloneNode(true) as HTMLElement
    const response = assistant.cloneNode(true) as HTMLElement
    for (const row of [prompt, response]) {
      const key = `${row.dataset.chatFlowKind}:preview-${index}`
      row.dataset.chatAnchorKey = key
      row.dataset.chatFlowKey = key
      row.dataset.chatNodeKey = key
    }
    prompt.querySelector('.c2-bubble')!.textContent = question
    const list = document.createElement('ol')
    for (const text of lines) {
      const item = document.createElement('li')
      item.textContent = text
      list.append(item)
    }
    response.querySelector('.c4-markdown')!.replaceChildren(list)
    return [prompt, response]
  }
  flow.prepend(
    ...turn(1, '会话里有哪些内容？', ['用户消息和附件。', '助手回复、思考和工具记录。']),
    ...turn(2, '按什么顺序展示？', ['保留消息的时间顺序。', '同一轮的过程记录收在回复上方。'])
  )
  flow.append(
    ...turn(4, '长对话滚动时，哪些位置需要保留？', [
      '向上翻阅时，保留当前阅读位置。',
      '加载更早的消息时，保持已有消息的先后顺序。',
      '展开工具记录时，保留当前轮次。',
      '新消息到达时，保留尚未读完的段落。',
      '点击回到底部后，跟随最新回复。',
      '再次向上滚动时，恢复手动阅读。'
    ]),
    ...turn(5, '这个示例可以怎么操作？', [
      '在消息区向上或向下滚动。',
      '点击右侧刻度，定位到相应轮次。',
      '也可以用 Tab 选中刻度，按 Enter 跳转。',
      '焦点在消息区时，用方向键逐行阅读。',
      '按 Home 回到第一轮，按 End 跳到末尾。',
      '点击右下角的箭头，跳转到最后一条回复。',
      '滚到底部时，箭头会自动收起。'
    ])
  )
  if (caption?.firstChild) caption.firstChild.textContent = '转录列：五轮消息、轮次轨与回到底部'
  if (note) note.textContent = '滚动本地示例或点击右侧刻度定位到某一轮。回底键仅在离开末尾时出现。'
  scroll.tabIndex = 0
  scroll.setAttribute('role', 'region')
  scroll.setAttribute('aria-label', '会话历史示例')
  const turns = [...flow.querySelectorAll<HTMLElement>('[data-chat-flow-kind="user"]')]
  const marks = [...root.querySelectorAll<HTMLButtonElement>('button.c1-mark')]
  root.querySelector('.c1-scroller')?.classList.remove('c1-fadeBottom')

  /** 只在还有可滚动内容且离开末尾时显示回底键。 */
  const sync = () => {
    const atEnd = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight <= 1
    const top = scroll.getBoundingClientRect().top + 32
    let current = 0
    for (const [i, row] of turns.entries()) {
      if (atEnd || row.getBoundingClientRect().top <= top) current = i
    }
    bottom.hidden = atEnd
    scroll.parentElement?.toggleAttribute('data-chat-following-tail', atEnd)
    for (const [i, mark] of marks.entries()) {
      if (mark.hasAttribute('aria-current') === (i === current)) continue
      mark.classList.toggle('c1-markActive', i === current)
      if (i === current) mark.setAttribute('aria-current', 'true')
      else mark.removeAttribute('aria-current')
    }
  }

  for (const [index, mark] of marks.entries()) {
    const target = turns[index]
    if (!target) continue
    mark.classList.remove('c1-markUnloaded')
    mark.setAttribute('aria-label', `跳转到第 ${index + 1} 轮`)
    mark.onclick = () => {
      scroll.scrollTop += target.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 16
      sync()
    }
  }
  bottom.onclick = () => {
    scroll.focus({ preventScroll: true })
    scroll.scrollTop = scroll.scrollHeight
    sync()
  }
  scroll.addEventListener('scroll', sync)
  const resize = new window.ResizeObserver(sync)
  resize.observe(scroll)
  resize.observe(flow)
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) resize.disconnect()
  })
  sync()
}
