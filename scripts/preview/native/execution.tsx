import { zh as approval } from '@deepseek-ai/dsh-client-ui-approval/src/client/locales.ts'
import { zh as chat } from '@deepseek-ai/dsh-client-ui-chat/src/client/locale.ts'
import { zh as conversation } from '@deepseek-ai/dsh-client-ui-conversation/src/client/locales.ts'
import { Button, Tag, UserMessageBubble } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { zh as trajectory } from '@deepseek-ai/dsh-client-ui-trajectory/src/client/locales.ts'
import { zh as questions } from '@deepseek-ai/dsh-client-ui-user-questions/src/client/locales.ts'
import { Fragment, useState, type ReactNode } from 'react'

import ApprovalCard from '#preview/host/approval/ApprovalCard'
import ReasoningRow from '#preview/host/chat/chat/ReasoningRow'
import TurnNavigator from '#preview/host/chat/chat/TurnNavigator'
import TurnProcessNodeView from '#preview/host/chat/chat/TurnProcessNodeView'
import ToolCallTree from '#preview/host/tool/tool/ToolCallTree'
import TrajectoryTimeline from '#preview/host/trajectory/TrajectoryTimeline'
import QuestionComposer from '#preview/host/user-questions/QuestionComposer'

import { Text } from './content.tsx'
import { labels, noop, snapshot } from './fixtures.ts'
import { Sample } from './shared.tsx'

const t = labels({ ...conversation, ...chat })
const turns = ['查看项目目录', '检查配色', '整理预览清单'].map((prompt, i) => ({
  prompt,
  response: ['找到 3 个文件。', '已选中浅色。', '目录已整理。'][i],
  turn: i + 1,
  anchor: { kind: 'loaded' }
}))
export function Messages() {
  const [item, pick] = useState(turns[0])
  return (
    <div className="messages">
      <div className="stack">
        <UserMessageBubble>{item.prompt}</UserMessageBubble>
        <Text text={item.response} />
      </div>
      <TurnNavigator items={turns} activeTurn={item.turn} busyTurn={null} onNavigate={pick} t={t} />
    </div>
  )
}
function useDisclosure() {
  const [expanded, change] = useState(false)
  return { expanded, toggle: () => change((v) => !v) }
}
const processNode = {
  location: { kind: 'turn', turn: { status: 'closed', start: { time: 0 }, end: { time: 6300, data: { reason: { kind: 'completed' } } } } },
  data: { turn: 1, messageCount: 1, toolCallCount: 0, subagentCount: 0 }
}
export function Reason() {
  const [open, setOpen] = useState(true)
  return (
    <div>
      <TurnProcessNodeView node={processNode} turnProcess={{ foldable: true, hasContent: true, open, setOpen }} t={t} />
      {open && (
        <ReasoningRow
          text={'检查项目结构\n\n已找到工作区和两份文档。'}
          running={false}
          useDisclosure={useDisclosure}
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
    <ToolCallTree
      node={tree}
      renderSlot={(_name: string, _props: unknown, { fallback }: { fallback: ReactNode }) => fallback}
      useContextMenu={() => ({ getTriggerProps: () => ({}) })}
      useHostInfo={snapshot({ home: '/workspace' })}
      usePresentation={snapshot({ programCallsOpen: true })}
      sessionId="preview"
      useDisclosure={useDisclosure}
      cwd="/workspace"
      t={t}
    />
  )
}
const choices = [
  { id: 'mode', question: '使用哪种外观？', options: [{ label: '浅色' }, { label: '深色' }, { label: '跟随系统' }] },
  { id: 'scope', question: '预览哪些状态？', multiSelect: true, options: [{ label: '默认' }, { label: '禁用' }] }
]
const card = { closed: false, channel: 'rpc' }
export function Ask() {
  const [progress, save] = useState<unknown>()
  const [answer, finish] = useState('')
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
  const [answer, choose] = useState('')
  const actions = { onAllow: async () => choose('已允许'), onReject: async () => choose('已拒绝') }
  return answer ? (
    <Button variant="outline" onClick={() => choose('')}>
      {answer} · 重新选择
    </Button>
  ) : (
    <ApprovalCard
      requestKey="demo"
      title="查看示例文档"
      description="docs/README.md"
      t={labels(approval)}
      canAnswer={() => true}
      useDocumentPortal={() => Fragment}
      {...actions}
      remember={actions}
    />
  )
}
const records = ['提问', '分析', '读取文件', '整理结果', '回复'].map((text, index) => ({
  text,
  index,
  kind: ['user', 'message', 'tool', 'subtool', 'message'][index],
  startedAt: 1760000000000 + index * 1200,
  timeSeconds: 1
}))
const trace = [{ turn: 1, groups: [{ cells: records }] }]
export function Timeline() {
  const [selected, set] = useState(0)
  const [range, change] = useState(null)
  return (
    <div className="stack">
      <TrajectoryTimeline
        t={labels(trajectory)}
        turns={trace}
        range={range}
        mode="sequence"
        onRangeChange={change}
        selectedIndex={selected}
        onRecordSelect={set}
        onRecordFocus={set}
      />
      <div className="line">
        {records.map((r) => (
          <Button size="sm" variant={selected === r.index ? 'primary' : 'ghost'} key={r.index} onClick={() => set(r.index)}>
            {r.text}
          </Button>
        ))}
        <Tag>{records[selected]?.timeSeconds} s</Tag>
      </div>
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
