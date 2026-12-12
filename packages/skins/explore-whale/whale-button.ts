import { renderSurfaceRules, type SurfaceBindings, type SurfaceScopes } from '../../ui/component-surfaces.ts'
import { whaleActions } from './motion/timing.ts'
import { whalePrimitiveRules, whaleStuds } from './whale-primitives.ts'

export type WhaleButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar' | 'danger'
export type WhaleButtonSize = 'sm' | 'md'

export function whaleButtonProps(variant: WhaleButtonVariant, size: WhaleButtonSize = 'md') {
  return { 'data-dss-whale-button': variant, 'data-dss-whale-button-size': size }
}

/** 已有按钮只绑定选择器。常规次要按钮是默认值，其他变体与尺寸由各自的适配层识别。 */
type ButtonTargets = Readonly<{
  button: string
  compact?: string
  primary?: string
  danger?: string
  outline?: string
  toolbar?: string
}>

const variant = (name: WhaleButtonVariant) => `button[data-dss-whale-button="${name}"]`
const tagged: ButtonTargets = {
  button: 'button[data-dss-whale-button]',
  compact: 'button[data-dss-whale-button-size="sm"][data-dss-whale-button]',
  primary: variant('primary'),
  danger: variant('danger'),
  outline: variant('outline'),
  toolbar: variant('toolbar')
}
const disabled = ':is(:disabled,[aria-disabled="true"])'
const { durationMs, exitDurationMs } = whaleActions.feedback

// A「清晰描边」在悬停和按下时只变色。方钉跟随文字色，不占图标槽。
const frame = `
  box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  block-size:var(--dss-whale-button-height,36px);min-block-size:var(--dss-whale-button-height,36px);
  padding:0 var(--dss-whale-button-padding,15px);font-size:var(--dss-whale-button-size,14px);font-weight:500;line-height:1;
  border:1px solid;border-radius:var(--dss-whale-radius-xs,2px);box-shadow:none;transition:none;
  @media (max-width:420px) {padding-inline:10px;}
  @media (pointer:coarse) {min-block-size:44px;min-inline-size:44px;}
  & > :is(svg,[data-dss-whale-button-icon]) {color:inherit;flex-shrink:0;}
  &:not(${disabled}) {
    cursor:pointer;color:var(--dss-whale-button-ink,var(--dss-whale-button-tone));
    --dss-whale-stud-ink:color-mix(in srgb,currentColor var(--dss-whale-button-stud,74%),transparent);
    border-color:color-mix(in srgb,currentColor var(--dss-whale-button-edge,35%),transparent);
    background:${whaleStuds};
    background-color:color-mix(in srgb,currentColor var(--dss-whale-button-fill,0%),var(--dss-whale-disabled-surface));
    &:is(:hover,[data-dss-whale-button-hover]):not(:active,[aria-pressed="true"]) {
      --dss-whale-button-edge:64%;--dss-whale-button-fill:11%;--dss-whale-button-time:${durationMs}ms;
    }
    &[aria-pressed="true"]:not(:active) {background-color:var(--dss-whale-control-selected);box-shadow:inset 0 2px var(--dss-whale-line);}
    &:active {
      --dss-whale-button-edge:85%;--dss-whale-button-fill:16%;--dss-whale-button-time:${exitDurationMs}ms;
      box-shadow:none;
    }
  }
  &:focus-visible {outline:2px solid var(--dss-whale-focus-ink);outline-offset:-2px;}
`

export function renderWhaleButtonStyles(scopes: SurfaceScopes, targets: string | ButtonTargets = tagged) {
  const {
    button: selector,
    compact,
    primary,
    danger,
    outline,
    toolbar
  }: ButtonTargets = typeof targets === 'string' ? { button: targets, outline: targets } : targets
  const button = `:is(${selector})`
  const bindings: SurfaceBindings = {
    ...(targets === tagged && { 'material.palette': ':scope' }),
    'button.frame': button,
    'button.disabled': `${button}${disabled}`,
    ...(compact && { 'button.compact': compact }),
    ...(primary && { 'button.primary.outline': primary }),
    ...(danger && { 'button.danger.label': danger }),
    ...(outline && { 'button.outline': outline }),
    ...(toolbar && { 'button.toolbar': toolbar })
  }
  const styles = renderSurfaceRules(
    [
      ...whalePrimitiveRules,
      { part: 'button.frame', css: frame },
      { part: 'button.compact', css: '--dss-whale-button-height:28px;--dss-whale-button-padding:12px;--dss-whale-button-size:13px;' },
      { part: 'button.outline', css: '--dss-whale-button-edge:52%;' },
      { part: 'button.toolbar', css: '--dss-whale-button-edge:26%;--dss-whale-button-fill:5%;' },
      {
        part: 'button.frame',
        when: 'motion',
        css: `&:not(${disabled}) {transition-property:background-color,border-color;transition-duration:var(--dss-whale-button-time,160ms);transition-timing-function:cubic-bezier(.19,1,.25,1);}`
      },
      { part: 'button.frame', when: 'lite', css: `&:not(${disabled}) {transition:none;}` }
    ],
    bindings,
    scopes
  )
  return `${styles}
    @media (forced-colors:active) {
      ${scopes.base} ${button} {
        border:1px solid ButtonText;background:ButtonFace;color:ButtonText;box-shadow:none;transition:none;
        &${disabled} {opacity:1;border-color:GrayText;color:GrayText;}
        &:focus-visible {outline:2px solid Highlight;outline-offset:-2px;}
      }
    }`
}
