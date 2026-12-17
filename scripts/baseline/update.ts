import { parseArgs } from 'node:util'

import {
  fallbacks,
  json,
  makeManifest,
  matchesBuild,
  matchesCache,
  matchesSkins,
  paths,
  projectSkins,
  readOutputs,
  ruleVersions,
  summary,
  verifiedDelivery
} from './delivery.ts'
import { prepareNative, scanNative } from './native.ts'
import { changes, publish } from './publish.ts'
import { skinChanges } from './skin-report.ts'
import { prepareSkins } from './skins.ts'

type Report = ReturnType<typeof prepareSkins>
type Skins = Awaited<ReturnType<typeof projectSkins>>

function progress(inputs: Skins, report: Report, baseline: ReturnType<typeof prepareNative>['baseline'], previous: ReturnType<typeof verifiedDelivery>) {
  // 对照时两边使用同一版作品，避免把作者新增的规则算作 DSH 升级造成的变化。
  const changedHost = previous && previous.manifest.fingerprint !== report.fingerprint
  const before = changedHost ? prepareSkins(previous.baseline, inputs) : previous?.report
  return report.skins.flatMap((skin, index) => {
    const { mapping, unavailable } = skin
    const old = before?.skins.find((item) => item.mapping.skinId === mapping.skinId)
    const prior = old?.mapping
    const active = Object.entries(mapping.parts).filter(([, value]) => value !== null)
    const reused = active.filter(([part, value]) => prior?.parts[part] === value).length
    const input = inputs[index]
    const name = `${input.name}（${input.id}）`
    if ('pending' in input) return [`${name} · TypeScript 依赖待核对，请先运行 pnpm run build:plugin ${input.id}`]
    let impact: string[] = []
    if (changedHost && prior) {
      impact = skinChanges(input.needs, prior, mapping, previous.baseline, baseline)
      if (!impact.length && JSON.stringify(old.unavailable) === JSON.stringify(unavailable)) return [`${name} · 使用的变量和部位无变化，无需重建`]
    }
    return [
      `${name} · 更新 ${active.length - reused} 个部位 · 沿用 ${reused} 个部位 · ${mapping.tokens.length} 个主题变量 · 局部回退 ${unavailable.length} 项`,
      ...impact,
      ...fallbacks(skin)
    ]
  })
}

function reasonOf(error: unknown) {
  return (error as NodeJS.ErrnoException)?.code ?? (error instanceof SyntaxError ? '输入文件格式无效' : error instanceof Error ? error.message : '未知错误')
}

/** 先完整核实输入。预览与正式更新共用内存计算，只有正式更新在校验通过后写盘。 */
export async function updateBaseline(root: URL, input: string | undefined, dryRun: boolean) {
  let step = '核验安装包'
  const timings: string[] = []
  let start = performance.now()
  function finish(label: string) {
    const end = performance.now()
    timings.push(`${label} ${Math.round(end - start)} ms`)
    start = end
  }
  try {
    const host = scanNative(input)
    const { build, totals } = host.scan
    finish('核验')
    step = '读取皮肤声明'
    const versions = ruleVersions()
    const inputs = await projectSkins(root)
    step = '核对交付文件'
    const files = readOutputs(root)
    const previous = verifiedDelivery(files)
    const sameBuild = previous && matchesBuild(previous.manifest, build.fingerprint, versions)
    const cache = files.get(paths.cache)
    const native = files.get(paths.native)
    const common = { build, packages: totals.packages, skins: inputs.length, dryRun, timings }
    if (sameBuild && matchesSkins(previous.manifest, inputs) && matchesCache(previous.manifest, cache)) {
      finish('核对基线与皮肤')
      const details = inputs.filter((input) => 'pending' in input).map(({ id }) => `${id} · TypeScript 依赖待核对，请先运行 pnpm run build:plugin ${id}`)
      return { ...common, status: 'unchanged', parsed: 0, changed: [], details }
    }
    finish('核对输入')
    step = '解析原生基线'
    const result = prepareNative(host, native, cache)
    finish('解析')
    step = '适配全部皮肤'
    const reusable = sameBuild && native?.equals(result.output) ? previous.report : undefined
    const report = prepareSkins(result.baseline, inputs, reusable)
    const skins = json(report)
    const brief = summary(build, totals.packages, inputs, report, versions.mappingVersion)
    const details = progress(inputs, report, result.baseline, previous)
    finish('适配')
    step = '校验交付数据'
    const manifest = makeManifest(versions, report, result.output, result.cache, skins, brief)
    const outputs = new Map([
      [paths.native, result.output],
      [paths.cache, result.cache],
      [paths.skins, skins],
      [paths.summary, brief],
      [paths.manifest, json(manifest)]
    ])
    if (!verifiedDelivery(outputs) || !matchesBuild(manifest, build.fingerprint, versions) || !matchesSkins(manifest, inputs))
      throw new Error('基线、适配规则与皮肤版本不一致')
    const changed = [...outputs].filter(([name, data]) => !files.get(name)?.equals(data)).map(([name]) => name)
    finish('校验')
    if (!dryRun && changed.length) {
      step = '整组写入'
      // 清单最后切换。读方只接受整组摘要一致的文件，任何一步写入报错都按原内容逆序恢复。
      publish(changes(root, outputs, '', files))
      finish('写入')
    }
    return { ...common, status: !changed.length ? 'unchanged' : dryRun ? 'ready' : 'updated', parsed: result.parsed.length, changed, details }
  } catch (error) {
    throw new Error(`${step}失败，${reasonOf(error)}`, { cause: error })
  }
}

async function run() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true }, 'dry-run': { type: 'boolean', default: false } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const result = await updateBaseline(new URL('../../', import.meta.url), values.source?.[0], values['dry-run'] ?? false)
  const { build, packages, parsed, skins, status, changed, details, timings, dryRun } = result
  const label = status === 'unchanged' ? '无变化' : dryRun ? `预计变更 ${changed.length} 个文件` : `已更新 ${changed.length} 个文件`
  console.log(`DSH ${build.version} · ${build.fingerprint}`)
  console.log(`${dryRun ? '仅预览，未写入 · ' : ''}${label} · ${packages} 个包（重算 ${parsed}，复用 ${packages - parsed}）· ${skins} 款皮肤`)
  for (const line of details) console.log(line)
  if (status === 'updated') console.log(`交付清单 ${paths.manifest} · 简报 ${paths.summary}`)
  console.log(`${timings.join(' · ')} · 更新进程共 ${Math.round(process.uptime() * 1000)} ms`)
}

if (import.meta.main) {
  try {
    await run()
  } catch (error) {
    console.error(`基线更新中止。${reasonOf(error)}\n用法  pnpm run baseline:update [--source <本地安装目录、app.asar 或解包目录>] [--dry-run]`)
    process.exitCode = 1
  }
}
