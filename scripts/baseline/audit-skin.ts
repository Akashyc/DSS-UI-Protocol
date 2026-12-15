import { projectPublicTheme, rc5Windows, type MappingResult } from '../../packages/skins/explore-whale/dsh/style-mapping/rc5-windows.ts'
import { settingsFieldBindings, settingsMenuAnchorStyles } from '../../packages/skins/explore-whale/dsh/style-mapping/settings-menu-anchor.ts'
import {
  whaleCompactToolbarBindings,
  whaleConversationBindings,
  whaleConversationProjection,
  whaleTreeEdgeBindings
} from '../../packages/skins/explore-whale/dsh/style-mapping/whale-conversation.ts'
import { whaleOverlayBindings, whalePanelBindings } from '../../packages/skins/explore-whale/dsh/style-mapping/whale-overlays.ts'
import {
  modelPane,
  whaleHostButtons,
  whaleHostConnection,
  whaleHostFields,
  whaleHostInlineActions,
  whaleHostModelSelect,
  whaleHostStatus,
  whaleNativeSwitchBindings,
  whalePrimitiveBindings,
  whalePrimitiveProjection
} from '../../packages/skins/explore-whale/dsh/style-mapping/whale-primitives.ts'
import { whaleShellBindings, whaleWorkspaceSearch } from '../../packages/skins/explore-whale/dsh/style-mapping/whale-shell.ts'
import { createExploreWhaleSkin } from '../../packages/skins/explore-whale/explore-whale.ts'
import { whaleMotionRules, whaleToolBindings } from '../../packages/skins/explore-whale/motion/surfaces.ts'
import { whaleControlRules } from '../../packages/skins/explore-whale/whale-controls.ts'
import { whaleConversationRules } from '../../packages/skins/explore-whale/whale-conversation.ts'
import { whalePrimitiveRules } from '../../packages/skins/explore-whale/whale-primitives.ts'
import { whaleShellRules } from '../../packages/skins/explore-whale/whale-shell.ts'
import { whaleSurfaceRules } from '../../packages/skins/explore-whale/whale-surfaces.ts'
import type { SurfaceBindings, SurfaceRule } from '../../packages/ui/component-surfaces.ts'
import { resolveSkin } from '../skin-target.ts'
import { parseCss } from './css.ts'

export type AuditSkin = {
  id: string
  name: string
  previewDirectory: string
  sampledRules: { build: { version: string; platform: string; build: string }; rules: readonly MappingResult[] }
  bindings: { group: string; part: string; selector: string; modes: string[]; source: string; guard?: string }[]
  tokens: { name: string; scope: 'public' | 'window' | 'local'; mode: string; part: string; source: string }[]
}

const root = 'packages/skins/explore-whale/'
const mapping = `${root}dsh/style-mapping/`
const primitives = `${mapping}whale-primitives.ts`
const conversation = `${mapping}whale-conversation.ts`
const fields = `${mapping}settings-menu-anchor.ts`
const motion = `${root}motion/surfaces.ts`
const windowRules = [...whalePrimitiveRules, ...whalePrimitiveProjection, ...whaleShellRules, ...whaleConversationRules, ...whaleConversationProjection]

/** 材质声明与选择器可以位于不同文件。用同一条规则的引用追溯来源，避免按同名部位反推。 */
const declarations = new Map<SurfaceRule, string>()
for (const [rules, file] of [
  [whaleSurfaceRules, `${root}whale-surfaces.ts`],
  [whalePrimitiveRules, `${root}whale-primitives.ts`],
  [whaleShellRules, `${root}whale-shell.ts`],
  [whaleConversationRules, `${root}whale-conversation.ts`],
  [whaleControlRules, `${root}whale-controls.ts`],
  [whaleMotionRules, motion],
  [whalePrimitiveProjection, primitives],
  [whaleConversationProjection, conversation]
] as const) {
  for (const rule of rules) declarations.set(rule, file)
}

/** 仅记录宿主实际装配的部位。动态样式表需要对应节点或标记在场，静态证据无法证明已经挂载。 */
function condition(part: string, selector: string) {
  if (part.startsWith('modal.')) return '宿主出现模态窗口时挂载。'
  if (part.startsWith('settings.')) return '设置窗口或其单选菜单出现时挂载。'
  if (part.startsWith('account.notice')) return '通知栈在场时挂载。'
  if (part.startsWith('chat.process-tree.')) return '过程树启用后依可见行和分支标记生效。'
  if (part === 'scrollbar.viewport' || part === 'scrollbar.standard') return '只在不支持 ::-webkit-scrollbar 时使用。'
  if (part === 'shell.session' || part === 'dock.tab') return '选中动效另依赖运行时生成的装饰层。'
  if (selector.includes('[data-dsh-market-')) return '依赖第三方插件市场的嵌入和吸顶状态，仅凭宿主安装包无法确认。'
  if (selector.includes('[data-dss-whale-host-button')) return '须通过宿主按钮节点筛选并写入按钮标记。'
  if (selector.includes('[data-dss-whale-')) return '选择器包含鲸影运行时写入的标记，需核对其所在分支和排除条件。'
}

/** 只执行协议仓登记的皮肤声明。输入安装包和图鉴目录均不能指定待执行的脚本。 */
export async function auditSkins(): Promise<AuditSkin[]> {
  const {
    manifest: { id, name, previewDirectory }
  } = await resolveSkin(['explore-whale'])
  if (id !== 'explore-whale' || typeof name !== 'string' || !name.trim()) throw new Error('探索鲸影的皮肤标识或名称无效。')
  if (
    previewDirectory !== undefined &&
    (typeof previewDirectory !== 'string' || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(previewDirectory) || previewDirectory === 'native')
  )
    throw new Error('探索鲸影的图鉴目录无效。')
  const theme = createExploreWhaleSkin()
  if (!theme.ok) throw new Error(theme.error)
  const tokens: AuditSkin['tokens'] = []
  const bindings: AuditSkin['bindings'] = []
  const { overrides, mapping: sampled } = projectPublicTheme(theme.skin, theme.material)
  for (const [name, values] of Object.entries(overrides)) {
    for (const mode of Object.keys(values)) tokens.push({ name, scope: 'public', mode, part: 'theme.overrides', source: `${mapping}rc5-windows.ts` })
  }

  /** 同名部位只在本组规则里取材质，窗口级变量和局部赋值分别留证。 */
  function collect(group: string, source: string, table: SurfaceBindings, rules: readonly SurfaceRule[], guard?: string) {
    for (const [part, selector] of Object.entries(table)) {
      const modes = new Set<string>()
      const scope = selector === ':scope' ? 'window' : 'local'
      for (const rule of rules) {
        if (rule.part !== part) continue
        const mode = rule.when ?? 'default'
        modes.add(mode)
        // 限定到属性名一侧，排除 var() 引用、皮肤私有值与第三方市场变量。
        for (const match of rule.css.matchAll(/(?:^|[;{}])\s*(--(?:dsw|dsh|dsl)-[\w-]+)\s*:/gu)) {
          tokens.push({ name: match[1], scope, mode, part, source: declarations.get(rule) ?? source })
        }
      }
      if (scope === 'window') continue
      // renderWhaleSurfaceBindings 还装配了独立的选择器与系统配色规则。
      if (rules === whaleSurfaceRules) {
        if (part === 'field.picker') modes.add('default')
        if (['field.system-focus', 'field.text', 'search.field', 'size.touch', 'size.control'].includes(part)) modes.add('forced-colors')
      }
      const note = modes.size ? (guard ?? condition(part, selector)) : '绑定表有此项，当前装配未找到对应材质。'
      bindings.push({ group, part, selector, modes: [...modes], source, ...(note && { guard: note }) })
    }
  }

  // 与 explore-whale-window.ts 的展开次序一致。主表同名时由最后一项接管，独立控件组互不覆盖。
  const owners = new Map<string, { group: string; source: string; selector: string }>()
  for (const [group, source, table] of [
    ['whalePrimitiveBindings', primitives, whalePrimitiveBindings],
    ['whaleShellBindings', `${mapping}whale-shell.ts`, whaleShellBindings],
    ['whaleOverlayBindings', `${mapping}whale-overlays.ts`, whaleOverlayBindings],
    ['whaleConversationBindings', conversation, whaleConversationBindings]
  ] as const) {
    for (const [part, selector] of Object.entries(table)) owners.set(part, { group, source, selector })
  }
  for (const [part, { group, source, selector }] of owners) collect(group, source, { [part]: selector }, windowRules)
  collect('whaleTreeEdgeBindings', conversation, whaleTreeEdgeBindings, whaleConversationRules)
  collect('whaleCompactToolbarBindings', conversation, whaleCompactToolbarBindings, whaleSurfaceRules)
  collect('whaleHostInlineActions', primitives, whaleHostInlineActions, whaleSurfaceRules)
  collect('whalePanelBindings', `${mapping}whale-overlays.ts`, whalePanelBindings, whaleSurfaceRules)
  collect('whaleWorkspaceSearch', `${mapping}whale-shell.ts`, whaleWorkspaceSearch, whaleSurfaceRules)
  collect('whaleHostFields', primitives, whaleHostFields, whaleSurfaceRules)
  collect('whaleHostStatus', primitives, whaleHostStatus, whaleSurfaceRules)
  collect('whaleHostConnection', primitives, whaleHostConnection, whaleSurfaceRules)
  collect('whaleHostModelSelect', primitives, whaleHostModelSelect, whaleSurfaceRules)
  collect('whaleNativeSwitchBindings', primitives, whaleNativeSwitchBindings, whaleControlRules)
  collect('whaleToolBindings', motion, whaleToolBindings, whaleMotionRules, '工具标题和装饰标记由运行时按可见性、运行状态与过程组决定。')
  collect('settingsFieldBindings', fields, settingsFieldBindings, whaleSurfaceRules, '设置窗口或其单选菜单在场，原生选择器另受浏览器能力限制。')
  for (const { selector } of parseCss(settingsMenuAnchorStyles)) {
    bindings.push({ group: 'settingsMenuAnchorStyles', part: 'settings.menu.anchor', selector, modes: ['default'], source: fields })
  }
  collect(
    'modelEdges',
    `${mapping}explore-whale-window.ts`,
    {
      'motion.palette': modelPane,
      'motion.menu.edge-x': `${modelPane}::before`,
      'motion.menu.edge-y': `${modelPane}::after`
    },
    whaleMotionRules,
    '菜单边线由运行时动效驱动。'
  )

  // host-controls.ts 先识别原生按钮并写角色，whale-button.ts 再按角色绘制。只审计前者的原始结构条件。
  const iconGuard = '纯图标由 isHostIconButton 按子节点和同级文字排除，仅放行指定组合按钮的下拉键。'
  for (const [part, selector] of Object.entries({
    'button.frame': whaleHostButtons.button,
    'button.disabled': `:is(${whaleHostButtons.button}):is(:disabled,[aria-disabled="true"])`,
    'button.compact': whaleHostButtons.compact,
    'button.primary.outline': whaleHostButtons.primary,
    'button.outline': whaleHostButtons.outline,
    'button.toolbar': whaleHostButtons.toolbar,
    'button.danger.label': whaleHostButtons.danger
  })) {
    const modes = part === 'button.frame' ? ['default', 'motion', 'lite', 'forced-colors'] : ['default']
    let guard = iconGuard
    if (part === 'button.danger.label') guard += '还须同时命中 button 角色。'
    if (part === 'button.frame') guard += '悬停、按下、aria-pressed 和键盘焦点由按钮材质的嵌套样式控制。'
    bindings.push({ group: 'whaleHostButtons', part, selector, modes, source: primitives, guard })
  }
  return [{ id, name, previewDirectory: previewDirectory ?? id, sampledRules: { build: rc5Windows, rules: sampled }, bindings, tokens }]
}
