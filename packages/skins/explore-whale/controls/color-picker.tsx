import * as React from 'react'

import { accentText, contrast, hexToRgb, rgbToHex } from '../../../ui/color.ts'
import { parseExploreWhaleAccent, staticSurfaces } from '../explore-whale.ts'
import { whaleButtonProps } from '../whale-button.ts'
import { whaleInputProps } from '../whale-input.ts'

type Hsv = readonly [hue: number, saturation: number, value: number]
type Area = 'plane' | 'hue'
type Draft = { value: string; invalid?: string }
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const channels = ['R', 'G', 'B'] as const
const validChannel = (text: string) => /^\d{1,3}$/u.test(text) && Number(text) <= 255

function toHsv(hex: string, lastHue: number): Hsv {
  const [r, g, b] = hexToRgb(hex).map((channel) => channel / 255)
  const value = Math.max(r, g, b)
  const span = value - Math.min(r, g, b)
  if (!span) return [lastHue, 0, value]
  const sector = value === r ? (g - b) / span : value === g ? 2 + (b - r) / span : 4 + (r - g) / span
  return [(sector * 60 + 360) % 360, span / value, value]
}

function toHex([hue, saturation, value]: Hsv): string {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6
    return 255 * (value * (1 - saturation * Math.max(0, Math.min(k, 4 - k, 1))))
  }
  return rgbToHex([channel(5), channel(3), channel(1)]).toLowerCase()
}

function normalizeColor(text?: string) {
  if (text === undefined) return undefined
  const result = parseExploreWhaleAccent(text)
  return result.ok ? result.options.accent : undefined
}

const inputFrame = { className: 'dss-color-input', [whaleInputProps.field]: '' }
const inputProps = { type: 'text', spellCheck: false, autoComplete: 'off', [whaleInputProps.input]: '' }

export type WhaleColorPickerProps = {
  /** 当前选中的颜色。切换预设时可以独立保留最近一次接受的自定义色。 */
  value: string
  customValue?: string
  /** 首个有效预设用作默认色。 */
  presets: readonly { name: string; accent: string }[]
  dark: boolean
  onPreset: (value: string) => void
  /** 接收小写六位 HEX。返回 true 清除此笔草稿，返回 false 保留输入。 */
  onCustom: (value: string) => boolean | Promise<boolean>
  onInvalid?: (reason: string) => void
  /** 外部接管提醒时只通知一次。未接管时，提示随当前颜色与明暗模式一起更新。 */
  onLowContrast?: (reason: string) => void
}

/** 当前值和自定义值由调用方控制。拖动只在本地预览，释放指针时提交。 */
export function WhaleColorPicker({ value: selected, customValue, presets, dark, onPreset, onCustom, onInvalid, onLowContrast }: WhaleColorPickerProps) {
  const hintId = React.useId()
  const field = React.useRef<HTMLInputElement>(null)
  const composing = React.useRef(false)
  const gesture = React.useRef<{ pointer: number; hsv: Hsv }>()
  const [draft, setDraft] = React.useState<Draft | null>(null)
  const [channelDrafts, setChannelDrafts] = React.useState<Partial<Record<(typeof channels)[number], Draft>>>({})
  const reported = React.useRef(new WeakSet<Draft>())
  const [preview, setPreview] = React.useState<Hsv>()
  const [lastHue, setLastHue] = React.useState(0)
  const colors = React.useMemo(
    () =>
      presets.flatMap((preset) => {
        const accent = normalizeColor(preset.accent)
        return accent ? [{ name: preset.name, accent }] : []
      }),
    [presets]
  )
  const defaultColor = colors[0]
  const accent = normalizeColor(selected)
  const custom = normalizeColor(customValue)
  const hex = normalizeColor(draft?.value) ?? custom ?? defaultColor?.accent ?? accent ?? '#000000'
  const hsv = preview ?? toHsv(hex, lastHue)
  const [hue, saturation, value] = hsv
  const visibleHex = preview ? toHex(preview) : hex
  const rgb = hexToRgb(visibleHex)
  const preset = colors.some((color) => color.accent === accent)
  const mode = dark ? 'dark' : 'light'
  const panelColor = staticSurfaces[mode]
  const lowWarning = React.useRef<typeof mode>()
  const readout = React.useMemo(() => {
    if (!accent) return undefined
    const ink = accentText(accent, mode, staticSurfaces)
    return { seed: accent, ratio: contrast(accent, panelColor), ink, inkRatio: contrast(ink, panelColor) }
  }, [accent, mode, panelColor])

  /** 连续低对比输入只提示一次，拖动预览时不触发回调。 */
  function checkContrast(color: string) {
    if (!onLowContrast) return
    if (contrast(color, panelColor) >= 3) {
      lowWarning.current = undefined
    } else if (lowWarning.current !== mode) {
      lowWarning.current = mode
      onLowContrast(`这个原色在${dark ? '深' : '浅'}色面板底上的对比度低于 3:1。小字使用单独的对比色。`)
    }
  }

  function selectPreset(color: string) {
    checkContrast(color)
    onPreset(color)
  }

  /** 失焦才提示；切页或重复聚焦不会重新弹出同一份无效草稿。 */
  function reportInvalid(candidate?: Draft | null) {
    if (!candidate?.invalid || reported.current.has(candidate)) return
    reported.current.add(candidate)
    onInvalid?.(candidate.invalid)
  }

  function submit(text: string, isComposing = false) {
    setChannelDrafts({})
    if (isComposing) {
      setDraft({ value: text })
      return
    }
    const result = parseExploreWhaleAccent(text)
    const next = result.ok ? { value: text } : { value: text, invalid: result.error }
    setDraft(next)
    if (!result.ok) return
    checkContrast(result.options.accent)
    const [nextHue, nextSaturation] = toHsv(result.options.accent, lastHue)
    if (nextSaturation) setLastHue(nextHue)
    void Promise.resolve(onCustom(result.options.accent)).then((accepted) => {
      if (accepted) setDraft((current) => (current === next ? null : current))
    })
  }

  /** 三格共用一次颜色提交；有一格为空或越界就保留草稿，不拼出半笔有效颜色。 */
  function changeChannel(name: (typeof channels)[number], text: string) {
    const next = { ...channelDrafts, [name]: { value: text, invalid: validChannel(text) ? undefined : `${name} 通道须为 0–255 的整数。` } }
    if (channels.some((channel) => next[channel]?.invalid)) {
      setChannelDrafts(next)
      return
    }
    const channel = (index: number) => Number(next[channels[index]]?.value ?? rgb[index])
    submit(rgbToHex([channel(0), channel(1), channel(2)]).toLowerCase())
  }

  function commitColor(next: Hsv) {
    submit(toHex(next))
    setLastHue(next[0])
  }

  function events(area: Area) {
    function point(event: React.PointerEvent<HTMLDivElement>, from: Hsv): Hsv {
      const rect = event.currentTarget.getBoundingClientRect()
      if (!rect.width || !rect.height) return from
      const x = clamp((event.clientX - rect.left) / rect.width)
      return area === 'hue' ? [x * 359, from[1], from[2]] : [from[0], x, 1 - clamp((event.clientY - rect.top) / rect.height)]
    }
    const cancel = (event: React.PointerEvent<HTMLDivElement>) => {
      if (gesture.current?.pointer !== event.pointerId) return
      gesture.current = undefined
      setPreview(undefined)
    }
    return {
      onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
        if (event.button !== 0 || gesture.current) return
        const next = point(event, hsv)
        event.currentTarget.setPointerCapture(event.pointerId)
        gesture.current = { pointer: event.pointerId, hsv: next }
        setPreview(next)
      },
      onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
        const active = gesture.current
        if (!active || active.pointer !== event.pointerId) return
        active.hsv = point(event, active.hsv)
        setPreview(active.hsv)
      },
      onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
        const active = gesture.current
        if (!active || active.pointer !== event.pointerId) return
        cancel(event)
        commitColor(point(event, active.hsv))
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        let next: Hsv
        const { key } = event
        if (key === 'Home' || key === 'End') {
          next = area === 'hue' ? [key === 'Home' ? 0 : 359, saturation, value] : [hue, key === 'Home' ? 0 : 1, value]
        } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
          const direction = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : -1
          next =
            area === 'hue'
              ? [Math.max(0, Math.min(359, hue + direction * 2)), saturation, value]
              : key === 'ArrowLeft' || key === 'ArrowRight'
                ? [hue, clamp(saturation + direction * 0.02), value]
                : [hue, saturation, clamp(value + direction * 0.02)]
        } else return
        event.preventDefault()
        commitColor(next)
      }
    }
  }

  return (
    <>
      <div className="dss-color-presets" role="group" aria-label="预设色">
        {colors.map((color) => (
          <button key={color.accent} type="button" aria-pressed={color.accent === accent} onClick={() => selectPreset(color.accent)}>
            <span className="dss-color-swatch" aria-hidden="true" style={{ backgroundColor: color.accent }} />
            {color.name}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={Boolean(custom && !preset && custom === accent)}
          onClick={() => {
            if (custom) submit(custom)
            field.current?.focus()
            field.current?.select()
          }}
        >
          <span className="dss-color-swatch dss-color-custom-swatch" aria-hidden="true" style={custom ? { backgroundColor: custom } : undefined}>
            {custom ? null : '+'}
          </span>
          自定义
        </button>
      </div>
      <div className="dss-color-editor">
        <div className="dss-color-picker">
          <div
            className="dss-color-plane"
            role="slider"
            tabIndex={0}
            aria-label="饱和度与明度"
            aria-valuenow={Math.round(saturation * 100)}
            aria-valuetext={`饱和度 ${Math.round(saturation * 100)}%，明度 ${Math.round(value * 100)}%`}
            style={{ backgroundColor: `hsl(${hue} 100% 50%)` }}
            {...events('plane')}
          >
            <span aria-hidden="true" style={{ left: `${saturation * 100}%`, top: `${(1 - value) * 100}%` }} />
          </div>
          <div
            className="dss-color-hue"
            role="slider"
            tabIndex={0}
            aria-label="色相"
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={Math.min(359, Math.round(hue))}
            {...events('hue')}
          >
            <span aria-hidden="true" style={{ left: `${clamp(hue / 359) * 100}%` }} />
          </div>
        </div>
        <div className="dss-color-fields">
          <label>
            自定义强调色（HEX / RGB）
            <span {...inputFrame}>
              <input
                {...inputProps}
                ref={field}
                value={preview ? visibleHex : (draft?.value ?? custom ?? '')}
                aria-invalid={Boolean(draft?.invalid)}
                aria-describedby={hintId}
                onBlur={() => reportInvalid(draft)}
                onChange={(event) => submit(event.currentTarget.value, composing.current)}
                onCompositionStart={() => {
                  composing.current = true
                }}
                onCompositionEnd={(event) => {
                  composing.current = false
                  submit(event.currentTarget.value)
                }}
              />
            </span>
          </label>
          <div className="dss-color-rgb" role="group" aria-label="RGB 通道">
            {channels.map((name, index) => (
              <label key={name}>
                {name}
                <span {...inputFrame}>
                  <input
                    {...inputProps}
                    inputMode="numeric"
                    maxLength={3}
                    aria-invalid={Boolean(channelDrafts[name]?.invalid)}
                    aria-describedby={hintId}
                    value={channelDrafts[name]?.value ?? rgb[index]}
                    onChange={(event) => changeChannel(name, event.currentTarget.value)}
                    onBlur={() => reportInvalid(channelDrafts[name])}
                  />
                </span>
              </label>
            ))}
          </div>
          <p id={hintId}>输入 #RGB、#RRGGBB 或三个用逗号分隔的 RGB 整数，也可单独输入各通道值（0–255）。拖动取色板时，松手确定。</p>
          {readout && (
            <p className="dss-color-readout">
              与{dark ? '深' : '浅'}色面板底 {panelColor} 的对比度：原色 {readout.seed} 为 {readout.ratio.toFixed(1)}:1， 小字色 {readout.ink} 为{' '}
              {readout.inkRatio.toFixed(1)}:1。
              {!onLowContrast && readout.ratio < 3 && <strong role="status">原色对比度低于 3:1，小字使用单独的对比色。</strong>}
            </p>
          )}
          {defaultColor && (
            <button
              {...whaleButtonProps('outline')}
              className="dss-color-reset"
              type="button"
              disabled={accent === defaultColor.accent}
              onClick={() => selectPreset(defaultColor.accent)}
            >
              恢复默认色 · {defaultColor.name}
            </button>
          )}
        </div>
      </div>
    </>
  )
}
