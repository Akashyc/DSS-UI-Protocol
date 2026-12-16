import { IconChevronDownOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/src/client/icons/index.tsx'
import { FONT_SIZE_SPECS } from '@deepseek-ai/dsh-client-ui-theme/src/theme-settings.ts'
import { useLayoutEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

import { Button } from '#preview/controls/Button'
import { Checkbox } from '#preview/controls/Checkbox'
import { Menu } from '#preview/controls/Menu'
import { Modal } from '#preview/controls/Modal'
import { Switch } from '#preview/controls/Switch'
import { EditorFooter } from '#preview/EditorFooter'

import './page.css'

function Sample({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section>
      <h2>{name}</h2>
      <div className="examples">{children}</div>
    </section>
  )
}

const choices = ['自动选择', '快速', '深度思考'].map((label) => ({ id: label, label }))

function MenuSample() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(choices[0].id)
  const [search, setSearch] = useState('')
  function close() {
    setOpen(false)
    setSearch('')
  }
  return (
    <Menu
      portal
      align="end"
      open={open}
      anchor={
        <Button variant="outline" aria-haspopup="menu" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}>
          {selected}
          <IconChevronDownOutlineRegular size={14} />
        </Button>
      }
      items={choices.filter((item) => item.label.includes(search.trim()))}
      search={{ label: '搜索', clearLabel: '清空搜索', emptyMessage: '无匹配项', value: search, onChange: setSearch }}
      selectedId={selected}
      onSelect={(id) => {
        setSelected(id)
        close()
      }}
      onClose={close}
    />
  )
}

function NativePage() {
  const [dark, setDark] = useState(false)
  const [saved, setSaved] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [checked, setChecked] = useState(true)
  const [enabled, setEnabled] = useState(true)
  const [dialog, setDialog] = useState(false)

  useLayoutEffect(() => {
    document.body.toggleAttribute('data-ds-dark-theme', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  return (
    <main>
      <header>
        <h1>原生组件</h1>
        <div className="examples">
          深色
          <Switch label="深色" checked={dark} onChange={setDark} />
        </div>
      </header>
      <Sample name="按钮">
        <Button onClick={() => setSaved(false)}>取消</Button>
        <Button variant="primary" onClick={() => setSaved(true)}>
          {saved ? '已保存' : '保存'}
        </Button>
      </Sample>
      <Sample name="模型设置">
        <EditorFooter
          busy={false}
          submitDisabled={false}
          submitLabelKey="apply"
          submitBusyLabelKey="applying"
          t={(key) => (key === 'cancel' ? '取消' : submitted ? '已提交' : '提交')}
          onCancel={() => setSubmitted(false)}
          onSubmit={() => setSubmitted(true)}
        />
      </Sample>
      <Sample name="复选框">
        <Checkbox label="记住选择" checked={checked} onChange={setChecked} />
      </Sample>
      <Sample name="开关">
        <Switch label="启用" checked={enabled} onChange={setEnabled} />
        <Switch label="已启用且禁用" checked disabled onChange={() => {}} />
      </Sample>
      <Sample name="菜单">
        <MenuSample />
      </Sample>
      <Sample name="弹窗">
        <Button variant="outline" onClick={() => setDialog(true)}>
          打开弹窗
        </Button>
        <Modal
          open={dialog}
          title="保存更改"
          closeLabel="关闭"
          onClose={() => setDialog(false)}
          footer={
            <>
              <Button onClick={() => setDialog(false)}>取消</Button>
              <Button variant="primary" onClick={() => setDialog(false)}>
                确认
              </Button>
            </>
          }
        >
          保存当前选择？
        </Modal>
      </Sample>
    </main>
  )
}

type ThemeHost = {
  effect: (start: () => () => void) => void
  on: () => void
}

/** 官方主题只需随文档安装和释放。切换明暗时使用同一套默认图标。 */
export function mount(install: (host: ThemeHost) => void) {
  const cleanups: Array<() => void> = []
  install({
    effect: (start) => cleanups.push(start()),
    on() {}
  })
  for (const { variable, default: size } of Object.values(FONT_SIZE_SPECS)) {
    document.body.style.setProperty(variable, `${size}px`)
  }
  const root = createRoot(document.getElementById('root')!)
  root.render(<NativePage />)
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return
    root.unmount()
    for (const cleanup of cleanups) cleanup()
  })
}
