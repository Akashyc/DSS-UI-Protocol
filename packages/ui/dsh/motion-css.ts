import { resolveMotion, type MotionControl, type SkinMotion } from '../motion.ts'
import type { MotionBinding } from './catalog.ts'

export function timing(config: SkinMotion, control: MotionControl, exit = false) {
  const { effect, duration, ease } = resolveMotion(config, control, exit)
  const easing = `cubic-bezier(${ease})`
  return { effect, duration, easing, css: `${duration}ms ${easing}` }
}

/** 只调整已识别部位。变换目标、选中状态、焦点及拖拽时机均由原生控件给出。 */
export function motionStyles(config: SkinMotion, bindings: MotionBinding[]) {
  const rules: string[] = []
  function select(slot: MotionBinding['slot']) {
    return bindings.filter((entry) => entry.slot === slot).map((entry) => entry.selector)
  }
  function rule(slot: MotionBinding['slot'], suffix: string, body: string) {
    const selectors = select(slot).map((selector) => `body ${selector}${suffix}`)
    if (selectors.length) rules.push(`${selectors.join(',')}{${body}}`)
  }
  function transition(slot: MotionBinding['slot'], control: MotionControl, props: string, on = '', off = '') {
    const enter = timing(config, control)
    const leave = timing(config, control, true)
    if (!enter.duration && !leave.duration) {
      rule(slot, '', 'transition:none!important')
      return enter
    }
    rule(
      slot,
      '',
      `transition-property:${props}!important;transition-duration:${leave.duration}ms!important;transition-timing-function:${leave.easing}!important`
    )
    if (on) rule(slot, on, `transition-duration:${enter.duration}ms!important;transition-timing-function:${enter.easing}!important`)
    if (off) rule(slot, off, 'transition:none!important')
    return enter
  }

  const button = transition(
    'button',
    'button',
    'color,background-color,border-color,box-shadow',
    ':is(:hover,:active,:focus-visible)',
    ':is(:disabled,[aria-disabled="true"])'
  )
  const enabled = ':not(:disabled,[aria-disabled="true"])'
  if (button.duration && button.effect === 'glow')
    rule('button', `${enabled}:hover`, 'box-shadow:0 0 0 3px color-mix(in srgb,currentColor 12%,transparent) inset')
  if (button.duration && (button.effect === 'press' || button.effect === 'bounce'))
    rule('button', `${enabled}:active`, 'box-shadow:inset 0 0 0 3px color-mix(in srgb,currentColor 20%,transparent)')

  const input = transition('input', 'input', 'border-color,box-shadow,background-size', ':focus-within', ':disabled')
  if (input.duration && input.effect === 'line') {
    rule(
      'input',
      '',
      'background-image:linear-gradient(currentColor,currentColor);background-repeat:no-repeat;background-position:bottom center;background-size:0% 2px'
    )
    rule('input', ':focus-within', 'background-size:100% 2px')
  }
  transition('track', 'switch', 'background-color', '[aria-checked="true"]', ':disabled')
  transition('thumb', 'switch', 'transform,background-color', ':is([aria-checked="true"] *)', ':is(:disabled *)')
  // 两种官方页签都把指示线放在首项前面。返回首项时使用退出参数。
  transition('tabs', 'tabs', 'transform', ':not(:has(+ [role=tab][aria-selected=true]))')
  rule('tabs', ' ~ [role=tab]', 'transition:none!important')

  rules.push(
    '[data-dss-menu-hidden]{opacity:0!important}',
    '[data-dss-exit="menu"],[data-dss-exit="menu"] *{pointer-events:none!important;animation:none!important;transition:none!important}'
  )
  const menu = timing(config, 'menu')
  const clip = menu.effect === 'scale' ? 'scale:.96' : menu.effect === 'expand' ? 'clip-path:inset(0 0 28% round 10px)' : ''
  rules.push(
    `@keyframes dss-menu-in{from{opacity:.45;${clip}}to{opacity:1;clip-path:inset(0 round 0)}}`,
    '@keyframes dss-menu-up{from{opacity:.45;clip-path:inset(28% 0 0 round 10px)}to{opacity:1;clip-path:inset(0 round 0)}}'
  )
  rule('menu', '[data-menu-phase="enter"] > *', 'animation:none!important')
  const card = ':not([data-dss-exit],[data-menu-phase="dismiss"],[data-menu-phase="replace"])'
  const material = ' > :first-child[aria-hidden="true"]'
  rule('menu', card + material, `animation:dss-menu-in ${menu.css}!important;transform-origin:top center`)
  rule(
    'menu',
    `${card}[data-anchor-side="top"]${material}`,
    `transform-origin:bottom center;${menu.effect === 'expand' ? 'animation-name:dss-menu-up!important' : ''}`
  )
  if (!timing(config, 'menu', true).duration)
    rule('menu', '[data-menu-phase]:is([data-menu-phase="dismiss"],[data-menu-phase="replace"])', 'opacity:0!important')

  const panel = timing(config, 'panel')
  rules.push(
    '@keyframes dss-mask{from{opacity:0}}',
    `@keyframes dss-frame{from{box-shadow:0 ${panel.effect === 'float' ? '14px 30px' : '0 0'} ${panel.effect === 'scale' ? '-6px' : '0'} transparent}}`
  )
  rule('panel', '', `animation:dss-frame ${panel.css}!important`)
  rule('mask', '', `animation:dss-mask ${panel.css}!important`)

  // AppFrame 只在折叠时设置 data-animating。拖宽、窗口缩放与即时切换沿用原生逻辑。
  const side = timing(config, 'sidebar')
  const close = timing(config, 'sidebar', true)
  for (const [toggle, action] of [
    ['', side],
    ['[data-sidebar-collapsed]', close]
  ] as const) {
    const active = `[data-animating]${toggle}:not([data-dragging],[data-rightbar-instant],[data-rightbar-fullscreen],[data-sidebar-drawer])`
    const speed = !action.duration
      ? 'transition:none!important'
      : `transition-duration:${action.duration}ms!important;transition-timing-function:${action.easing}!important`
    rule('layout', active, speed)
    rule('layout', `${active} > [data-side]`, speed)
    if (action.effect === 'slide') rule('column', `:is(${active} > *)`, 'display:grid;grid-template-columns:minmax(0,1fr);justify-items:end')
    rule('layout', `[data-sidebar-drawer]${toggle}:not([data-sidebar-instant]) > [data-sidebar-mask]`, speed)
  }
  const drawer = '[data-sidebar-drawer]:not([data-sidebar-instant])'
  rule('column', `:is(${drawer} > *)`, !side.duration ? 'transition:none!important' : `transition:transform ${side.css}!important`)
  rule(
    'column',
    `:is(${drawer}[data-sidebar-collapsed] > *)`,
    !close.duration ? 'transition:none!important' : `transition:transform ${close.css},visibility 0s linear ${close.duration}ms!important`
  )
  rule('rail', '[data-sidebar-animating]', 'transition:none!important')
  if (!side.duration) rule('rail', ' *', 'animation-duration:0ms!important;transition-duration:0ms!important')

  const toast = timing(config, 'toast')
  const fade = timing(config, 'toast', true)
  // shortcut: 官方通知只保留 1000 ms，宿主提供可靠的关闭信号后再支持更长退场。
  rules.push(
    `@keyframes dss-toast-in{from{${toast.effect === 'slide' ? 'translate:0 -6px' : 'opacity:.75'}}}`,
    `@keyframes dss-toast-out{to{opacity:0;visibility:hidden;${fade.effect === 'slide' ? 'translate:0 -5px' : ''}}}`
  )
  rule(
    'toast',
    '',
    `animation:dss-toast-in ${toast.css},dss-toast-out ${Math.min(1000, fade.duration)}ms ${fade.easing} var(--dsh-toast-hold,3000ms) forwards!important`
  )
  return { css: rules.join('\n'), menu: select('menu').join(','), rows: select('rows').join(','), tabs: select('tabs').join(',') }
}
