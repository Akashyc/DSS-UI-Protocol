import { Button } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { zh as schedule } from '@deepseek-ai/dsh-client-ui-schedule/src/client/task-manager-locales.ts'
import { zh as secret } from '@deepseek-ai/dsh-client-ui-secret-mask/src/client/locales.ts'
import { zh as voice } from '@deepseek-ai/dsh-experimental-client-ui-voice-input/src/client/locales.ts'
import { useRef, type CSSProperties } from 'react'

import ClockPicker from '#preview/host/schedule/ClockPicker'
import DatePicker from '#preview/host/schedule/DatePicker'
import SecretText from '#preview/host/secret-mask/SecretText'
import VoiceInput from '#preview/host/voice-input/VoiceInput'

import { labels, noop, snapshot } from './fixtures.ts'
import { useSampleState } from './sample-state.ts'
import { Sample } from './shared.tsx'

const t = labels(schedule)
function Picker({ clock = false }: { clock?: boolean }) {
  const [value, change] = useSampleState(clock ? 'clock.value' : 'date.value', clock ? '09:30:00' : '2026-12-16')
  const [open, toggle] = useSampleState(clock ? 'clock.open' : 'date.open', false)
  const anchorRef = useRef<HTMLButtonElement>(null)
  const anchorName = clock ? '--preview-time' : '--preview-date'
  const Panel = clock ? ClockPicker : DatePicker
  return (
    <div
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          toggle(false)
          anchorRef.current?.focus()
        }
      }}
    >
      <Button variant="outline" ref={anchorRef} aria-expanded={open} style={{ anchorName } as CSSProperties} onClick={() => toggle(!open)}>
        {value}
      </Button>
      <Panel
        {...{ value, open, anchorName, anchorRef, t }}
        onPick={(next: string) => {
          change(next)
          if (!clock) {
            toggle(false)
            anchorRef.current?.focus()
          }
        }}
        onClose={() => toggle(false)}
      />
    </div>
  )
}

export function Pickers() {
  return (
    <>
      <Picker />
      <Picker clock />
    </>
  )
}

// 只产生波形示例。没有麦克风、账号或外部语音服务。
const readiness = snapshot({
  connected: true,
  catalog: {
    providers: [{ id: 'demo', location: 'host-local', preparation: { phase: 'ready' } }],
    selection: { providerId: 'demo', language: 'zh' },
    maxDurationSeconds: 30,
    maxAudioBytes: 64
  }
})
function Voice() {
  const [text, write] = useSampleState('voice.text', '')
  return (
    <>
      <VoiceInput
        sessionId="preview"
        locked={false}
        onActiveChange={noop}
        useSpeechReadiness={readiness}
        usePluginNavigation={snapshot(false)}
        useAccountSignIn={snapshot(false)}
        t={labels(voice)}
        inputActions={{
          captureInsertion: noop,
          insertText: (s: string) => {
            write(s)
            return true
          }
        }}
        createRecording={() => ({ start: noop, stop: () => new Uint8Array(0), dispose: noop, amplitude: () => 0.42 + 0.25 * Math.sin(performance.now() / 96) })}
        transcribe={async () => ({ ok: true, value: { text: '一段示例语音' } })}
      />
      <span>{text || '模拟录音'}</span>
    </>
  )
}
export function Dedicated() {
  return (
    <>
      <Sample name="日期与时间选择">
        <Pickers />
      </Sample>
      <Sample name="敏感文本遮罩">
        <SecretText raw="demo-1234" node={{ data: { masked: 'demo-****' } }} t={labels(secret)} interactive />
      </Sample>
      <Sample name="语音输入">
        <Voice />
      </Sample>
    </>
  )
}
