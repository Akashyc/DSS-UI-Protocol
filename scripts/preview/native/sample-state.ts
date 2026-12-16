import { DockController } from '@deepseek-ai/dsh-client-ui-dockkit/src/client/engine/controller.ts'
import type { MenuEntry } from '@deepseek-ai/dsh-client-ui-primitives/client'
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type Dispatch,
  type RefObject,
  type SetStateAction
} from 'react'

export function createDock() {
  return new DockController({
    makeInitialTab: (id) => ({ id, title: 'README.md', contentId: id, kind: 'document' }),
    makePaneTab: (id) => ({ id, title: '新建标签', contentId: id, kind: 'document' })
  })
}

/** 父页持有本场景的数据和官方停靠布局。编辑器和 DOM 引用留在各自的窗口。 */
export function createSceneState() {
  const values = new Map<string, unknown>()
  const listeners = new Set<() => void>()
  let dock: DockController | undefined
  let stopDock: (() => void) | undefined
  function notify() {
    for (const listener of listeners) listener()
  }
  return {
    getDock() {
      if (!dock) {
        dock = createDock()
        stopDock = dock.subscribe(notify)
      }
      return dock
    },
    read<T>(key: string, initial: T): T {
      return values.has(key) ? (values.get(key) as T) : initial
    },
    write(key: string, value: unknown) {
      if (values.has(key) && Object.is(values.get(key), value)) return
      values.set(key, structuredClone(value))
      notify()
    },
    subscribe(notify: () => void) {
      listeners.add(notify)
      return () => listeners.delete(notify)
    },
    dispose() {
      stopDock?.()
      listeners.clear()
      values.clear()
    }
  }
}
export type SceneState = ReturnType<typeof createSceneState>
export const SceneContext = createContext<SceneState | null>(null)
export const SampleScope = createContext('')
const standalone = () => () => {}

/** 只在控件回调写入时通知两栏。渲染同步值不会再次上报。 */
export function useSampleState<T>(name: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const store = useContext(SceneContext)
  const key = useContext(SampleScope) + name
  const [local, setLocal] = useState(initial)
  const value = useSyncExternalStore(store?.subscribe ?? standalone, () => (store ? store.read(key, local) : local))
  const update = useCallback(
    (next: SetStateAction<T>) => {
      if (!store) return setLocal(next)
      const previous = store.read(key, local)
      const result = typeof next === 'function' ? (next as (value: T) => T)(previous) : next
      if (!Object.is(previous, result)) store.write(key, result)
    },
    [key, local, store]
  )
  return [value, store ? update : setLocal]
}

export function useTextField(name: string, initial = '') {
  const [value, setValue] = useSampleState(name, initial)
  return { value, onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValue(event.target.value) }
}

/** JSON 树按路径定位复制菜单。两栏保留各自的悬停、按钮引用和剪贴板回调。 */
export function useCopyMenu<T extends { id: string; menuOpen: boolean }>(
  create: () => {
    get: () => T | undefined
    set: (value: T | undefined) => void
    subscribe: (id: string, notify: () => void) => () => void
  }
) {
  const [local] = useState(create)
  const [menu, select] = useSampleState<T | undefined>('json.copyMenu', undefined)
  useLayoutEffect(() => {
    const current = local.get()
    if (menu ? !current?.menuOpen || current.id !== menu.id : current?.menuOpen) local.set(menu)
  }, [local, menu])
  return useMemo(
    () =>
      [
        {
          ...local,
          set(value: T | undefined) {
            local.set(value)
            select(value?.menuOpen ? value : undefined)
          }
        }
      ] as const,
    [local, select]
  )
}

type Submenu = { id: string; activated: boolean }
type Expanded = (Submenu & { trigger: HTMLButtonElement }) | null

/** 子菜单只共享选项和展开方式。定位与返回焦点要用本栏菜单里的触发器。 */
export function useSubmenuState({
  items,
  footer,
  listRef
}: {
  items: readonly MenuEntry[]
  footer?: readonly MenuEntry[]
  listRef: RefObject<HTMLDivElement | null>
}) {
  const ids = [...items, ...(footer ?? [])].filter((item) => 'submenu' in item && item.submenu?.length).map((item) => item.id)
  const [value, set] = useSampleState<Submenu | null>(`submenu.${JSON.stringify(ids)}`, null)
  const trigger = value && listRef.current?.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="menu"]')[ids.indexOf(value.id)]
  const current = value && trigger ? { ...value, trigger } : null
  function change(action: SetStateAction<Expanded>) {
    const next = typeof action === 'function' ? action(current) : action
    if (next !== current) set(next && { id: next.id, activated: next.activated })
  }
  return [current, change] as const
}
