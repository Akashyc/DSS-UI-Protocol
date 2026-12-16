import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import type { ModuleRef } from '../../packages/ui/dsh/modules.ts'
import { assertHostMapping } from '../../packages/ui/host-bindings.ts'
import { defineSkin, isHostClass, type HostMapping } from '../../packages/ui/index.ts'
import { listSkins, readTheme } from '../skin-target.ts'
import type { nativeBaseline } from './native.ts'
import { createPartSignature } from './part-signature.ts'
import { outputDirectory, readInputs } from './publish.ts'

type Baseline = ReturnType<typeof nativeBaseline>
type Skin = Awaited<ReturnType<typeof listSkins>>[number]
type Requirements = { modules: Record<string, ModuleRef>; tokens: string[]; uses?: Record<string, string[]> }
type Failure = { part: string; reason: string; package?: string; file?: string }
type SkinReport = { schemaVersion: 1; fingerprint: string; skins: { mapping: HostMapping; unavailable: Failure[] }[] }

/** 皮肤版本覆盖清单、选择器、交互和设计规则，忽略与绑定无关的图片等资源。 */
export function readSkin(skin: Skin, selected?: Requirements) {
  const root = fileURLToPath(skin.directory)
  const hash = createHash('sha256')
  let code = false
  function visit(prefix: string) {
    const dir = join(root, prefix)
    for (const item of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (!prefix && ['dist', 'node_modules', '.git'].includes(item.name)) continue
      const name = prefix + item.name
      if (name === 'index.ts') code = true
      if (item.isDirectory()) visit(`${name}/`)
      else if (!item.isFile()) throw new Error(`皮肤 ${skin.id} 含非普通文件 ${name}`)
      else if (/\.(?:[cm]?[jt]sx?|json|css)$/u.test(name)) {
        const bytes = readFileSync(join(dir, item.name))
        hash.update(name).update('\0').update(createHash('sha256').update(bytes).digest())
      }
    }
  }
  visit('')
  const skinVersion = hash.digest('hex')
  const base = { id: skin.id, name: skin.manifest.name, skinVersion }
  if (selected) return { ...base, needs: selected }
  if (!code) return { ...base, needs: skinRequirements(readTheme(skin.directory).definition) }

  // 整批扫描不执行作品代码，只使用这份源码上次独立构建时导出的声明。
  const project = new URL('../../../', skin.directory)
  const path = `dist/reports/${skin.id}.json`
  outputDirectory(project, 'dist/reports', false)
  const bytes = readInputs(project, [path]).get(path)
  if (bytes) {
    try {
      const index = JSON.parse(bytes.toString('utf8'))
      if (index?.skinVersion === skinVersion && index.definition) {
        const needs = skinRequirements(defineSkin(index.definition, index.decorations), index.drawing)
        return { ...base, needs, skinVersion: createHash('sha256').update(bytes).digest('hex') }
      }
    } catch {
      // 残缺的索引只影响这款作品，不能据此判为没有依赖。
    }
  }
  return { ...base, pending: true, needs: { modules: {}, tokens: [] } as Requirements }
}

/** 按作品 ID 排序，每次都核对清单、声明与规则内容。 */
export async function readSkinInputs(directory?: URL) {
  return (await listSkins(directory)).map((skin) => readSkin(skin))
}

/** 同名项记作歧义，不能让后读到的条目覆盖在先的条目。 */
function unique<T>(items: readonly T[], name: (item: T) => string) {
  const indexed = new Map<string, T | null>()
  for (const item of items) {
    const key = name(item)
    indexed.set(key, indexed.has(key) ? null : item)
  }
  return indexed
}

/** 每一批只建一份索引。仅对作品实际使用的样式表计算结构与状态摘要。 */
function hostIndex(baseline: Baseline) {
  const packages = unique(baseline.packages, (pkg) => pkg.name)
  const tokens = unique(baseline.theme?.tokens ?? [], (token) => token.name)
  const allClasses = baseline.packages.flatMap((pkg) => pkg.modules.flatMap((sheet) => sheet.classes))
  const compiled = unique(
    allClasses.filter((item) => item.className !== null),
    (item) => item.className!
  )
  function lookup(name: string, path: string) {
    const pkg = packages.get(name)
    if (!pkg) return pkg
    const sheet = unique(pkg.modules, (item) => item.file).get(path)
    if (!sheet) return sheet
    return { classes: unique(sheet.classes, (item) => item.local), signature: createPartSignature(pkg, sheet) }
  }
  const modules = new Map<string, ReturnType<typeof lookup>>()
  return {
    part(entry: ModuleRef, local: string) {
      const key = `${entry.package}\0${entry.file}`
      if (!modules.has(key)) modules.set(key, lookup(entry.package, entry.file))
      const sheet = modules.get(key)
      const item = sheet?.classes.get(local)
      if (sheet === null || item === null || item?.status === 'ambiguous') return { reason: '包、模块或部位有多个对应' }
      if (!sheet || !item) return { reason: '包、模块或部位已移除或移动' }
      if (item.status !== 'mapped' || !isHostClass(item.className)) return { reason: '没有有效编译名' }
      if (item.candidates.length !== 1 || compiled.get(item.className) !== item) return { reason: '编译名不唯一' }
      const expected = entry.parts[local]
      const signature = sheet.signature(local)
      if (typeof expected === 'string' ? signature !== expected : !expected.includes(signature)) return { reason: '控件结构或状态关系变化' }
      return { className: item.className }
    },
    token(name: string) {
      const token = tokens.get(name)
      return Boolean(token?.light?.resolved && token.dark?.resolved && token.compiled.light && token.compiled.dark)
    }
  }
}

/** 上层已核验整份旧产物和算法版本。只复用同一宿主构建、同一作品、同一规则的完整结果。 */
export function prepareSkins(baseline: Baseline, inputs: Awaited<ReturnType<typeof readSkinInputs>>, previous?: SkinReport): SkinReport {
  if (baseline.schemaVersion !== 1 || !/^[a-f0-9]{64}$/u.test(baseline.build.fingerprint)) throw new Error('原生基线构建标识无效')
  const fingerprint = baseline.build.fingerprint
  const reusable = previous?.schemaVersion === 1 && previous.fingerprint === fingerprint ? unique(previous.skins, (item) => item.mapping.skinId) : undefined
  let index: ReturnType<typeof hostIndex> | undefined
  const skins = inputs.map(({ id, skinVersion, needs }) => {
    const cached = reusable?.get(id)
    if (cached?.mapping.fingerprint === fingerprint && cached.mapping.skinVersion === skinVersion) return cached
    const host = (index ??= hostIndex(baseline))
    const parts: Record<string, string | null> = {}
    const unavailable: Failure[] = []
    for (const [alias, entry] of Object.entries(needs.modules)) {
      for (const local of Object.keys(entry.parts)) {
        const part = `${alias}.${local}`
        const result = host.part(entry, local)
        parts[part] = result.className ?? null
        if (result.reason) unavailable.push({ part, package: entry.package, file: entry.file, reason: result.reason })
      }
    }
    const tokens = needs.tokens.filter((part) => {
      if (host.token(part)) return true
      unavailable.push({ part, reason: '明暗主题缺少唯一的源码或编译值' })
      return false
    })
    const mapping: HostMapping = { schemaVersion: 1, fingerprint, skinId: id, skinVersion, parts, tokens }
    assertHostMapping(mapping, id)
    return { mapping, unavailable }
  })
  return { schemaVersion: 1, fingerprint, skins }
}
