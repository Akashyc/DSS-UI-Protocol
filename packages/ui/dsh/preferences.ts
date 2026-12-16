import { createSkinSettings, validateSkinSettings, type SkinSettingsView } from '../settings.ts'
import type { SkinDefinition, SkinParameters } from '../style-contract.ts'
import { createSettingsPage } from './settings.tsx'

type Slots = {
  inject(name: string, register: () => unknown): unknown
  register(options: { name: string; id: string; label: () => string; order: number }, page: ReturnType<typeof createSettingsPage>): unknown
}

export function openPreferences(
  slots: Slots,
  id: string,
  name: string,
  config: Pick<SkinDefinition, 'motion' | 'drawing'> & { settings: SkinParameters },
  view?: SkinSettingsView
) {
  const key = `dss.skin.${id}`
  function read() {
    const raw = globalThis.localStorage.getItem(key)
    if (!raw) return
    try {
      return JSON.parse(raw)
    } catch {
      // 损坏的记录按未设置处理。
      return
    }
  }
  let saved: unknown
  try {
    saved = read()
  } catch {
    // 启用时允许存储不可用。保存时若不能读取最新值，保留原记录并提示失败。
  }
  const store = createSkinSettings(config, saved, (values, changed) => {
    // 旧页面保存标题时不能把其他页面刚选的颜色写回旧值。恢复默认时 changed 包含全部键。
    const next = { ...validateSkinSettings(config.settings, read()) }
    for (const id of changed) next[id] = values[id]
    globalThis.localStorage.setItem(key, JSON.stringify(next))
  })
  const page = createSettingsPage(name, config.settings, store, view)
  slots.inject('settings.section', () => slots.register({ name: 'settings.section', id, label: () => name, order: 80 }, page))
  return store
}
