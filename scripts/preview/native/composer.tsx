import { zh as conversation } from '@deepseek-ai/dsh-client-ui-conversation/src/client/locales.ts'
import { zh as model } from '@deepseek-ai/dsh-client-ui-model-selection/src/client/locales.ts'
import { accessZh as permissions } from '@deepseek-ai/dsh-client-ui-permission-presets/src/client/locales.ts'
import { Button, UserMessageBubble } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { registerPlainText } from '@lexical/plain-text'
import { $getRoot, createEditor, $getSelection, $isRangeSelection } from 'lexical'
import { useEffect, useState, type ReactNode, type HTMLAttributes } from 'react'
import { createPortal } from 'react-dom'

import ComposerAttachments from '#preview/host/attachment/ComposerAttachments'
import QueueDock from '#preview/host/conversation/queue/QueueDock'
import ContextMeter from '#preview/host/conversation/skeleton/ContextMeter'
import InputBar from '#preview/host/conversation/skeleton/InputBar'
import ModelSelect from '#preview/host/model-selection/ModelSelect'
import PermissionSelect from '#preview/host/permission-presets/PermissionSelect'

import { labels, noop, snapshot } from './fixtures.ts'
import { Sample } from './shared.tsx'

const t = labels(conversation)
function Portal({ children, onKeyDown }: HTMLAttributes<HTMLDivElement>) {
  return createPortal(onKeyDown ? <div onKeyDown={onKeyDown}>{children}</div> : children, globalThis.document.body)
}
const portal = () => Portal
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
  const [current, choose] = useState({ provider: '0', model: '0' })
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

const options = [
  { value: 'read-only', name: '只读' },
  { value: 'workspace-write', name: '工作区写入' },
  { value: 'danger-full-access', name: '完全访问' }
]
function Permissions() {
  const [currentValue, select] = useState('read-only')
  return (
    <PermissionSelect
      locked={false}
      usePermissionCatalog={snapshot({ value: { options } })}
      useProjection={() => ({ currentValue })}
      select={async (id: string) => select(id)}
      t={labels(permissions)}
    />
  )
}
export function Composer() {
  const [editor] = useState(() =>
    createEditor({
      namespace: 'native-preview',
      onError: (error) => {
        throw error
      }
    })
  )
  const [draft, setDraft] = useState('')
  const [running, setRunning] = useState(false)
  const [sent, show] = useState('')
  useEffect(() => {
    const stop = registerPlainText(editor)
    const unlisten = editor.registerUpdateListener(({ editorState }) => setDraft(editorState.read(() => $getRoot().getTextContent())))
    return () => {
      unlisten()
      stop()
    }
  }, [editor])
  const keyboard = {
    editor,
    bindFilePicker: () => noop,
    arbitrate: () => 'pass',
    space: () => false,
    recallHistory: () => false,
    dismissPopup: noop,
    paste: (text: string) =>
      editor.update(() => {
        const range = $getSelection()
        if ($isRangeSelection(range)) range.insertRawText(text)
      }),
    submit: () => {
      if (!draft.trim()) return
      show(draft)
      setRunning(true)
      editor.update(() => $getRoot().clear())
    }
  }
  return (
    <div className="stack">
      {sent && <UserMessageBubble>{sent}</UserMessageBubble>}
      <InputBar
        sessionId="preview"
        variant="normal"
        useSession={snapshot({ running, openState: 'open', pendingSubmissions: [], subagent: null })}
        useInput={snapshot({ draft, phase: 'plain', queue: [], attachmentIds: [] })}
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
  { id: 'brief', kind: 'file', file: { name: '计划.pdf', size: 240010 } }
]
const queue = ['核对预览目录', '整理变更记录'].map((text, i) => ({ id: String(i), source: { kind: 'user' }, content: [{ type: 'text', text }] }))
function Attachments() {
  const [items, update] = useState(queue)
  const [attached, reset] = useState(files)
  return (
    <div className="stack">
      <ComposerAttachments
        attachments={attached}
        canAcceptDrop={false}
        uploads={{ readme: { status: 'ready' }, brief: { status: 'uploading', loaded: 6, total: 10 } }}
        useDocumentPortal={portal}
        t={t}
        onRemoveAttachment={(id: string) => reset((f) => f.filter((x) => x.id !== id))}
      />
      <QueueDock
        useSession={snapshot({ pendingSubmissions: [], running: true, subagent: null })}
        useProjection={() => ({ 'next-turn': items })}
        updateQueue={async (id: string, action: { kind: string; content: (typeof queue)[number]['content'] }) =>
          update((rows) =>
            action.kind === 'edit' ? rows.map((row) => (row.id === id ? { ...row, content: action.content } : row)) : rows.filter((x) => x.id !== id)
          )
        }
        t={t}
        appendToDraft={() => false}
        notify={noop}
        renderFactorySlot={(_name: string, { text }: { text: string }) => text}
      />
      {(items.length < queue.length || attached.length < files.length) && (
        <Button
          onClick={() => {
            update(queue)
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
        <Composer />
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
