import {
  Button,
  IconPlayOutlineRegular,
  IconPauseOutlineRegular,
  IconChevronLeftOutlineRegular,
  IconChevronRightOutlineRegular,
  IconRefreshOutlineRegular,
  IconDownloadOutlineRegular
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useLayoutEffect, useMemo, useState } from 'react'

import { motionEffects, motionPresets, resolveMotion, type MotionControl, type MotionPreset, type SkinMotion } from '../../../packages/ui/motion.ts'
import { Comparison } from './comparison.tsx'
import { Timeline, presetNames } from './timeline.ts'

import './motion-lab.css'

const controls = {
  tabs: '页签',
  menu: '菜单',
  panel: '弹窗与设置面板',
  sidebar: '侧栏',
  button: '按钮',
  input: '输入框',
  switch: '开关',
  list: '列表',
  toast: '提示消息'
}
const effects = {
  color: '颜色渐变',
  glow: '发光',
  press: '按压',
  bounce: '回弹',
  highlight: '聚焦高亮',
  line: '边线展开',
  slide: '滑动',
  spring: '弹性滑动',
  handoff: '交接',
  stretch: '伸缩',
  expand: '沿触发边展开',
  fade: '淡入淡出',
  scale: '缩放',
  float: '浮出',
  resize: '伸缩',
  move: '新增、移除与重排'
}

function Transport({ clock }: { clock: Timeline }) {
  const [, refresh] = useState(0)
  useLayoutEffect(() => clock.listen(() => refresh((n) => n + 1)), [clock])
  const frame = 1000 / 60
  const time = clock.time
  const { to } = clock.trial
  const play = clock.playing ? '暂停' : '播放'
  return (
    <div className="motion-transport">
      <div role="group" aria-label="播放控制">
        <button aria-label="重播" title="重播" onClick={() => clock.replay()}>
          <IconRefreshOutlineRegular size={17} />
        </button>
        <button aria-label="上一帧" title="上一帧" onClick={() => clock.seek(time - frame)}>
          <IconChevronLeftOutlineRegular size={17} />
        </button>
        <button className="play-key" aria-label={play} title={play} onClick={() => (clock.playing ? clock.seek(time) : clock.play())}>
          {clock.playing ? <IconPauseOutlineRegular size={16} /> : <IconPlayOutlineRegular size={16} />}
        </button>
        <button aria-label="下一帧" title="下一帧" onClick={() => clock.seek(time + frame)}>
          <IconChevronRightOutlineRegular size={17} />
        </button>
      </div>
      <input
        aria-label="时间轴"
        type="range"
        min={0}
        max={clock.duration}
        step="any"
        value={time}
        onChange={(event) => clock.seek(event.currentTarget.valueAsNumber)}
      />
      <output>
        {Math.round(time)} / {Math.round(clock.duration)} ms
      </output>
      <select
        aria-label="播放速度"
        value={clock.speed}
        onChange={(event) => {
          clock.speed = Number(event.target.value)
          refresh((n) => n + 1)
        }}
      >
        <option value="1">1×</option>
        <option value="0.5">0.5×</option>
        <option value="0.25">0.25×</option>
        <option value="0.1">0.1×</option>
      </select>
      {clock.control === 'menu' ? (
        <div role="group" aria-label="菜单操作">
          <button onClick={() => clock.choose(to ? 0 : clock.trial.from || 1)}>{to ? '收起' : '重开'}</button>
          <button onClick={() => clock.choose((to || clock.trial.from) === 1 ? 2 : 1)}>替换</button>
        </div>
      ) : (
        <button onClick={() => clock.choose(to ? 0 : 1)}>{to ? '返回' : '触发'}</button>
      )}
    </div>
  )
}

function download(motion: SkinMotion) {
  const link = globalThis.document.createElement('a')
  link.href = URL.createObjectURL(new Blob([`${JSON.stringify({ motion }, null, 2)}\n`], { type: 'application/json' }))
  link.download = 'motion.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 0)
}

export function MotionLab({ current, dark }: { current: SkinMotion; dark: boolean }) {
  const [control, select] = useState<MotionControl>('tabs')
  const [draft, setDraft] = useState(current)
  const [exit, setExit] = useState(false)
  const clock = useMemo(() => new Timeline(control, current, current), [control, current])
  useLayoutEffect(() => {
    clock.adjust(draft)
  }, [clock, draft])
  useLayoutEffect(() => {
    const stop = clock.listen(() => setExit(clock.trial.to === 0))
    clock.replay()
    return () => {
      stop()
      clock.stop()
    }
  }, [clock])
  const data = resolveMotion(draft, control, exit)
  function change(key: 'ease' | 'duration' | 'effect', value: string | number | number[]) {
    const field = exit ? ({ ease: 'exitEase', duration: 'exitDuration', effect: 'exitEffect' } as const)[key] : key
    setDraft({ ...draft, overrides: { ...draft.overrides, [control]: { ...(draft.overrides?.[control] || {}), [field]: value } } })
  }
  function direction(out: boolean) {
    const to = out ? 0 : 1
    if (clock.trial.to !== to) clock.choose(to)
    else clock.replay()
  }
  const disabled = draft.preset === 'instant'
  return (
    <div className="motion-lab">
      <aside aria-label="调整方案">
        <label>
          组件
          <select value={control} onChange={(event) => select(event.target.value as MotionControl)}>
            {Object.entries(controls).map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          预设
          <select value={draft.preset} onChange={(event) => setDraft({ ...draft, preset: event.target.value as MotionPreset })}>
            {motionPresets.map((id) => (
              <option key={id} value={id}>
                {presetNames[id]}
              </option>
            ))}
          </select>
        </label>
        <div className="motion-steps" role="group" aria-label="动作方向">
          <button aria-pressed={!exit} onClick={() => direction(false)}>
            进入
          </button>
          <button aria-pressed={exit} onClick={() => direction(true)}>
            退出
          </button>
        </div>
        <label>
          效果
          <select disabled={disabled} value={data.effect} onChange={(event) => change('effect', event.target.value)}>
            {motionEffects[control].map((effect) => (
              <option key={effect} value={effect}>
                {effects[effect]}
              </option>
            ))}
          </select>
        </label>
        <label>
          时长（毫秒）
          <input
            type="number"
            disabled={disabled}
            min="0"
            value={data.duration}
            onChange={(event) => {
              const ms = event.target.valueAsNumber
              if (Number.isFinite(ms) && ms >= 0) change('duration', ms)
            }}
          />
        </label>
        <fieldset disabled={disabled}>
          <legend>缓动曲线</legend>
          {data.ease.map((value, i) => (
            <label key={i}>
              {['X₁', 'Y₁', 'X₂', 'Y₂'][i]}
              <input
                type="number"
                step="0.01"
                min={i % 2 ? undefined : 0}
                max={i % 2 ? undefined : 1}
                value={value}
                onChange={(event) => {
                  const number = event.target.valueAsNumber
                  if (Number.isFinite(number) && (i % 2 || (number >= 0 && number <= 1)))
                    change(
                      'ease',
                      data.ease.map((v, j) => (j === i ? number : v))
                    )
                }}
              />
            </label>
          ))}
        </fieldset>
        <div className="motion-actions">
          <Button variant="ghost" onClick={() => setDraft(current)}>
            重置
          </Button>
          <Button variant="primary" icon={<IconDownloadOutlineRegular size={14} />} onClick={() => download(draft)}>
            导出
          </Button>
        </div>
      </aside>
      <div className="catalog-panel">
        <Comparison scene={{ group: '基础控件', name: controls[control] }} dark={dark} debug={{ timeline: clock, current, draft, exit }} />
      </div>
      <Transport clock={clock} />
    </div>
  )
}
