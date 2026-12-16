import {
  AnimatedRows,
  Button,
  Checkbox,
  ConnectionIndicator,
  DisclosureRow,
  DropZone,
  FileTypeIcon,
  HoverCard,
  IconChevronDownOutlineRegular,
  IconCloseOutlineRegular,
  IconCopyOutlineRegular,
  IconEditOutlineRegular,
  IconEyeOffOutlineRegular,
  IconEyeOutlineRegular,
  IconFolderOpenOutlineRegular,
  IconLayersOutlineRegular,
  IconPlusOutlineRegular,
  IconSearchOutlineRegular,
  IconSettingsOutlineRegular,
  IconTrashOutlineRegular,
  IconUploadOutlineRegular,
  InlineEditor,
  Input,
  InspectButton,
  MarqueeText,
  Menu,
  PathLabel,
  PermissionIconReadOnlyRegular,
  PermissionIconWorkspaceWriteRegular,
  PermissionIconFullAccessRegular,
  Pill,
  SegmentedControl,
  SegmentedTabs,
  SettingsForm,
  SettingsSecretField,
  SettingsValueField,
  ShortcutKeys,
  StateDot,
  Switch,
  Tag,
  TextShimmer,
  Toast,
  Tooltip
} from '@deepseek-ai/dsh-client-ui-primitives/client'
import { zh as theme } from '@deepseek-ai/dsh-client-ui-theme/src/client/locales.ts'
import { useId } from 'react'

import AccountAvatar from '#preview/host/settings-account/AccountAvatar'
import LoadingIndicator from '#preview/host/sidebar-documentpreview/LoadingIndicator'
import AppearanceRow from '#preview/host/theme/AppearanceRow'

import { Meter } from './composer.tsx'
import { Content, Picture } from './content.tsx'
import { labels, noop, picture, snapshot } from './fixtures.ts'
import { useSampleState, useTextField } from './sample-state.ts'
import { Sample, SaveButtons, ModelFooter, MenuSample, Dialog } from './shared.tsx'
import { Files } from './workspace.tsx'

const colors = [
  ['底色', 'bg-base'],
  ['面板', 'bg-layer-1'],
  ['浮层', 'bg-layer-3'],
  ['分界', 'border-l2'],
  ['主按钮', 'button-primary-fill'],
  ['强调', 'brand-primary'],
  ['完成', 'state-success-primary'],
  ['警告', 'state-warn-primary'],
  ['错误', 'state-error-primary']
]
export function Visuals() {
  return (
    <>
      <Sample name="配色与层级" wide>
        <div className="swatches">
          {colors.map(([label, token]) => (
            <span key={label}>
              <i style={{ backgroundColor: `var(--dsw-alias-${token})` }} />
              {label}
            </span>
          ))}
        </div>
      </Sample>
      <Sample name="文字">
        <strong style={{ fontSize: 21 }}>标题</strong>
        <span>正文</span>
        <small>辅助文字</small>
        <code>Button</code>
      </Sample>
      <Sample name="图标">
        <IconFolderOpenOutlineRegular size={20} />
        <IconLayersOutlineRegular size={20} />
        <IconSearchOutlineRegular size={20} />
        <IconSettingsOutlineRegular size={20} />
      </Sample>
      <Sample name="尺寸与形状">
        <Button variant="primary">常规</Button>
        <Button size="sm" variant="outline">
          紧凑
        </Button>
        <Tag tone="info">标签</Tag>
      </Sample>
      <Sample name="材质与层次">
        {[1, 2, 3].map((i) => (
          <span className="surface" key={i} style={{ boxShadow: `var(--dsw-shadow-lv${i})` }}>
            层级 {i}
          </span>
        ))}
      </Sample>
      <Sample name="动效">
        <Toggle />
        <TextShimmer active>正在生成</TextShimmer>
      </Sample>
    </>
  )
}

function ActionMenu() {
  const [open, setOpen] = useSampleState('actionMenu.open', false)
  const [action, setAction] = useSampleState('actionMenu.action', '')
  return (
    <>
      <Menu
        portal
        open={open}
        anchor={
          <Button variant="outline" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            更多操作
            <IconChevronDownOutlineRegular size={14} />
          </Button>
        }
        items={[
          {
            id: '导出',
            label: '导出',
            submenu: [
              { id: '文档', label: '文档' },
              { id: '图片', label: '图片' }
            ]
          },
          { id: '归档', label: '归档', disabled: true },
          { type: 'separator', id: 'line' },
          { id: '移除', label: '移除', danger: true, icon: <IconTrashOutlineRegular size={16} /> }
        ]}
        onSelect={(id) => {
          setAction(id)
          setOpen(false)
        }}
        onClose={() => setOpen(false)}
      />
      {action && <Toast key={action} text={action} onDone={() => setAction('')} />}
    </>
  )
}
function Actions() {
  const [action, setAction] = useSampleState('actions.action', '')
  return (
    <>
      <Sample name="按钮">
        <SaveButtons />
      </Sample>
      <Sample name="模型设置">
        <ModelFooter />
      </Sample>
      {(['md', 'sm'] as const).map((size) => (
        <Sample key={size} name={size === 'md' ? '常规' : '紧凑'}>
          {(['primary', 'outline', 'ghost', 'toolbar'] as const).map((variant, i) => {
            const name = ['主要', '描边', '文字', '工具'][i]
            return (
              <Button variant={variant} size={size} key={variant} onClick={() => setAction(name)}>
                {name}
              </Button>
            )
          })}
        </Sample>
      ))}
      <Sample name="图标按钮">
        <Button variant="primary" icon={<IconPlusOutlineRegular size={16} />} onClick={() => setAction('新建')}>
          新建
        </Button>
        <Button variant="outline" icon={<IconEditOutlineRegular size={16} />} onClick={() => setAction('编辑')}>
          编辑
        </Button>
        <Tooltip label="复制">
          <Button variant="toolbar" aria-label="复制" onClick={() => setAction('复制')}>
            <IconCopyOutlineRegular size={16} />
          </Button>
        </Tooltip>
      </Sample>
      <Sample name="行内操作">
        <div data-inspect-scope="">
          项目记录 <InspectButton label="查看" onClick={() => setAction('查看')} />
        </div>
      </Sample>
      <Sample name="组合操作">
        <ActionMenu />
        <Button className="danger" onClick={() => setAction('移除')}>
          移除
        </Button>
        <a
          href="#details"
          onClick={(e) => {
            e.preventDefault()
            setAction('查看详情')
          }}
        >
          查看详情
        </a>
      </Sample>
      <Sample name="禁用">
        <Button variant="primary" disabled>
          保存
        </Button>
        <Button variant="outline" disabled>
          提交
        </Button>
        <Button disabled>取消</Button>
      </Sample>
      {action && <Toast key={action} text={action} onDone={() => setAction('')} />}
    </>
  )
}

export function SecretField() {
  const [value, setValue] = useSampleState('secretField.value', '')
  return (
    <SettingsSecretField id={useId()} label="密钥" text={value} disabled={false} configured={false} hint="输入示例" stateLabel="未配置" onEdit={setValue} />
  )
}

function Inputs() {
  const single = useTextField('inputs.single')
  const search = useTextField('inputs.search')
  const message = useTextField('inputs.message')
  const password = useTextField('inputs.password', 'sample')
  const quantity = useTextField('inputs.quantity', '3')
  const [shown, reveal] = useSampleState('inputs.shown', false)
  const [editing, edit] = useSampleState('inputs.editing', false)
  const [name, rename] = useSampleState('inputs.name', '草稿')
  const [draft, change] = useSampleState('inputs.draft', name)
  const [shortcut, record] = useSampleState('inputs.shortcut', '按下快捷键')
  return (
    <>
      <Sample name="单行输入">
        <Input aria-label="单行输入" placeholder="输入名称" {...single} />
      </Sample>
      <Sample name="搜索">
        <Input type="search" aria-label="搜索" icon={<IconSearchOutlineRegular size={16} />} placeholder="搜索会话" {...search} />
      </Sample>
      <Sample name="多行输入">
        <textarea className="text-area" aria-label="多行输入" rows={3} placeholder="输入消息" {...message} />
      </Sample>
      <Sample name="行内编辑">
        {editing ? (
          <InlineEditor
            label="重命名"
            value={draft}
            onChange={change}
            onSave={() => {
              rename(draft.trim() || name)
              edit(false)
            }}
            onCancel={() => edit(false)}
          />
        ) : (
          <Button
            icon={<IconEditOutlineRegular size={16} />}
            onClick={() => {
              change(name)
              edit(true)
            }}
          >
            {name}
          </Button>
        )}
      </Sample>
      <Sample name="密码">
        <Input type={shown ? 'text' : 'password'} aria-label="密码示例" autoComplete="off" {...password} />
        <Button aria-label={shown ? '隐藏' : '显示'} onClick={() => reveal(!shown)}>
          {shown ? <IconEyeOffOutlineRegular size={16} /> : <IconEyeOutlineRegular size={16} />}
        </Button>
      </Sample>
      <Sample name="数字步进">
        <Input type="number" aria-label="数量" min="1" {...quantity} />
      </Sample>
      <Sample name="快捷键">
        <Input
          aria-label="快捷键"
          readOnly
          value={shortcut}
          onKeyDown={(e) => {
            if (['Tab', 'Escape', 'Control', 'Meta', 'Alt', 'Shift'].includes(e.key)) return
            e.preventDefault()
            record([e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.metaKey && 'Meta', e.shiftKey && 'Shift', e.key.toUpperCase()].filter(Boolean).join(' + '))
          }}
        />
      </Sample>
      <Sample name="只读与禁用">
        <Input aria-label="只读" value="只读" readOnly />
        <Input aria-label="禁用" disabled placeholder="禁用" />
      </Sample>
    </>
  )
}

export function Toggle() {
  const [on, toggle] = useSampleState('toggle.on', true)
  return <Switch label="启用" checked={on} onChange={toggle} />
}

export function Appearance() {
  const [preference, change] = useSampleState('appearance.preference', 'system')
  return <AppearanceRow useStore={snapshot({ preference })} setTheme={change} t={labels(theme)} />
}
function Choices() {
  const [checked, setChecked] = useSampleState('choices.checked', true)
  const [partial, setPartial] = useSampleState<boolean | undefined>('choices.partial', undefined)
  const [option, select] = useSampleState('choices.option', '普通')
  const [tag, mark] = useSampleState('choices.tag', '全部')
  const [radio, change] = useSampleState('choices.radio', '本地')
  return (
    <>
      <Sample name="复选框">
        <Checkbox label="记住选择" checked={checked} onChange={setChecked} />
        <Checkbox label="全选" checked={!!partial} indeterminate={partial === undefined} onChange={setPartial} />
        <Checkbox label="禁用" checked disabled onChange={() => {}} />
      </Sample>
      <Sample name="单选框">
        {['本地', '远程'].map((s) => (
          <label key={s}>
            <input type="radio" name="location" checked={radio === s} onChange={() => change(s)} />
            {s}
          </label>
        ))}
      </Sample>
      <Sample name="开关">
        <Toggle />
        <Switch label="已启用且禁用" checked disabled onChange={() => {}} />
        <Switch label="已停用且禁用" checked={false} disabled onChange={() => {}} />
      </Sample>
      <Sample name="分段选项">
        <SegmentedControl
          label="模式"
          id={useId()}
          value={option}
          options={['普通', '快速', '深度'].map((value) => ({ value, label: value }))}
          onChange={select}
        />
      </Sample>
      <Sample name="选择卡" wide>
        <Appearance />
      </Sample>
      <Sample name="可选标签">
        {['全部', '进行中', '已完成'].map((label) => (
          <Pill key={label} active={tag === label} onClick={() => mark(label)}>
            {label}
          </Pill>
        ))}
      </Sample>
      <Sample name="下拉选择">
        <MenuSample />
      </Sample>
    </>
  )
}

function Tabs() {
  const [current, choose] = useSampleState('tabs.current', '文件')
  const id = useId()
  const item = (label: string) => ({ label, value: label, id: id + label, panelId: `${id}panel${label}` })
  const items = [item('文件'), item('变更'), item('历史')] as const
  return (
    <div className="stack">
      <SegmentedTabs size="sm" items={items} label="工作区" value={current} onChange={choose} />
      <div role="tabpanel" id={`${id}panel${current}`} aria-labelledby={id + current}>
        {current === '文件' ? 'index.ts' : current === '变更' ? '2 处修改' : '首次提交'}
      </div>
    </div>
  )
}

function Folder() {
  const [open, toggle] = useSampleState('folder.open', true)
  return (
    <DisclosureRow icon={<IconFolderOpenOutlineRegular size={16} />} title="项目文档" expandable open={open} expandOnRowClick onToggle={() => toggle(!open)}>
      <PathLabel path="docs/README.md" />
    </DisclosureRow>
  )
}

function Navigation() {
  const [path, setPath] = useSampleState('navigation.path', 2)
  return (
    <>
      <Sample name="页签">
        <Tabs />
      </Sample>
      <Sample name="面包屑">
        {['工作区', '项目文档', 'README.md'].slice(0, path + 1).map((label, i) => (
          <Button key={label} size="sm" onClick={() => setPath(i === path ? 2 : i)}>
            {i > 0 ? ' / ' : ''}
            {label}
          </Button>
        ))}
      </Sample>
      <Sample name="树节点" wide>
        <Files />
      </Sample>
      <Sample name="折叠行">
        <Folder />
      </Sample>
    </>
  )
}

export function Form() {
  const [mode, setMode] = useSampleState('form.mode', '可编辑')
  const [saved, save] = useSampleState('form.saved', '10')
  const [draft, setDraft] = useSampleState('form.draft', '20')
  const writable = mode !== '只读'
  const text = writable ? draft : saved
  const validDraft = /^[1-9]\d?$/u.test(draft)
  const invalid = writable && !validDraft
  function edit(value: string) {
    setDraft(value)
    setMode('可编辑')
  }
  return (
    <div className="panel stack">
      <SegmentedControl
        id={useId()}
        label="表单状态"
        options={['可编辑', '只读', '保存失败'].map((value) => ({ value, label: value }))}
        value={mode}
        onChange={(next) => {
          if (next === '保存失败' && (!validDraft || draft === saved)) setDraft(saved === '20' ? '30' : '20')
          setMode(next)
        }}
      />
      <SettingsForm
        labels={{ unavailable: '设置不可用', readOnly: '设置为只读', saveFailed: '保存失败，请重试', save: '保存', saving: '正在保存' }}
        state={{ available: true, writable, dirty: text !== saved, invalid, saving: false, failed: mode === '保存失败' }}
        onSave={() => {
          save(draft)
          setMode('可编辑')
        }}
        onDiscard={noop}
      >
        <SettingsValueField
          id={useId()}
          label="每页条数"
          help={{ label: '每页条数说明', content: '默认每页显示 10 条记录。' }}
          numeric
          text={text}
          overridden={text !== '10'}
          overriddenLabel="自定义"
          resetLabel="重置"
          invalid={invalid}
          invalidLabel="请输入 1 到 99 的整数"
          disabled={!writable}
          onEdit={edit}
          onReset={() => edit('10')}
        />
      </SettingsForm>
    </div>
  )
}

function Containers() {
  const [items, setItems] = useSampleState('containers.items', [1, 2])
  const [drag, setDrag] = useSampleState('containers.drag', false)
  return (
    <>
      <Sample name="设置表单" wide>
        <Form />
      </Sample>
      <Sample name="面板" wide>
        <div className="panel stack">
          <SecretField />
          <div className="line">
            自动保存
            <Toggle />
          </div>
        </div>
      </Sample>
      <Sample name="工具栏">
        <Button variant="outline" size="sm" icon={<IconPlusOutlineRegular size={14} />} onClick={() => setItems((s) => [...s, (s.at(-1) ?? 0) + 1])}>
          添加一行
        </Button>
      </Sample>
      <Sample name="列表行">
        <AnimatedRows className="list" resetKey="rows" ready rowKeys={items.map(String)}>
          {items.map((i) => (
            <div className="line" key={i} data-row-key={i}>
              分组 {i}
              <Button size="sm" aria-label={`移除分组 ${i}`} onClick={() => setItems((s) => s.filter((n) => n !== i))}>
                <IconCloseOutlineRegular size={14} />
              </Button>
            </div>
          ))}
        </AnimatedRows>
      </Sample>
      <Sample name="拖放区">
        <Button onClick={() => setDrag(!drag)}>{drag ? '收起' : '显示落点'}</Button>
        <div className="drop-frame">
          {drag && (
            <DropZone
              rect={{ left: 0, top: 0, width: 210, height: 88 }}
              icon={<IconUploadOutlineRegular size={18} />}
              label="拖入文件"
              onDrop={() => setDrag(false)}
            />
          )}
        </div>
      </Sample>
    </>
  )
}

function Overlays() {
  return (
    <>
      <Sample name="菜单">
        <MenuSample />
      </Sample>
      <Sample name="子菜单">
        <ActionMenu />
      </Sample>
      <Sample name="悬停卡">
        <HoverCard anchor={<Button variant="outline">项目资料</Button>} surface="theme" content={<PathLabel path="docs/README.md" />} />
      </Sample>
      <Sample name="气泡提示">
        <Tooltip portal label="新建会话" shortcutKeys={['Ctrl', 'N']}>
          <Button variant="toolbar" aria-label="新建会话">
            <IconPlusOutlineRegular size={18} />
          </Button>
        </Tooltip>
      </Sample>
      <Sample name="弹窗">
        <Dialog />
      </Sample>
      <Sample name="图片灯箱">
        <Picture />
      </Sample>
    </>
  )
}

export function Notice() {
  const [shown, set] = useSampleState('notice.shown', false)
  return (
    <>
      <Button variant="outline" onClick={() => set(true)}>
        显示通知
      </Button>
      {shown && <Toast text="更改已保存" tone="success" onDone={() => set(false)} />}
    </>
  )
}
function Feedback() {
  const name = useTextField('feedback.name', '重复名称')
  const [percent, change] = useSampleState('feedback.percent', 64)
  return (
    <>
      <Sample name="短通知">
        <Notice />
      </Sample>
      <Sample name="提示条" wide>
        <div role="status" className="panel line">
          <Tag tone="warning">离线</Tag>
          <span>更改仅保留在本地</span>
        </div>
      </Sample>
      <Sample name="字段错误">
        <Input aria-label="名称" aria-invalid {...name} />
        <span className="danger">名称已存在</span>
      </Sample>
      <Sample name="加载">
        <LoadingIndicator label="正在加载" inline />
        <TextShimmer active>正在思考</TextShimmer>
      </Sample>
      <Sample name="骨架屏">
        <div className="skeleton" />
      </Sample>
      <Sample name="进度环">
        <Meter />
      </Sample>
      <Sample name="进度条">
        <progress value={percent} max={100} aria-label="完成进度" />
        <input aria-label="调整进度" type="range" value={percent} onChange={(e) => change(Number(e.target.value))} />
        {percent}%
      </Sample>
    </>
  )
}
function Marks() {
  const [offline, set] = useSampleState('marks.offline', true)
  return (
    <>
      <Sample name="标签">
        {(['neutral', 'outline', 'info', 'success', 'warning', 'danger'] as const).map((tone, i) => (
          <Tag key={tone} tone={tone}>
            {['默认', '描边', '信息', '完成', '警告', '失败'][i]}
          </Tag>
        ))}
      </Sample>
      <Sample name="状态点">
        {(['idle', 'ongoing', 'done', 'warning', 'error'] as const).map((state) => (
          <StateDot key={state} state={state} size={14} />
        ))}
      </Sample>
      <Sample name="连接">
        <ConnectionIndicator
          state={offline ? 'disconnected' : 'recovered'}
          disconnectedLabel="连接中断"
          connectingLabel="连接中"
          recoveredLabel="已恢复"
          reconnectActionLabel="重连"
          restartActionLabel="重启"
          onReconnect={() => set(false)}
        />
      </Sample>
      <Sample name="头像与徽标">
        <span style={{ width: 24, height: 24 }}>
          <AccountAvatar avatar={{ status: 'ready', url: picture }} avatarFailed={noop} />
        </span>
        <Tag tone="info">3</Tag>
      </Sample>
      <Sample name="权限图标">
        <PermissionIconReadOnlyRegular size={18} />
        <PermissionIconWorkspaceWriteRegular size={18} />
        <PermissionIconFullAccessRegular size={18} />
      </Sample>
      <Sample name="文件图标">
        {['code.ts', 'README.md', 'photo.png', 'book.pdf', 'data.xlsx'].map((path) => (
          <FileTypeIcon key={path} path={path} size={22} />
        ))}
      </Sample>
      <Sample name="路径">
        <PathLabel path="workspace/docs/README.md" />
      </Sample>
      <Sample name="快捷键">
        <ShortcutKeys keys={['Ctrl', 'Shift', 'P']} />
      </Sample>
    </>
  )
}
function Scrolling() {
  const path = 'workspace/packages/components/preview/native/components/README.md'
  return (
    <>
      <Sample name="长文本">
        <div className="truncate">
          <MarqueeText>{path}</MarqueeText>
        </div>
      </Sample>
      <Sample name="横纵滚动">
        <div className="scroll-window" tabIndex={0}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i}>
              {i + 1}　{path}
            </div>
          ))}
        </div>
      </Sample>
    </>
  )
}
export const basePages = {
  操作: Actions,
  输入: Inputs,
  选择: Choices,
  导航: Navigation,
  容器: Containers,
  浮层: Overlays,
  反馈: Feedback,
  标识: Marks,
  内容: Content,
  滚动: Scrolling
}
