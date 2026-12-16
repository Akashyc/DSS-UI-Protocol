import { zh as common } from '@deepseek-ai/dsh-client-locale/src/locales/zh.ts'

const base: Record<string, string> = common
export const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160"><path fill="#bcd5ef" d="M0 0h300v160H0z"/><circle fill="#fff1c5" cx="210" cy="48" r="28"/><path fill="#7699bb" d="M0 160V95l72-44 108 89 73-57 47 38v39z"/><path fill="#284e76" d="M0 160v-37l49-28 81 35 74-29 96 52v7z"/></svg>')}`

/** 只把当前样例的快照交给视图选择器。 */
export function snapshot<T>(value: T) {
  return <R>(select: (data: T) => R) => select(value)
}

export function labels(zh: Record<string, string>) {
  return (key: string, args: Record<string, unknown> = {}) =>
    (zh[key] ?? base[key] ?? key).replace(/\{([\w.]+)\}/gu, (_, field: string) => String(args[field] ?? ''))
}

export function noop() {}
