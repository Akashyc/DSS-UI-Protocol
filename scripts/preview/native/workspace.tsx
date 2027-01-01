import {
  Button,
  IconFolderOpenOutlineRegular,
  IconNewChatOutlineRegular,
  IconSettingsOutlineRegular,
  StateDot,
  ZoomControls
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { zh as panel } from '@deepseek-ai/dsh-client-ui-session-panel/src/client/locales.ts'
import { zh as browserText } from '@deepseek-ai/dsh-client-ui-sidebar-browser/src/client/locales.ts'
import { zh as files } from '@deepseek-ai/dsh-client-ui-sidebar-files/src/client/locales.ts'
import { zh as terminalText } from '@deepseek-ai/dsh-client-ui-sidebar-terminal/src/client/locales.ts'
import { zh as sidebar } from '@deepseek-ai/dsh-client-ui-sidebar/src/client/locales.ts'
import { zh as workspace } from '@deepseek-ai/dsh-client-ui-workspace/src/client/locales.ts'
import { useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'

import DockSurface from '#preview/host/dockkit/components/DockSurface'
import AppFrame from '#preview/host/layout/AppFrame'
import SessionPanel from '#preview/host/session-panel/SessionPanel'
import BrowserBody from '#preview/host/sidebar-browser/view/BrowserBody'
import PreviewFrame from '#preview/host/sidebar-documentpreview/PreviewFrame'
import FileTree from '#preview/host/sidebar-files/FileTree'
import TerminalBody from '#preview/host/sidebar-terminal/terminal#TerminalBody'
import SidebarRoot from '#preview/host/sidebar/SidebarRoot'
import SessionDeleteConfirmDialog from '#preview/host/workspace/session-actions/DeleteSession#SessionDeleteConfirmDialog'

import { Changes, Source, Text } from './content.tsx'
import { labels, noop, snapshot } from './fixtures.ts'
import { createDock, SceneContext, useSampleState } from './sample-state.ts'
import { Sample } from './shared.tsx'

const entries = ['docs/README.md', 'docs/计划.md', 'src/theme.ts', 'package.json'].map((path) => ({
  path,
  name: path.split('/').at(-1),
  meta: { kind: 'file' }
}))
export function Files({ open }: { open?: (path: string) => void }) {
  const [expanded, set] = useSampleState('files.expanded', ['docs', 'src'])
  const [current, choose] = useSampleState('files.current', 'docs/README.md')
  return (
    <FileTree
      root=""
      entries={entries}
      expanded={expanded}
      current={current}
      useFactorySlot={(_name: string, empty: unknown) => empty}
      onToggle={({ path }: { path: string }, show: boolean) => set((rows) => (show ? [...rows, path] : rows.filter((row) => row !== path)))}
      onOpen={({ path }: { path: string }) => {
        choose(path)
        open?.(path)
      }}
      t={labels(files)}
    />
  )
}
function Document({ path = 'docs/README.md' }: { path?: string }) {
  const [zoom, set] = useSampleState('document.zoom', 1)
  return (
    <div className="frame">
      <PreviewFrame
        path={path}
        pathTrigger={{}}
        onNavigate={noop}
        renderFactorySlot={() => null}
        useTabInfo={() => ({ tab: { actions: {} } })}
        tools={
          <ZoomControls
            visible
            zoom={zoom}
            onZoom={set}
            onActiveChange={noop}
            labels={{ controls: '缩放', out: '缩小', into: '放大', menu: '选择缩放比例', value: (n) => `${n}%` }}
          />
        }
      >
        <div className="document" style={{ zoom }}>
          {path.endsWith('.ts') ? <Source /> : <Text text={`### ${path.split('/').at(-1)}\n\n- 基础控件\n- 特殊组件\n- 组合场景`} />}
        </div>
      </PreviewFrame>
    </div>
  )
}
function Dock() {
  const scene = useContext(SceneContext)
  const [dock] = useState(scene?.getDock ?? createDock)
  const { state, canSplit } = useSyncExternalStore(dock.subscribe, dock.getSnapshot)
  const intents = useMemo(
    () => ({
      focusTab: dock.focusTab.bind(dock),
      focusPane: dock.focusPane.bind(dock),
      splitPane: dock.splitPane.bind(dock),
      addTab: dock.addTab.bind(dock),
      closeTab: dock.closeTab.bind(dock),
      duplicateTab: dock.duplicateTab.bind(dock),
      floatTab: dock.floatTab.bind(dock),
      unfloatPane: dock.unfloatPane.bind(dock),
      placeTab: dock.placeTab.bind(dock),
      dropTab: dock.dropTab.bind(dock),
      moveFloat: dock.moveFloat.bind(dock),
      resizeFloat: dock.resizeFloat.bind(dock),
      resizeSplit: dock.resizeSplit.bind(dock)
    }),
    [dock]
  )
  return (
    <div className="frame">
      <DockSurface
        state={state}
        canSplit={canSplit}
        labels={{
          emptyPane: '空窗格',
          splitPane: '拆分',
          splitPaneDisabled: '无法拆分',
          splitPaneNarrow: '空间不足',
          closeTab: '关闭标签',
          addTab: '新建标签',
          dockFloat: '停靠',
          closeFloat: '关闭浮窗',
          dropZone: { center: '居中', left: '左', right: '右', top: '上', bottom: '下' }
        }}
        intents={intents}
        renderTab={({ title }: { title: string }) => <div className="document">{title}</div>}
      />
    </div>
  )
}

function Side({ collapsed, width, toggle }: { collapsed: boolean; width: number; toggle: () => void }) {
  const [active, set] = useSampleState('side.active', 'preview')
  return (
    <SidebarRoot
      width={width}
      collapsed={collapsed}
      drawer={false}
      animating={false}
      toggleSidebar={toggle}
      usePanels={snapshot([
        { id: 'preview', label: '组件预览' },
        { id: 'history', label: '历史会话' }
      ])}
      useEntryPins={snapshot([])}
      useEntryActions={snapshot(false)}
      useShortcuts={snapshot([])}
      useRemoteAccess={() => true}
      usePanelInfo={snapshot({ activePanelId: active })}
      selectPanel={set}
      startSession={() => set('new')}
      trackEntryClick={noop}
      t={labels(sidebar)}
      renderFactorySlot={(name: string) => (name === 'sidebar.panel.icon' ? <IconFolderOpenOutlineRegular size={16} /> : null)}
      renderSlot={(name: string, _props: unknown, opts?: { fallback?: ReactNode; children?: ReactNode }) =>
        name === 'sidebar.settings' ? (
          <Button aria-label="设置" onClick={() => set('settings')}>
            <IconSettingsOutlineRegular size={16} />
            {!collapsed && '设置'}
          </Button>
        ) : (
          (opts?.fallback ?? opts?.children)
        )
      }
    />
  )
}
export function Frame({ demo, children }: { children?: ReactNode; demo?: { open: boolean; toggle: () => void } }) {
  const [layout, update] = useSampleState('frame.layout', {
    viewportWidth: 840,
    sidebar: 238,
    rightbar: 220,
    rightbarTrack: !children,
    rightbarShown: !children,
    narrowExpanded: true
  })
  const actions = useMemo(
    () => ({
      setViewportWidth: (width: number) => update((s) => (s.viewportWidth === width ? s : { ...s, viewportWidth: width })),
      setSidebar: (width: number) => update((s) => ({ ...s, sidebar: Math.max(145, width) })),
      setRightbar: (width: number) => update((s) => ({ ...s, rightbar: Math.max(120, width) })),
      toggleSidebar: () => update((s) => ({ ...s, sidebar: s.sidebar ? 0 : 238, narrowExpanded: !s.narrowExpanded }))
    }),
    [update]
  )
  return (
    <div className={children ? 'frame chat-frame' : 'frame'}>
      <AppFrame
        useStore={snapshot({
          layoutInfo: demo
            ? { ...layout, viewportWidth: 1080, sidebar: demo.open ? 238 : 0, narrowExpanded: demo.open, rightbarShown: false, rightbarTrack: false }
            : layout
        })}
        useSessions={snapshot({ byId: {} })}
        usePanelInfo={snapshot({ activePanelId: null })}
        useFoldedLandscape={snapshot(false)}
        useSidebarOccupied={snapshot(true)}
        actions={demo ? { ...actions, toggleSidebar: demo.toggle, setViewportWidth: noop } : actions}
        t={() => 'DSH · 原生组件'}
        renderSlot={(name: string, props: { collapsed: boolean; width: number }) => {
          if (name === 'sidebar') return <Side {...props} toggle={demo?.toggle ?? actions.toggleSidebar} />
          if (demo || children) return name === 'main' ? (children ?? null) : null
          if (name === 'main')
            return (
              <div className="document">
                <Button onClick={actions.toggleSidebar} icon={<IconNewChatOutlineRegular size={16} />}>
                  会话
                </Button>
              </div>
            )
          if (name === 'rightbar') return <Files />
          return null
        }}
      />
    </div>
  )
}
function SidebarPanel() {
  const [collapsed, set] = useSampleState('sidebarPanel.collapsed', false)
  return (
    <div className="window-pair">
      <div style={{ width: collapsed ? 56 : 234 }}>
        <Side width={collapsed ? 56 : 234} collapsed={collapsed} toggle={() => set(!collapsed)} />
      </div>
      <div className="activity">
        <SessionPanel
          sessionId="preview"
          useProbes={snapshot({ get: () => true })}
          createProbeRef={() => noop}
          useVisibility={snapshot({ pinned: true })}
          useActivityItems={snapshot(new Map())}
          watchActivityItems={() => noop}
          moveSection={noop}
          closeOverlay={noop}
          useSections={snapshot([
            { id: 'workspace', label: '工作区', kind: 'custom' },
            { id: 'activity-list', label: '活动', kind: 'custom' }
          ])}
          renderSlot={(name: string, _props: unknown, options: { only: string }) =>
            name === 'conversation.session.panel.section' ? (
              <div data-slot={name}>
                <div data-slot-item="">
                  {options.only === 'workspace' ? (
                    <Files />
                  ) : (
                    <div className="line">
                      <StateDot state="ongoing" />
                      正在整理文件
                    </div>
                  )}
                </div>
              </div>
            ) : null
          }
          t={labels(panel)}
          useMediaQuery={() => false}
          useContextMenu={() => ({})}
        />
      </div>
    </div>
  )
}
// 两栏共用虚构请求，只关闭样例，不连接任何会话服务。
function DeleteSession() {
  const [target, select] = useSampleState<'main' | 'side' | null>('session.delete', null)
  const side = target === 'side'
  return (
    <>
      <Button variant="outline" onClick={() => select('main')}>
        删除会话
      </Button>
      <Button variant="outline" onClick={() => select('side')}>
        删除侧边对话
      </Button>
      <SessionDeleteConfirmDialog
        useDeleteRequest={snapshot(target && { sessionId: target, blank: false, title: side ? '配色讨论' : '组件预览', sideConversation: side })}
        settleSessionDelete={() => select(null)}
        deleteSession={noop}
        t={labels(workspace)}
      />
    </>
  )
}
export function Shell() {
  return (
    <>
      <Sample name="窗口框架与分栏" wide>
        <Frame />
      </Sample>
      <Sample name="会话侧栏与活动面板" wide>
        <SidebarPanel />
      </Sample>
      <Sample name="会话删除确认" wide>
        <DeleteSession />
      </Sample>
      <Sample name="停靠窗格" wide>
        <Dock />
      </Sample>
    </>
  )
}
export function Workspace() {
  const [path, set] = useSampleState('workspace.path', 'docs/README.md')
  return (
    <div className="stack">
      <div className="workspace">
        <Files open={set} />
        <Document path={path} />
      </div>
      <Dock />
    </div>
  )
}
// 只给官方外框提供本地状态。浏览器没有导航目标，终端只回放固定快照。
const tab = { id: 'preview', visible: true, navigation: {}, actions: { bindCommands: () => noop } }
const terminal = { mount: () => noop, acknowledge: noop, write: noop }
const info = { state: 'exited', exitCode: 0, cols: 40, rows: 7 }
function PreviewFrames() {
  const [revision, restart] = useSampleState('previewFrames.revision', 1)
  const [sandbox, setSandbox] = useSampleState('previewFrames.sandbox', true)
  const [invalid, showError] = useSampleState('previewFrames.invalid', false)
  return (
    <div className="stack">
      <Document />
      <div className="frame">
        <BrowserBody
          useTabInfo={() => ({ tab })}
          useStore={snapshot({ byTab: {} })}
          mount={emptyMount}
          useBrowserState={() => ({ frame: { sandboxEnabled: sandbox, error: invalid ? {} : undefined } })}
          setSandbox={(_id: string, on: boolean) => setSandbox(on)}
          loadUrl={() => showError(true)}
          reload={() => showError(false)}
          t={labels({ ...browserText, start: '离线预览', 'load.failed': '离线预览不访问网页' })}
        />
      </div>
      <div className="frame terminal">
        <TerminalBody
          useTabInfo={() => ({ tab: { ...tab, actions: { openTab: () => restart((n) => n + 1) } } })}
          view={() => terminal}
          useTheme={snapshot({ fontFamilies: { terminal: 'monospace' }, fontSizes: { terminal: 14 } })}
          useTerminal={() => ({
            phase: 'closed',
            info,
            writable: false,
            render: {
              revision,
              frame: { type: 'snapshot', info, screen: revision % 2 === 0 ? '$ echo DSH\r\nDSH' : '$ pnpm run build\r\n\x1b[32m✓\x1b[0m 预览已生成' }
            }
          })}
          t={labels(terminalText)}
        />
      </div>
    </div>
  )
}
function emptyMount() {
  return noop
}
export function Delivery() {
  return (
    <>
      <Sample name="工作区文件树" wide>
        <Files />
      </Sample>
      <Sample name="代码差异" wide>
        <Changes />
      </Sample>
      <Sample name="文档、浏览器与终端外框" wide>
        <PreviewFrames />
      </Sample>
    </>
  )
}
