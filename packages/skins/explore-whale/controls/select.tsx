import * as React from 'react'

import { WhaleMenuSurface } from '../menu.ts'

export type WhaleSelectOption = { value: string; label: string; disabled?: boolean }

export type WhaleSelectProps = Pick<React.ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'aria-describedby' | 'disabled' | 'id'> & {
  value: string
  options: readonly WhaleSelectOption[]
  placeholder?: string
  animated?: boolean
  onMenuOpen?: (menu: HTMLDivElement) => void
  renderOption?: (option: WhaleSelectOption) => React.ReactNode
  onValueChange: (id: string) => void
}

/** 受控单选。值由调用方维护，菜单开合、方向键选择和返焦由控件处理。 */
export function WhaleSelect({ value, options, placeholder, animated = true, onMenuOpen, renderOption, onValueChange, disabled, ...control }: WhaleSelectProps) {
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const listId = React.useId()
  const triggerId = control.id ?? `${listId}-trigger`
  const opened = React.useRef(false)
  const allOptions = React.useMemo(
    () =>
      placeholder !== undefined && !options.some((option) => option.value === '') ? [{ value: '', label: placeholder, disabled: true }, ...options] : options,
    [options, placeholder]
  )
  const current = allOptions.find((option) => option.value === value)
  const displayLabel = current?.label ?? placeholder ?? ''

  React.useLayoutEffect(() => {
    if (!open || disabled) {
      opened.current = false
      if (open) setOpen(false)
      return
    }
    if (opened.current) return
    opened.current = true
    if (!onMenuOpen) return
    const menu = rootRef.current?.querySelector<HTMLDivElement>(':scope > .dss-select-menu')
    if (menu) onMenuOpen(menu)
  }, [open, disabled, onMenuOpen])

  React.useEffect(() => {
    const root = rootRef.current
    if (!open || !root) return
    const doc = root.ownerDocument
    const onPointerDown = (event: PointerEvent) => {
      // Shadow DOM 会将文档侧的 target 替换为宿主，真实命中路径仍包含下拉框。
      if (!event.composedPath().includes(root)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    doc.addEventListener('pointerdown', onPointerDown)
    doc.addEventListener('keydown', onKeyDown)
    return () => {
      doc.removeEventListener('pointerdown', onPointerDown)
      doc.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  function stepSelection(delta: number) {
    const enabled = allOptions.filter((option) => !option.disabled)
    if (!enabled.length) return
    const index = enabled.findIndex((option) => option.value === value)
    const next = enabled[index < 0 ? (delta > 0 ? 0 : enabled.length - 1) : (index + delta + enabled.length) % enabled.length]
    if (next && next.value !== value) onValueChange(next.value)
  }

  return (
    <div ref={rootRef} className="dss-select-box" data-open={open ? '' : undefined}>
      <button
        {...control}
        id={triggerId}
        ref={triggerRef}
        type="button"
        className="dss-select-trigger"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            if (!open) setOpen(true)
            else stepSelection(1)
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            if (!open) setOpen(true)
            else stepSelection(-1)
          }
        }}
      >
        <span className="dss-select-label">{current ? (renderOption?.(current) ?? displayLabel) : displayLabel}</span>
        <svg
          className="dss-select-chevron"
          width="12"
          height="12"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      <WhaleMenuSurface id={listId} className="dss-select-menu" role="listbox" aria-labelledby={triggerId} open={open} enabled={animated}>
        {() =>
          allOptions.map((option) => {
            const selected = option.value === value
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                className="dss-select-option"
                aria-selected={selected}
                disabled={disabled || option.disabled}
                onClick={() => {
                  if (!option.disabled) {
                    onValueChange(option.value)
                    setOpen(false)
                    triggerRef.current?.focus()
                  }
                }}
              >
                <span>{renderOption?.(option) ?? option.label}</span>
                {selected && (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                )}
              </button>
            )
          })
        }
      </WhaleMenuSurface>
    </div>
  )
}
