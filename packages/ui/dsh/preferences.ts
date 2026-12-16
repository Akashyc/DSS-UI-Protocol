import { createSkinSettings, type SkinSettingsView } from '../settings.ts'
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
  config: Pick<SkinDefinition, 'motion'> & { settings: SkinParameters },
  view?: SkinSettingsView
) {
  const key = `dss.skin.${id}`
  let saved: unknown
  try {
    saved = JSON.parse(globalThis.localStorage.getItem(key) ?? 'null')
  } catch {
    // 本地存储不可用或记录损坏时仍允许启用，下一次写入的结果由设置页显示。
  }
  const store = createSkinSettings(config, saved, (values) => globalThis.localStorage.setItem(key, JSON.stringify(values)))
  const page = createSettingsPage(name, config.settings, store, view)
  slots.inject('settings.section', () => slots.register({ name: 'settings.section', id, label: () => name, order: 80 }, page))
  return store
}
