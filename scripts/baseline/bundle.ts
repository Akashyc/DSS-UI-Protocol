import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { prepareStyles, skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import { protocolRoot, readSkinSource, type SkinTarget } from '../skin-target.ts'
import { planExtraction } from './cache.ts'
import { selectorClasses } from './css.ts'
import { paths, verifiedNative } from './delivery.ts'
import { nativeBaseline, scanNative } from './native.ts'
import { outputDirectory, readInputs } from './publish.ts'
import { authorReport, skinChanges } from './skin-report.ts'
import { prepareSkins, readSkin } from './skins.ts'

const buildKey = (digests: string[]) => createHash('sha256').update(digests.join('')).digest('hex')

export const hostEntry = join(fileURLToPath(protocolRoot), 'packages/ui/dsh/host.ts')

export async function readBundleSource(skin: SkinTarget) {
  return readSkinSource(skin).catch((error) => {
    authorReport(skin, { error: error.message })
    throw error
  })
}

/** 只解析当前定义实际依赖的官方包，组件库和插件共用审阅结果。 */
export async function prepareSkinBundle(skin: SkinTarget, { definition, exportName, drawing }: Awaited<ReturnType<typeof readSkinSource>>) {
  const needs = skinRequirements(definition, drawing)
  const owners = new Set(Object.values(needs.modules).map((sheet) => sheet.package))
  const theme = '@deepseek-ai/dsh-client-ui-theme'
  owners.add(theme)
  const { scan, verified } = scanNative(skin.source)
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
    index = JSON.stringify(
      { skinVersion: readSkin(skin, needs).skinVersion, definition: { global, rules, motion }, decorations, drawing: needs.drawing },
      (_, value) => (typeof value === 'string' && /^(?:#|var\(|color-mix\()/u.test(value) ? '#000' : value)
    )
  }
  const [result] = prepareSkins(baseline, [input]).skins
  const { mapping } = result
  const notes: string[] = []
  if (plan?.parsed.length) {
    const previous = verifiedNative(readInputs(skin.root, [paths.manifest, paths.native]))
    if (previous && previous.manifest.fingerprint !== mapping.fingerprint) {
      const [prior] = prepareSkins(previous.baseline, [input]).skins
      notes.push(...skinChanges(needs, prior.mapping, mapping, previous.baseline, baseline))
    }
  }
  const styles = prepareStyles(definition, mapping, false, undefined, needs.drawing)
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
  const drawEntry = definition.drawing && exportName ? { entry: fileURLToPath(new URL('index.ts', skin.directory)), exportName } : undefined
  const adapter = { hostKey, drawEntry, ...styles, sheets: [...sheets, ...variables] }
  const { version, commit, fingerprint } = scan.build
  const total = target.packages.length
  const parsed = plan?.parsed.length ?? total
  const dsh = { version, commit, fingerprint }
  console.log(`DSH ${version} · 核对 ${total} 个包（重算 ${parsed}，复用 ${total - parsed}）`)
  return { adapter, report: { dsh, result, needs, index, notes } }
}

/** 客户端插件与组件库共用同一份绑定。没有动效的作品不编入过渡运行时。 */
export function adapterSource({ drawEntry, ...adapter }: Awaited<ReturnType<typeof prepareSkinBundle>>['adapter']) {
  return `${adapter.motion ? "import { installMotion } from './transitions.ts'" : ''}
    ${drawEntry ? `import { ${drawEntry.exportName} as skinSource } from ${JSON.stringify(drawEntry.entry)}` : ''}
    const adapter = {...${JSON.stringify(adapter)}${adapter.motion ? ',installMotion' : ''}${drawEntry ? ', draw: skinSource.drawing' : ''}}`
}
