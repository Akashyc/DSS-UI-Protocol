import { IconLayersOutlineRegular, SegmentedTabs, Switch, type SegmentedTab } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { FONT_SIZE_SPECS } from '@deepseek-ai/dsh-client-ui-theme/src/theme-settings.ts'
import { useInsertionEffect, useLayoutEffect, useState, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'

import { basePages, Visuals } from './basics.tsx'
import { ComposerViews } from './composer.tsx'
import { Execution } from './execution.tsx'
import { Dedicated } from './pickers.tsx'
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
const tab = (value: Group): SegmentedTab<Group> => ({ value, label: value, id: `tab-${value}`, panelId: `panel-${value}` })
const tabs = [tab('全局视觉'), tab('基础控件'), tab('特殊组件'), tab('组合场景')] as const

function NativePage() {
  const [dark, setDark] = useState(false)
  const [group, setGroup] = useState<Group>('基础控件')
  const [index, setIndex] = useState(0)
  const pages: Record<string, ComponentType> = groups[group]
  const keys = Object.keys(pages)
  const name = keys[index]
  const Page = pages[name]

  // 先更新主题，让终端等视图在本次布局阶段读到新的颜色。
  useInsertionEffect(() => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [name])
  return (
    <div className="catalog">
      <header className="catalog-bar">
        <h1>
          <IconLayersOutlineRegular size={23} />
          {process.env.DSS_PREVIEW_NAME}
        </h1>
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
        <div className="mode">
          深色
          <Switch label="深色" checked={dark} onChange={setDark} />
        </div>
      </header>
      <div className="catalog-panel" role="tabpanel" id={`panel-${group}`} aria-labelledby={`tab-${group}`} key={group}>
        {keys.length > 1 && (
          <nav aria-label={group}>
            {keys.map((label, i) => (
              <button type="button" key={label} aria-current={index === i ? 'page' : undefined} onClick={() => setIndex(i)}>
                {label}
              </button>
            ))}
          </nav>
        )}
        <main key={name}>
          <h2>{name}</h2>
          <Page />
        </main>
      </div>
    </div>
  )
}

type ThemeHost = {
  effect: (start: () => () => void) => void
  on: () => void
}

/** 官方主题只需随文档安装和释放。切换明暗时使用同一套默认图标。 */
export function mount(install: (host: ThemeHost) => void) {
  const cleanups: Array<() => void> = []
  install({
    effect: (start) => cleanups.push(start()),
    on() {}
  })
  for (const { variable, default: size } of Object.values(FONT_SIZE_SPECS)) {
    document.body.style.setProperty(variable, `${size}px`)
  }
  const root = createRoot(document.getElementById('root')!)
  root.render(<NativePage />)
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    root.unmount()
    for (const cleanup of cleanups) cleanup()
  })
}
