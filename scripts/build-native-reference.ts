import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'

const root = new URL('../native/', import.meta.url)
const data = new URL('data/', root)
const output = new URL('../dist/reference/', import.meta.url)
const json = async <T>(path: URL): Promise<T> => JSON.parse(await readFile(path, 'utf8')) as T

type Baseline = { source: string; commit: string; dshSourceDate: string; dshVersion: string | null }
type Component = { name: string; exportName: string; kind: string; package: string; file: string; line: number; doc: string | null }
type Prop = { name: string; type: string; default: string; desc: string }
type Detail = { exportName: string; source: string; zh: string; summary: string; props?: Prop[] }
type Access = { usage: string; usedProps: string[]; evidenceLines: string; guarded?: boolean }
type PluginRecords = {
  hostModule: string
  sourcePackage: string
  loader: string
  externalField: string
  evidence: { repository: string; commit: string; file: string; loaderLines: string; kind: string }
  exports: Record<string, Access>
}

const [baseline, inventory, plugin, license] = await Promise.all([
  json<Baseline>(new URL('source.json', root)),
  json<{ sourceDate: string; components: Component[] }>(new URL('components.json', data)),
  json<PluginRecords>(new URL('plugin-components.json', root)),
  readFile(new URL('DSH-UIUX-LICENSE', root), 'utf8')
])
if (baseline.dshSourceDate !== inventory.sourceDate) throw new Error('原生控件索引与仓内样式基线的快照日期不匹配')

const partFiles = (await readdir(new URL('parts/', data))).filter((file) => /^\w[\w-]*\.json$/u.test(file)).sort()
const details = (
  await Promise.all(['primitives.json', ...partFiles.map((file) => `parts/${file}`)].map((file) => json<{ entries: Detail[] }>(new URL(file, data))))
).flatMap((part) => part.entries)
const plain = (text: string) => text.replace(/<\/?code>/gu, '')
const key = (file: string, exportName: string) => `${file}#${exportName}`
const byComponent = new Map(details.map((entry) => [key(entry.source.replace(/#L\d+(?:-L\d+)?$/u, ''), entry.exportName), entry]))
const unmatched = new Set(Object.keys(plugin.exports))

const components = inventory.components.map((component) => {
  const id = key(component.file, component.exportName)
  const detail = byComponent.get(id)
  const access =
    component.package === plugin.sourcePackage && Object.hasOwn(plugin.exports, component.exportName) ? plugin.exports[component.exportName] : undefined
  if (access) unmatched.delete(component.exportName)
  return {
    id,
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

await mkdir(output, { recursive: true })
await writeFile(
  new URL('dsh-native-components.json', output),
  `${JSON.stringify(
    {
      schemaVersion: 1,
      baseline,
      usage: {
        'plugin-use-evidence': '有插件源码接入依据；按 host 字段接入。未在目标宿主验证时，不宣称该版本可用。',
        'reference-only': '仅供查阅；没有插件接入依据，不要据此导入。',
        props: 'Props 来自仓内样式基线；空数组表示无已整理的 Props，不等于组件没有 Props。以 host.usedProps 区分既有接入实际用到的字段。'
      },
      components,
      license
    },
    null,
    2
  )}\n`,
  'utf8'
)
console.log(`已导出 Agent 原生组件索引：${components.length} 条，${Object.keys(plugin.exports).length} 条有插件接入依据`)
