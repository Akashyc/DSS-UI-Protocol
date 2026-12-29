import { zh as approval } from '@deepseek-ai/dsh-client-ui-approval/src/client/locales.ts'
import { zh as chat } from '@deepseek-ai/dsh-client-ui-chat/src/client/locale.ts'
import { zh as conversation } from '@deepseek-ai/dsh-client-ui-conversation/src/client/locales.ts'
import { Button, Checkbox, ReferenceChip, UserTextRun } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { zh as trajectory } from '@deepseek-ai/dsh-client-ui-trajectory/src/client/locales.ts'
import { zh as questions } from '@deepseek-ai/dsh-client-ui-user-questions/src/client/locales.ts'
import { Fragment, type ReactNode } from 'react'

import ApprovalCard from '#preview/host/approval/ApprovalCard'
import PendingSubmissionBubble from '#preview/host/chat/chat/MessageItem#PendingSubmissionBubble'
import ReasoningRow from '#preview/host/chat/chat/ReasoningRow'
import TurnNavigator from '#preview/host/chat/chat/TurnNavigator'
import TurnProcessNodeView from '#preview/host/chat/chat/TurnProcessNodeView'
import UserContent from '#preview/host/chat/chat/UserContent#UserContent'
import ToolCallTree from '#preview/host/tool/tool/ToolCallTree'
import TrajectoryView from '#preview/host/trajectory/TrajectoryView'
import QuestionComposer from '#preview/host/user-questions/QuestionComposer'

import { Text } from './content.tsx'
import { labels, noop, snapshot } from './fixtures.ts'
import { useSampleState } from './sample-state.ts'
import { Sample } from './shared.tsx'

const t = labels({ ...conversation, ...chat })
const start = 1760000000000
const turns = ['查看项目目录', '检查配色', '整理预览清单'].map((prompt, i) => ({
  prompt,
  path: ['docs', 'src/theme.ts', 'docs/README.md'][i],
  response: ['文档目录包含项目说明和开发计划。', '已选中浅色。', '目录已整理。'][i],
  turn: i + 1,
  anchor: { kind: 'loaded' }
}))
export function Messages() {
  const [item, pick] = useSampleState('messages.item', turns[0])
  const [pending, setPending] = useSampleState('messages.pending', false)
  const bubble = (text: string) => (
    <UserContent
      content={{ text, attachments: [], extraBlocks: [] }}
      loadImage={noop}
      renderSlot={noop}
      renderFactorySlot={() => (
        <>
          <UserTextRun text={text} /> <ReferenceChip appearance={item.turn === 1 ? 'folder' : 'file'} title={item.path} label={item.path} />
        </>
      )}
      t={t}
    />
  )
  return (
    <div className="stack">
      <div className="messages" data-chat-flow="">
        {pending ? (
          <PendingSubmissionBubble
            submission={{ text: item.prompt, attachments: [], placement: 'next-turn', time: start }}
            loadImage={noop}
            t={t}
            renderFactorySlot={(_name: string, { content }: { content: { text: string } }) => bubble(content.text)}
          />
        ) : (
          <div className="stack">
            <div data-chat-flow-kind="user">{bubble(item.prompt)}</div>
            <Text text={item.response} />
          </div>
        )}
        <TurnNavigator items={turns} activeTurn={item.turn} busyTurn={null} onNavigate={pick} t={t} />
      </div>
      <Checkbox label="待提交回显" checked={pending} onChange={setPending} />
    </div>
  )
}
function useDisclosure(name: string) {
  const [expanded, change] = useSampleState(name, false)
  return { expanded, toggle: () => change((v) => !v) }
}
const useReasonDisclosure = () => useDisclosure('reason.expanded')
const useToolDisclosure = () => useDisclosure('tools.expanded')
const processNode = {
  location: { kind: 'turn', turn: { status: 'closed', start: { time: 0 }, end: { time: 6300, data: { reason: { kind: 'completed' } } } } },
  data: { turn: 1, messageCount: 1, toolCallCount: 0, subagentCount: 0 }
}
export function Reason() {
  const [open, setOpen] = useSampleState('reason.open', true)
  return (
    <div data-chat-flow="">
      <TurnProcessNodeView node={processNode} turnProcess={{ foldable: true, hasContent: true, open, setOpen }} t={t} />
      {open && (
        <ReasoningRow
          text={'检查项目结构\n\n已找到工作区和两份文档。'}
          running={false}
          useDisclosure={useReasonDisclosure}
          usePresentation={snapshot({ settledReasoningPreview: true })}
          renderSlot={(_name: string, { text }: { text: string }) => <Text text={text} />}
          t={t}
        />
      )}
    </div>
  )
}
function read(path: string) {
  const has = (key: string) => key === 'file_path'
  return {
    callId: path,
    phase: 'start',
    name: 'read',
    args: { isSealed: true, has, complete: has, text: (key: string) => (has(key) ? path : undefined) },
    argsRaw: JSON.stringify({ file_path: path }),
    subCalls: []
  }
}
const tree = { data: { root: { ...read('docs'), subCalls: [read('docs/README.md'), read('docs/计划.md')] } } }
export function Tools() {
  return (
    <div data-chat-flow="">
      <ToolCallTree
        node={tree}
        renderSlot={(_name: string, _props: unknown, options?: { fallback: ReactNode }) => options?.fallback}
        useContextMenu={() => ({ getTriggerProps: () => ({}) })}
        useHostInfo={snapshot({ home: '/workspace' })}
        usePresentation={snapshot({ programCallsOpen: true })}
        sessionId="preview"
        useDisclosure={useToolDisclosure}
        cwd="/workspace"
        t={t}
      />
    </div>
  )
}
const choices = [
  { id: 'mode', question: '使用哪种外观？', options: [{ label: '浅色' }, { label: '深色' }, { label: '跟随系统' }] },
  { id: 'scope', question: '预览哪些状态？', multiSelect: true, options: [{ label: '默认' }, { label: '禁用' }] }
]
const card = { closed: false, channel: 'rpc' }
export function Ask() {
  const [progress, save] = useSampleState<unknown>('ask.progress', undefined)
  const [answer, finish] = useSampleState('ask.answer', '')
  if (answer)
    return (
      <Button
        variant="outline"
        onClick={() => {
          save(undefined)
          finish('')
        }}
      >
        {answer} · 重新选择
      </Button>
    )
  return (
    <QuestionComposer
      t={labels(questions)}
      matched={{
        key: 'example',
        questions: choices,
        holdFocus: noop,
        releaseFocus: noop,
        engage: noop,
        takeTime: noop,
        liveKeys: () => ['example'],
        snapshot: () => card,
        withdrawn: () => false,
        answer: async ({ answers }: { answers: { selected: string[]; custom?: string }[] }) =>
          finish(answers.flatMap(({ selected, custom }) => (custom ? [...selected, custom] : selected)).join('、') || '已回答'),
        dismiss: async () => finish((value) => value || '已取消')
      }}
      useStore={snapshot({ progressByRequest: { example: progress } })}
      useQuestionCard={() => card}
      actions={{ replace: (_key: string, value: unknown) => save(value), prune: noop, clear: () => save(undefined) }}
    />
  )
}
export function Approve() {
  const [answer, choose] = useSampleState('approve.answer', '')
  const actions = { onAllow: async () => choose('已允许'), onReject: async () => choose('已拒绝') }
  return answer ? (
    <Button variant="outline" onClick={() => choose('')}>
      {answer} · 重新选择
    </Button>
  ) : (
    <ApprovalCard
      requestKey="demo"
      title="查看示例文档"
      subject={{ name: '工作区' }}
      callId="read"
      renderSlot={() => <code>docs/README.md</code>}
      t={labels(approval)}
      canAnswer={() => true}
      useDocumentPortal={() => Fragment}
      {...actions}
      remember={actions}
    />
  )
}
const call = tree.data.root
const trace = {
  eventNodes: [
    { kind: 'user', seq: 1, time: start, source: { kind: 'user' }, content: [{ type: 'text', text: turns[0].prompt }] },
    {
      kind: 'assistant',
      seq: 2,
      turn: 1,
      step: 1,
      time: start + 1200,
      timing: { stepStartTime: start, firstTokenTime: start + 350 },
      blocks: [
        { kind: 'reasoning', text: '先读取项目文档。' },
        { kind: 'tool-call', ...call }
      ]
    },
    {
      kind: 'tool-result',
      seq: 5,
      callId: call.callId,
      call,
      isError: false,
      callTime: start + 1200,
      time: start + 3100,
      content: [{ type: 'text', text: 'README.md、计划.md' }],
      subCalls: call.subCalls.map((sub, i) => ({
        kind: 'tool-result',
        seq: 3 + i,
        callId: sub.callId,
        call: sub,
        isError: false,
        callTime: start + 1300 + 900 * i,
        time: start + 2100 + 900 * i,
        content: [{ type: 'text', text: i === 0 ? '项目说明' : '开发计划' }]
      }))
    },
    {
      kind: 'assistant',
      seq: 6,
      turn: 1,
      step: 2,
      time: start + 4800,
      timing: { stepStartTime: start + 3100, firstTokenTime: start + 3700 },
      blocks: [{ kind: 'text', text: turns[0].response }]
    }
  ],
  eventLocations: new Map(),
  callSchemas: new Map(),
  partial: null,
  runningCalls: [],
  requests: []
}
const trajectoryLabels = labels(trajectory)
export function Timeline() {
  const [duration, setDuration] = useSampleState('timeline.duration', false)
  return (
    <div className="frame trajectory">
      <TrajectoryView
        useSession={snapshot({ openState: 'open', loadingOlder: false, hasMore: false })}
        useTrajectory={snapshot(trace)}
        useDuration={snapshot(duration)}
        setActualDuration={setDuration}
        loadOlder={async () => false}
        loadImage={noop}
        completeViewRequest={noop}
        renderSlot={noop}
        t={trajectoryLabels}
      />
    </div>
  )
}
export function Execution() {
  return (
    <>
      <Sample name="消息气泡与轮次导航" wide>
        <Messages />
      </Sample>
      <Sample name="思考行与过程组" wide>
        <Reason />
      </Sample>
      <Sample name="工具调用树" wide>
        <Tools />
      </Sample>
      <Sample name="提问与审批" wide>
        <div className="stack">
          <Ask />
          <Approve />
        </div>
      </Sample>
      <Sample name="执行轨迹" wide>
        <Timeline />
      </Sample>
    </>
  )
}
