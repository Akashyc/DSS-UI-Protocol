import assert from 'node:assert/strict'
import { test } from 'node:test'

import { prepareStyles, skinRequirements } from '../packages/ui/dsh/catalog.ts'
import { drawingTargets } from '../packages/ui/dsh/drawing.ts'
import { targets } from '../packages/ui/dsh/targets.ts'
import { rematchClasses } from '../packages/ui/host-bindings.ts'
import { defineSkin } from '../packages/ui/index.ts'

const selectors = (prefix: string) => [{ selector: `.${prefix}_primary, .${prefix}_input` }, { selector: `.${prefix}_primary:hover:not(:disabled)` }]

test('只替换编译前缀时，按局部类与状态重新匹配', () => {
  const resolve = rematchClasses(selectors('old'), selectors('next'))
  assert.equal(resolve('primary', 'old_primary'), '.next_primary')
})

test('鲸影的文字开关、语言选择器与分组材质随同一份部位声明交付', async () => {
  const { skin, createExploreWhaleSkin } = await import('../packages/skins/explore-whale/index.ts')
  const custom = createExploreWhaleSkin('#438975')
  assert.ok(custom.ok && custom.skin.drawing === skin.drawing)
  const needs = skinRequirements(skin)
  const parts = Object.fromEntries(Object.keys(needs.uses).map((id) => [id, id.replace('.', '_')]))
  const { styles } = prepareStyles(skin, { parts, tokens: needs.tokens })
  for (const id of ['Button.primary', 'PluginManagerPage.addPrimary', 'ModelsSection.primaryButton', 'SettingsForm.save']) {
    const control = styles.find(({ requires }) => requires.includes(id))
    assert.ok(control?.css.includes('color:var(--dss-whale-accent-text)'), id)
    assert.match(control.css, /background-color:#ffffff\b/u, id)
    assert.match(control.css, /background-color:#1b1c20\b/u, id)
  }
  assert.ok(needs.modules.LanguageRow?.parts.selector)
  assert.ok(needs.tokens.includes('--dsw-alias-settings-card-fill'))
  assert.throws(() => defineSkin({ rules: [], drawing: {} }), /drawing/u)

  const targets = (skip?: string) =>
    drawingTargets(
      (id) => (id === skip ? undefined : `.${id.replace('.', '_')}`),
      () => true
    )
  const css = skin.drawing!.render(targets()).css
  assert.match(css, /开 · On/u)
  assert.match(css, /关 · Off/u)
  const { createWhaleSettings } = await import('../packages/skins/explore-whale/drawing/settings-menu-anchor.ts')
  const { createWhalePrimitives } = await import('../packages/skins/explore-whale/drawing/whale-primitives.ts')
  const buttons = (host: ReturnType<typeof targets>) => createWhalePrimitives(host, createWhaleSettings(host)).whaleHostButtons
  const { primary, outline } = buttons(targets())
  for (const selector of [primary, outline]) {
    assert.ok(selector?.includes('[data-plugin-detail]') && selector.includes('[role="switch"][aria-checked]'))
  }
  const more = '[aria-haspopup="menu"][aria-expanded][aria-label]:has(> svg:only-child)'
  assert.ok(outline?.includes(more))
  const trigger = styles.find(({ css }) => css.includes('.Button_button[aria-haspopup="menu"]'))
  assert.ok(trigger?.css.includes(':not(:where(:is([data-plugin-detail] > [data-has-preview],'))
  assert.ok(trigger.css.includes('[data-testid="task-manager-page"] [role="group"] > button:first-child + span) button[aria-label]:has(> svg:only-child)))'))
  assert.ok(!buttons(targets('Button.outline')).button?.includes(more))
  const partial = skin.drawing!.render(targets('Switch.thumb')).css
  assert.doesNotMatch(partial, /开 · On|关 · Off/u)
  assert.equal(partial.includes('\0'), false)
  assert.match(partial, /\.InputBar_card/u)
  for (const id of ['CustomServers.danger', 'TaskManagerPage.deleteButton', 'WorkspaceBrowser.deleteAction']) {
    assert.ok(needs.uses[id]?.includes('drawing'), id)
    const missing = targets(id)
    assert.equal(missing.selector(missing.part('Button.button')), '', id)
  }
  const missing = targets('CustomServers.dangerButton')
  assert.equal(missing.selector(missing.part('Button.button')), '')
  assert.equal(missing.selector(`:is(${missing.part('Switch.switch')},${missing.part('Button.button')})`), ':is(.Switch_switch)')
  assert.equal(missing.selector(`button:not(:is(.danger,${missing.part('CustomServers.dangerButton')}))`), '')
})

test('构建收集部位时拒绝无效的专属绘制结果', () => {
  for (const result of [undefined, { css: 12 }, { css: '', mount: 'abc' }]) {
    const skin = defineSkin({ rules: [] }, [], {
      render(host) {
        host.part('LanguageRow.selector')
        return result as never
      }
    })
    assert.throws(() => skinRequirements(skin), /drawing\.render/u)
  }
})

test('重名或状态不一致时只停用受影响的部位', () => {
  for (const extra of ['.other_primary', '.next_primary:disabled']) {
    const resolve = rematchClasses(selectors('old'), [...selectors('next'), { selector: extra }])
    assert.equal(resolve('primary', 'old_primary'), undefined)
    assert.equal(resolve('input', 'old_input'), '.next_input')
  }
})

test('无编译前缀的普通类不能接替同名部位', () => {
  const resolve = rematchClasses([{ selector: '.sg_o6G_icon' }], [{ selector: '.icon' }])
  assert.equal(resolve('icon', 'sg_o6G_icon'), undefined)
})

test('展开箭头失配只退出展开样式，保留触发按钮和悬停样式', () => {
  const skin = defineSkin({
    rules: [
      { part: 'select.trigger', light: { background: '#123' } },
      { part: 'select.trigger', state: 'hover', light: { background: '#456' } },
      { part: 'select.trigger', state: 'expanded', light: { background: '#789' } }
    ]
  })
  const render = (arrow: string | null) =>
    prepareStyles(skin, { parts: { 'PermissionSelect.trigger': 'old_trigger', 'PermissionSelect.chevronOpen': arrow }, tokens: [] }).styles
  const [base] = render(null)
  assert.match(base?.css ?? '', /\.old_trigger[^{}]*\{[^{}]*#123/u)
  assert.match(base.css, /:hover[^\n]*#456/u)
  assert.doesNotMatch(base.css, /#789/u)
  const [full] = render('old_chevronOpen')
  assert.match(full.css, /\.old_chevronOpen[^{}]*\{[^{}]*#789/u)
  assert.deepEqual(full.fallbacks, [base])
})

test('协议不支持的部位定位到对应规则字段', () => {
  assert.throws(() => defineSkin({ rules: [{ part: 'button.obsolete', light: { background: '#abc' } }] }), /rules\[0\]\.part.*button\.obsolete/u)
})

test('代码装饰只能落在已声明部位，配置不能注入选择器', () => {
  const decoration = { part: 'button.surface', variant: 'outline', pseudo: 'after', css: 'color:red' } as const
  assert.throws(() => defineSkin({ rules: [], decorations: [decoration] }), /decorations/u)
  assert.throws(() => defineSkin({ rules: [] }, [{ ...decoration, css: 'color:red} body {display:none' }]), /decorations\[0\]\.css/u)
  const partsWithPseudo = targets.filter(([, , selector]) => selector.includes('::')).map(([, part]) => part)
  for (const part of [...partsWithPseudo, 'scroll.track', 'scroll.thumb'] as const)
    assert.throws(() => defineSkin({ rules: [] }, [{ part, pseudo: 'after', css: 'color:red' }]), /decorations\[0\]\.pseudo/u, part)
  const skin = defineSkin({ rules: [] }, [decoration])
  const parts: Record<string, string | null> = {}
  for (const [owner, sheet] of Object.entries(skinRequirements(skin).modules))
    for (const key of Object.keys(sheet.parts)) parts[`${owner}.${key}`] = `${owner}_${key}`
  const render = () =>
    prepareStyles(skin, { parts, tokens: [] })
      .styles.map((entry) => entry.css)
      .join('')
  assert.match(render(), /button:not\([^{}]*\.ApprovalPanel_reject[^{}]*\.Button_outline[^{}]*::after[^{}]*\{[^{}]*pointer-events:none!important/u)
  parts['ApprovalPanel.reject'] = null
  assert.doesNotMatch(render(), /\.Button_outline/u)
  assert.match(render(), /\.ModelsSection_secondaryButton/u)
})
