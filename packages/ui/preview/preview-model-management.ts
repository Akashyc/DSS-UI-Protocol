import { renderCheckbox, renderSegmentedControl } from './preview-form.ts'
import { renderModal } from './preview-overlay.ts'
import { renderModelInput, renderModelSelect } from './preview-settings-fields.ts'

const entities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (value: string) => value.replace(/[&<>"']/gu, (character) => entities[character])
const modelGlyph = (path: string) =>
  `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
const dragGlyph = modelGlyph('M5 3h.01M5 8h.01M5 13h.01M11 3h.01M11 8h.01M11 13h.01').replace('stroke-linecap', 'stroke-width="2.5" stroke-linecap')
const chevronGlyph = modelGlyph('m6 4 4 4-4 4')
const trashGlyph = modelGlyph('M3 4h10M6 4V2.5h4V4M4.5 4l.5 9h6l.5-9M7 6.5v4M9 6.5v4')

/** 可展开模型行。继承提示与档位数据由调用方提供；不提供删除、拖拽或写入逻辑。 */
export function renderModelEditorRow({
  id,
  modelId,
  modelName,
  expanded,
  disabled,
  inputLoading,
  image,
  context,
  output,
  reasoning
}: {
  id: string
  modelId: string
  modelName: string
  expanded?: boolean
  disabled?: boolean
  inputLoading?: boolean
  image?: boolean
  context: { value?: string; hint: string }
  output: { value?: string; hint: string }
  reasoning?: { toggle: string; levels: readonly { level: string; value?: string; fixed?: boolean }[]; choices: readonly string[] }
}): string {
  const field = (label: string, suffix: string, props: Parameters<typeof renderModelInput>[0], classes = '') => {
    const inputId = `${id}-${suffix}`
    return `<div class="dsh-model-subfield${classes ? ` ${classes}` : ''}"><label for="${escape(inputId)}">${label}</label>${renderModelInput({ id: inputId, disabled, ...props })}</div>`
  }
  const control = (label: string, icon: string) =>
    `<button type="button" class="dsh-model-row-icon dsh-model-row-remove" aria-label="${escape(label)}"${disabled ? ' disabled' : ' data-result-text="离线样例：未移除任何模型。"'}>${icon}</button>`
  const effortRows = reasoning?.levels
    .map(({ level, value, fixed }, index) => {
      const otherLevels = new Set(reasoning.levels.filter((_, at) => at !== index).map((entry) => entry.level))
      const options = reasoning.choices.filter((choice) => choice === level || !otherLevels.has(choice))
      return `<div class="dsh-model-reasoning-row">
      ${renderModelSelect({ className: 'dsh-model-mapped', label: `推理档位 ${index + 1}`, disabled, options: options.map((choice) => ({ label: choice, selected: choice === level })) })}
      ${renderModelInput({ className: 'dsh-model-wire', label: `${level} API 值`, placeholder: level === 'off' ? '关闭推理' : level, value, disabled: disabled || fixed || level === 'off' })}
      ${control(`移除推理档位 ${level}`, trashGlyph)}</div>`
    })
    .join('')
  const advanced = `<div id="${escape(id)}-advanced" class="dsh-model-row-advanced">
      ${field('上下文窗口', 'context', { inputMode: 'numeric', value: context.value, placeholder: context.hint })}
      ${field('最大输出 token 数', 'output', { inputMode: 'numeric', value: output.value, placeholder: output.hint })}
      <fieldset class="dsh-model-choices"><legend>输入类型</legend><div class="dsh-model-input-choices">
        ${renderCheckbox({ label: '文本', checked: true, disabled: disabled || inputLoading || !image })}${renderCheckbox({ label: '图片', checked: image, disabled: disabled || inputLoading })}
      </div></fieldset>
      ${
        reasoning
          ? `<div class="dsh-model-reasoning" role="group" aria-label="推理档位映射">
        <div class="dsh-model-reasoning-head"><span class="dsh-model-hint">推理档位映射</span>${reasoning.toggle}</div>
        <div class="dsh-model-reasoning-map"><div class="dsh-model-reasoning-row dsh-model-hint" aria-hidden="true"><span>档位</span><span>API 值</span></div>${effortRows}
          <div class="dsh-model-fetch-actions"><button type="button"${
            disabled || reasoning.choices.every((choice) => reasoning.levels.some((entry) => entry.level === choice))
              ? ' disabled'
              : ' data-result-text="离线样例：没有添加推理档位。"'
          }>＋ 添加档位</button></div>
        </div>
      </div>`
          : ''
      }
    </div>`
  return `<div class="dsh-model-row-entry">
    <div class="dsh-model-row-grid">
      <span class="dsh-model-row-icon dsh-model-row-handle" aria-hidden="true"${disabled ? ' data-locked' : ''}>${dragGlyph}</span>
      ${renderModelInput({ label: `模型 ID · ${modelId}`, value: modelId, placeholder: '模型 ID', disabled })}
      ${field('显示名称', 'name', { value: modelName, placeholder: '显示名称' }, 'dsh-model-row-name')}
      <details class="dsh-model-row-disclosure"${expanded ? ' open' : ''}><summary class="dsh-model-row-icon" aria-label="模型高级设置 · ${escape(modelId)}" aria-controls="${escape(id)}-advanced">${chevronGlyph}</summary></details>
      ${control(`移除模型 ${modelId}`, trashGlyph)}
    </div>${advanced}</div>`
}

/** 拖动源、悬浮预览与前／后插入线的静态标本，不监听真实指针或键盘排序。 */
export function renderModelReorderSample({ label, state }: { label: string; state: 'dragging' | 'preview' | 'before' | 'after' }): string {
  return `<div class="dsh-model-row-entry dsh-model-reorder-sample" data-reorder-state="${state}">
    <span class="dsh-model-row-icon" aria-hidden="true">${dragGlyph}</span><span>${escape(label)}</span>
  </div>`
}

type ProviderRow = {
  name: string
  credential?: { state: 'configured' | 'missing'; label: string }
}

/** 已登记的提供方行，不读取目录或凭据；未判定状态不渲染状态点。 */
export function renderModelProviderList(rows: readonly ProviderRow[]): string {
  const cards = rows.map(({ name, credential }) => {
    const status = credential
      ? `<span class="dsh-model-provider-status"><span class="dsh-model-provider-dot is-${credential.state}" aria-hidden="true"></span>${escape(credential.label)}</span>`
      : ''
    return `<li class="dsh-model-provider-card"><strong>${escape(name)}</strong>${status}</li>`
  })
  return `<ul class="dsh-model-provider-list">${cards.join('')}</ul>`
}

/** 两种添加方式确实同屏才调用；面板及草稿由调用方管理。 */
export function renderModelProviderAddMode({
  label,
  options,
  locked
}: {
  label: string
  options: Parameters<typeof renderSegmentedControl>[0]['options']
  locked?: boolean
}): string {
  return renderSegmentedControl({ label, options: locked ? options.map(({ label, selected }) => ({ label, selected, disabled: true })) : options })
}

/** 模型管理的独立错误文案，不改变关联输入的边框。 */
export function renderModelManagementError(message: string, id?: string): string {
  return `<p class="dsh-model-management-error"${id === undefined ? '' : ` id="${escape(id)}"`}>${escape(message)}</p>`
}

/** 获取操作、失败和空模型列表是不同状态；actions 为调用方的可信预览标记，不发出请求。 */
export function renderModelFetchFeedback({ actions, failure, empty }: { actions: string; failure?: string; empty?: string }): string {
  return `<div class="dsh-model-fetch-actions">${actions}</div>
    ${failure === undefined ? '' : renderModelManagementError(failure)}
    ${empty === undefined ? '' : `<p class="dsh-model-list-empty">${escape(empty)}</p>`}`
}

/** 候选列表原生勾选；调用方提供初始选择和是否限制清空，不拉取或写入模型。 */
export function renderModelCandidates({
  name,
  title,
  description,
  searchLabel,
  placeholder,
  candidates,
  noMatches,
  requiresSelection,
  saveResult
}: {
  name: string
  title: string
  description: string
  searchLabel: string
  placeholder: string
  noMatches: string
  candidates: readonly { id: string; displayName?: string; checked?: boolean }[]
  requiresSelection?: boolean
  saveResult: string
}): string {
  const filter = `model-${name}`
  const glyph = (label: string, state: string, attrs: string) =>
    `<button type="button" class="dsh-button dsh-button-ghost dsh-button-small" data-model-bulk="${state}" ${attrs}>${label}</button>`
  const rows = candidates
    .map(({ id, displayName, checked }, index) => {
      const choiceId = `${filter}-choice-${index}`
      return `<li data-filter-item="${escape(filter)}" data-filter-text="${escape(`${id} ${displayName ?? ''}`)}">
      <label for="${escape(choiceId)}"><input id="${escape(choiceId)}" type="checkbox" data-gate${checked ? ' checked' : ''}><span title="${escape(displayName ?? id)}">${escape(id)}</span></label></li>`
    })
    .join('')
  const body = `<div class="dsh-model-candidate-toolbar">
      ${renderModelInput({ type: 'search', label: searchLabel, localFilter: filter, placeholder, autofocus: true })}
      <div class="dsh-model-candidate-controls">${glyph('全选', 'select', 'data-check-all')}${glyph('取消全选', 'deselect', 'data-check-all="false"')}${glyph('全选', 'empty', 'disabled')}</div>
    </div>
    <ul class="dsh-model-candidate-list" role="list" aria-label="候选列表" tabindex="0"${candidates.length ? '' : ' hidden'}>${rows}</ul>
    <p data-filter-empty="${escape(filter)}" class="dsh-model-candidate-empty" role="status"${candidates.length ? ' hidden' : ''}>${escape(noMatches)}</p>`
  const locked = requiresSelection && !candidates.some((candidate) => candidate.checked)
  const actions = `<button class="dsh-button dsh-button-outline" type="button" data-close-dialog>取消</button>
    <button class="dsh-button dsh-button-outline" type="button"${requiresSelection ? ' data-confirm' : ''}${locked ? ' disabled' : ''} data-close-dialog="${escape(saveResult)}">保存所选</button>`
  return `<div data-gate-mode="any">${renderModal({ name, title, description, classes: 'dsh-model-candidates', body, actions })}</div>`
}

type RetryDraft = {
  inheritedMode: string
  count: { value?: string; hint: string }
  codes: readonly { code: string; label?: string; checked?: boolean }[]
  backoff: readonly { label: string; hint: string; value?: string; invalid?: boolean }[]
  customCode?: string
  failure?: string
  disabled?: boolean
}

/** 重试策略只在支持该 schema 的完整编辑器中显示；草稿和默认值由调用方提供。 */
export function renderModelRetryEditor({ id, draft, credentialOnly }: { id: string; draft?: RetryDraft; credentialOnly?: boolean }): string {
  if (credentialOnly || !draft) return ''
  const { inheritedMode, count, codes, backoff, customCode, failure, disabled } = draft
  const field = (label: string, suffix: string, hint: string, value?: string, invalid?: boolean) => {
    const inputId = `${id}-${suffix}`
    return `<div class="dsh-model-subfield"><label for="${escape(inputId)}">${escape(label)}</label>${renderModelInput({
      id: inputId,
      inputMode: suffix === 'count' ? 'numeric' : 'decimal',
      placeholder: hint,
      value,
      disabled,
      invalid,
      describedBy: invalid && failure ? `${id}-error` : undefined
    })}</div>`
  }
  const checkedCount = codes.filter((code) => code.checked).length
  const customId = `${id}-custom`
  return `<div class="dsh-model-retry-editor">
    <details class="dsh-model-retry-advanced">
      <summary>高级设置</summary>
      <div class="dsh-model-field dsh-model-retry" role="group" aria-labelledby="${escape(id)}-label">
        <label id="${escape(id)}-label" class="dsh-model-label" for="${escape(id)}-mode">重试策略</label>
        ${renderModelSelect({
          id: `${id}-mode`,
          disabled,
          options: [
            { value: '', label: `默认（${inheritedMode}）`, selected: !failure },
            { value: 'normal', label: '仅临时错误', selected: Boolean(failure) },
            { value: 'always', label: '所有错误' }
          ]
        })}
        <p class="dsh-model-hint dsh-model-retry-hint">失败的请求会持续重试，直到成功或本轮被停止。</p>
        <div class="dsh-model-retry-body">
          <fieldset class="dsh-model-choices"><legend>错误码</legend><div class="dsh-model-retry-codes">${codes
            .map((code) =>
              renderCheckbox({
                label: code.label ?? code.code,
                checked: code.checked,
                disabled: disabled || (checkedCount === 1 && code.checked)
              })
            )
            .join('')}</div>
          <div class="dsh-model-retry-add">${renderModelInput({ id: customId, label: '自定义错误码', placeholder: '自定义错误码', value: customCode, readOnly: true, disabled })}
            <button type="button" class="dsh-model-action dsh-model-secondary"${disabled || !customCode ? ' disabled' : ' data-result-text="离线样例：没有写入自定义错误码。"'}>添加</button></div></fieldset>
          <div class="dsh-model-retry-count">${field('最大重试次数', 'count', count.hint, count.value)}</div>
          <details class="dsh-model-retry-fold"${backoff.some((entry) => entry.value !== undefined) ? ' open' : ''}><summary>退避</summary><div class="dsh-model-retry-backoff">
            ${backoff.map(({ label, hint, value, invalid }, index) => field(label, `backoff-${index}`, hint, value, invalid)).join('')}
          </div></details>
        </div>
        ${failure ? renderModelManagementError(failure, `${id}-error`) : ''}
      </div>
    </details>
    ${failure ? `<div class="dsh-model-retry-closed-error">${renderModelManagementError(failure)}</div>` : ''}
    <footer class="dsh-model-actions"><button type="button" class="dsh-model-action dsh-model-primary"${failure || disabled ? ' disabled' : ' data-result-text="离线样例：没有写入设置。"'}>应用</button></footer>
  </div>`
}

type CredentialMode = 'empty' | 'draft' | 'masked' | 'busy'

/** 只渲染内置演示词或掩码占位；所有状态只读，只有合成草稿可显隐。 */
export function renderModelCredential({
  id,
  label,
  mode,
  autofocus,
  errorId
}: {
  id: string
  label: string
  mode: CredentialMode
  autofocus?: boolean
  errorId?: string
}): string {
  const placeholder = mode === 'masked' ? '••••••••' : '请输入 API Key'
  const value = mode === 'draft' || mode === 'busy' ? '仅为演示文本' : undefined
  const reveal =
    mode === 'draft'
      ? `<button class="dsh-model-key-toggle" type="button" data-demo-reveal aria-controls="${escape(id)}" aria-label="显示示例值" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true"><path d="M1.5 8s2.5-4 6.5-4 6.5 4 6.5 4-2.5 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.7"/><path class="dsh-model-eye-slash" d="m2.5 13 11-10"/></svg></button>`
      : ''
  return `<div class="dsh-model-field"><label class="dsh-model-label" for="${escape(id)}">${escape(label)}</label>
    <div class="dsh-model-secret${mode === 'masked' ? ' is-masked' : ''}" data-demo-secret>
      ${renderModelInput({ id, type: 'password', placeholder, value, readOnly: true, disabled: mode === 'busy', autofocus, invalid: errorId !== undefined, describedBy: errorId })}${reveal}
    </div></div>`
}

/** 首次配置的无默认头部弹层；editor 是可信标记，保存中静态样本不创建 dialog。 */
export function renderModelOnboardingPanel({
  name,
  title,
  description,
  editor,
  staticPreview
}: {
  name: string
  title: string
  description: string
  editor: string
  staticPreview?: boolean
}): string {
  const heading = staticPreview ? 'h4' : 'h1'
  const content = `<div class="dsh-modal-content dsh-model-onboarding-content">
    <${heading} id="${escape(name)}-title" class="dsh-model-title">${escape(title)}</${heading}>
    <div class="dsh-model-onboarding-body"><p class="dsh-model-description">${escape(description)}</p><div class="dsh-model-editor">${editor}</div></div>
  </div>`
  return staticPreview
    ? `<div class="dsh-modal dsh-modal-static dsh-model-onboarding">${content}</div>`
    : renderModal({ name, title, classes: 'dsh-model-onboarding', headless: content })
}

/** 模型引导只表达分支；登录插槽为可信 HTML，保存动作只结束离线示例。 */
export function renderModelOnboardingFlow({
  name,
  state,
  signIn
}: {
  name: string
  state: 'loading' | 'not-needed' | 'login' | 'empty' | 'draft' | 'busy'
  signIn?: string
}): string {
  if (state === 'loading' || state === 'not-needed') return ''
  if (state === 'login' && signIn !== undefined) return signIn
  const mode = state === 'login' ? 'empty' : state
  const busy = mode === 'busy'
  return renderModelOnboardingPanel({
    name,
    title: '配置模型',
    description: '配置 DeepSeek API Key 后即可使用 DeepSeek 模型。',
    staticPreview: busy,
    editor: `${renderModelCredential({ id: `${name}-credential`, label: 'API Key', mode, autofocus: mode === 'empty' })}
      <footer class="dsh-model-actions">
        <button type="button" class="dsh-model-action dsh-model-secondary" data-close-dialog="模拟：未保存配置。"${busy ? ' disabled' : ''}>稍后</button>
        <button type="button" class="dsh-model-action dsh-model-primary" data-close-dialog="模拟：完成此步；没有写入设置。"${mode !== 'draft' ? ' disabled' : ''}${busy ? ' aria-busy="true"' : ''}>${busy ? '保存中…' : '保存'}</button>
      </footer>`
  })
}
