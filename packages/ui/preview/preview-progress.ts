type NativeProgress = { label: string; hidden?: boolean } & (
  | { variant: 'import'; value?: number; max?: number }
  | { variant: 'desktop-update'; value: number; max: number }
)

const labelAttribute = (label: string) => label.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** 只绘制进度。数值、可见性和阶段切换由用点提供，不继承另一载体的映射。 */
export function renderNativeProgress(props: NativeProgress): string {
  const variant = props.variant === 'desktop-update' ? 'desktop-update' : 'import'
  const max = typeof props.max === 'number' && Number.isFinite(props.max) && props.max > 0 ? ` max="${props.max}"` : ''
  const value =
    typeof props.value === 'number' && Number.isFinite(props.value) ? ` value="${Math.max(0, props.value)}"` : variant === 'desktop-update' ? ' value="0"' : ''
  return `<progress class="dsh-progress dsh-progress-${variant}" aria-label="${labelAttribute(props.label)}"${max}${value}${props.hidden ? ' hidden' : ''}></progress>`
}

/** 自绘上传轨只共用填充；两种附着位置遵循各自用点。 */
export function renderUploadProgress({ variant, label, value }: { variant: 'file' | 'thumbnail'; label: string; value?: number }): string {
  const percent = typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : undefined
  const position = variant === 'thumbnail' ? 'thumbnail' : 'file'
  const attrs = percent === undefined ? '' : ` aria-valuenow="${percent}" style="--dsh-upload-fill:${percent}%"`
  return `<span class="dsh-upload-progress dsh-upload-progress-${position}" role="progressbar" aria-label="${labelAttribute(label)}"${attrs}><span></span></span>`
}
