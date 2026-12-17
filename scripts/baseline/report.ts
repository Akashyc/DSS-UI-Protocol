import { parseArgs } from 'node:util'

import { json, matchesCache, paths, readOutputs, verifiedNative } from './delivery.ts'
import { prepareNative, scanNative } from './native.ts'
import { changes, publish } from './publish.ts'

export type Baseline = ReturnType<typeof prepareNative>['baseline']
const root = new URL('../../', import.meta.url)

/** 审阅和索引只读安装包，缓存必须属于已核实的基线。 */
export function inspectHost(compare: boolean, allowDryRun = false) {
  const { values } = parseArgs({
    options: {
      source: { type: 'string', multiple: true },
      ...(allowDryRun && { 'dry-run': { type: 'boolean' } })
    }
  })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const host = scanNative(values.source?.[0])
  if (!compare) return { current: prepareNative(host, undefined, undefined).baseline, previous: undefined }
  const files = readOutputs(root)
  const prior = verifiedNative(files)
  const native = files.get(paths.native)
  if (!prior && (native || files.get(paths.manifest))) {
    throw new Error('上次确认的安装包清单与原生数据不一致，无法对照。请核对 dist/baseline 下的 manifest.json 和 native.json。')
  }
  const cache = files.get(paths.cache)
  const reusable = prior && matchesCache(prior.manifest, cache)
  const { baseline } = prepareNative(host, reusable ? native : undefined, reusable ? cache : undefined)
  return { current: baseline, previous: prior?.baseline }
}

type Report = { data: { status: string }; lines: string[] }

/** 审阅沿用 update 报告文件名。成功和失败都只替换本命令的两份报告。 */
export async function runReport(
  name: 'audit' | 'diff' | 'update',
  title: string,
  render: (current: Baseline, previous?: Baseline) => Report | Promise<Report>
) {
  const save = (data: object, lines: string[]) => {
    const files = new Map([
      [`${name}.json`, json({ schemaVersion: 3, ...data })],
      [`${name}.md`, Buffer.from([`# ${title}`, '', ...lines, ''].join('\n'))]
    ])
    publish(changes(root, files, 'dist/baseline/'))
  }
  try {
    const { current, previous } = inspectHost(name !== 'audit', name === 'update')
    const { data, lines } = await render(current, previous)
    const { build, totals, issues } = current
    const label = `DSH ${build.version} · ${build.fingerprint}`
    save({ target: { ...build, totals }, issues, ...data }, [
      label,
      '',
      '仅核对安装包，未更新基线或启动宿主。',
      '',
      ...lines,
      '',
      `解析提示 ${issues.length} 条，详见同名 JSON。未展开的属性与未识别的部位需单独核对。`
    ])
    console.log(label)
    if (data.status === 'uninitialized') console.log(lines[0])
    console.log(`${data.status} · dist/baseline/${name}.md、${name}.json · 未更新基线`)
  } catch (error) {
    const reason =
      (error as NodeJS.ErrnoException).code ?? (error instanceof SyntaxError ? '清单格式无效' : error instanceof Error ? error.message : '来源不可用')
    console.error(`${title}未完成。${reason}`)
    try {
      save({ status: 'unavailable', issues: [reason] }, [`本次核对未完成。${reason}`])
    } catch {
      console.error('无法更新报告，请勿沿用上次的结果。')
    }
    process.exitCode = 1
  }
}
