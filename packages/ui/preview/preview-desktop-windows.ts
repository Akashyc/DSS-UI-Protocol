const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])

/** 离线样例动作；attributes 只接收调用方提供的可信 HTML 属性，不执行窗口或宿主动作。 */
type DesktopAction = { label: string; attributes?: string }

function action({ label, attributes }: DesktopAction, part: string, state = '', icon = ''): string {
  return `<button class="dsh-desktop-action ${part}" type="button"${attributes ? ` ${attributes}` : ''}${state}>${icon ? icon : escape(label)}</button>`
}

type WelcomeView = {
  title: string
  detail: string
  primary: DesktopAction
  secondary?: DesktopAction
  back?: DesktopAction
  copy?: DesktopAction
  auth?: 'waiting' | 'expired'
}

/** 独立欢迎文档的标题带、品牌文字座位和本地布局，不复刻系统材质、字体资产或授权流程。 */
export function renderDesktopWelcome({ title, detail, primary, secondary, back, copy, auth }: WelcomeView): string {
  const copyAction = copy ? action(copy, 'dsh-desktop-welcome-copy') : ''
  return `<section class="dsh-desktop-welcome">
    <div class="dsh-desktop-welcome-caption" aria-hidden="true"></div>
    <div class="dsh-desktop-welcome-grid">
      <div class="dsh-desktop-welcome-brand">DeepSeek Harness</div>
      <div class="${auth ? 'dsh-desktop-welcome-auth' : 'dsh-desktop-welcome-tagline'}">
        <h4>${escape(title)}</h4><p${auth ? ' role="status"' : ''}>${escape(detail)}</p>${copyAction}</div>
      <div class="dsh-desktop-welcome-actions">
        ${action(primary, 'dsh-desktop-primary', auth === 'waiting' ? ' disabled aria-busy="true"' : '')}
        ${secondary ? action(secondary, 'dsh-desktop-secondary') : ''}${back ? action(back, 'dsh-desktop-welcome-back') : ''}</div>
    </div>
  </section>`
}

function updateSurface(title: string, detail: string, contents: string, close = '', mandatory = false): string {
  return `<div class="dsh-desktop-update${mandatory ? ' dsh-desktop-mandatory' : ''}">
    <section class="dsh-desktop-update-panel" aria-label="${escape(title)}">
      <header><h4>${escape(title)}</h4>${close}</header><p>${escape(detail)}</p>${contents}
    </section>
  </div>`
}

function details(text?: string): string {
  return text ? `<details class="dsh-desktop-update-details"><summary>技术详情</summary><pre tabindex="0">${escape(text)}</pre></details>` : ''
}

const closeIcon =
  '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m3 3 8 8m0-8-8 8" fill="none" stroke="currentColor" stroke-linecap="round"/></svg>'

type UpdateView = {
  title: string
  detail: string
  technicalDetails?: string
  primary: DesktopAction
  secondary: DesktopAction
  close: DesktopAction
  busy?: boolean
}

/** 独立普通更新窗口的面板、详情和粘底动作；busy 只渲染禁用及旋转状态。 */
export function renderDesktopUpdate({ title, detail, technicalDetails, primary, secondary, close, busy }: UpdateView): string {
  const disabled = busy ? ' disabled' : ''
  return updateSurface(
    title,
    detail,
    `${details(technicalDetails)}<div class="dsh-desktop-update-actions">
    ${action(primary, 'dsh-desktop-primary', busy ? ' disabled aria-busy="true"' : '')}
    ${action(secondary, 'dsh-desktop-secondary', disabled)}</div>`,
    action(close, 'dsh-desktop-update-close', `${disabled} aria-label="${escape(close.label)}"`, closeIcon)
  )
}

type MandatoryUpdateView = {
  title: string
  detail: string
  version: string
  status?: string
  progress?: string
  error?: string
  technicalDetails?: string
  primary?: DesktopAction
  page?: DesktopAction
  fallback?: { message: string; copy: DesktopAction; copyError?: string; address?: { label: string; value: string } }
}

/** 强制更新独立文档复用本地更新面板；progress 为可信库 HTML，仅在调用方的下载分支传入。 */
export function renderDesktopMandatoryUpdate({
  title,
  detail,
  version,
  status,
  progress = '',
  error,
  technicalDetails,
  primary,
  page,
  fallback
}: MandatoryUpdateView): string {
  const actions =
    primary || page
      ? `<div class="dsh-desktop-update-actions">${primary ? action(primary, 'dsh-desktop-primary') : ''}
    ${page ? action(page, 'dsh-desktop-mandatory-page') : ''}</div>`
      : ''
  const address = fallback?.address
  return updateSurface(
    title,
    detail,
    `<p class="dsh-desktop-update-version">${escape(version)}</p>
    ${status ? `<p class="dsh-desktop-update-status" role="status">${escape(status)}</p>` : ''}${progress}
    ${error ? `<p class="dsh-desktop-update-error" role="alert">${escape(error)}</p>` : ''}${details(technicalDetails)}${actions}
    ${
      fallback
        ? `<div class="dsh-desktop-update-fallback">
      <p><span>${escape(fallback.message)}</span> ${action(fallback.copy, 'dsh-desktop-update-copy')}</p>
      ${fallback.copyError ? `<p class="dsh-desktop-copy-error" role="status">${escape(fallback.copyError)}</p>` : ''}
      ${address ? `<label><span>${escape(address.label)}</span><textarea readonly rows="3" spellcheck="false">${escape(address.value)}</textarea></label>` : ''}
    </div>`
        : ''
    }`,
    '',
    true
  )
}
