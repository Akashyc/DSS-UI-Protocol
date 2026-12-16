import type { HostBindings, SkinDefinition, SkinRule } from '../../../../ui/index.ts'
import type { ExploreWhaleMaterial } from '../../explore-whale.js'

/** 原生样式取样记录，供组件库后续对比，不作为运行条件。 */
export const rc5Windows = Object.freeze({ version: '0.2.2-rc.5', build: '3f85d888b1297107937d9bd5b853f7e733e179a4', platform: 'win32' })
export type MappingResult = Readonly<{
  rule: SkinRule
  status: 'shared-public' | 'version-static' | 'unmapped'
  evidence: string
  token?: string
  affects?: readonly string[]
}>

const primitives = 'docs/调研/DSH共用基元与外壳映射核对.md:11–13'
const switchEvidence = 'docs/调研/DSH首批样式映射核对.md:11–19'
const brandAffects = Object.freeze([
  'switch.track:checked',
  'button.surface:primary',
  'checkbox.mark',
  'attachment.upload-fill',
  'composer.attachment-upload-fill'
])
const inputEvidence = `${primitives}；docs/调研/DSH设置与账户映射核对.md:17。内部词符有已知共用部位，不代表独立覆盖。`
const inputAffects = Object.freeze(['input.surface', 'settings.field:text', 'settings.field:password'])

/** 只报告静态证据及已知影响，不生成注入 CSS 或调用宿主。 */
export function resolveStyleMapping(skin: SkinDefinition): readonly MappingResult[] {
  return skin.rules.map((rule): MappingResult => {
    if (rule.part === 'input.surface') {
      return {
        rule,
        status: 'version-static',
        token: rule.state === 'focus' ? '--dsw-alias-state-business-primary' : '--dsw-alias-border-l4',
        evidence: inputEvidence,
        affects: inputAffects
      }
    }
    if (rule.part === 'switch.track' && rule.state === 'checked') {
      return { rule, status: 'shared-public', token: 'brand-primary', evidence: switchEvidence, affects: brandAffects }
    }
    if (rule.part === 'switch.track') {
      return { rule, status: 'unmapped', evidence: `${switchEvidence}；常态声明包含开关两态，关态的内部绑定不能代表整项。` }
    }
    return { rule, status: 'unmapped', evidence: `${primitives}；没有该变体及状态的独立前景／背景成对映射，不以共用品牌色代替。` }
  })
}

/** 只投影已登记的公开共享词元。显式传鲸影材质才加入它的 14 对设计值；不从通用部件规则推断皮肤身份。 */
export function projectPublicTheme(
  skin: SkinDefinition,
  material?: ExploreWhaleMaterial,
  host?: HostBindings
): {
  readonly overrides: Record<string, Readonly<{ light: string; dark: string }>>
  readonly mapping: readonly MappingResult[]
} {
  const mapping = resolveStyleMapping(skin).map((entry): MappingResult => {
    const name = entry.token === 'brand-primary' ? '--dsw-alias-brand-primary' : entry.token
    if (!name || !host || host.token(name)) return entry
    return { ...entry, status: 'unmapped', evidence: '当前构建缺少可确认的明暗主题值。' }
  })
  if (material) {
    const colors = {
      '--dsw-alias-bg-base': material.base,
      '--dsw-alias-bg-layer-1': material.layer1,
      '--dsw-alias-bg-layer-2': material.layer2,
      '--dsw-alias-bg-overlay': material.overlay,
      '--dsw-alias-border-l1': material.edge1,
      '--dsw-alias-border-l2': material.edge2,
      '--dsw-alias-brand-primary': material.brand,
      '--dsw-alias-label-primary': material.label,
      '--dsw-alias-label-secondary': material.secondary,
      '--dsw-alias-state-error-primary': material.error,
      '--dsw-alias-state-idle-primary': material.idle,
      '--dsw-alias-state-success-primary': material.success,
      '--dsw-alias-state-warn-primary': material.warning,
      '--dsw-specific-sidebar-fill': material.sidebar
    }
    const overrides = host ? Object.fromEntries(Object.entries(colors).filter(([name]) => host.token(name))) : colors
    return { mapping, overrides }
  }
  const shared = mapping.find(({ status, token }) => status === 'shared-public' && token === 'brand-primary')
  if (shared?.rule.part !== 'switch.track' || shared.rule.state !== 'checked' || !shared.rule.value) return { overrides: {}, mapping }
  const value = shared.rule.value
  return { overrides: { '--dsw-alias-brand-primary': { light: value, dark: value } }, mapping }
}
