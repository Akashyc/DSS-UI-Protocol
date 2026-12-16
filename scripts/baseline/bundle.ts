import { createHash } from 'node:crypto'
import { lstatSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { prepareStyles, skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import { protocolRoot, readSkinSource, type SkinTarget } from '../skin-target.ts'
import { planExtraction } from './cache.ts'
import { selectorClasses } from './css.ts'
import { paths, readDelivery, verifiedNative } from './delivery.ts'
import { nativeBaseline, scanNative } from './native.ts'
import { outputDirectory, readInputs } from './publish.ts'
import { authorReport } from './report.ts'
import { prepareSkins, readSkin } from './skins.ts'
import { HostNotFoundError } from './source.ts'

const buildKey = (digests: string[]) => createHash('sha256').update(digests.join('')).digest('hex')

/** 与预览读取同一个定义。只解析本次需要的官方包，不要求作者先生成旧图鉴或整批交付文件。 */
async function prepareAdapter(skin: SkinTarget) {
  const { definition, viewEntry, exportName } = await readSkinSource(skin).catch((error) => {
    authorReport(skin, { error: error.message })
    throw error
  })
  const needs = skinRequirements(definition)
  const owners = new Set(Object.values(needs.modules).map((sheet) => sheet.package))
  const theme = '@deepseek-ai/dsh-client-ui-theme'
  owners.add(theme)
  const { scan, verified } = scanNative()
  const target = { ...scan, packages: scan.packages.filter((pkg) => owners.has(pkg.name)) }
  outputDirectory(skin.root, 'dist/baseline', false)
  const cache = readInputs(skin.root, [paths.cache]).get(paths.cache)
  // 安装的 CLI 没有源码解析缓存。源码仓沿用 baseline:update 对每个包的独立校验。
  const plan = cache && import.meta.filename.endsWith('.ts') ? planExtraction(target, cache, undefined) : undefined
  const { assembleHost, extractPackage } = await import('./extract.ts')
  const baseline = nativeBaseline(
    assembleHost(
      target,
      target.packages.map((pkg, index) => plan?.items[index].cached?.result ?? extractPackage(pkg, verified))
    )
  )
  const skinVersion = createHash('sha256')
    .update(JSON.stringify([skin.manifest, definition]))
    .digest('hex')
  const input = { id: skin.id, name: skin.manifest.name, skinVersion, needs }
  let index: string | undefined
  if (exportName && skin.root.href === protocolRoot.href) {
    // 只保留声明结构和显式关闭的属性。展开后的参数配色不参与依赖判断。
    const { global, rules, motion } = definition
    const decorations = definition.decorations?.map(({ part, variant, state, scene }) => ({ part, variant, state, scene, css: 'color:inherit' }))
    index = JSON.stringify({ skinVersion: readSkin(skin, needs).skinVersion, definition: { global, rules, motion }, decorations }, (_, value) =>
      typeof value === 'string' && /^(?:#|var\(|color-mix\()/u.test(value) ? '#000' : value
    )
  }
  const [result] = prepareSkins(baseline, [input]).skins
  const { mapping } = result
  const notes: string[] = []
  if (plan?.parsed.length) {
    const previous = verifiedNative(readInputs(skin.root, [paths.manifest, paths.native]))
    if (previous && previous.manifest.fingerprint !== mapping.fingerprint) {
      const { skinChanges } = await import('./diff.ts')
      const [prior] = prepareSkins(previous.baseline, [input]).skins
      notes.push(...skinChanges(needs, prior.mapping, mapping, previous.baseline, baseline))
    }
  }
  const styles = prepareStyles(definition, mapping)
  const sheets = styles.sheets.map((sheet) => {
    const source = baseline.packages.find((pkg) => pkg.name === sheet.owner)?.modules.find((mod) => mod.file === sheet.file)
    const names = new Set(sheet.classes.map((item) => item.value))
    // 只带用于核对结构的选择器，不复制 DSH 声明、资源或其他控件。
    const reference = (source?.compiledRules ?? [])
      .filter((rule) => [...selectorClasses([rule])].some((name) => names.has(name)))
      .map(({ selector, atRules }) => atRules.reduceRight((css, at) => `${at}{${css}}`, `${selector}{}`))
      .join('')
    return { ...sheet, reference }
  })
  const variables = mapping.tokens.map((name) => {
    const token = baseline.theme!.tokens.find((t) => t.name === name)!
    const { file } = token.light!
    const selectors = [...new Set([token.light!.selector, token.dark!.selector])]
    return { name: 'theme', owner: theme, file, classes: [], tokens: [{ name, selectors }] }
  })
  const hostKey = buildKey(scan.metadata.map((file) => file.sha256))
  const adapter = { hostKey, ...styles, sheets: [...sheets, ...variables] }
  const { version, commit, fingerprint } = scan.build
  const total = target.packages.length
  const parsed = plan?.parsed.length ?? total
  const dsh = { version, commit, fingerprint }
  console.log(`DSH ${version} · 核对 ${total} 个包（重算 ${parsed}，复用 ${total - parsed}）`)
  return { adapter, settings: definition.settings, viewEntry, dsh, result, needs, index, notes }
}

/** 客户端插件与组件库共用同一份绑定。没有动效的作品不编入过渡运行时。 */
export function adapterSource(adapter: Awaited<ReturnType<typeof prepareAdapter>>['adapter']) {
  return `${adapter.motion ? "import { installMotion } from './transitions.ts'" : ''}
    const adapter = {...${JSON.stringify(adapter)}${adapter.motion ? ',installMotion' : ''}}`
}

export async function prepareSkinBundle(skin: SkinTarget, target: 'library' | 'plugin' = 'library') {
  const { root } = skin
  const hostEntry = join(fileURLToPath(protocolRoot), 'packages/ui/dsh/host.ts')
  if (!lstatSync(new URL('plugin.ts', skin.directory), { throwIfNoEntry: false })) {
    try {
      const { adapter, settings, viewEntry, ...report } = await prepareAdapter(skin)
      return { hostEntry, adapter, settings, viewEntry, report }
    } catch (error) {
      if (target !== 'library' || !(error instanceof HostNotFoundError)) throw error
      console.warn('未安装 DSH，仅生成本地组件。安装后重新构建可启用宿主样式。')
      return { hostEntry }
    }
  }

  // 已有自定义入口的作品继续使用原来的交付校验。
  const directory = join(fileURLToPath(skin.directory), 'dsh')
  const host = lstatSync(directory, { throwIfNoEntry: false })
  if (!host) return {}
  if (!host.isDirectory() || !lstatSync(join(directory, 'parts.json'), { throwIfNoEntry: false })?.isFile())
    throw new Error(`皮肤 ${skin.id} 的 dsh/parts.json 应为普通文件`)
  const define = { __DSS_SKIN_DELIVERY__: 'undefined' }
  // 干净工作区仍可构建本地组件。交付文件残缺时不能覆盖已有的可用组件库。
  if (target === 'library') {
    outputDirectory(root, 'dist/baseline', false)
    if (![paths.manifest, paths.native].some((file) => lstatSync(join(fileURLToPath(root), file), { throwIfNoEntry: false }))) {
      console.warn('仅构建本地组件。需要宿主适配时请先运行 pnpm run baseline:update。')
      return { hostEntry, define }
    }
  }

  const { mapping, mappingVersion, hostDigests } = readDelivery(skin)
  const { fingerprint, skinVersion } = mapping
  const hostKey = buildKey(hostDigests)
  define.__DSS_SKIN_DELIVERY__ = JSON.stringify({ schemaVersion: 1, fingerprint, mappingVersion, skinVersion, hostKey, mapping })
  return { hostEntry, define }
}
