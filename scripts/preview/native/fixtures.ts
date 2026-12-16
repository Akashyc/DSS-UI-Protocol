import { zh as common } from '@deepseek-ai/dsh-client-locale/src/locales/zh.ts'

const base: Record<string, string> = common

/** 只把当前样例的快照交给视图选择器。 */
export function snapshot<T>(value: T) {
  return <R>(select: (data: T) => R) => select(value)
}

export function labels(zh: Record<string, string>) {
  return (key: string, args: Record<string, unknown> = {}) =>
    (zh[key] ?? base[key] ?? key).replace(/\{([\w.]+)\}/gu, (_, field: string) => String(args[field] ?? ''))
}

export function noop() {}
