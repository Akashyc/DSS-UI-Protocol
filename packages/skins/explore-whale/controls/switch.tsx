import * as React from 'react'

import { whaleSwitchProps } from '../whale-switch.ts'

export type WhaleSwitchProps = Pick<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'disabled' | 'onChange'> & {
  checked: boolean
  label: string
  hint?: string
}

/** 整行标签只激活一颗原生开关；说明不并入名称，强制色下直接显示原生勾选。 */
export function WhaleSwitch({ label, hint, ...props }: WhaleSwitchProps) {
  const id = React.useId()
  return (
    <label className="dss-switch-row">
      <span className="dss-switch-copy">
        <span id={`${id}-label`}>{label}</span>
        {hint && (
          <span id={`${id}-hint`} className="dss-switch-hint">
            {hint}
          </span>
        )}
      </span>
      <span className="dss-switch-control" {...{ [whaleSwitchProps.frame]: '' }}>
        <input
          {...props}
          {...{ [whaleSwitchProps.control]: '' }}
          className="dss-switch"
          type="checkbox"
          role="switch"
          aria-labelledby={`${id}-label`}
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
        <span className="dss-switch-face" {...{ [whaleSwitchProps.face]: '' }} aria-hidden="true" />
      </span>
    </label>
  )
}
