import type { skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import type { HostMapping } from '../../packages/ui/host-bindings.ts'
import { skinMetadata, type SkinTarget } from '../skin-target.ts'
import { selectorClasses } from './css.ts'
import type { nativeBaseline } from './native.ts'
import { changes, publish } from './publish.ts'
import type { prepareSkins, readSkin } from './skins.ts'

type Baseline = ReturnType<typeof nativeBaseline>

/** 只比较已绑定的部位。值的变化提醒作者看外观，不能据此判断某款皮肤需要修改。 */
function appearance(baseline: Baseline, needs: ReturnType<typeof readSkin>['needs'], mapping: HostMapping) {
  const values = new Map<string, string>()
  for (const { name, light, dark } of baseline.theme?.tokens ?? []) {
    if (mapping.tokens.includes(name)) values.set(name, JSON.stringify([light?.resolved, dark?.resolved]))
  }
  for (const [alias, ref] of Object.entries(needs.modules)) {
    const sheet = baseline.packages.find((pkg) => pkg.name === ref.package)?.modules.find((item) => item.file === ref.file)
    if (!sheet) continue
    const names = new Map(
      Object.keys(ref.parts).map((local) => {
        const id = `${alias}.${local}`
        return [mapping.parts[id], id]
      })
    )
    for (const rule of sheet.compiledRules ?? []) {
      for (const name of selectorClasses([rule])) {
        const id = names.get(name)
        if (id) values.set(id, (values.get(id) ?? '') + JSON.stringify(rule.declarations.map(({ property, value }) => [property, value])))
      }
    }
  }
  return values
}

export function skinChanges(needs: ReturnType<typeof readSkin>['needs'], prior: HostMapping, mapping: HostMapping, before: Baseline, after: Baseline) {
  const previous = appearance(before, needs, prior)
  const current = appearance(after, needs, mapping)
  const renamed: string[] = []
  const visual: string[] = []
  const defaults: string[] = []
  const restored: string[] = []
  for (const [id, value] of current) {
    if (!previous.has(id)) restored.push(id)
    else if (previous.get(id) !== value) (id.startsWith('--') ? defaults : visual).push(id)
    else if (prior.parts[id] !== mapping.parts[id]) renamed.push(id)
  }
  const notes: string[] = []
  if (renamed.length) notes.push(`仅编译类名变化，运行时重新匹配 · ${renamed.join('、')}`)
  if (defaults.length) notes.push(`主题默认值变化，未覆盖的属性随 DSH 更新 · ${defaults.join('、')}`)
  if (visual.length) notes.push(`请作者对照外观，确认偏差后再调整 · ${visual.join('、')}`)
  if (restored.length) notes.push(`新增或恢复匹配 · ${restored.join('、')}`)
  return notes
}

type Check = {
  dsh: Pick<Baseline['build'], 'version' | 'commit' | 'fingerprint'>
  result: ReturnType<typeof prepareSkins>['skins'][number]
  needs: ReturnType<typeof skinRequirements>
  index?: string
  notes: string[]
}

/** 作者报告只写入选中作品的开发目录。失败时替换旧结论，保留上一次可用的交付物。 */
export function authorReport(skin: SkinTarget, check: Check | { error: string }) {
  const { id, version, protocolVersion, dsh } = skinMetadata(skin)
  const target = 'error' in check ? dsh : check.dsh
  const lines = [
    `# ${id} · 适配报告`,
    '',
    `皮肤 ${version} · UI 协议 ${protocolVersion} · 目标 DSH ${target.version}（${target.commit?.slice(0, 12)}）`,
    '',
    `构建指纹 ${target.fingerprint}`,
    ...(target.fingerprint === dsh.fingerprint
      ? []
      : ['', `预览使用工具锁定的 DSH ${dsh.version}（${dsh.commit.slice(0, 12)}）。插件和组件库的宿主样式按上述安装包核对。`]),
    ''
  ]
  const files = new Map<string, Buffer>()
  if ('error' in check) {
    lines.push('**请修正配置后重新构建。** 本次未生成交付物，也未核对安装包。', '', ...check.error.split('\n').map((line) => `    ${line}`))
  } else {
    const { mapping, unavailable } = check.result
    const parts = Object.values(mapping.parts)
    const counts = []
    if (parts.length) counts.push(`${parts.filter(Boolean).length}/${parts.length} 个部位`)
    if (check.needs.tokens.length) counts.push(`${mapping.tokens.length}/${check.needs.tokens.length} 个主题变量`)
    lines.push(
      `**${unavailable.length ? '有局部回退，请核对后发布。' : '可以发布。'}** ${counts.length ? `已匹配 ${counts.join('、')}` : '未声明需要核对的宿主部位或变量'}。`
    )
    if (check.notes.length) lines.push('', ...check.notes.map((note) => `- ${note}`))
    if (unavailable.length) {
      lines.push('', '| 皮肤规则 | 宿主部位或变量 | 原因 | 回退外观 |', '| --- | --- | --- | --- |')
      for (const { part, reason } of unavailable) {
        const fallback = part.startsWith('--') ? '该变量沿用原生值' : '跳过依赖此部位的覆盖，保留原生外观和公共配色'
        lines.push(`| ${check.needs.uses[part]?.join('、') ?? part} | ${part} | ${reason} | ${fallback} |`)
      }
      lines.push('', '公共适配层负责修正识别规则。修正后只重建用到这些部位或变量的皮肤。')
    }
    lines.push('', '以上结果来自安装包。请在宿主中核对实际外观，已识别部位的边框、材质或动效若有偏差，由作者调整该款皮肤。')
    if (check.index) files.set(`${id}.json`, Buffer.from(`${check.index}\n`))
  }
  files.set(`${id}.md`, Buffer.from(`${lines.join('\n')}\n`))
  publish(changes(skin.root, files, 'dist/reports/'))
  console.log(`作者报告 dist/reports/${id}.md`)
}
