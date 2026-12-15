import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'

import { cacheBytes, planExtraction } from './cache.ts'
import type { extractHost } from './extract.ts'
import { scanHost } from './inventory.ts'
import { changes, outputDirectory, publish, readInputs } from './publish.ts'
import { locateHost, openHost } from './source.ts'

type Host = ReturnType<typeof extractHost>
type HostPackage = Host['packages'][number]
type LocalClass = HostPackage['modules'][number]['classes'][number]

/** 只有同包同路径下唯一核实的局部类才能用于绑定，候选不参与自动匹配。 */
function classStatus(item: LocalClass) {
  if (item.className !== null) return 'mapped'
  return item.candidates.length ? 'ambiguous' : 'unknown'
}

/** 保留来源和编译规则各自的顺序。两者可能经过合并或拆分，不能按行号或数组位置配对。 */
function nativePackage(pkg: HostPackage) {
  const modules = pkg.modules.map(({ file, compiled, hasSource, rules, compiledRules, tokens, classes }) => ({
    file,
    compiled,
    rules: hasSource ? rules : null,
    compiledRules,
    tokens,
    classes: classes.map((item) => ({ ...item, status: classStatus(item) }))
  }))
  const parts = new Map(modules.map((sheet) => [sheet.file, new Map(sheet.classes.map((item) => [item.local, item.status]))]))
  const components = pkg.components.map((component) => ({
    ...component,
    styleReferences: component.styleReferences.map((ref) => ({
      ...ref,
      status: ref.local === null ? 'dynamic' : (parts.get(ref.file)?.get(ref.local) ?? 'unknown')
    }))
  }))
  // 同名不证明实现相同。文件内导出、图标工厂、未确认声明与实际客户端导出分别索引。
  return { ...pkg, components, modules }
}

/** 只汇总目标安装包。缺样例、未展开属性和局部映射缺口保留在数据中，不读取人工资料或上次结果。 */
export function nativeBaseline(host: Host) {
  if (host.status === 'incomplete') throw new Error(`安装包核验未通过，${host.issues[0] ?? '来源不完整'}`)
  const { build, metadata, theme, issues } = host
  const packages = host.packages.map(nativePackage)
  const totals = {
    ...host.totals,
    clientExports: packages.reduce((count, pkg) => count + pkg.clientExports.length, 0),
    compiledModules: packages.reduce((count, pkg) => count + pkg.modules.filter((sheet) => sheet.compiledRules !== null).length, 0)
  }
  return { schemaVersion: 1, build, metadata, totals, packages, theme, issues }
}

const baselinePath = 'dist/baseline/native.json'
const cachePath = 'dist/baseline/native-cache.json'

/** 仅打开一次安装包。逐文件核验后关闭来源，后续提取只使用本轮留存的字节。 */
export function scanNative(input?: string) {
  const source = openHost(locateHost(input))
  try {
    const verified = new Map<string, Buffer>()
    const scan = scanHost(source, (path, bytes) => verified.set(path, bytes))
    if (scan.status !== 'ok') throw new Error(`安装包核验未通过，${scan.issues[0] ?? '来源不完整'}`)
    return { scan, verified }
  } finally {
    source.close()
  }
}

/** 只在内存中准备基线和解析缓存。完整命中时原样返回两份输入，供调用方统一比较和发布。 */
export function prepareNative({ scan, verified }: ReturnType<typeof scanNative>, previous: Buffer | undefined, cache: Buffer | undefined) {
  const plan = planExtraction(scan, cache, previous)
  const parsed = plan.parsed
  const reused = plan.items.length - parsed.length
  if (plan.unchanged && previous && cache) {
    const baseline = JSON.parse(previous.toString('utf8')) as ReturnType<typeof nativeBaseline>
    return { baseline, output: previous, cache, parsed, reused }
  }

  // 按需加载解析器。extractPackage 会释放已读条目，仅复制索引以保留本次核验结果。
  const { extractPackage, assembleHost } = createRequire(import.meta.url)('./extract.ts') as typeof import('./extract.ts')
  const files = new Map(verified)
  const results = plan.items.map(({ pkg, cached }) => cached?.result ?? extractPackage(pkg, files))
  const baseline = nativeBaseline(assembleHost(scan, results))
  const output = Buffer.from(`${JSON.stringify(baseline)}\n`)
  return { baseline, output, cache: cacheBytes(scan, plan, results, output), parsed, reused }
}

/** 独立命令仍只发布原生基线和按包缓存。 */
export function generateNativeBaseline(root: URL, input?: string) {
  outputDirectory(root, 'dist/baseline')
  const inputs = readInputs(root, [baselinePath, cachePath])
  const previous = inputs.get(baselinePath)
  const previousCache = inputs.get(cachePath)
  const { baseline, output, cache, parsed, reused } = prepareNative(scanNative(input), previous, previousCache)
  if (output === previous && cache === previousCache) return { baseline, changed: false, parsed, reused }
  const files = new Map([
    [baselinePath, output],
    [cachePath, cache]
  ])
  const pending = changes(root, files, '', inputs)
  publish(pending)
  return { baseline, changed: pending.some((item) => item.name === baselinePath), parsed, reused }
}

/** 开发入口，与扫描命令使用同一套来源定位和参数限制。 */
function run() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const { baseline, changed, parsed, reused } = generateNativeBaseline(new URL('../../', import.meta.url), values.source?.[0])
  const { build, totals } = baseline
  console.log(`DSH ${build.version} · ${build.fingerprint}`)
  console.log(`包解析 · 复用 ${reused} 个 · 重算 ${parsed.length} 个`)
  console.log(`${totals.packages} 个包 · ${totals.components} 个控件导出 · ${totals.icons} 个图标导出 · ${totals.clientExports} 个客户端入口导出`)
  console.log(
    `样式模块 ${totals.compiledModules}/${totals.modules} · 局部类对应 ${totals.mappedClasses}/${totals.localClasses} · 主题变量 ${totals.themeTokens} 个`
  )
  console.log(
    `未确认渲染 ${totals.unconfirmedComponents} 项 · 类名歧义 ${totals.ambiguousClasses} 项 · 缺少编译对应 ${totals.unmappedClasses} 项 · 未决主题值 ${totals.unresolvedTokens} 项`
  )
  console.log(`原生基线${changed ? '已生成' : '无变化'}  dist/baseline/native.json · 未切换图鉴或皮肤`)
}

if (import.meta.main) {
  try {
    run()
  } catch (error) {
    const reason = (error as NodeJS.ErrnoException).code ?? (error instanceof Error ? error.message : '无法生成原生基线')
    console.error(`原生基线生成中止，未更新本地数据。${reason}`)
    process.exitCode = 1
  }
}
