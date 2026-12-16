import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { skinRequirements } from '../../packages/ui/dsh/catalog.ts'
import { createHostBindings, isHostClass, type HostMapping } from '../../packages/ui/index.ts'
import { listSkins, readTheme } from '../skin-target.ts'
import type { nativeBaseline } from './native.ts'
import { createPartSignature } from './part-signature.ts'
import { changes, outputDirectory, publish, readInputs } from './publish.ts'

type Baseline = ReturnType<typeof nativeBaseline>
type Skin = Awaited<ReturnType<typeof listSkins>>[number]
type ModuleRef = { package: string; file: string; parts: Record<string, string> }
type Requirements = { modules: Record<string, ModuleRef>; tokens: string[]; together: string[][]; uses?: Record<string, string[]> }
type Failure = { part: string; reason: string; package?: string; file?: string }
type SkinReport = { schemaVersion: 1; fingerprint: string; skins: { mapping: HostMapping; unavailable: Failure[] }[] }

const record = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value)

/** 只读声明数据，皮肤目录和宿主输入都不能指定更新器要执行的模块。 */
function requirements(bytes: Buffer, id: string): Requirements {
  const data: Requirements = JSON.parse(bytes.toString('utf8'))
  const invalid = () => new Error(`皮肤 ${id} 的 dsh/parts.json 无效`)
  if (!record(data?.modules) || !Array.isArray(data.tokens) || !Array.isArray(data.together)) throw invalid()
  const declared = new Set<string>()
  for (const [key, entry] of Object.entries(data.modules)) {
    if (
      !/^[A-Za-z][\w-]*$/u.test(key) ||
      typeof entry?.package !== 'string' ||
      !/^(?:@[\w.-]+\/)?[\w.-]+$/u.test(entry.package) ||
      typeof entry.file !== 'string' ||
      !/^(?:[\w.-]+\/)*[\w.-]+\.module\.css$/u.test(entry.file) ||
      entry.file.split('/').some((part) => part === '.' || part === '..') ||
      !record(entry.parts) ||
      !Object.keys(entry.parts).length
    )
      throw invalid()
    for (const [local, signature] of Object.entries(entry.parts)) {
      if (!/^[\w-]+$/u.test(local) || typeof signature !== 'string' || !/^[\w-]{22}$/u.test(signature)) throw invalid()
      declared.add(`${key}.${local}`)
    }
  }
  if (new Set(data.tokens).size !== data.tokens.length || data.tokens.some((token) => typeof token !== 'string' || !/^--dsw-[\w-]+$/u.test(token)))
    throw invalid()
  const grouped = new Set<string>()
  for (const group of data.together) {
    if (!Array.isArray(group) || group.length < 2) throw invalid()
    for (const key of group) {
      if (!declared.has(key) || grouped.has(key)) throw invalid()
      grouped.add(key)
    }
  }
  return data
}

/** 皮肤版本覆盖清单、选择器、交互和设计规则，忽略与绑定无关的图片等资源。 */
export function readSkin(skin: Skin, selected?: Requirements, mappingVersion?: string) {
  const root = fileURLToPath(skin.directory)
  const hash = createHash('sha256')
  let parts: Buffer | undefined
  let hasHost = false
  let code = false
  function visit(prefix: string) {
    const dir = join(root, prefix)
    for (const item of readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
      if (!prefix && ['dist', 'node_modules', '.git'].includes(item.name)) continue
      const name = prefix + item.name
      if (name === 'dsh') hasHost = true
      if (name === 'index.ts') code = true
      if (item.isDirectory()) visit(`${name}/`)
      else if (!item.isFile()) throw new Error(`皮肤 ${skin.id} 含非普通文件 ${name}`)
      else if (/\.(?:tsx?|json|css)$/u.test(name)) {
        const bytes = readFileSync(join(dir, item.name))
        hash.update(name).update('\0').update(createHash('sha256').update(bytes).digest())
        if (name === 'dsh/parts.json') parts = bytes
      }
    }
  }
  visit('')
  if (hasHost && !parts) throw new Error(`皮肤 ${skin.id} 缺少 dsh/parts.json`)
  const skinVersion = hash.digest('hex')
  const base = { id: skin.id, name: skin.manifest.name, skinVersion }
  if (parts) return { ...base, needs: requirements(parts, skin.id) }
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
      if (index?.skinVersion === skinVersion && (!mappingVersion || index.mappingVersion === mappingVersion)) {
        const needs = requirements(bytes, skin.id)
        return { ...base, needs, skinVersion: createHash('sha256').update(bytes).digest('hex') }
      }
    } catch {
      // 残缺的索引只影响这款作品，不能据此判为没有依赖。
    }
  }
  return { ...base, pending: true, needs: { modules: {}, tokens: [], together: [] } as Requirements }
}

/** 按作品 ID 排序，每次都核对清单、声明与规则内容。 */
export async function readSkinInputs(directory?: URL, mappingVersion?: string) {
  return (await listSkins(directory)).map((skin) => readSkin(skin, undefined, mappingVersion))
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
      if (sheet.signature(local) !== entry.parts[local]) return { reason: '控件结构或状态关系变化' }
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
    for (const group of needs.together) {
      const missing = group.find((part) => !parts[part])
      if (!missing) continue
      for (const part of group) {
        if (!parts[part]) continue
        parts[part] = null
        unavailable.push({ part, reason: `依赖的 ${missing} 不可用` })
      }
    }
    const tokens = needs.tokens.filter((part) => {
      if (host.token(part)) return true
      unavailable.push({ part, reason: '明暗主题缺少唯一的源码或编译值' })
      return false
    })
    const mapping: HostMapping = { schemaVersion: 1, fingerprint, skinId: id, skinVersion, parts, tokens }
    createHostBindings(mapping, id)
    return { mapping, unavailable }
  })
  return { schemaVersion: 1, fingerprint, skins }
}

/** 从当前基线解析全部作品，结果可直接交给各皮肤工厂，不写文件或接触宿主。 */
export async function adaptSkins(baseline: Baseline, directory?: URL) {
  return prepareSkins(baseline, await readSkinInputs(directory))
}

/** 开发入口只把已经提取好的原生基线投影到皮肤，不切换使用处。 */
async function run() {
  if (process.argv.length !== 2) throw new Error('用法 node scripts/baseline/skins.ts')
  const root = new URL('../../', import.meta.url)
  const source = 'dist/baseline/native.json'
  const target = 'dist/baseline/skins.json'
  outputDirectory(root, 'dist/baseline')
  const inputs = readInputs(root, [source, target])
  const data = inputs.get(source)
  if (!data) throw new Error('请先生成原生基线')
  const result = await adaptSkins(JSON.parse(data.toString('utf8')))
  const files = new Map([
    [source, data],
    [target, Buffer.from(`${JSON.stringify(result)}\n`)]
  ])
  const pending = changes(root, files, '', inputs)
  publish(pending)
  console.log(`DSH ${result.fingerprint} · ${result.skins.length} 款皮肤 · 映射${pending.length ? '已生成' : '无变化'}`)
  for (const { mapping, unavailable } of result.skins) {
    const active = Object.values(mapping.parts).filter(Boolean).length
    console.log(`${mapping.skinId} · ${active} 个部位 · ${mapping.tokens.length} 个主题变量 · ${unavailable.length} 项局部回退`)
  }
}

if (import.meta.main) {
  run().catch((error) => {
    console.error('皮肤适配中止。', error.message)
    process.exitCode = 1
  })
}
