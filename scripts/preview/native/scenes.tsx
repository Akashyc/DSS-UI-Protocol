import {
  Button,
  Checkbox,
  DetailDocument,
  IconSearchOutlineRegular,
  Input,
  PluginArtworkSearch,
  PluginArtworkTerminal,
  RiskConfirmation,
  StateDot,
  Switch,
  Tag,
  useDetailDocumentLabels
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import type { ReactNode } from 'react'

import SettingsRoot from '#preview/host/settings-general/SettingsRoot'

import { Appearance, Form, Notice, SecretField, Toggle } from './basics.tsx'
import { Composer, Models, portal } from './composer.tsx'
import { Changes, Source, Terminal, Tree, Search, Web } from './content.tsx'
import { Approve, Ask, Messages, Reason, Timeline, Tools } from './execution.tsx'
import { noop, snapshot } from './fixtures.ts'
import { Pickers } from './pickers.tsx'
import { SampleScope, useSampleState, useTextField } from './sample-state.ts'
import { MenuSample, ModelFooter, Sample } from './shared.tsx'
import { Frame, Workspace } from './workspace.tsx'

function Risk() {
  const [open, show] = useSampleState('risk.open', false)
  const [acknowledged, check] = useSampleState('risk.acknowledged', false)
  const [confirmed, confirm] = useSampleState('risk.confirmed', false)
  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          show(true)
          check(false)
        }}
      >
        {confirmed ? '已确认 · 再次打开' : '打开确认弹窗'}
      </Button>
      <RiskConfirmation
        open={open}
        title="清空示例记录"
        description="清空后将无法恢复。"
        acknowledgeLabel="我已了解风险"
        cancelLabel="取消"
        closeLabel="关闭"
        confirmLabel="确认清空"
        acknowledged={acknowledged}
        onAcknowledgedChange={check}
        onCancel={() => show(false)}
        onConfirm={() => {
          show(false)
          confirm(true)
        }}
      />
    </>
  )
}
const accounts = ['个人账号', '工作账号'].map((label) => ({ id: label, label }))
function Settings() {
  const [open, show] = useSampleState('settings.open', false)
  const [activeId, select] = useSampleState('settings.section', 'general')
  const name = useTextField('settings.name', '示例用户')
  const appearance = (
    <Sample name="外观" wide>
      <Appearance />
    </Sample>
  )
  const extra = (
    <>
      <Sample name="通知">
        <Notice />
      </Sample>
      <Sample name="设置表单" wide>
        <Form />
      </Sample>
    </>
  )
  const sections = [
    {
      id: 'account',
      label: '账号',
      view: (
        <Sample name="账号">
          <Input aria-label="显示名称" {...name} />
          <MenuSample choices={accounts} />
        </Sample>
      )
    },
    {
      id: 'models',
      label: '模型',
      view: (
        <Sample name="模型">
          <Models />
          <ModelFooter />
        </Sample>
      )
    },
    {
      id: 'connectors',
      label: '连接器',
      view: (
        <Sample name="连接器" wide>
          <div className="panel stack">
            <div className="line">
              工作区
              <Toggle />
            </div>
            <SecretField />
          </div>
        </Sample>
      )
    }
  ]
  return (
    <>
      <Sample name="设置窗口" wide>
        <SettingsRoot
          wide
          useStore={snapshot({ open, activeId })}
          useSections={snapshot([{ id: 'general', label: '通用' }, ...sections])}
          useShortcuts={snapshot([])}
          useOnboardingSteps={snapshot([])}
          useSessions={snapshot({ byId: {}, phase: 'ready' })}
          useDesktopUpdate={snapshot({})}
          useConnectionState={snapshot('connected')}
          useDocumentPortal={portal}
          actions={{ close: () => show(false), select }}
          t={() => '设置'}
          renderSlot={(slot: string, _: unknown, options?: { fallback?: ReactNode }) => {
            if (slot === 'settings.launcher')
              return (
                <Button aria-haspopup="dialog" onClick={() => show(true)}>
                  打开设置窗
                </Button>
              )
            if (slot === 'settings.header') return '设置'
            if (slot === 'settings.close') return '关闭'
            return options?.fallback
          }}
          renderFactorySlot={(_: string, { id }: { id: string }) => (
            <SampleScope.Provider value="settings.">
              <div className="catalog settings-preview">
                {id === 'general' ? (
                  <>
                    <Appearance />
                    {extra}
                  </>
                ) : (
                  sections.find((s) => s.id === id)?.view
                )}
              </div>
            </SampleScope.Provider>
          )}
        />
      </Sample>
      {appearance}
      {sections.map(({ id, view }) => (
        <div key={id}>{view}</div>
      ))}
      {extra}
    </>
  )
}
const plugins = [
  { title: '文档搜索', Icon: PluginArtworkSearch },
  { title: '终端', Icon: PluginArtworkTerminal }
]
function Market() {
  const [query, search] = useSampleState('market.query', '')
  const [enabled, toggle] = useSampleState('market.enabled', ['文档搜索'])
  const [selected, pick] = useSampleState('market.selected', plugins[0].title)
  const copy = useDetailDocumentLabels({
    title: '开始使用',
    loading: '加载中',
    retry: '重试',
    copy: '复制',
    copied: '已复制',
    codeBlock: '代码',
    wrap: '自动换行',
    unwrap: '取消换行',
    footnotes: '脚注'
  })
  const results = plugins.filter((p) => p.title.includes(query.trim()))
  const name = results.find((p) => p.title === selected)?.title ?? results[0]?.title
  return (
    <div className="stack">
      <Input
        placeholder="搜索插件"
        aria-label="搜索插件"
        type="search"
        value={query}
        onChange={(e) => search(e.target.value)}
        icon={<IconSearchOutlineRegular size={16} />}
      />
      {results.map(({ title, Icon }) => (
        <div className="panel line" key={title}>
          <Button icon={<Icon size={20} />} onClick={() => pick(title)}>
            {title}
          </Button>
          <Switch label={title} checked={enabled.includes(title)} onChange={(on) => toggle(on ? [...enabled, title] : enabled.filter((v) => v !== title))} />
        </div>
      ))}
      {results.length === 0 ? (
        '暂无匹配插件'
      ) : (
        <DetailDocument labels={copy} state={{ status: 'found', markdown: `### ${name}\n\n在工作区打开**${name}**。` }} onRetry={noop} />
      )}
    </div>
  )
}
function Chat() {
  return (
    <Frame>
      <div className="chat-preview">
        <div className="stack">
          <Messages />
          <Reason />
          <Tools />
          <Ask />
          <Approve />
        </div>
        <Composer />
      </div>
    </Frame>
  )
}
function Tasks() {
  const tasks = ['整理需求', '制作样例', '验收']
  const [checked, set] = useSampleState('tasks.checked', [0])
  return (
    <>
      <Sample name="任务进度">
        <progress value={checked.length} max={tasks.length} />
        {checked.length} / {tasks.length}
      </Sample>
      <Sample name="任务列表">
        <div className="stack">
          {tasks.map((task, i) => (
            <Checkbox key={task} label={task} checked={checked.includes(i)} onChange={(on) => set(on ? [...checked, i] : checked.filter((k) => k !== i))} />
          ))}
        </div>
      </Sample>
      <Sample name="执行时间">
        <Pickers />
      </Sample>
      <Sample name="团队">
        <StateDot state="ongoing" />
        设计<Tag tone="info">进行中</Tag>
        <StateDot state="done" />
        开发<Tag tone="success">已完成</Tag>
      </Sample>
    </>
  )
}
function Results() {
  return (
    <>
      <Sample name="文件内容" wide>
        <Source />
      </Sample>
      <Sample name="检索结果" wide>
        <Search />
      </Sample>
      <Sample name="网页结果" wide>
        <Web />
      </Sample>
      <Sample name="命令输出" wide>
        <Terminal />
      </Sample>
      <Sample name="文件变更" wide>
        <Changes />
      </Sample>
      <Sample name="结构化结果" wide>
        <Tree />
      </Sample>
      <Sample name="执行轨迹" wide>
        <Timeline />
      </Sample>
    </>
  )
}
export const scenePages = {
  风险确认弹窗: Risk,
  '设置、账号、模型和连接器': Settings,
  '插件管理、市场和引导页': Market,
  工作区与停靠面板: Workspace,
  完整会话: Chat,
  '任务、计划与团队': Tasks,
  '工具结果、交付与诊断': Results
}
