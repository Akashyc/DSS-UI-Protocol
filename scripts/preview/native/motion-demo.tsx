import { AnimatedRows, Button, Input, Menu, Modal, SegmentedTabs, Switch, Toast } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import type { SkinMotion } from '../../../packages/ui/motion.ts'
import { dismissAt, replaceAt, type Timeline, type Trial } from './timeline.ts'
import { Frame } from './workspace.tsx'

export type DebugView = { timeline: Timeline; config: SkinMotion }
export type InstallSkin = (config?: SkinMotion, selection?: SkinMotion) => () => void
type Pose = { value: number; closing?: 'dismiss' | 'replace'; key: number }
const tabItems = ['文件', '变更', '历史'].map((label, value) => ({ label, value: String(value), id: `motion-tab-${value}`, panelId: `motion-panel-${value}` }))
const fileMenu = [
  { id: 'open', label: '打开文件' },
  { id: 'copy', label: '复制路径' },
  { id: 'pin', label: '固定到侧栏' }
]
const folderMenu = [
  { id: 'new', label: '新建文件夹' },
  { id: 'locate', label: '在目录中显示' }
]

function Demo({ pose, timeline }: { pose: Pose; timeline: Timeline }) {
  const { value, closing } = pose
  const choose = (next: number) => timeline.choose(next)
  const toggle = () => choose(value ? 0 : 1)
  const trigger = useRef<HTMLButtonElement>(null)
  const other = useRef<HTMLButtonElement>(null)
  const open = !!value
  switch (timeline.control) {
    case 'button':
      return (
        <div data-preview-pressed={open || undefined}>
          <Button variant="primary" onClick={toggle}>
            保存更改
          </Button>
        </div>
      )
    case 'input':
      return (
        <div data-preview-focus={open || undefined}>
          <Input aria-label="名称" placeholder="输入名称" onFocus={() => choose(1)} onBlur={() => choose(0)} />
        </div>
      )
    case 'switch':
      return <Switch label="启用" checked={open} onChange={toggle} />
    case 'tabs':
      return (
        <div className="stack">
          <SegmentedTabs items={[tabItems[0], tabItems[1], tabItems[2]]} value={String(value)} onChange={(v) => choose(Number(v))} label="工作区" />
          <div role="tabpanel" id={`motion-panel-${value}`} aria-labelledby={`motion-tab-${value}`}>
            {['index.ts', '2 处修改', '首次提交'][value]}
          </div>
        </div>
      )
    case 'menu':
      return (
        <div
          className="motion-anchors"
          onContextMenu={(event) => {
            event.preventDefault()
            choose(other.current?.contains(event.target as Node) ? 2 : 1)
          }}
        >
          <Button
            variant="outline"
            ref={trigger}
            aria-haspopup="menu"
            aria-expanded={value === 1 && !closing}
            onClick={() => choose(value === 1 && !closing ? 0 : 1)}
          >
            文件
          </Button>
          <Button
            variant="outline"
            ref={other}
            aria-haspopup="menu"
            aria-expanded={value === 2 && !closing}
            onClick={() => choose(value === 2 && !closing ? 0 : 2)}
          >
            文件夹
          </Button>
          <Menu
            key={value}
            anchor={null}
            anchorPoint={{ x: value === 1 ? 38 : 124, y: 125 }}
            portal
            open={open}
            contextual
            autoFocus={globalThis.document.hasFocus()}
            returnFocus={() => (value === 2 ? other.current : trigger.current)}
            exiting={closing}
            items={value === 2 ? folderMenu : fileMenu}
            onSelect={() => choose(0)}
            onClose={() => choose(0)}
          />
        </div>
      )
    case 'panel':
      return (
        <>
          <Button variant="outline" onClick={toggle}>
            打开面板
          </Button>
          <Modal
            open={open}
            title="保存更改"
            closeLabel="关闭"
            onClose={toggle}
            footer={
              <Button variant="primary" onClick={toggle}>
                确认
              </Button>
            }
          >
            当前设置
          </Modal>
        </>
      )
    case 'sidebar':
      return (
        <div className="motion-side">
          <Frame demo={{ open, toggle }} />
        </div>
      )
    case 'list':
      return (
        <div className="motion-list">
          <Button variant="outline" onClick={toggle}>
            {open ? '移除一行' : '添加一行'}
          </Button>
          <AnimatedRows className="list" ready resetKey="motion" rowKeys={open ? ['3', '1', '2'] : ['1', '2']}>
            {(open ? [3, 1, 2] : [1, 2]).map((i) => (
              <div data-row-key={i} key={i} className="line">
                分组 {i}
              </div>
            ))}
          </AnimatedRows>
        </div>
      )
    case 'toast':
      return (
        <>
          <Button variant="outline" onClick={toggle}>
            提示消息
          </Button>
          <Toast key={value} text="更改已保存" tone="success" holdMs={open ? 3600000 : 0} onDone={() => {}} />
        </>
      )
  }
}

/** 帧内仍挂载原生组件。只在调试时暂停本栏的短动画，由父页时钟推进。 */
export function MotionDemo({ debug, install }: { debug: DebugView; install: InstallSkin }) {
  const { timeline: clock, config } = debug
  const [pose, setPose] = useState<Pose>()
  const sceneKey = useRef(0)
  useLayoutEffect(() => {
    let trial: Trial | undefined
    let clear: (() => void) | undefined
    let closed = false
    let disposed = false
    let pending = false
    const show = (value: number, closing?: Pose['closing']) => {
      flushSync(() => setPose({ value, closing, key: sceneKey.current }))
      globalThis.document.body.getBoundingClientRect()
    }
    function sample({ from, to }: Trial, at: number) {
      const replacing = clock.control === 'menu' && from !== 0 && to !== 0
      if (!closed && clock.control === 'menu' && from && at >= (to ? replaceAt : dismissAt)) {
        closed = true
        show(to)
      }
      const time = at - (closed && replacing ? replaceAt : 0)
      for (const animation of globalThis.document.getAnimations()) {
        const end = animation.effect?.getComputedTiming().endTime
        if (typeof end !== 'number' || !Number.isFinite(end) || !end) continue
        const entered = clock.control === 'toast' && !to && animation instanceof globalThis.CSSAnimation && animation.animationName === 'dss-toast-in'
        if (entered || time >= end) animation.finish()
        else {
          animation.pause()
          animation.currentTime = time
        }
      }
    }
    async function sync() {
      if (disposed) return
      const next = clock.trial
      if (trial === next) {
        if (!pending) sample(next, clock.time)
        return
      }
      const reset = !trial || next.reset
      trial = next
      pending = true
      const steps: { trial: Trial; at?: number }[] = [{ trial: next }]
      if (reset) {
        // 后退或换参数时先重放被打断的动作，保留折返那一帧的实际位置和剩余行程。
        let first = next
        while (first.interrupted) {
          steps.push(first.interrupted)
          first = first.interrupted.trial
        }
        clear?.()
        clear = install(config)
        sceneKey.current++
        show(first.from)
        // 官方列表在容器收到首次输入后才对增删进行动画处理。
        if (clock.control === 'list')
          globalThis.document.querySelector('.motion-list .list')?.dispatchEvent(new globalThis.KeyboardEvent('keydown', { bubbles: true }))
        for (const animation of globalThis.document.getAnimations()) {
          if (animation.effect?.getComputedTiming().iterations === 1) animation.finish()
        }
      }
      // 每次渲染后让原生适配层先收到节点变化，再推进下一步。
      for (const { trial: step, at } of steps.reverse()) {
        await Promise.resolve()
        if (disposed || trial !== next) return
        closed = false
        if (clock.control === 'menu' && step.from) show(step.from, step.to ? 'replace' : 'dismiss')
        else show(step.to)
        await Promise.resolve()
        if (disposed || trial !== next) return
        sample(step, at ?? clock.time)
        if (at !== undefined) globalThis.document.body.getBoundingClientRect()
      }
      pending = false
    }
    const stop = clock.listen(sync)
    queueMicrotask(sync)
    return () => {
      disposed = true
      stop()
      clear?.()
    }
  }, [config, install, clock])
  return <main className="catalog sample-page motion-demo">{pose && <Demo key={pose.key} pose={pose} timeline={clock} />}</main>
}
