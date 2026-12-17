import { json } from './baseline/delivery.ts'
import plugin from './baseline/plugin-components.json' with { type: 'json' }
import { changes, publish } from './baseline/publish.ts'
import { inspectHost, type Baseline } from './baseline/report.ts'

/** 仅在官方包、源文件导出与客户端入口均可确认时附上本项目的接入记录。 */
export function buildNativeReference(host: Baseline) {
  const access = new Map(Object.entries(plugin.exports))
  const missing = new Set(access.keys())
  const components = host.packages.flatMap((pkg) => {
    const symbols = [...pkg.components, ...pkg.icons]
    const entries = pkg.clientExports
    const known = pkg.name === plugin.hostModule && pkg.repositoryDirectory === plugin.sourcePackage
    return symbols.map((item) => {
      const { name, exportName, file, line } = item
      const client = entries.filter((entry) => entry.name === exportName)
      const unique = client.length === 1 && symbols.filter((symbol) => symbol.exportName === exportName).length === 1
      const record = known && unique ? access.get(exportName) : undefined
      if (record) missing.delete(exportName)
      const source = `${pkg.repositoryDirectory}/${file}`
      return {
        id: `${source}#${exportName}`,
        name,
        exportName,
        package: pkg.name,
        file: source,
        line,
        kind: 'glyph' in item ? 'icon' : 'component',
        props: 'props' in item ? item.props : [],
        unresolvedProps: 'unresolvedProps' in item ? item.unresolvedProps : [],
        clientExport: unique ? client[0] : null,
        status: record ? 'plugin-use-evidence' : 'reference-only',
        ...(record && {
          host: {
            module: plugin.hostModule,
            loader: plugin.loader,
            externalField: plugin.externalField,
            exportName,
            guarded: 'guarded' in record && record.guarded,
            usage: record.usage,
            usedProps: record.usedProps,
            evidence: { ...plugin.evidence, usageLines: record.evidenceLines }
          }
        })
      }
    })
  })
  return {
    schemaVersion: 2,
    baseline: host.build,
    usage: {
      'plugin-use-evidence': '有插件源码接入记录，当前安装包有对应导出。宿主交互须单独验证。',
      'reference-only': '仅供查阅。未取得唯一导出或没有接入记录时，请勿据此直接导入。',
      props: '属性提取自安装包源码。空数组不代表没有属性，未展开的类型见 unresolvedProps。'
    },
    components,
    missingPluginExports: [...missing]
  }
}

if (import.meta.main) {
  const { current } = inspectHost(false)
  const reference = buildNativeReference(current)
  const files = new Map([['dsh-native-components.json', json(reference)]])
  publish(changes(new URL('../', import.meta.url), files, 'dist/reference/'))
  console.log(`DSH ${current.build.version} · ${current.build.fingerprint}`)
  console.log(
    `已导出 dist/reference/dsh-native-components.json · ${reference.components.length} 个组件与图标 · ${reference.missingPluginExports.length} 条接入记录待核对`
  )
}
