import { createHash } from 'node:crypto'
import { lstatSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { skinModules, prepareStyles, themeColors } from '../../packages/ui/dsh/catalog.ts'
import { readSkinSource, type resolveSkin } from '../skin-target.ts'
import { paths, readDelivery } from './delivery.ts'
import { nativeBaseline, scanNative } from './native.ts'
import { outputDirectory } from './publish.ts'
import { prepareSkins } from './skins.ts'

type Skin = Awaited<ReturnType<typeof resolveSkin>>
const buildKey = (digests: string[]) => createHash('sha256').update(digests.join('')).digest('hex')

/** 与预览读取同一个定义。只解析本次需要的官方包，不要求作者先生成旧图鉴或整批交付文件。 */
async function prepareAdapter(skin: Skin) {
  const { definition, viewEntry } = await readSkinSource(skin)
  const needs = { modules: skinModules(definition), tokens: Object.values(themeColors), together: [] }
  const owners = new Set(Object.values(needs.modules).map((sheet) => sheet.package))
  owners.add('@deepseek-ai/dsh-client-ui-theme')
  const { scan, verified } = scanNative()
  const packages = scan.packages.filter((pkg) => owners.has(pkg.name))
  const { assembleHost, extractPackage } = await import('./extract.ts')
  const baseline = nativeBaseline(
    assembleHost(
      { ...scan, packages },
      packages.map((pkg) => extractPackage(pkg, verified))
    )
  )
  const skinVersion = createHash('sha256')
    .update(JSON.stringify([skin.manifest, definition]))
    .digest('hex')
  const [{ mapping, unavailable }] = prepareSkins(baseline, [{ id: skin.id, name: skin.manifest.name, skinVersion, needs }]).skins
  for (const { part, reason } of unavailable) console.warn(`${part} 沿用原生样式：${reason}`)
  const hostKey = buildKey(scan.metadata.map((file) => file.sha256))
  return { adapter: { hostKey, ...prepareStyles(definition, mapping) }, settings: definition.settings, viewEntry }
}

export async function prepareSkinBundle(root: URL, skin: Skin, target: 'library' | 'plugin' = 'library') {
  const hostEntry = join(fileURLToPath(root), 'packages/ui/dsh/host.ts')
  if (target === 'plugin' && !lstatSync(new URL('plugin.ts', skin.directory), { throwIfNoEntry: false })) {
    const { adapter, settings, viewEntry } = await prepareAdapter(skin)
    return { hostEntry, adapter, settings, viewEntry }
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
    if (!Object.values(paths).some((file) => lstatSync(join(fileURLToPath(root), file), { throwIfNoEntry: false }))) {
      console.warn('仅构建本地组件。需要宿主适配时请先运行 pnpm run baseline:update。')
      return { hostEntry, define }
    }
  }

  const { manifest, report, hostDigests } = await readDelivery(root)
  const index = manifest.skins.findIndex((item) => item.id === skin.id)
  if (index === -1) throw new Error(`本批交付未包含皮肤 ${skin.id}`)
  const { fingerprint, mappingVersion } = manifest
  const { skinVersion } = manifest.skins[index]
  const { mapping } = report.skins[index]
  const hostKey = buildKey(hostDigests)
  define.__DSS_SKIN_DELIVERY__ = JSON.stringify({ schemaVersion: 1, fingerprint, mappingVersion, skinVersion, hostKey, mapping })
  return { hostEntry, define }
}
