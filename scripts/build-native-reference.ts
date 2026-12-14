import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { readEntries } from './baseline/materials.ts'

type Baseline = { source: string; commit: string; dshSourceDate: string; dshVersion: string | null }
type Component = { name: string; exportName: string; kind: string; package: string; file: string; materialFile?: string; doc: string | null }
type Access = { usage: string; usedProps: string[]; evidenceLines: string; guarded?: boolean }
type PluginRecords = {
  hostModule: string
  sourcePackage: string
  loader: string
  externalField: string
  evidence: { repository: string; commit: string; file: string; loaderLines: string; kind: string }
  exports: Record<string, Access>
}

const json = async <T>(path: URL): Promise<T> => JSON.parse(await readFile(path, 'utf8')) as T
const plain = (text: string) => text.replace(/<\/?code>/gu, '')
const key = (file: string, exportName: string) => `${file}#${exportName}`

/** 从指定的 native/ 生成开发索引。候选目录可单独指定中文资料、插件证据和许可的来源。 */
export async function buildNativeReference(root: URL, output: URL, materialsRoot = root) {
  const [baseline, inventory, plugin, license] = await Promise.all([
    json<Baseline>(new URL('source.json', root)),
    json<{ sourceDate: string; components: Component[] }>(new URL('data/components.json', root)),
    json<PluginRecords>(new URL('plugin-components.json', materialsRoot)),
    readFile(new URL('DSH-UIUX-LICENSE', materialsRoot), 'utf8')
  ])
  if (baseline.dshSourceDate !== inventory.sourceDate) throw new Error('原生控件索引与仓内样式基线的快照日期不匹配')

  const byComponent = new Map(readEntries(materialsRoot).map(({ entry }) => [key(entry.source.replace(/#L\d+(?:-L?\d+)?$/u, ''), entry.exportName), entry]))
  const unmatched = new Set(Object.keys(plugin.exports))
  const components = inventory.components.map((component) => {
    const detail = byComponent.get(key(component.materialFile ?? component.file, component.exportName))
    const access =
      component.package === plugin.sourcePackage && Object.hasOwn(plugin.exports, component.exportName) ? plugin.exports[component.exportName] : undefined
    if (access) unmatched.delete(component.exportName)
    return {
      id: key(component.file, component.exportName),
      name: component.name,
      exportName: component.exportName,
      kind: component.kind,
      ...(detail && { label: detail.zh }),
      purpose: detail ? plain(detail.summary) : (component.doc?.split('\n', 1)[0] ?? null),
      props: detail?.props?.map((prop) => ({ ...prop, desc: plain(prop.desc) })) ?? [],
      status: access ? 'plugin-use-evidence' : 'reference-only',
      ...(access && {
        host: {
          module: plugin.hostModule,
          loader: plugin.loader,
          externalField: plugin.externalField,
          exportName: component.exportName,
          guarded: access.guarded ?? false,
          usage: access.usage,
          usedProps: access.usedProps,
          evidence: { ...plugin.evidence, usageLines: access.evidenceLines }
        }
      })
    }
  })
  if (unmatched.size) throw new Error(`仓内基线缺少已有接入记录的控件：${[...unmatched].join('、')}`)

  const reference = {
    schemaVersion: 1,
    baseline,
    usage: {
      'plugin-use-evidence': '有插件源码接入依据；按 host 字段接入。未在目标宿主验证时，不宣称该版本可用。',
      'reference-only': '仅供查阅；没有插件接入依据，不要据此导入。',
      props: 'Props 来自仓内样式基线；空数组表示无已整理的 Props，不等于组件没有 Props。以 host.usedProps 区分既有接入实际用到的字段。'
    },
    components,
    license
  }
  await mkdir(new URL('.', output), { recursive: true })
  await writeFile(output, `${JSON.stringify(reference, null, 2)}\n`, 'utf8')
  return { components: components.length, pluginExports: Object.keys(plugin.exports).length }
}

if (import.meta.main) {
  const output = new URL('../dist/reference/dsh-native-components.json', import.meta.url)
  const { components, pluginExports } = await buildNativeReference(new URL('../native/', import.meta.url), output)
  console.log(`已导出 Agent 原生组件索引：${components} 条，${pluginExports} 条有插件接入依据`)
}
