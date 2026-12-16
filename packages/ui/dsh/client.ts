import { classSelector, rematchClasses, selectorTokens, type SkinHost } from '../host-bindings.ts'
import { variableSheet, type SkinSettings } from '../settings.ts'
import type { prepareStyles } from './catalog.ts'
import { mountDrawing, type SkinDrawing } from './drawing.ts'
import type { openPreferences } from './preferences.ts'

type Styles = ReturnType<typeof prepareStyles>
type Sheet = Styles['sheets'][number] & { reference?: string; tokens?: { name: string; selectors: string[] }[] }
type Adapter = Omit<Styles, 'sheets'> & {
  hostKey: string
  sheets: Sheet[]
  draw?: SkinDrawing
  installMotion?: typeof import('./transitions.ts').installMotion
}
type Client = SkinHost & {
  slots: Parameters<typeof openPreferences>[0]
  effect(mount: () => () => void): unknown
}

function* selectors(rules: CSSRuleList, scope = ''): Generator<{ selector: string; scope: string }> {
  for (const rule of rules) {
    if (rule instanceof CSSStyleRule) yield { selector: rule.selectorText, scope }
    else if (rule instanceof CSSGroupingRule) yield* selectors(rule.cssRules, scope + rule.cssText.split('{', 1)[0])
  }
}

/** DSH 在 head 中按包和路径维护样式表。只检查发生变化的表，控件增删和状态交给 CSS。 */
export function mountStyles(ctx: SkinHost, name: string, adapter: Adapter, upgraded: boolean, settings?: SkinSettings) {
  const style = document.createElement('style')
  const matched = new Set<string>()
  const replacements = new Map<string, string>()
  const candidates = new Map<string, { selector: string; current: string }>()
  let undoTheme: (() => void) | undefined
  let applied = ''
  let drawingKey = ''
  let unmountDrawing: (() => void) | undefined
  let release: (() => void) | undefined
  let active: NonNullable<Styles['bindings']> = []

  function match({ name, owner, file, classes, reference, tokens }: Sheet, owners: Set<string>) {
    const sheets = document.head.querySelectorAll<HTMLStyleElement>(`style[data-plugin="${owner}"][data-path="${file}"]`)
    const sheet = sheets.length === 1 && owners.has(owner) ? sheets[0].sheet : null
    if (tokens) {
      for (const token of tokens) {
        if (
          !upgraded ||
          (sheet &&
            !sheet.disabled &&
            token.selectors.every((selector) => {
              const rules = Array.from(sheet.cssRules).filter(
                (rule) => rule instanceof CSSStyleRule && rule.selectorText === selector && rule.style.getPropertyValue(token.name)
              )
              return rules.length === 1
            }))
        )
          matched.add(token.name)
        else matched.delete(token.name)
      }
      return
    }
    let rematch: ReturnType<typeof rematchClasses> | undefined
    const exact = new Set<string>()
    if (sheet && !sheet.disabled) {
      const rules = selectors(sheet.cssRules)
      if (upgraded && reference) {
        const original = new CSSStyleSheet()
        original.replaceSync(reference)
        rematch = rematchClasses(selectors(original.cssRules), rules)
      } else if (!upgraded) {
        for (const { selector } of rules) {
          exact.add(selector)
          for (const [token] of selector.matchAll(selectorTokens)) if (token.startsWith('.')) exact.add(token)
        }
      }
    }
    const inactive = !sheets.length && !owners.has(owner)
    for (const { key, value, exclusion } of classes) {
      const id = `${name}.${key}`
      const selector = classSelector(value)
      if (upgraded) {
        // 未启用的可选模块没有对应节点。用空匹配保留排除位置，模块加载后再核对实际类名。
        const current = inactive && exclusion ? ':not(*)' : rematch?.(key, value)
        matched.delete(id)
        if (current) candidates.set(id, { selector, current })
        else candidates.delete(id)
        continue
      }
      const primary = id === 'Button.primary' || id === 'ModelsSection.primaryButton'
      // 只有尚未激活的模块可以缺表。已激活的模块须验证实际的排除类。
      if ((inactive && exclusion) || (exact.has(selector) && (!primary || exact.has(`${selector}:hover:not(:disabled)`)))) matched.add(id)
      else matched.delete(id)
    }
  }

  // 只替换适配器生成的完整类名，避免 .foo 误改 .foobar。样式和动效使用同一份结果。
  function bind(text: string) {
    return replacements.size ? text.replace(/\.(?:[\w-]|\\[\da-f]{1,6} ?)+/giu, (selector) => replacements.get(selector) ?? selector) : text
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
    if (upgraded) {
      // 不同模块也不能把同一编译类认作两个部位。
      const counts = new Map<string, number>()
      for (const { current } of candidates.values()) counts.set(current, (counts.get(current) ?? 0) + 1)
      replacements.clear()
      for (const [id, { selector, current }] of candidates) {
        if (current !== ':not(*)' && counts.get(current) !== 1) {
          matched.delete(id)
          continue
        }
        matched.add(id)
        if (current !== selector) replacements.set(selector, current)
      }
    }
    const overrides = Object.entries(adapter.overrides).filter(([token]) => matched.has(token))
    const enabled = overrides.map(([token]) => token).join(',')
    if (enabled !== applied) {
      undoTheme?.()
      undoTheme = enabled ? ctx.theme.overrideTokens(name, Object.fromEntries(overrides)) : undefined
      applied = enabled
    }
    const available = ({ requires }: { requires: string[] }) => requires.every((id) => matched.has(id))
    const css = adapter.styles
      .map((entry) => bind(available(entry) ? entry.css : (entry.fallbacks?.find(available)?.css ?? '')))
      .join('\n')
      .replace(/(--dsw-[\w-]+):[^;{}]*;/gu, (declaration, token) => (matched.has(token) ? declaration : ''))
    if (adapter.motion && adapter.installMotion) {
      const next = adapter.bindings!.filter(available).map((binding) => (upgraded ? { ...binding, selector: bind(binding.selector) } : binding))
      if (active.length !== next.length || next.some(({ slot, selector }, i) => slot !== active[i].slot || selector !== active[i].selector)) {
        active = next
        animate()
      }
    }
    if (style.textContent !== css) {
      style.textContent = css
      if (!css) style.remove()
      else if (!style.isConnected) document.head.append(style)
    }
    const { draw, drawing } = adapter
    if (draw && drawing) {
      const selectors = new Map<string, string>()
      for (const sheet of adapter.sheets)
        for (const { key, value } of sheet.classes) {
          const id = `${sheet.name}.${key}`
          if (matched.has(id)) selectors.set(id, upgraded ? candidates.get(id)!.current : classSelector(value))
        }
      // 颜色由设置订阅更新。只有已核实的局部名或词元发生变化时才换绘制层。
      const next = JSON.stringify([drawing.parts.map((id) => selectors.get(id)), drawing.tokens.filter((name) => matched.has(name))])
      if (next !== drawingKey) {
        unmountDrawing?.()
        unmountDrawing = undefined
        drawingKey = ''
        unmountDrawing = mountDrawing(
          draw,
          drawing,
          (id) => selectors.get(id),
          (name) => matched.has(name)
        )
        drawingKey = next
      }
    }
  }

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

  let stop: (() => void) | undefined
  function dispose() {
    observer.disconnect()
    stop?.()
    variables.remove()
    style.remove()
    try {
      unmountDrawing?.()
    } finally {
      release?.()
      undoTheme?.()
    }
  }
  try {
    if (settings) {
      applySettings()
      document.head.append(variables)
      stop = settings.subscribe(applySettings)
    }
    update(adapter.sheets)
    if (adapter.sheets.length)
      observer.observe(document.head, {
        childList: true,
        subtree: true,
        characterData: true,
        attributeFilter: ['data-plugin', 'data-path'],
        attributeOldValue: true
      })
  } catch (error) {
    dispose()
    throw error
  }
  return () => {
    dispose()
    settings?.finish()
  }
}

export function currentHostBuild(current?: unknown) {
  const initial = (globalThis as { __DSS_DSH_BUILD__?: unknown }).__DSS_DSH_BUILD__
  const key = initial === undefined ? current : initial
  if (typeof key === 'string' && /^[a-f0-9]{64}$/u.test(key) && (current === undefined || current === key)) return key
}

export function createSkinPlugin(name: string, adapter: Adapter, preferences?: (slots: Client['slots']) => SkinSettings) {
  return {
    inject: ['theme', 'modules', ...(preferences ? ['slots'] : [])],
    apply(ctx: Client, config?: { hostBuild?: { get(): unknown } }) {
      const key = currentHostBuild(config?.hostBuild?.get())
      if (!key) return
      const settings = preferences?.(ctx.slots)
      if (adapter.drawing || adapter.styles.length || adapter.motion || settings || Object.keys(adapter.overrides).length)
        ctx.effect(() => mountStyles(ctx, name, adapter, key !== adapter.hostKey, settings))
    }
  }
}
