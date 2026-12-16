import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { createHostBindings } from '../../packages/ui/index.ts'
import { skinMetadata, type SkinTarget } from '../skin-target.ts'
import { parserDigest } from './cache.ts'
import type { nativeBaseline, scanNative } from './native.ts'
import { outputDirectory, readInputs } from './publish.ts'
import { prepareSkins, readSkin, readSkinInputs } from './skins.ts'

type Build = ReturnType<typeof scanNative>['scan']['build']
type Mappings = ReturnType<typeof prepareSkins>
type Inputs = Awaited<ReturnType<typeof readSkinInputs>>
type Versions = ReturnType<typeof ruleVersions>
type Manifest = ReturnType<typeof makeManifest>
const directory = 'dist/baseline'
const hostFiles = ['package.json', 'dsh/desktop-runtime.json', 'dsh/package.json']
export const paths = {
  native: `${directory}/native.json`,
  cache: `${directory}/native-cache.json`,
  skins: `${directory}/skins.json`,
  summary: `${directory}/summary.md`,
  manifest: `${directory}/manifest.json`
}
const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
export const json = (data: unknown) => Buffer.from(`${JSON.stringify(data)}\n`)

/** 解析规则和适配规则分别计入，改动皮肤解析规则无需重新提取宿主。 */
export function ruleVersions(): { parserVersion: string; mappingVersion: string } {
  if (import.meta.filename.endsWith('.js')) return JSON.parse(readFileSync(new URL('./rules.json', import.meta.url), 'utf8'))
  const parserVersion = parserDigest()
  const hash = createHash('sha256').update(parserVersion)
  for (const file of [
    '../skin-target',
    'skins',
    'part-signature',
    'css',
    '../../packages/ui/host-bindings',
    '../../packages/ui/dsh/catalog',
    '../../packages/ui/dsh/modules',
    '../../packages/ui/dsh/targets',
    '../../packages/ui/component-surfaces',
    '../../packages/ui/style-contract',
    '../../packages/ui/style-parts',
    'delivery'
  ]) {
    hash.update(file).update(readFileSync(new URL(`./${file}.ts`, import.meta.url)))
  }
  return { parserVersion, mappingVersion: hash.digest('hex') }
}

/** 预览和读取也核对父目录，不能因检查文件而创建目录。 */
export function readOutputs(root: URL) {
  outputDirectory(root, directory, false)
  return readInputs(root, Object.values(paths))
}

export function projectSkins(root: URL) {
  return readSkinInputs(pathToFileURL(join(fileURLToPath(root), 'packages', 'skins')))
}

/** 显示每个失败目标及撤下的范围，状态和组合条件仍由皮肤维护。 */
export function fallbacks({ mapping, unavailable }: Mappings['skins'][number]) {
  return unavailable.map(({ part, reason, package: pkg, file }) => {
    const scope = part.startsWith('--') ? '明暗主题沿用原生值' : '仅跳过依赖此部位的覆盖，其他样式和原生交互保留'
    return `- ${mapping.skinId} · ${part}${file ? `（${pkg}/${file}）` : ''} · ${reason} · ${scope}`
  })
}

/** 落盘简报只描述可加载的这一批，比较数字与耗时留在本轮控制台，避免重复执行造成差异。 */
export function summary(build: Build, packages: number, inputs: Inputs, report: Mappings, mappingVersion: string) {
  const lines = [
    '# 原生基线与皮肤',
    '',
    `DSH ${build.version} · ${build.platform} / ${build.arch} · ${packages} 个包 · ${inputs.length} 款皮肤`,
    '',
    `构建指纹 ${build.fingerprint}`,
    '',
    `映射版本 ${mappingVersion}`
  ]
  lines.push(...mappingLines(inputs, report))
  return Buffer.from(`${lines.join('\n')}\n`)
}

export function mappingLines(inputs: Inputs, report: Mappings) {
  const lines: string[] = []
  for (const [index, skin] of report.skins.entries()) {
    const { mapping, unavailable } = skin
    if ('pending' in inputs[index]) {
      lines.push('', `## ${inputs[index].name}（${mapping.skinId}）`, '', `TypeScript 依赖待核对，请先运行 pnpm run build:plugin ${mapping.skinId}。`)
      continue
    }
    const parts = Object.values(mapping.parts)
    lines.push(
      '',
      `## ${inputs[index].name}（${mapping.skinId}）`,
      '',
      `皮肤版本 ${mapping.skinVersion}`,
      '',
      `部位 ${parts.filter(Boolean).length}/${parts.length} · 主题变量 ${mapping.tokens.length}/${inputs[index].needs.tokens.length} · 局部回退 ${unavailable.length} 项`
    )
    if (unavailable.length) lines.push('', ...fallbacks(skin))
  }
  return lines
}

export function makeManifest(versions: Versions, report: Mappings, native: Buffer, cache: Buffer, skins: Buffer, summary: Buffer) {
  return {
    schemaVersion: 1,
    fingerprint: report.fingerprint,
    ...versions,
    skins: report.skins.map(({ mapping }) => ({ id: mapping.skinId, skinVersion: mapping.skinVersion })),
    hashes: { native: digest(native), skins: digest(skins), summary: digest(summary), cache: digest(cache) }
  }
}

export function verifiedNative(files: ReturnType<typeof readOutputs>) {
  const manifestBytes = files.get(paths.manifest)
  const native = files.get(paths.native)
  if (!manifestBytes || !native) return
  try {
    const manifest: Manifest = JSON.parse(manifestBytes.toString('utf8'))
    const { hashes, fingerprint } = manifest
    if (manifest.schemaVersion !== 1 || !/^[a-f0-9]{64}$/u.test(fingerprint) || hashes.native !== digest(native)) return
    const baseline: ReturnType<typeof nativeBaseline> = JSON.parse(native.toString('utf8'))
    if (baseline?.schemaVersion !== 1 || baseline.build?.fingerprint !== fingerprint) return
    const metadata: ReturnType<typeof scanNative>['scan']['metadata'] = baseline.metadata
    if (!Array.isArray(metadata) || metadata.length !== hostFiles.length) return
    if (metadata.some((file, index) => file?.path !== hostFiles[index] || typeof file.sha256 !== 'string' || !/^[a-f0-9]{64}$/u.test(file.sha256))) return
    const hostDigests = metadata.map((file) => file.sha256)
    return { manifest, baseline, hostDigests }
  } catch {
    return
  }
}

/** 整批更新仍核对全部已交付的数据。 */
export function verifiedDelivery(files: ReturnType<typeof readOutputs>) {
  const native = verifiedNative(files)
  const skins = files.get(paths.skins)
  const summary = files.get(paths.summary)
  if (!native || !skins || !summary) return
  const { manifest, hostDigests } = native
  const { hashes, fingerprint } = manifest
  if (hashes.skins !== digest(skins) || hashes.summary !== digest(summary)) return
  try {
    const report: Mappings = JSON.parse(skins.toString('utf8'))
    if (
      report.schemaVersion !== 1 ||
      report.fingerprint !== fingerprint ||
      !Array.isArray(report.skins) ||
      !Array.isArray(manifest.skins) ||
      report.skins.length !== manifest.skins.length
    )
      return
    for (const [index, { mapping, unavailable }] of report.skins.entries()) {
      const skin = manifest.skins[index]
      if (mapping.fingerprint !== fingerprint || mapping.skinVersion !== skin.skinVersion || !Array.isArray(unavailable)) return
      createHostBindings(mapping, skin.id)
    }
    return { manifest, report, hostDigests, baseline: native.baseline }
  } catch {
    return
  }
}

export function matchesBuild(manifest: Manifest, fingerprint: string, versions: Versions) {
  return manifest.fingerprint === fingerprint && manifest.parserVersion === versions.parserVersion && manifest.mappingVersion === versions.mappingVersion
}

export function matchesSkins(manifest: Manifest, inputs: Inputs) {
  return (
    manifest.skins.length === inputs.length &&
    inputs.every(({ id, skinVersion }, i) => manifest.skins[i].id === id && manifest.skins[i].skinVersion === skinVersion)
  )
}

export function matchesCache(manifest: Manifest, bytes?: Buffer) {
  return !!bytes && manifest.hashes.cache === digest(bytes)
}

/** 单款交付直接从已核实的原生数据计算当前映射，无需加载整批皮肤报告。 */
export function readDelivery(skin: SkinTarget) {
  outputDirectory(skin.root, directory, false)
  const native = verifiedNative(readInputs(skin.root, [paths.manifest, paths.native]))
  const { parserVersion, mappingVersion } = ruleVersions()
  if (!native || native.manifest.parserVersion !== parserVersion || native.manifest.fingerprint !== skinMetadata(skin).dsh.fingerprint)
    throw new Error('原生基线未完整交付或版本不符，请运行 pnpm run baseline:update')
  const [{ mapping }] = prepareSkins(native.baseline, [readSkin(skin)]).skins
  return { mapping, mappingVersion, hostDigests: native.hostDigests }
}

// 打包前在源码中计算摘要，独立项目不需要携带整套解析器的 TypeScript 源文件。
if (import.meta.main) writeFileSync(new URL('../../dist/tools/scripts/baseline/rules.json', import.meta.url), json(ruleVersions()))
