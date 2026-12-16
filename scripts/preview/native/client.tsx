import { IconLayersOutlineRegular, SegmentedTabs, Switch, type SegmentedTab } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { FONT_SIZE_SPECS } from '@deepseek-ai/dsh-client-ui-theme/src/theme-settings.ts'
import { useInsertionEffect, useLayoutEffect, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

import type { SkinMotion } from '../../../packages/ui/motion.ts'
import { basePages, Visuals } from './basics.tsx'
import { Comparison, keepLocalFocus, type PaneWindow, type Tone } from './comparison.tsx'
import { ComposerViews } from './composer.tsx'
import { Execution } from './execution.tsx'
import { MotionDemo, type DebugView, type InstallSkin } from './motion-demo.tsx'
import { MotionLab } from './motion-lab.tsx'
import { Dedicated } from './pickers.tsx'
import { SceneContext, useSampleState, type SceneState } from './sample-state.ts'
import { scenePages } from './scenes.tsx'
import { Shell, Delivery } from './workspace.tsx'

import './page.css'

const groups = {
  全局视觉: { 全局视觉: Visuals },
  基础控件: basePages,
  特殊组件: { 应用外壳: Shell, 会话输入: ComposerViews, 对话与执行: Execution, 文件与交付: Delivery, 专用控件: Dedicated },
  组合场景: scenePages
}
type Group = keyof typeof groups
export type Scene = { group: Group; name: string }
const tab = (value: Group): SegmentedTab<Group> => ({ value, label: value, id: `tab-${value}`, panelId: `panel-${value}` })
const tabs = [tab('全局视觉'), tab('基础控件'), tab('特殊组件'), tab('组合场景')] as const

// 在布局阶段之前更新主题，让终端等视图直接读取本次颜色。
function useTheme(dark: boolean) {
  useInsertionEffect(() => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])
}

function Pane({ scene, state, skin, debug }: { scene: Scene; state: SceneState; skin?: InstallSkin; debug?: DebugView }) {
  const [dark] = useSampleState('dark', false)
  const [tone] = useSampleState<Tone>('tone', 'default')
  useTheme(dark)
  useInsertionEffect(() => keepLocalFocus(state), [state])
  useInsertionEffect(() => (debug ? undefined : skin?.()), [skin, !!debug])
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  useInsertionEffect(() => {
    if (debug || !skin || tone === 'default') return
    document.body.dataset.tone = tone
    return () => {
      delete document.body.dataset.tone
    }
  }, [skin, tone, !!debug])
  if (debug && skin) return <MotionDemo debug={debug} install={skin} />
  const pages: Record<string, ComponentType> = groups[scene.group]
  const Page = pages[scene.name]
  return (
    <main className="catalog sample-page" aria-label={scene.name}>
      <Page />
    </main>
  )
}

function NativePage({ config }: { config?: SkinMotion }) {
  const compare = !!config
  const [debug, setDebug] = useState(false)
  const [dark, setDark] = useState(false)
  const [tone, setTone] = useState<Tone>('default')
  const [group, setGroup] = useState<Group>('基础控件')
  const [index, setIndex] = useState(0)
  const pages: Record<string, ComponentType> = groups[group]
  const keys = Object.keys(pages)
  const name = keys[index]
  const Page = pages[name]

  useTheme(dark)

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [name])
  return (
    <div className={compare ? 'catalog compare-catalog' : 'catalog'}>
      <header className="catalog-bar">
        <h1>
          <IconLayersOutlineRegular size={23} />
          {debug ? '动效调试' : compare ? '组件对照' : process.env.DSS_PREVIEW_NAME}
        </h1>
        {!debug && (
          <SegmentedTabs
            items={tabs}
            value={group}
            label="预览目录"
            className="catalog-tabs"
            size="sm"
            onChange={(value) => {
              if (group !== value) {
                setGroup(value)
                setIndex(0)
              }
            }}
          />
        )}
        <div className="mode">
          {compare && (
            <button type="button" className="motion-entry" aria-pressed={debug} onClick={() => setDebug(!debug)}>
              {debug ? '返回组件' : '动效调试'}
            </button>
          )}
          深色
          <Switch label="深色" checked={dark} onChange={setDark} />
        </div>
      </header>
      {debug && config ? (
        <MotionLab current={config} dark={dark} />
      ) : (
        <div className="catalog-panel" role="tabpanel" id={`panel-${group}`} aria-labelledby={`tab-${group}`}>
          {keys.length > 1 && (
            <nav key={group} aria-label={group}>
              {keys.map((label, i) => (
                <button type="button" key={label} aria-current={index === i ? 'page' : undefined} onClick={() => setIndex(i)}>
                  {label}
                </button>
              ))}
            </nav>
          )}
          {compare ? (
            <Comparison scene={{ group, name }} dark={dark} tone={tone} setTone={setTone} />
          ) : (
            <main key={name}>
              <h2>{name}</h2>
              <Page />
            </main>
          )}
        </div>
      )}
    </div>
  )
}

type ThemeHost = {
  effect: (start: () => () => void) => void
  on: () => void
}

/** 官方主题只需随文档安装和释放。切换明暗时使用同一套默认图标。 */
export function mount(install: (host: ThemeHost) => void, installSkin?: InstallSkin, config?: SkinMotion) {
  const cleanups: Array<() => void> = []
  install({
    effect: (start) => cleanups.push(start()),
    on() {}
  })
  for (const { variable, default: size } of Object.values(FONT_SIZE_SPECS)) {
    document.body.style.setProperty(variable, `${size}px`)
  }
  const root = createRoot(document.getElementById('root')!)
  if (installSkin && document.documentElement.hasAttribute('data-preview-pane')) {
    const pane: PaneWindow = window
    pane.showScene = ({ scene, state, debug }, skinned) => {
      root.render(
        <SceneContext.Provider key={scene.name} value={state}>
          <Pane scene={scene} state={state} skin={skinned || debug ? installSkin : undefined} debug={debug} />
        </SceneContext.Provider>
      )
    }
  } else {
    root.render(<NativePage config={config} />)
  }
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    root.unmount()
    for (const cleanup of cleanups) cleanup()
  })
}
