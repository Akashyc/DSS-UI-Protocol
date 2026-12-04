const previewLinkParts = {
  row: 'dsh-preview-link',
  context: 'dsh-preview-link-context'
} as const

// 本地预览专用；字符串内脚本不访问存储、网络或宿主。
export const galleryClient = String.raw`
(() => {
  const doc = document
  const page = doc.documentElement
  const overview = doc.querySelector('[data-overview]')
  const search = doc.querySelector('[data-search]')
  const count = doc.querySelector('[data-search-status]')
  const details = Array.from(doc.querySelectorAll('[data-component-detail]'))
  const categoryList = doc.querySelector('[data-category-list]')
  const searchResults = doc.querySelector('[data-search-results]')
  const matches = (node, selector) => node instanceof Element && node.closest(selector)
  const dialogOpeners = new WeakMap()
  const markResult = (demo, value, context) => {
    const result = context?.closest('dialog[open]')?.querySelector('[data-result]') ||
      Array.from(demo.querySelectorAll('[data-result]')).find(node => !node.closest('dialog'))
    if (result && value) result.textContent = value
  }
  const choose = (demo, active) => {
    demo = active.closest('dialog') || demo
    const key = active.getAttribute('data-select')
    const container = active.parentElement?.closest('[data-select-group], [role="tablist"]')
    const group = container && demo.contains(container) ? container : null
    const groupedBy = active.getAttribute('data-select-group') || group?.getAttribute('data-select-group')
    const peers = Array.from((group || demo).querySelectorAll('[data-select]')).filter(item => {
      if (groupedBy) return item.getAttribute('data-select-group') === groupedBy || (group && !item.hasAttribute('data-select-group'))
      return !item.hasAttribute('data-select-group') && !item.closest('dialog:not([open])') && (group || !item.closest('[role="tablist"]'))
    })
    const keys = new Set(peers.map(item => item.getAttribute('data-select')))
    for (const item of peers) {
      const selected = item.getAttribute('data-select') === key
      if (item.getAttribute('role') === 'tab') {
        item.setAttribute('aria-selected', String(item === active))
        item.tabIndex = item === active ? 0 : -1
      } else if (item.hasAttribute('aria-pressed')) item.setAttribute('aria-pressed', String(selected))
      if (item.hasAttribute('aria-current')) item.setAttribute('aria-current', String(selected))
      if (item.hasAttribute('data-focus-selected-panel')) item.setAttribute('aria-expanded', String(selected))
    }
    let nextPanel
    for (const panel of demo.querySelectorAll('[data-panel]')) {
      const panelKey = panel.getAttribute('data-panel')
      const panelGroup = panel.getAttribute('data-panel-group')
      if (!(groupedBy ? panelGroup === groupedBy || (!panelGroup && keys.has(panelKey)) : !panelGroup && keys.has(panelKey))) continue
      panel.hidden = panelKey !== key
      if (!panel.hidden && !panel.closest('[hidden]')) nextPanel = panel
    }
    const returnSelect = active.getAttribute('data-return-select')
    const returnTarget = returnSelect && peers.find(item => item.getAttribute('data-select') === returnSelect
      && !item.closest('[hidden], details:not([open])') && !item.matches(':disabled'))
    if (returnTarget) returnTarget.focus()
    else if ((active.closest('[hidden]') || active.hasAttribute('data-focus-selected-panel')) && nextPanel) {
      const target = nextPanel.querySelector('h2, h3, h4, button:not(:disabled), input:not(:disabled), select:not(:disabled), summary') || nextPanel
      if (!target.matches('button,input,select,summary')) target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }
  const gate = input => {
    const scope = input.closest('[data-gate-mode]') || input.closest('dialog') || input.closest('[data-demo]')
    if (!scope) return
    const gates = Array.from(scope.querySelectorAll('input[data-gate]'))
    const open = scope.getAttribute('data-gate-mode') === 'any' ? gates.some(item => item.checked) : gates.every(item => item.checked)
    for (const confirm of scope.querySelectorAll('button[data-confirm]')) confirm.disabled = !open
  }
  const route = moveFocus => {
    const id = location.hash.slice(1)
    const target = doc.getElementById(id)
    const detail = target && target.closest('[data-component-detail]')
    if (target?.matches('[data-category-group]') && categoryList?.hidden && search) { search.value = ''; filter() }
    if (overview) overview.hidden = Boolean(detail)
    for (const element of details) element.hidden = Boolean(detail) ? element !== detail : true
    const selected = detail && detail.id
    for (const link of doc.querySelectorAll('[data-gallery-nav] a.${previewLinkParts.row}')) {
      if (link.getAttribute('href') === '#' + selected) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    if (target && moveFocus) {
      for (let parent = target.closest('details'); parent; parent = parent.parentElement?.closest('details')) parent.open = true
      const focus = target.querySelector('[data-route-heading]') || target
      if (!focus.hasAttribute('tabindex') && !focus.matches('a,button,input,select,textarea')) focus.tabIndex = -1
      focus.focus({ preventScroll: true })
      target.scrollIntoView({ block: 'start' })
    }
  }
  const normalize = value => value.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ')
  const sampleText = root => {
    if (!root) return ''
    const words = []
    const ignored = 'script, style'
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (!text.parentElement?.closest(ignored)) words.push(text.textContent)
    }
    for (const node of root.querySelectorAll('[placeholder], [aria-label], [title], [alt]')) {
      if (node.closest(ignored)) continue
      for (const name of ['placeholder', 'aria-label', 'title', 'alt']) {
        if (node.hasAttribute(name)) words.push(node.getAttribute(name))
      }
    }
    // 收录静态字段名和状态，不读取用户在演示输入框里打的值。
    return words.join(' ')
  }
  const searchGroups = [
    { name: '组件', items: details.map(card => ({
      id: card.id, title: card.querySelector('h2').textContent,
      words: normalize(card.dataset.searchCard)
    })) },
    { name: '样例', items: details.flatMap(card => Array.from(card.querySelectorAll('[data-search-example]'), example => ({
      id: example.id, title: example.querySelector('[data-search-title]').textContent.trim(),
      context: card.querySelector('h2').textContent, parent: normalize(card.dataset.searchCard),
      words: normalize(example.dataset.searchExample + ' ' + sampleText(example.querySelector('[data-demo]')))
    }))) }
  ]
  const applyFilter = key => {
    for (const btn of doc.querySelectorAll('[data-gallery-filter]')) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-gallery-filter') === key))
    }
    for (const group of doc.querySelectorAll('[data-category-group]')) {
      let visible = 0
      for (const item of group.querySelectorAll('[data-filter-item]')) {
        const show = key === 'all' || item.getAttribute('data-filter-item') === key
        item.hidden = !show
        if (show) visible += 1
      }
      group.hidden = visible === 0
    }
  }
  doc.addEventListener('click', event => {
    const btn = matches(event.target, '[data-gallery-filter]')
    if (btn) applyFilter(btn.getAttribute('data-gallery-filter'))
  })
  const filter = () => {
    if (!search || !searchResults || !categoryList) return
    const terms = normalize(search.value).split(' ').filter(Boolean)
    searchResults.replaceChildren()
    categoryList.hidden = terms.length > 0
    searchResults.hidden = !terms.length
    if (!terms.length) { if (count) count.textContent = ''; return }
    let total = 0
    for (const group of searchGroups) {
      const hits = group.items.filter(item => terms.some(term => item.words.includes(term)) && terms.every(term => item.words.includes(term) || item.parent?.includes(term)))
      if (!hits.length) continue
      total += hits.length
      const section = doc.createElement('section')
      const heading = doc.createElement('h2')
      heading.textContent = group.name + '（' + hits.length + '）'
      const list = doc.createElement('ul')
      list.setAttribute('role', 'list')
      for (const hit of hits) {
        const item = doc.createElement('li')
        const anchor = doc.createElement('a')
        anchor.className = '${previewLinkParts.row}'
        anchor.href = '#' + hit.id
        anchor.textContent = hit.title
        if (hit.context) {
          const info = doc.createElement('span')
          info.className = '${previewLinkParts.context}'
          info.textContent = ' · ' + hit.context
          anchor.append(info)
        }
        item.append(anchor)
        list.append(item)
      }
      section.append(heading, list)
      searchResults.append(section)
    }
    if (count) count.textContent = total ? '找到 ' + total + ' 条结果' : '没有匹配的组件或样例。'
  }
  const specimenIdRefs = ['for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'aria-activedescendant', 'popovertarget']
  const specimenRefSelector = specimenIdRefs.map(name => '[' + name + ']').join(',')
  for (const demo of doc.querySelectorAll('[data-demo]')) {
    const prefix = demo.getAttribute('data-demo') + '--'
    const ids = new Set()
    for (const node of demo.querySelectorAll('[id]')) { ids.add(node.id); node.id = prefix + node.id }
    for (const node of demo.querySelectorAll(specimenRefSelector)) {
      for (const name of specimenIdRefs) {
        const value = node.getAttribute(name)
        if (value) node.setAttribute(name, value.split(/\s+/).map(id => ids.has(id) ? prefix + id : id).join(' '))
      }
    }
    for (const input of demo.querySelectorAll('input[type="radio"][name]')) input.name = prefix + input.name
  }
  const themed = Array.from(doc.querySelectorAll('[data-demo], [data-thumbnail], [data-gallery-theme]'))
  const theme = value => {
    const dark = value === 'dark'
    page.dataset.theme = dark ? 'dark' : 'light'
    doc.body.toggleAttribute('data-ds-dark-theme', dark)
    for (const item of themed) {
      item.classList.toggle('specimen-dark', dark)
      item.classList.toggle('specimen-light', !dark)
    }
  }
  const fillThumbnail = tile => {
    const source = doc.getElementById(tile.getAttribute('data-thumbnail'))?.querySelector('[data-thumbnail-source]')
    if (!source) return
    const shadowStage = source.querySelector('.dsh-shadow-stage')
    if (shadowStage?.shadowRoot) {
      const cloneStage = doc.createElement('div')
      cloneStage.className = 'dsh-shadow-stage'
      const sr = cloneStage.attachShadow({ mode: 'open' })
      for (const child of shadowStage.shadowRoot.childNodes) sr.append(child.cloneNode(true))
      for (const control of sr.querySelectorAll('input, button, select, textarea')) control.tabIndex = -1
      tile.append(cloneStage)
      return
    }
    const fragment = doc.createDocumentFragment()
    for (const child of source.childNodes) fragment.append(child.cloneNode(true))
    for (const item of fragment.querySelectorAll('[data-demo-controls], [data-result], dialog, script, style, iframe, audio, video, form')) item.remove()
    for (const link of fragment.querySelectorAll('a')) {
      const label = doc.createElement('span')
      label.append(...link.childNodes)
      link.replaceWith(label)
    }
    const thumbnailAttributes = ['id', 'name', 'tabindex', 'autofocus', 'popover', ...specimenIdRefs]
    for (const item of fragment.querySelectorAll('*')) for (const attribute of thumbnailAttributes) item.removeAttribute(attribute)
    for (const control of fragment.querySelectorAll('input, button, select, textarea')) control.tabIndex = -1
    tile.append(fragment)
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { fillThumbnail(entry.target); observer.unobserve(entry.target) }
    }, { rootMargin: '160px' })
    for (const tile of doc.querySelectorAll('[data-thumbnail]')) observer.observe(tile)
  } else for (const tile of doc.querySelectorAll('[data-thumbnail]')) fillThumbnail(tile)
  page.classList.add('gallery-enhanced')
  route(Boolean(location.hash))
  addEventListener('hashchange', () => route(true))
  search && search.addEventListener('input', () => {
    if (location.hash && location.hash !== '#overview') { history.pushState(null, '', '#overview'); route(false) }
    filter()
  })
  doc.querySelector('[data-clear-search]')?.addEventListener('click', () => {
    if (!search) return
    search.value = ''
    search.dispatchEvent(new Event('input', { bubbles: true }))
    search.focus()
  })
  const sideNav = doc.querySelector('.gallery-nav > details')
  if (sideNav && matchMedia('(max-width: 740px)').matches) sideNav.open = false
  doc.addEventListener('submit', event => {
    if (matches(event.target, '[data-search-form]') || (matches(event.target, '[data-demo]') && event.target.method !== 'dialog')) event.preventDefault()
  })
  if (search) filter()
  for (const input of doc.querySelectorAll('input[data-gate]')) gate(input)
  for (const dialog of doc.querySelectorAll('dialog[data-dialog]')) {
    dialog.addEventListener('close', () => {
      if (dialog.returnValue) {
        const demo = dialog.closest('[data-demo]')
        if (demo) markResult(demo, dialog.returnValue, dialogOpeners.get(dialog))
      }
      dialog.returnValue = ''
      dialogOpeners.delete(dialog)
    })
  }
  doc.addEventListener('input', event => {
    const input = event.target
    if (!(input instanceof HTMLInputElement)) return
    const stepper = input.closest('[data-number-stepper]')
    if (stepper) {
      const value = input.valueAsNumber
      const finite = Number.isFinite(value)
      const down = stepper.querySelector('[data-number-step="down"]')
      const up = stepper.querySelector('[data-number-step="up"]')
      if (down) down.disabled = input.disabled || !finite || (input.min !== '' && value <= Number(input.min))
      if (up) up.disabled = input.disabled || (finite && input.max !== '' && value >= Number(input.max))
    }
    if (!input.hasAttribute('data-local-filter')) return
    const area = input.closest('[data-demo]')
    if (!area) return
    const key = input.getAttribute('data-local-filter')
    const words = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    let visible = 0
    const facets = Array.from(area.querySelectorAll('select[data-filter-facet]')).filter(select => select.value)
    const items = Array.from(area.querySelectorAll('[data-filter-item]')).filter(item => item.getAttribute('data-filter-item') === key)
    for (const item of items) {
      const text = (item.getAttribute('data-filter-text') || item.textContent).toLocaleLowerCase()
      item.hidden = !words.every(word => text.includes(word)) || !facets.every(select => item.getAttribute('data-filter-' + select.dataset.filterFacet) === select.value)
      if (!item.hidden) visible += 1
    }
    const sort = area.querySelector('select[data-filter-sort]')
    if (sort && items.length && items.every(item => item.parentElement === items[0].parentElement)) {
      items.sort((a, b) => sort.value === 'name' ? (a.dataset.filterName || '').localeCompare(b.dataset.filterName || '', 'zh-CN') : Number(a.dataset.filterRank) - Number(b.dataset.filterRank))
      const boundary = Array.from(area.querySelectorAll('[data-filter-empty]')).find(item => item.getAttribute('data-filter-empty') === key)
      if (boundary?.parentElement === items[0].parentElement) boundary.before(...items)
    }
    for (const item of area.querySelectorAll('[data-filter-dim]')) {
      if (item.getAttribute('data-filter-dim') !== key) continue
      const text = (item.getAttribute('data-filter-text') || item.textContent).toLocaleLowerCase()
      item.classList.toggle('gallery-unmatched', !words.every(word => text.includes(word)))
    }
    for (const empty of area.querySelectorAll('[data-filter-empty]')) {
      if (empty.getAttribute('data-filter-empty') === key) empty.hidden = visible !== 0
    }
  })
  doc.addEventListener('change', event => {
    const input = event.target
    if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement)) return
    if (input instanceof HTMLInputElement && input.matches('[data-theme-switch]')) {
      theme(input.checked ? 'dark' : 'light')
      return
    }
    const demo = input.closest('[data-demo]')
    if (!demo) return
    if (input.matches('select[data-filter-facet], select[data-filter-sort]')) {
      const keyword = demo.querySelector('[data-local-filter]')
      if (keyword) keyword.dispatchEvent(new Event('input', { bubbles: true }))
    }
    if (input.matches('input[data-gate]')) gate(input)
    if (input.matches('input[data-picker-time]')) {
      const picker = input.closest('details[data-picker="time"]')
      const readout = picker?.querySelector('[data-picker-value]')
      if (readout) readout.textContent = Array.from(picker.querySelectorAll('input[data-picker-time]:checked'), node => node.dataset.pickerTime).join(':')
    }
    if (input.matches('[data-report-value]')) {
      const value = input instanceof HTMLInputElement && input.type === 'checkbox' ? (input.checked ? '开启' : '关闭') : input.value
      markResult(demo, (input.getAttribute('data-report-value') || '当前选择：') + value, input)
    }
  })
  doc.addEventListener('click', event => {
    const button = matches(event.target, 'button')
    if (!button || button.disabled) return
    const demo = button.closest('[data-demo]')
    if (!demo) return
    if (button.hasAttribute('data-picker-date')) {
      const picker = button.closest('details[data-picker="date"]')
      if (!picker) return
      const summary = picker.querySelector('summary')
      const readout = summary?.querySelector('[data-picker-value]')
      if (readout) readout.textContent = button.dataset.pickerDate
      for (const day of picker.querySelectorAll('[data-picker-date]')) day.setAttribute('aria-pressed', String(day === button))
      picker.open = false
      summary?.focus()
      return
    }
    if (button.hasAttribute('data-demo-reveal')) {
      const field = button.closest('[data-demo-secret]')?.querySelector('input[readonly]')
      if (field instanceof HTMLInputElement) {
        const reveal = field.type === 'password'
        field.type = reveal ? 'text' : 'password'
        button.setAttribute('aria-pressed', String(reveal))
        button.setAttribute('aria-label', reveal ? '隐藏示例值' : '显示示例值')
      }
      return
    }
    if (button.hasAttribute('data-open')) {
      const key = button.getAttribute('data-open')
      const dialog = Array.from(demo.querySelectorAll('dialog[data-dialog]')).find(item => item.getAttribute('data-dialog') === key)
      if (dialog && !dialog.open) {
        dialogOpeners.set(dialog, button)
        for (const input of dialog.querySelectorAll('input[data-gate]')) { input.checked = input.defaultChecked; gate(input) }
        if (typeof dialog.showModal === 'function') dialog.showModal()
        else dialog.setAttribute('open', '')
      }
    }
    if (button.hasAttribute('data-close-dialog')) {
      const dialog = button.closest('dialog')
      const value = button.getAttribute('data-close-dialog') || button.getAttribute('data-result-text') || ''
      const next = button.getAttribute('data-close-select')
      const parent = dialog && dialogOpeners.get(dialog)?.closest('dialog[open]')
      if (dialog?.open && typeof dialog.close === 'function') dialog.close(value)
      else if (dialog?.open) {
        dialog.removeAttribute('open')
        markResult(demo, value, dialogOpeners.get(dialog))
        dialogOpeners.delete(dialog)
      }
      if (next && parent) {
        const selector = Array.from(parent.querySelectorAll('[data-select]')).find(node => node.getAttribute('data-select') === next && !node.closest('[hidden]'))
        if (selector) { choose(demo, selector); selector.focus({ preventScroll: true }) }
      }
      return
    }
    if (button.hasAttribute('data-number-step')) {
      const input = button.closest('[data-number-stepper]')?.querySelector('input[type="number"]')
      if (input instanceof HTMLInputElement) {
        if (button.getAttribute('data-number-step') === 'up') input.stepUp()
        else input.stepDown()
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }
    if (button.hasAttribute('data-check-all')) {
      const scope = button.closest('[data-gate-mode]') || button.closest('dialog') || demo
      const inputs = scope.querySelectorAll('input[data-gate]:not(:disabled)')
      for (const input of inputs) {
        if (!input.closest('[data-filter-item][hidden]')) input.checked = button.getAttribute('data-check-all') !== 'false'
      }
      if (inputs[0]) gate(inputs[0])
    }
    if (button.hasAttribute('data-toggle-local-panel')) {
      const panel = doc.getElementById(button.getAttribute('aria-controls') || '')
      if (panel && demo.contains(panel)) {
        panel.hidden = !panel.hidden
        button.setAttribute('aria-expanded', String(!panel.hidden))
        if (!panel.hidden) panel.querySelector('input:not(:disabled)')?.focus()
      }
    }
    if (button.hasAttribute('data-select')) choose(demo, button)
    if (button.hasAttribute('data-result-text')) markResult(demo, button.getAttribute('data-result-text'), button)
    if (button.hasAttribute('data-close-local-action-menu')) closeLocalActionMenu(button.closest('details[data-local-action-menu]'))
  })
  const closeLocalActionMenu = menu => {
    if (!menu?.open) return false
    menu.open = false
    menu.querySelector('summary')?.focus()
    return true
  }
  doc.addEventListener('toggle', event => {
    const menu = matches(event.target, 'details[data-local-action-menu][open]')
    if (menu && !menu.closest('[hidden]')) menu.querySelector('[data-close-local-action-menu]:not(:disabled)')?.focus()
  }, true)
  doc.addEventListener('keydown', event => {
    if (event.key === 'Escape' && closeLocalActionMenu(matches(event.target, '*')?.closest('details[data-local-action-menu]'))) {
      event.preventDefault()
      return
    }
    const tab = matches(event.target, '[role="tab"][data-select]')
    const list = tab && tab.closest('[role="tablist"]')
    const demo = tab && tab.closest('[data-demo]')
    if (!list || !demo || event.altKey || event.metaKey || event.ctrlKey) return
    const tabs = Array.from(list.querySelectorAll('button[role="tab"]:not(:disabled)'))
    const index = tabs.indexOf(tab)
    if (index === -1) return
    const vertical = list.getAttribute('aria-orientation') === 'vertical'
    let target
    if (event.key === 'Home') target = tabs[0]
    else if (event.key === 'End') target = tabs.at(-1)
    else if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight')) target = tabs[(index + 1) % tabs.length]
    else if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) target = tabs[(index - 1 + tabs.length) % tabs.length]
    if (target) { event.preventDefault(); choose(demo, target); target.focus() }
  })
})()
`
