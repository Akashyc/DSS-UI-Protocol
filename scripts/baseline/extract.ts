import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { extractClient } from './client.ts'
import { extractComponents, type InspectFile, type UnconfirmedComponent } from './components.ts'
import { collectIcons, type HostIcon } from './icons.ts'
import { scanHost } from './inventory.ts'
import { locateHost, openHost, type Source } from './source.ts'
import { extractStyles, themeValues } from './styles.ts'

const themePackage = '@deepseek-ai/dsh-client-ui-theme'
type Scan = ReturnType<typeof scanHost>

/** 只消费当前包已核对的字节，保留包内文件位置、主题和解析提示，供全量和增量提取共用。 */
export function extractPackage(pkg: Scan['packages'][number], verified: Map<string, Buffer>, inspect?: InspectFile) {
  const notes: string[] = []
  const root = `dsh/node_modules/${pkg.name}/`
  const files = new Map<string, string>()
  for (const file of pkg.files) {
    const bytes = verified.get(file.path)
    if (!bytes) continue
    const key = file.path.slice(root.length)
    if (key.startsWith('src/') || key.startsWith('lib/')) files.set(key, bytes.toString('utf8'))
    verified.delete(file.path)
  }
  const unconfirmed: UnconfirmedComponent[] = []
  const icons: HostIcon[] = []
  const inspectIcons = pkg.name === '@deepseek-ai/dsh-client-ui-primitives' ? collectIcons(icons) : undefined
  const components = extractComponents(
    files,
    notes,
    (source, index) => {
      inspectIcons?.(source, index)
      inspect?.(source, index)
    },
    unconfirmed
  )
  const client = extractClient(pkg.name, pkg.client, files, notes)
  const styles = extractStyles(files, client, notes)
  for (const component of components) {
    for (const file of component.styles) {
      if (!files.has(file)) notes.push(`${component.file}:${component.line} 引用的 ${file} 未随包提供或未通过摘要核对`)
    }
  }
  const theme = pkg.name === themePackage ? themeValues(styles, notes) : undefined
  return {
    name: pkg.name,
    data: {
      clientExports: client.exports,
      components,
      icons,
      unconfirmed,
      modules: styles.modules
    },
    issues: [...new Set(notes)].map((note) => `${pkg.name} · ${note}`),
    theme
  }
}

/** 按本轮清单汇总包和提示。复用解析结果时仍采用当前包版本，不带入已移除的包。 */
export function assembleHost(scan: Scan, results: ReturnType<typeof extractPackage>[]) {
  const byName = new Map(results.map((item) => [item.name, item]))
  if (byName.size !== results.length) throw new Error('存在同名包的重复提取结果')
  const issues = [...scan.issues]
  const packages = []
  let theme: ReturnType<typeof themeValues> | undefined
  for (const { name, version, repositoryDirectory, client } of scan.packages) {
    const result = byName.get(name)
    if (!result) throw new Error(`缺少 ${name} 的提取结果`)
    if (name === themePackage) theme = result.theme
    for (const issue of result.issues) issues.push(issue)
    packages.push({ name, version, repositoryDirectory, client, ...result.data })
  }
  if (!theme) issues.push(`缺少主题包 ${themePackage}，不能确认明暗变量`)
  const components = packages.flatMap((item) => item.components)
  const modules = packages.flatMap((item) => item.modules)
  const classes = modules.flatMap((item) => item.classes)
  const tokens = theme?.tokens ?? []
  const totals = {
    packages: packages.length,
    components: components.length,
    icons: packages.reduce((count, pkg) => count + pkg.icons.length, 0),
    unconfirmedComponents: packages.reduce((count, pkg) => count + pkg.unconfirmed.length, 0),
    componentsWithUnresolvedProps: components.filter((item) => item.unresolvedProps.length).length,
    modules: modules.length,
    localClasses: classes.length,
    mappedClasses: classes.filter((item) => item.className !== null).length,
    ambiguousClasses: classes.filter((item) => item.className === null && item.candidates.length).length,
    unmappedClasses: classes.filter((item) => !item.candidates.length).length,
    themeTokens: tokens.length,
    unresolvedTokens: tokens.filter(
      (token) => token.light?.resolved == null || token.dark?.resolved == null || token.compiled.light === null || token.compiled.dark === null
    ).length
  }
  const status = scan.status !== 'ok' ? 'incomplete' : issues.length || totals.componentsWithUnresolvedProps || totals.unresolvedTokens ? 'review' : 'ok'
  return { schemaVersion: 1, status, build: scan.build, metadata: scan.metadata, totals, issues, theme: theme ?? null, packages }
}

/** 每轮只扫描一次。保留原有的扫描通知和逐包文件检查，供对照命令收集同一批来源证据。 */
export function extractHost(source: Source, inspect?: (name: string) => InspectFile, onScan?: (scan: Scan) => void) {
  const verified = new Map<string, Buffer>()
  const scan = scanHost(source, (path, bytes) => verified.set(path, bytes))
  onScan?.(scan)
  const results = scan.packages.map((pkg) => extractPackage(pkg, verified, inspect?.(pkg.name)))
  return assembleHost(scan, results)
}

/** 只写独立报告。来源中止时也替换成功标记，避免沿用上次结果。 */
function save(report: object) {
  const output = new URL('../../dist/baseline/', import.meta.url)
  mkdirSync(output, { recursive: true })
  writeFileSync(new URL('extract.json', output), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
}

/** 内部提取入口。review 表示报告生成完毕但含待核项，不能作为已采用的基线。 */
function run() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const target = locateHost(values.source?.[0])
  const source = openHost(target)
  try {
    const report = extractHost(source)
    const { build, totals, issues, status } = report
    save({ ...report, source: { kind: target.kind, label: target.label } })
    console.log(`DSH ${build.version ?? '未知'} · ${build.fingerprint}`)
    console.log(`${totals.packages} 个界面包 · ${totals.components} 个源码控件导出 · ${totals.modules} 个样式模块`)
    console.log(`类名对应 ${totals.mappedClasses}/${totals.localClasses} · 歧义 ${totals.ambiguousClasses} · 缺少证据 ${totals.unmappedClasses}`)
    console.log(
      `默认主题变量 ${totals.themeTokens} 个，其中明暗值待核 ${totals.unresolvedTokens} 个 · 含未展开属性的控件 ${totals.componentsWithUnresolvedProps} 个`
    )
    console.log(`提取报告  dist/baseline/extract.json · ${status} · ${issues.length} 条来源或解析提示`)
    for (const issue of issues.slice(0, 6)) console.log(`- ${issue}`)
    if (status === 'incomplete') process.exitCode = 1
  } finally {
    source.close()
  }
}

if (import.meta.main) {
  try {
    run()
  } catch (error) {
    const reason =
      (error as NodeJS.ErrnoException).code ?? (error instanceof SyntaxError ? '无法解析安装包目录' : error instanceof Error ? error.message : '无法读取来源')
    console.error(`提取中止。${reason}`)
    try {
      save({ schemaVersion: 1, status: 'unavailable', issues: [reason] })
    } catch {
      console.error('无法写入本次报告，请勿使用上次的提取结果。')
    }
    process.exitCode = 1
  }
}
