import { useLayoutEffect, useMemo, useState, type SyntheticEvent } from 'react'

import { comparisonDocument } from '../specimen-page.ts'
import type { Scene } from './client.tsx'
import { createSceneState, type SceneState } from './sample-state.ts'

import './comparison.css'

type View = { scene: Scene; state: SceneState }
export type PaneWindow = Window & { showScene?: (view: View, skinned: boolean) => void }
const tones = { default: '默认', jade: '青色', sand: '暖色' }
export type Tone = keyof typeof tones

/** 两栏各启动一次。切换场景时卸载旧实例，切换明暗和底色时保留交互状态。 */
export function Comparison({ scene, dark, tone, setTone }: { scene: Scene; dark: boolean; tone: Tone; setTone: (tone: Tone) => void }) {
  const { group, name } = scene
  const view = useMemo(() => ({ scene: { group, name }, state: createSceneState() }), [group, name])
  const [panes] = useState(() => new Map<PaneWindow, boolean>())
  const [srcDoc] = useState(() => comparisonDocument(globalThis.document))
  useLayoutEffect(() => {
    view.state.write('dark', dark)
    view.state.write('tone', tone)
  }, [dark, tone, view])
  useLayoutEffect(() => {
    for (const [frame, skinned] of panes) frame.showScene?.(view, skinned)
    return () => view.state.dispose()
  }, [view, panes])

  function connect(event: SyntheticEvent<HTMLIFrameElement>, skinned: boolean) {
    const frame = event.currentTarget.contentWindow as PaneWindow
    panes.set(frame, skinned)
    frame.showScene?.(view, skinned)
    // 仅对齐文档滚动位置，菜单和弹窗内的滚动由本栏处理。
    frame.onscroll = () => {
      for (const other of panes.keys()) {
        if (other !== frame && other.scrollY !== frame.scrollY) other.scrollTo(0, frame.scrollY)
      }
    }
  }
  return (
    <main className="comparison" aria-label={scene.name}>
      <section>
        <header>
          <h2>DSH 原生</h2>
        </header>
        <iframe title="DSH 原生" srcDoc={srcDoc} onLoad={(event) => connect(event, false)} />
      </section>
      <section>
        <header>
          <h2>{process.env.DSS_PREVIEW_NAME}</h2>
          <div role="group" aria-label="换肤栏底色" className="preview-tones">
            底色
            {Object.entries(tones).map(([key, label]) => (
              <button
                key={key}
                type="button"
                data-tone={key}
                aria-label={label}
                title={label}
                aria-pressed={tone === key}
                onClick={() => setTone(key as Tone)}
              />
            ))}
          </div>
        </header>
        <iframe title={process.env.DSS_PREVIEW_NAME} srcDoc={srcDoc} onLoad={(event) => connect(event, true)} />
      </section>
    </main>
  )
}

/** 官方菜单检测到 inert 属性就会关闭。只在同步期间用 CSS 阻止另一栏自动聚焦。 */
export function keepLocalFocus(state: SceneState) {
  const { document } = globalThis
  let frame = 0
  function guard() {
    if (document.hasFocus() || frame) return
    document.body.style.setProperty('interactivity', 'inert')
    frame = globalThis.requestAnimationFrame(() => {
      frame = 0
      document.body.style.removeProperty('interactivity')
    })
  }
  guard()
  const unsubscribe = state.subscribe(guard)
  return () => {
    unsubscribe()
    globalThis.cancelAnimationFrame(frame)
    document.body.style.removeProperty('interactivity')
  }
}
