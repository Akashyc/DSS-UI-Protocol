import type { ComponentType, ReactNode } from 'react'

import { contrast } from './color.ts'
import type { MotionPreset, SkinMotion } from './motion.ts'
import { isSkinValue, skinVariable, type SkinDefinition, type SkinParameter, type SkinParameters, type SkinValues } from './style-contract.ts'

type Config = Pick<SkinDefinition, 'settings' | 'motion' | 'drawing'>

/** 只接收作者开放的键。旧版多出的选项不带入新皮肤，缺项和失效值逐项回到默认。 */
export function validateSkinSettings(fields: SkinParameters = {}, input?: unknown): SkinValues {
  const saved = input && typeof input === 'object' && !Array.isArray(input) ? (input as Record<string, unknown>) : {}
  return Object.freeze(
    Object.fromEntries(
      Object.entries(fields).map(([key, field]) => {
        const value = Object.hasOwn(saved, key) ? saved[key] : undefined
        return [key, isSkinValue(field, value) ? value : field.default]
      })
    )
  )
}

/** 返回可作用于任意容器的变量和动效。读取选择、挂载和持久化由调用方决定。 */
export function applySkinSettings({ settings = {}, motion, drawing }: Config, input?: unknown) {
  const values = validateSkinSettings(settings, input)
  const variables: Record<string, string> = {}
  let enabled = true
  let preset = motion?.preset
  let title: string | undefined
  for (const [key, field] of Object.entries(settings)) {
    const value = values[key]
    if (field.type === 'palette' || field.type === 'color') {
      const dark = field.type === 'palette' ? field.options.find((option) => option.value === value)?.dark : value === field.default ? field.dark : undefined
      variables[skinVariable(key)] = String(value)
      variables[skinVariable(key, 'dark')] = dark ?? String(value)
      // 作者可指定默认前景色。改用任意主题色后，选黑白中对比度更高的一种。
      if (field.type === 'color') {
        const ink = String(value)
        variables[skinVariable(key, 'on')] = ink === field.default ? 'initial' : contrast(ink, '#ffffff') >= contrast(ink, '#000000') ? '#ffffff' : '#000000'
      }
    } else if (field.type === 'range') variables[skinVariable(key)] = `${value}%`
    else if (field.bind === 'motion.enabled') enabled = value === true
    else if (field.bind === 'motion.preset') preset = value as MotionPreset
    else if (field.bind === 'title') title = String(value)
  }
  const effective: SkinMotion | undefined = motion && preset ? { ...motion, preset: enabled ? preset : 'instant' } : undefined
  return { values, variables: Object.freeze(variables), motion: effective, title, ...(drawing?.colors && { colors: drawing.colors(values) }) }
}

export type SkinAppearance = ReturnType<typeof applySkinSettings>
export function variableSheet({ variables, colors }: SkinAppearance) {
  return `:root{${Object.entries(variables)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')}}${colors ?? ''}`
}

type Save = (values: SkinValues, changed: readonly string[]) => void | Promise<void>

/** 拖动中的值只用于显示。完整快照依次写入，等待期间只保留最后一次确认的选择。 */
export function createSkinSettings(config: Config, initial?: unknown, save?: Save) {
  const fields = config.settings ?? {}
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((fn) => fn())
  let snapshot = { ...applySkinSettings(config, initial), unsaved: [] as readonly string[] }
  let saved = snapshot.values
  let committed = saved
  let writing = false
  let replaceAll = false

  function persist() {
    if (!save || writing) return
    writing = true
    const batch = committed
    const changed = Object.keys(fields).filter((key) => replaceAll || batch[key] !== saved[key])
    function complete(ok: boolean) {
      writing = false
      if (ok) saved = batch
      if (batch !== committed) {
        persist()
        return
      }
      if (ok) replaceAll = false
      const unsaved = ok ? [] : changed.filter((key) => batch[key] !== saved[key])
      if (unsaved.length || snapshot.unsaved.length) {
        snapshot = { ...snapshot, unsaved }
        notify()
      }
    }
    try {
      const result = save(batch, changed)
      if (result)
        void result.then(
          () => complete(true),
          () => complete(false)
        )
      else complete(true)
    } catch {
      complete(false)
    }
  }

  function finish(key?: string) {
    if (key !== undefined && !Object.hasOwn(fields, key)) return
    const values = snapshot.values
    if (key === undefined ? Object.keys(fields).every((k) => committed[k] === values[k]) : committed[key] === values[key]) {
      if (key === undefined ? snapshot.unsaved.length : snapshot.unsaved.includes(key)) persist()
      return
    }
    committed = key === undefined ? values : Object.freeze({ ...committed, [key]: values[key] })
    persist()
  }
  function change(key: string, value: unknown) {
    if (!Object.hasOwn(fields, key) || !isSkinValue(fields[key], value)) return false
    if (snapshot.values[key] !== value) {
      snapshot = { ...applySkinSettings(config, { ...snapshot.values, [key]: value }), unsaved: snapshot.unsaved }
      notify()
    }
    if (['palette', 'switch', 'select'].includes(fields[key].type)) finish(key)
    return true
  }
  function reset() {
    snapshot = { ...applySkinSettings(config), unsaved: snapshot.unsaved }
    committed = snapshot.values
    replaceAll = true
    notify()
    persist()
  }
  return {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    change,
    finish,
    reset
  }
}

export type SkinSettings = ReturnType<typeof createSkinSettings>
export type SkinFieldProps = {
  /** 局部控件可以在原生输入旁补充操作，沿用原来的连续预览和保存时机。 */
  children?: ReactNode
  field: SkinParameter
  value: SkinValues[string]
  change: (value: unknown) => boolean
  finish: () => void
}
export type SkinPageProps = Pick<SkinSettings, 'change' | 'finish' | 'reset'> & {
  fields: SkinParameters
  values: SkinValues
  title: string
}
export type SkinSettingsView = {
  controls?: Record<string, ComponentType<SkinFieldProps>>
  Page?: ComponentType<SkinPageProps>
}
