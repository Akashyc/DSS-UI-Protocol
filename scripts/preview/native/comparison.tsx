import { useCallback, useLayoutEffect, useMemo, useState, type SyntheticEvent } from 'react'

import type { SkinMotion } from '../../../packages/ui/motion.ts'
import type { SkinAppearance } from '../../../packages/ui/settings.ts'
import type { Scene } from './client.tsx'
import type { DebugView } from './motion-demo.tsx'
import { createSceneState, type SceneState } from './sample-state.ts'
import { presetNames } from './timeline.ts'

import './comparison.css'

/** 两栏从本页取同一份内联样式和脚本，避免把字体和组件在文件里存三遍。 */
function comparisonDocument(document: Document) {
  const style = document.getElementById('preview-style')!
  const script = document.getElementById('preview-script')!
  return `<!doctype html>
<html lang="zh-CN" data-platform="win32" data-preview-pane>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${style.outerHTML}</head>
<body><div id="root"></div>${script.outerHTML}</body>
</html>`
}

type View = { scene: Scene; state: SceneState; debug?: DebugView; appearance?: SkinAppearance }
type Debug = { timeline: DebugView['timeline']; current: SkinMotion; draft: SkinMotion; exit: boolean }
export type PaneWindow = Window & { showScene?: (view: View, skinned: boolean) => void }
const tones = { default: '默认', jade: '青色', sand: '暖色' }
export type Tone = keyof typeof tones

/** 两栏各启动一次。切换场景时卸载旧实例，切换明暗和底色时保留交互状态。 */
export function Comparison({
  scene,
  dark,
  tone,
  setTone,
  debug,
  appearance
}: {
  scene: Scene
  dark: boolean
  tone?: Tone
  setTone?: (tone: Tone) => void
  debug?: Debug
  appearance?: SkinAppearance
}) {
  const { group, name } = scene
  const caption = (skin: SkinMotion) =>
    debug && (
      <small>
        {presetNames[skin.preset]} · {debug.timeline.control === 'panel' && debug.exit ? '原生关闭' : `${debug.timeline.length(skin)} ms`}
      </small>
    )
  const view = useMemo(() => ({ scene: { group, name }, state: createSceneState() }), [group, name])
  const [panes] = useState(() => new Map<PaneWindow, boolean>())
  const [srcDoc] = useState(() => comparisonDocument(globalThis.document))
  useLayoutEffect(() => {
    view.state.write('dark', dark)
    view.state.write('tone', tone)
  }, [dark, tone, view])
  const display = useCallback(
    (frame: PaneWindow, skinned: boolean) => {
      const trial = debug && { timeline: debug.timeline, config: skinned ? debug.draft : debug.current }
      frame.showScene?.({ ...view, debug: trial, appearance: skinned ? appearance : undefined }, skinned)
    },
    [view, debug, appearance]
  )
  useLayoutEffect(() => {
    for (const [frame, skinned] of panes) display(frame, skinned)
  }, [panes, display])
  useLayoutEffect(() => () => view.state.dispose(), [view])

  function connect(event: SyntheticEvent<HTMLIFrameElement>, skinned: boolean) {
    const frame = event.currentTarget.contentWindow as PaneWindow
    panes.set(frame, skinned)
    display(frame, skinned)
    // 仅对齐文档滚动位置，菜单和弹窗内的滚动由本栏处理。
    frame.onscroll = () => {
      for (const other of panes.keys()) {
        if (other !== frame && other.scrollY !== frame.scrollY) other.scrollTo(0, frame.scrollY)
      }
    }
  }
  return (
    <main className={name === '完整会话' || name === '设置、账号、模型和连接器' ? 'comparison desktop' : 'comparison'} aria-label={name}>
      <section>
        <header>
          <h2>{debug ? '当前方案' : 'DSH 原生'}</h2>
          {debug && caption(debug.current)}
        </header>
        <iframe title={debug ? '当前方案' : 'DSH 原生'} srcDoc={srcDoc} onLoad={(event) => connect(event, false)} />
      </section>
      <section>
        <header>
          <h2>{debug ? '调整方案' : appearance?.title || process.env.DSS_PREVIEW_NAME}</h2>
          {debug && caption(debug.draft)}
          {setTone && (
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
          )}
        </header>
        <iframe title={debug ? '调整方案' : process.env.DSS_PREVIEW_NAME} srcDoc={srcDoc} onLoad={(event) => connect(event, true)} />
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
