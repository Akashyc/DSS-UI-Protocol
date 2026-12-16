import { variableSheet, type SkinSettings } from '../settings.ts'
import type { prepareStyles } from './catalog.ts'
import type { openPreferences } from './preferences.ts'

type Styles = ReturnType<typeof prepareStyles>
type Adapter = Styles & { hostKey: string; installMotion?: typeof import('./transitions.ts').installMotion }
type Sheet = Styles['sheets'][number]
type Client = {
  slots: Parameters<typeof openPreferences>[0]
  theme: { overrideTokens(source: string, values: Styles['overrides']): () => void }
  modules: { activeRecords(): Iterable<{ ownerId: string }> }
  effect(mount: () => () => void): unknown
}

/** DSH 在 head 中按包和路径维护样式表。只检查发生变化的表，控件增删和状态交给 CSS。 */
function mountStyles(ctx: Client, adapter: Adapter, settings?: SkinSettings) {
  const style = document.createElement('style')
  const matched = new Set<string>()
  let release: (() => void) | undefined
  let active: NonNullable<Styles['bindings']> = []

  function match({ name, owner, file, classes }: Sheet, owners: Set<string>) {
    const sheets = document.head.querySelectorAll<HTMLStyleElement>(`style[data-plugin="${owner}"][data-path="${file}"]`)
    const sheet = sheets.length === 1 && owners.has(owner) ? sheets[0].sheet : null
    const selectors = new Set<string>()
    const names = new Set<string>()
    function collect(rules: CSSRuleList) {
      for (const rule of rules) {
        if (rule instanceof CSSStyleRule) {
          selectors.add(rule.selectorText)
          for (const [token] of rule.selectorText.matchAll(/\[[^\]]*\]|\.(?:[\w-]|\\[\da-f]{1,6} ?)+/giu)) {
            if (token.startsWith('.')) names.add(token)
          }
        } else if (rule instanceof CSSGroupingRule) collect(rule.cssRules)
      }
    }
    if (sheet && !sheet.disabled) collect(sheet.cssRules)
    for (const { key, value, exclusion } of classes) {
      const id = `${name}.${key}`
      const selector = `.${CSS.escape(value)}`
      const primary = id === 'Button.primary' || id === 'ModelsSection.primaryButton'
      // 尚未出现的危险操作和组合按钮仍保留排除条件，不借用其他包的同名类。
      if ((!sheets.length && exclusion) || (names.has(selector) && (!primary || selectors.has(`${selector}:hover:not(:disabled)`)))) matched.add(id)
      else matched.delete(id)
    }
  }

  const variables = document.createElement('style')
  let motion = adapter.motion
  function animate() {
    release?.()
    release = motion && active.length ? adapter.installMotion?.(motion, active) : undefined
  }
  function applySettings() {
    if (!settings) return
    const current = settings.getSnapshot()
    const css = variableSheet(current)
    if (variables.textContent !== css) variables.textContent = css
    if (motion?.preset !== current.motion?.preset) {
      motion = current.motion
      animate()
    }
  }
  function update(changed: Iterable<Sheet>) {
    const owners = new Set(Array.from(ctx.modules.activeRecords(), (record) => record.ownerId))
    for (const sheet of changed) match(sheet, owners)
    const css = adapter.styles
      .filter(({ requires }) => requires.every((name) => matched.has(name)))
      .map((entry) => (entry.withoutDialog !== undefined && !matched.has('Modal.footer') ? entry.withoutDialog : entry.css))
      .join('\n')
    if (adapter.motion && adapter.installMotion) {
      const next = adapter.bindings!.filter(({ requires }) => requires.every((key) => matched.has(key)))
      if (active.length !== next.length || next.some((binding, i) => binding !== active[i])) {
        active = next
        animate()
      }
    }
    if (style.textContent === css) return
    style.textContent = css
    if (!css) style.remove()
    else if (!style.isConnected) document.head.append(style)
  }

  if (settings) {
    applySettings()
    document.head.append(variables)
  }
  const stop = settings?.subscribe(applySettings)
  update(adapter.sheets)

  const observer = new MutationObserver((records) => {
    const changed = new Set<Sheet>()
    function collect(node: Node, change?: MutationRecord) {
      if (!(node instanceof HTMLStyleElement) || node === style) return
      for (const ref of adapter.sheets) {
        // 两个属性可能在同一批变更中被替换，此时节点上已没有旧值。
        const wasOwner = change?.attributeName === 'data-plugin' && change.oldValue === ref.owner
        const wasPath = change?.attributeName === 'data-path' && change.oldValue === ref.file
        if (wasOwner || wasPath || (node.dataset.plugin === ref.owner && node.dataset.path === ref.file)) changed.add(ref)
      }
    }
    for (const record of records) {
      collect(record.target.parentNode instanceof HTMLStyleElement ? record.target.parentNode : record.target, record)
      for (const node of record.addedNodes) collect(node)
      for (const node of record.removedNodes) collect(node)
    }
    if (changed.size) update(changed)
  })
  if (adapter.sheets.length)
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['data-plugin', 'data-path'],
      attributeOldValue: true
    })
  return () => {
    observer.disconnect()
    stop?.()
    settings?.finish()
    variables.remove()
    release?.()
    style.remove()
  }
}

export function createSkinPlugin(name: string, adapter: Adapter, preferences?: (slots: Client['slots']) => SkinSettings) {
  return {
    inject: ['theme', 'modules', ...(preferences ? ['slots'] : [])],
    apply(ctx: Client, config?: { hostBuild?: { get(): unknown } }) {
      const initial = (globalThis as { __DSS_DSH_BUILD__?: unknown }).__DSS_DSH_BUILD__
      const current = config?.hostBuild?.get()
      if ((initial ?? current) !== adapter.hostKey || (current !== undefined && current !== adapter.hostKey)) return
      const settings = preferences?.(ctx.slots)
      if (Object.keys(adapter.overrides).length) ctx.effect(() => ctx.theme.overrideTokens(name, adapter.overrides))
      if (adapter.styles.length || adapter.motion || settings) ctx.effect(() => mountStyles(ctx, adapter, settings))
    }
  }
}
