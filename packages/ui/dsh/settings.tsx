import { Button, IconChevronDownOutlineRegular, Input, Menu, Switch } from '@deepseek-ai/dsh-client-ui-primitives/client'
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import type { SkinFieldProps, SkinPageProps, SkinSettings, SkinSettingsView } from '../settings.ts'
import type { SkinParameters } from '../style-contract.ts'

const css = `
.dss-skin-settings{font:inherit;color:var(--dsw-alias-label-primary);min-width:0}
.dss-skin-settings .dss-heading,.dss-skin-settings .dss-field{display:flex;align-items:center;justify-content:space-between;gap:12px}
.dss-skin-settings .dss-heading{margin:0 0 8px;font-size:16px;font-weight:600}
.dss-skin-settings .dss-heading span,.dss-skin-settings .dss-field>span:first-child{overflow-wrap:anywhere;min-width:0}
.dss-skin-settings .dss-heading button{flex:none}
.dss-skin-settings .dss-field{min-height:52px;border-top:var(--dsh-hairline-width,1px) solid var(--dsw-alias-border-l3)}
.dss-skin-settings .dss-value{min-width:0;max-width:62%;display:flex;align-items:center;justify-content:flex-end;gap:8px}
.dss-skin-settings .dss-palette{display:flex;align-items:center;justify-content:end;gap:10px;flex-wrap:wrap;padding:6px 3px}
.dss-skin-settings .dss-palette button{width:22px;height:22px;border-radius:50%;border:1px solid var(--dsw-alias-border-l3);padding:0;cursor:pointer}
.dss-skin-settings .dss-palette button[aria-pressed=true]{outline:2px solid currentColor;outline-offset:2px}
.dss-skin-settings .dss-palette button:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:3px}
.dss-skin-settings input[type=color]{width:34px;height:30px;padding:0;border:0;background:none;cursor:pointer}
.dss-skin-settings input[type=range]{min-width:56px;width:128px;accent-color:var(--dsw-alias-button-primary-fill);cursor:pointer}
.dss-skin-settings output{font-variant-numeric:tabular-nums;font-size:13px;color:var(--dsw-alias-label-secondary)}
.dss-skin-settings [role=alert]{padding:8px 0;color:var(--dsw-alias-state-error,currentColor)}
`

function Continuous({ field, value, change, finish }: SkinFieldProps) {
  const ref = useRef<HTMLInputElement>(null)
  // React 的 onChange 也会在拖动途中触发，原生 change 才代表本次选择结束。
  useLayoutEffect(() => {
    const input = ref.current!
    input.addEventListener('change', finish)
    return () => input.removeEventListener('change', finish)
  }, [finish])
  const range = field.type === 'range'
  return (
    <>
      <input
        ref={ref}
        aria-label={field.label}
        type={range ? 'range' : 'color'}
        value={String(value)}
        min={range ? field.min : undefined}
        max={range ? field.max : undefined}
        step={range ? field.step : undefined}
        onInput={(event) => change(range ? event.currentTarget.valueAsNumber : event.currentTarget.value)}
        onBlur={finish}
      />
      <output>
        {value}
        {range && '%'}
      </output>
    </>
  )
}

function Control(props: SkinFieldProps) {
  const { field, value, change, finish } = props
  const [open, setOpen] = useState(false)
  const { label } = field
  switch (field.type) {
    case 'color':
    case 'range':
      return <Continuous {...props} />
    case 'switch':
      return <Switch label={label} checked={value === true} onChange={change} />
    case 'text':
      return (
        <Input
          aria-label={label}
          value={String(value)}
          maxLength={field.maxLength}
          onChange={(event) => change(event.currentTarget.value)}
          onBlur={finish}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) finish()
          }}
        />
      )
    case 'palette':
      return (
        <div role="group" aria-label={label} className="dss-palette">
          {field.options.map((option) => (
            <button
              type="button"
              key={option.value}
              title={option.label}
              aria-label={option.label}
              aria-pressed={value === option.value}
              style={{ backgroundColor: option.value }}
              onClick={() => change(option.value)}
            />
          ))}
        </div>
      )
    case 'select':
      return (
        <Menu
          portal
          open={open}
          align="end"
          selectedId={String(value)}
          anchor={
            <Button size="sm" variant="outline" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              {field.options.find((option) => option.value === value)?.label}
              <IconChevronDownOutlineRegular size={14} />
            </Button>
          }
          items={field.options.map(({ value: id, label }) => ({ id, label }))}
          onSelect={(id) => {
            change(id)
            setOpen(false)
          }}
          onClose={() => setOpen(false)}
        />
      )
  }
}

/** 宿主与预览只换数据来源。即使整页自定义，未保存的项目仍由公共层提示。 */
export function createSettingsPage(name: string, fields: SkinParameters, store: SkinSettings, view?: SkinSettingsView) {
  function DefaultPage({ title, values, change, finish, reset }: SkinPageProps) {
    return (
      <>
        <div className="dss-heading">
          <span>{title}</span>
          <Button size="sm" variant="outline" onClick={reset}>
            恢复默认设置
          </Button>
        </div>
        <div className="dss-fields">
          {Object.entries(fields).map(([key, field]) => {
            const Field = view?.controls?.[key]
            const props: SkinFieldProps = { field, value: values[key], change: (value) => change(key, value), finish: () => finish(key) }
            const control = <Control {...props} />
            return (
              <div key={key} className="dss-field">
                <span>{field.label}</span>
                <div className="dss-value">{Field ? <Field {...props}>{control}</Field> : control}</div>
              </div>
            )
          })}
        </div>
      </>
    )
  }
  const Page = view?.Page ?? DefaultPage
  return function SettingsPage() {
    const { values, title, unsaved } = useSyncExternalStore(store.subscribe, store.getSnapshot)
    useLayoutEffect(() => () => store.finish(), [])
    return (
      <section className="dss-skin-settings" aria-label="皮肤设置">
        <style>{css}</style>
        {unsaved.length > 0 && <div role="alert">尚未保存{unsaved.map((id) => `「${fields[id].label}」`).join('、')}</div>}
        <Page fields={fields} values={values} title={title || name} change={store.change} finish={store.finish} reset={store.reset} />
      </section>
    )
  }
}
