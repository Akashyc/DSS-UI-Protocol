import { Button, Menu, Modal, IconChevronDownOutlineRegular } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { type ReactNode } from 'react'

import { EditorFooter } from '#preview/EditorFooter'

import { useSampleState } from './sample-state.ts'

export function Sample({ name, children, wide = false }: { name: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={wide ? 'sample wide' : 'sample'}>
      <h3>{name}</h3>
      <div className="examples">{children}</div>
    </section>
  )
}

const modes = ['自动选择', '快速', '深度思考'].map((label) => ({ id: label, label }))

export function MenuSample({ choices = modes }: { choices?: typeof modes }) {
  const [open, setOpen] = useSampleState('menuSample.open', false)
  const [selected, setSelected] = useSampleState('menuSample.selected', choices[0].id)
  const [search, setSearch] = useSampleState('menuSample.search', '')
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

export function SaveButtons() {
  const [saved, setSaved] = useSampleState('saveButtons.saved', false)
  return (
    <>
      <Button onClick={() => setSaved(false)}>取消</Button>
      <Button variant="primary" onClick={() => setSaved(true)}>
        {saved ? '已保存' : '保存'}
      </Button>
    </>
  )
}
export function ModelFooter() {
  const [submitted, setSubmitted] = useSampleState('modelFooter.submitted', false)
  return (
    <EditorFooter
      busy={false}
      submitDisabled={false}
      submitLabelKey="apply"
      submitBusyLabelKey="applying"
      t={(key) => (key === 'cancel' ? '取消' : submitted ? '已提交' : '提交')}
      onCancel={() => setSubmitted(false)}
      onSubmit={() => setSubmitted(true)}
    />
  )
}
export function Dialog() {
  const [dialog, setDialog] = useSampleState('dialog.dialog', false)
  return (
    <>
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
    </>
  )
}
