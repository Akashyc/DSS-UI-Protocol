import { zh as conversation } from '@deepseek-ai/dsh-client-ui-conversation/src/client/locales.ts'
import { zh as model } from '@deepseek-ai/dsh-client-ui-model-selection/src/client/locales.ts'
import { accessZh as permissions } from '@deepseek-ai/dsh-client-ui-permission-presets/src/client/locales.ts'
import {
  Button,
  PermissionIconFullAccessMedium,
  PermissionIconFullAccessRegular,
  PermissionIconReadOnlyMedium,
  PermissionIconReadOnlyRegular,
  PermissionIconWorkspaceWriteMedium,
  PermissionIconWorkspaceWriteRegular,
  QuotePreview,
  UserMessageBubble
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { registerPlainText } from '@lexical/plain-text'
import { $getRoot, createEditor, $getSelection, $isRangeSelection, $createParagraphNode, $createTextNode, SKIP_DOM_SELECTION_TAG } from 'lexical'
import { useEffect, useRef, useState, type ReactNode, type HTMLAttributes } from 'react'
import { createPortal } from 'react-dom'

import ComposerAttachments from '#preview/host/attachment/ComposerAttachments'
import QueueDock from '#preview/host/conversation/queue/QueueDock'
import ContextMeter from '#preview/host/conversation/skeleton/ContextMeter'
import InputBar from '#preview/host/conversation/skeleton/InputBar'
import ModelSelect from '#preview/host/model-selection/ModelSelect'
import PermissionConfirmationHost from '#preview/host/permission-presets/PermissionConfirmationHost'
import PermissionSelect from '#preview/host/permission-presets/PermissionSelect'

import { labels, noop, picture, snapshot } from './fixtures.ts'
import { SampleScope, useSampleState } from './sample-state.ts'
import { Sample } from './shared.tsx'

const t = labels(conversation)
function Portal({ children, onKeyDown }: HTMLAttributes<HTMLDivElement>) {
  return createPortal(onKeyDown ? <div onKeyDown={onKeyDown}>{children}</div> : children, globalThis.document.body)
}
export const portal = () => Portal
const fallback = (_slot: string, _data: unknown, options?: { fallback: ReactNode }) => options?.fallback
const groups = ['本地模型', '云端模型'].map((name, i) => ({
  id: String(i),
  name,
  models: (i ? ['通用', '编程'] : ['自动选择', '快速', '推理']).map((name, j) => ({
    name,
    id: String(j),
    description: name,
    reasoning: {
      defaultEffort: 'medium',
      efforts: [
        { id: 'low', name: '低' },
        { id: 'medium', name: '中' },
        { id: 'high', name: '高' }
      ]
    }
  }))
}))

export function Models() {
  const [current, choose] = useSampleState('models.current', { provider: '0', model: '0' })
  const state = { groups, current, status: 'ready', failures: [], error: null, pending: null }
  return (
    <ModelSelect
      locked={false}
      available
      directory={{ subscribe: () => noop, getSnapshot: () => state }}
      load={noop}
      select={async (value: typeof current) => {
        choose(value)
        return { ok: true }
      }}
      t={labels(model)}
      renderSlot={fallback}
      useProjection={projected}
      useMobile={() => false}
      useDocumentPortal={portal}
    />
  )
}

const context: Record<string, unknown> = {
  contextPressure: { projectedTokens: 32000, contextWindow: 128000 },
  contextBreakdown: { systemTokens: 5800, toolsTokens: 9600, messageTokens: 16600 }
}
function projected(name: string, select?: (data: unknown) => unknown) {
  return select ? select(context[name]) : context[name]
}

const access = labels(permissions)
const full = { value: 'danger-full-access', name: '完全访问', requiresConfirmation: true }
const options = [{ value: 'read-only', name: '只读' }, { value: 'workspace-write', name: '工作区写入' }, full]
const modes = new Map([
  ['read-only', () => ({ icons: { menu: PermissionIconReadOnlyRegular, trigger: PermissionIconReadOnlyMedium } })],
  ['workspace-write', () => ({ icons: { menu: PermissionIconWorkspaceWriteRegular, trigger: PermissionIconWorkspaceWriteMedium } })],
  [
    full.value,
    () => ({
      icons: { menu: PermissionIconFullAccessRegular, trigger: PermissionIconFullAccessMedium },
      confirmation: { title: access('confirm.title'), description: access('confirm.description'), confirmLabel: access('confirm.enable') }
    })
  ]
])
const request = { option: full, request: { target: 'session', sessionId: 'preview', preset: full.value } }
type Checks = { pending: typeof request; acknowledged: boolean; remembered: boolean }
function Permissions() {
  const [currentValue, select] = useSampleState('permissions.currentValue', 'read-only')
  // 两栏共享新版确认框的勾选和请求对象。只在发起选择的窗口兑现答复，不写宿主设置。
  const [checks, show] = useSampleState<Checks | null>('PermissionConfirmationHost.checks', null)
  const [approved, answer] = useSampleState('permissions.approved', false)
  const resolve = useRef<((value: boolean) => void) | null>(null)
  useEffect(() => {
    if (checks) return
    resolve.current?.(approved)
    resolve.current = null
  }, [checks, approved])
  function finish(value: boolean) {
    answer(value)
    show(null)
  }
  const modeProps = { usePendingConfirmation: snapshot(checks?.pending ?? null), usePermissionModes: snapshot(modes), t: access }
  return (
    <>
      <PermissionSelect
        {...modeProps}
        locked={false}
        sessionId="preview"
        ensureSettings={noop}
        usePermissionCatalog={snapshot({ value: { options } })}
        useProjection={() => ({ currentValue })}
        confirm={(id: string) => {
          if (id !== full.value) return Promise.resolve(true)
          return new Promise<boolean>((done) => {
            resolve.current = done
            show({ pending: request, acknowledged: false, remembered: false })
          })
        }}
        cancelConfirmation={() => finish(false)}
        select={async (id: string) => {
          select(id)
          return true
        }}
      />
      <PermissionConfirmationHost
        {...modeProps}
        usePermissionSkip={snapshot({ writable: false })}
        renderSlot={noop}
        confirm={() => finish(true)}
        cancel={() => finish(false)}
      />
    </>
  )
}
function message(text: string, id: number) {
  return { id: String(id), source: { kind: 'user' }, content: [{ type: 'text', text }] }
}
type Message = ReturnType<typeof message>
type QueueAction = { kind: 'remove' | 'steer' } | { kind: 'edit'; content: Message['content'] }

// 输入卡和附件示例使用同一个官方队列视图，每个场景的消息互相独立。
function useMessages(running: boolean, initial: Message[] = []) {
  const [items, update] = useSampleState('useMessages.items', initial)
  const [sent, show] = useSampleState<Message[]>('useMessages.sent', [])
  const useSession = snapshot({ running, openState: 'open', subagent: null, inbox: { queue: items, hasUnsettled: false } })
  function submit(text: string, mode: 'queue' | 'steer') {
    const row = message(text, Math.max(-1, ...items.map((m) => +m.id), ...sent.map((m) => +m.id)) + 1)
    if (running && mode === 'queue') update([...items, row])
    else show([...sent, row])
  }
  function steerQueue() {
    show([...sent, ...items])
    update([])
  }
  async function updateQueue(id: string, action: QueueAction) {
    if (action.kind === 'edit') {
      update(items.map((row) => (row.id === id ? { ...row, content: action.content } : row)))
      return
    }
    if (action.kind === 'steer') show([...sent, ...items.filter((row) => row.id === id)])
    update(items.filter((row) => row.id !== id))
  }
  function reset() {
    update(initial)
    show([])
  }
  const view = (
    <>
      {sent.map((item) => (
        <UserMessageBubble key={item.id}>{item.content.map((block) => block.text).join('')}</UserMessageBubble>
      ))}
      <QueueDock
        useSession={useSession}
        updateQueue={updateQueue}
        t={t}
        appendToDraft={() => false}
        notify={noop}
        renderFactorySlot={(_name: string, { text }: { text: string }) => text}
      />
    </>
  )
  return { items, useSession, submit, steerQueue, reset, view }
}

const quote = { title: 'src/theme.ts', label: 'theme.ts', detail: '第 1 行', body: "const theme = 'light'" }
export function Composer() {
  const [editor] = useState(() =>
    createEditor({
      namespace: 'native-preview',
      onError: (error) => {
        throw error
      }
    })
  )
  const [draft, setDraft] = useSampleState('composer.draft', '')
  const [quoted, setQuoted] = useSampleState('composer.quoted', true)
  const [running, setRunning] = useSampleState('composer.running', false)
  const messages = useMessages(running)
  useEffect(() => {
    const stop = registerPlainText(editor)
    const unlisten = editor.registerUpdateListener(({ editorState, tags }) => {
      if (!tags.has('preview-sync')) setDraft(editorState.read(() => $getRoot().getTextContent()))
    })
    return () => {
      unlisten()
      stop()
    }
  }, [editor, setDraft])
  useEffect(() => {
    if (editor.getEditorState().read(() => $getRoot().getTextContent()) === draft) return
    editor.update(
      () => {
        $getRoot()
          .clear()
          .append($createParagraphNode().append($createTextNode(draft)))
      },
      { tag: ['preview-sync', SKIP_DOM_SELECTION_TAG] }
    )
  }, [draft, editor])
  const keyboard = {
    editor,
    bindFilePicker: () => noop,
    arbitrate: (key: string, composing: boolean) => {
      if (key !== 'escape' || composing || !running) return 'pass'
      setRunning(false)
      return 'consumed'
    },
    steerQueue: messages.steerQueue,
    space: () => false,
    recallHistory: () => false,
    dismissPopup: noop,
    paste: (text: string) =>
      editor.update(() => {
        const range = $getSelection()
        if ($isRangeSelection(range)) range.insertRawText(text)
      }),
    submit: (mode: 'queue' | 'steer') => {
      if (!draft.trim()) return
      messages.submit(quoted ? `${quote.label} · ${quote.body}\n${draft}` : draft, mode)
      setQuoted(false)
      setRunning(true)
      editor.update(() => $getRoot().clear())
    }
  }
  return (
    <div className="stack">
      {messages.view}
      <InputBar
        sessionId="preview"
        variant="normal"
        accessory={
          quoted ? (
            <QuotePreview text={quote.body} summary={quote} removal={{ label: '移除引用', onRemove: () => setQuoted(false) }} />
          ) : (
            <Button size="sm" onClick={() => setQuoted(true)}>
              引用 theme.ts
            </Button>
          )
        }
        useSession={messages.useSession}
        useInput={snapshot({ draft, phase: 'plain', queue: messages.items, attachmentIds: [] })}
        keyboard={keyboard}
        inputActions={{}}
        registerFileIntake={() => noop}
        stop={() => setRunning(false)}
        t={t}
        renderSlot={(name: string) => (name === 'conversation.input.model' ? <Models /> : name === 'conversation.input.permission' ? <Permissions /> : null)}
        renderSlotChain={fallback}
        useBusyEnter={snapshot('queue')}
        useStopShortcut={snapshot(['Esc'])}
        useNotices={snapshot(null)}
        useFileUploads={snapshot({})}
        useMenuLauncher={snapshot(null)}
        useAccess={(key: string) => key !== 'fileUploads/upload'}
        useMobile={() => false}
        useDocumentPortal={portal}
        useProjection={projected}
        placeholder="输入消息"
      />
    </div>
  )
}

const files = [
  { id: 'readme', kind: 'file', file: { name: 'README.md', size: 3402 } },
  { id: 'brief', kind: 'file', file: { name: '计划.pdf', size: 240010 } },
  { id: 'landscape', kind: 'image', file: { name: '山景.svg', size: 340 }, previewUrl: picture }
]
const queue = ['核对预览目录', '整理变更记录'].map(message)
function Attachments() {
  const messages = useMessages(true, queue)
  const [attached, reset] = useSampleState('attachments.attached', files)
  return (
    <div className="stack">
      <ComposerAttachments
        attachments={attached}
        canAcceptDrop={false}
        uploads={{
          readme: { status: 'ready' },
          brief: { status: 'uploading', loaded: 6, total: 10 },
          landscape: { status: 'uploading', loaded: 4, total: 10 }
        }}
        useDocumentPortal={portal}
        t={t}
        onRemoveAttachment={(id: string) => reset((f) => f.filter((x) => x.id !== id))}
      />
      {messages.view}
      {(messages.items.length < queue.length || attached.length < files.length) && (
        <Button
          onClick={() => {
            messages.reset()
            reset(files)
          }}
        >
          恢复示例
        </Button>
      )}
    </div>
  )
}

export function Meter() {
  return <ContextMeter t={t} useProjection={projected} Portal={Portal} />
}
export function ComposerViews() {
  return (
    <>
      <Sample name="会话输入卡" wide>
        <SampleScope.Provider value="card.">
          <Composer />
        </SampleScope.Provider>
      </Sample>
      <Sample name="模型选择菜单">
        <Models />
      </Sample>
      <Sample name="附件与发送队列" wide>
        <Attachments />
      </Sample>
      <Sample name="上下文用量">
        <Meter />
      </Sample>
    </>
  )
}
