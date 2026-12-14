import { readFileSync } from 'node:fs'

import { moduleId, type Extraction } from './catalog.ts'
import type { SourceEvidence } from './evidence.ts'
import type { ModuleDiff } from './parts.ts'

const namespace = '@deepseek-ai/dsh-client-ui-'
const mapping = 'packages/skins/explore-whale/dsh/style-mapping/'

/** 只核对 DSS-07 已记录的 Windows 0.2.2-rc.5 绑定。前缀保留原样，不能补写未知的行号后缀。 */
function bindings() {
  const hits: { local: string; value: string; kind: 'exact' | 'fragment'; file: string; line: number }[] = []
  for (const name of ['whale-primitives.ts', 'settings-menu-anchor.ts']) {
    const file = `${mapping}${name}`
    const lines = readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8').split(/\r?\n/u)
    for (const [index, line] of lines.entries()) {
      if (line.trimStart().startsWith('//')) continue
      for (const match of line.matchAll(/\.(_(\w+?)_(?:1ulci|1ik0f)_\d+)\b|\[class\*="(_(\w+?)_(?:1ulci|1ik0f)_)"\]/gu)) {
        hits.push({ local: match[2] ?? match[4], value: match[1] ?? match[3], kind: match[1] ? 'exact' : 'fragment', file, line: index + 1 })
      }
    }
  }
  return hits
}

/** 对照当前皮肤的精确类和片段。仅反映类名条件，祖先、角色与排除条件仍需另行确认。 */
function shared(sheets: ModuleDiff[]) {
  const legacy = bindings()
  return ['Button', 'Switch'].flatMap((name) => {
    const key = moduleId('packages/client/ui-primitives', `${name}.module.css`)
    const sheet = sheets.find((row) => row.id === key)
    const expected = name === 'Button' ? ['button', 'primary', 'ghost', 'outline', 'toolbar', 'icon', 'sm', 'md'] : ['switch', 'thumb']
    return expected.map((local) => {
      const part = sheet?.parts.find((row) => row.local === local)
      const refs = legacy.filter((ref) => ref.local === local)
      const current = part?.current ?? null
      const status = !current
        ? 'unknown'
        : !refs.length
          ? 'unbound'
          : refs.every((ref) => (ref.kind === 'exact' ? current === ref.value : current.includes(ref.value)))
            ? 'matches'
            : 'mismatch'
      return { name, local, id: `${key}#${local}`, refs, current, status, rules: part?.status ?? 'unknown' }
    })
  })
}

/** 按页面分开主操作、菜单开关和空状态。只在指定样式部位或工具条内找调用，不把所有纯图标操作算作主按钮。 */
export function compatibility(host: Extraction, sheets: ModuleDiff[], proofs: Map<string, SourceEvidence>) {
  const related = (pkg: string) => proofs.get(`${namespace}${pkg}`)?.sites ?? []
  const schedule = related('schedule')
  const plugins = related('plugin-manager')
  type Site = (typeof schedule)[number]
  const button = (site: Site) => site.tag === 'Button' || site.tag === 'button'
  const uses = (site: Site, local: string, includeParents = false) => {
    const page = ['createPrimary', 'createMore', 'emptyAction'].includes(local) ? 'TaskManagerPage' : 'PluginManagerPage'
    const refs = includeParents ? [...site.classes, ...site.ancestors] : site.classes
    return refs.some((ref) => ref.local === local && ref.file.endsWith(`/${page}.module.css`))
  }
  function item(pkg: string, label: string, part: string | null, sites: Site[], boundary: string) {
    const page = pkg === 'schedule' ? 'TaskManagerPage' : 'PluginManagerPage'
    const sheet = moduleId(`packages/client/ui-${pkg}`, `${page}.module.css`)
    const value = sheets.find((row) => row.id === sheet)?.parts.find((row) => row.local === part)
    return { page, label, partId: part ? `${sheet}#${part}` : null, current: value?.current ?? null, sites, boundary }
  }
  const controls = [
    item(
      'schedule',
      '新建主键',
      'createPrimary',
      schedule.filter((s) => button(s) && uses(s, 'createPrimary')),
      '同时核对 createGroup 和 headerAction，不能将 newButton 直接改名。'
    ),
    item(
      'schedule',
      '新建下拉键',
      'createMore',
      schedule.filter((s) => button(s) && uses(s, 'createMore')),
      '限定到 createGroup，保留独立焦点和菜单语义。'
    ),
    item(
      'schedule',
      '新建自动化任务',
      'emptyAction',
      schedule.filter((s) => button(s) && uses(s, 'emptyAction', true)),
      '空状态的间距不能证明按钮描边，另查按钮变体。'
    ),
    item(
      'plugin-manager',
      '刷新',
      'toolbar',
      plugins.filter((s) => button(s) && uses(s, 'toolbar', true) && s.variant === 'outline'),
      '保留工具条内的候选来源，图标与文字需一起核对。'
    ),
    item(
      'plugin-manager',
      '添加插件主键',
      'addPrimary',
      plugins.filter((s) => button(s) && uses(s, 'addPrimary')),
      '限定在 addGroup，另列单键 addButton。'
    ),
    item(
      'plugin-manager',
      '添加插件下拉键',
      'addMore',
      plugins.filter((s) => button(s) && uses(s, 'addMore')),
      '只识别相邻的菜单操作，不放开其余纯图标键。'
    ),
    item(
      'plugin-manager',
      '添加插件单键',
      'addButton',
      plugins.filter((s) => button(s) && uses(s, 'addButton')),
      '保留单键分支。'
    ),
    item(
      'plugin-manager',
      '插件行开关候选',
      null,
      plugins.filter(
        (s) => s.tag === 'Switch' && !uses(s, 'bundleToggle', true) && (s.containers.includes('data-plugin-row') || s.file.endsWith('/PluginManagerPage.tsx'))
      ),
      '核对插件行范围、开关角色、选中状态和直系滑块。'
    ),
    item(
      'plugin-manager',
      '包开关',
      'bundleToggle',
      plugins.filter((s) => s.tag === 'Switch' && uses(s, 'bundleToggle', true)),
      '核对 bundleToggle 祖先类片段。'
    )
  ]
  const unassigned = plugins.filter((s) => s.tag === 'Switch' && !controls.some((row) => row.sites.includes(s)))
  const theme =
    host.theme?.tokens
      .filter((token) => ['--dsw-alias-button-primary-fill', '--dsw-alias-label-primary-foreground', '--dsw-alias-brand-primary'].includes(token.name))
      .map((token) => ({ name: token.name, compiled: token.compiled })) ?? []
  return {
    issue: 'DSS-07',
    bindingSource: { platform: 'win32', version: '0.2.2-rc.5', commitPrefix: '3f85d888' },
    bindings: shared(sheets),
    theme,
    controls,
    unassigned,
    primitives: related('primitives').filter((s) => /\/(?:Button|Switch)\.tsx$/u.test(s.file)),
    runtimeVerified: false
  }
}
