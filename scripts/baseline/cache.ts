import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import type { extractPackage } from './extract.ts'
import type { scanHost } from './inventory.ts'

type Scan = ReturnType<typeof scanHost>
type Parsed = ReturnType<typeof extractPackage>
type RecordEntry = { digest: string; result: Parsed }
type PackageCache = {
  schemaVersion: number
  output: string
  packages: Record<string, RecordEntry>
}

const schemaVersion = 1
const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex')

/** 提取器和 TypeScript 版本参与输入摘要，防止修正解析逻辑后仍复用漏识别的结果。 */
export function parserDigest() {
  const hash = createHash('sha256').update(String(schemaVersion))
  for (const file of ['source', 'inventory', 'extract', 'components', 'icons', 'client', 'styles', 'css', 'theme', 'native', 'cache']) {
    hash.update(file).update(readFileSync(new URL(`./${file}.ts`, import.meta.url)))
  }
  const compiler = JSON.parse(readFileSync(new URL(import.meta.resolve('typescript/package.json')), 'utf8')) as { version: string }
  return hash.update(compiler.version).digest('hex')
}

/** 包清单仅取影响解析的字段。文件路径、顺序和实测摘要同时参与，版本号由当轮扫描结果提供。 */
function packageKey(pkg: Scan['packages'][number], parser: string) {
  const manifest = `dsh/node_modules/${pkg.name}/package.json`
  const files = pkg.files.filter((file) => file.path !== manifest).map((file) => [file.path, file.bytes, file.sha256])
  return sha256(JSON.stringify([parser, pkg.name, pkg.repositoryDirectory, pkg.client, files]))
}

/** 缓存只用于提速，格式失效或写入不完整时，直接回到本轮已核对的安装包。 */
function readCache(bytes?: Buffer) {
  if (!bytes) return
  try {
    const cache = JSON.parse(bytes.toString('utf8')) as PackageCache
    if (cache?.schemaVersion === schemaVersion && cache.packages && typeof cache.packages === 'object') return cache
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error
  }
}

/** 按当前包清单独立核验每条缓存。仅当当前构建和已写入的基线内容也匹配时，才跳过汇总。 */
export function planExtraction(scan: Scan, previous: Buffer | undefined, output: Buffer | undefined) {
  if (scan.status !== 'ok') throw new Error(`安装包核验未通过，${scan.issues[0] ?? '来源不完整'}`)
  const cache = readCache(previous)
  const parser = parserDigest()
  const items = scan.packages.map((pkg) => {
    const key = packageKey(pkg, parser)
    const entry = cache?.packages[key]
    const valid = entry?.result?.name === pkg.name && entry.digest === sha256(JSON.stringify([key, entry.result]))
    return { pkg, key, cached: valid ? entry : undefined }
  })
  const parsed = items.filter((item) => !item.cached).map((item) => item.pkg.name)
  const unchanged = !parsed.length && !!output && cache?.output === outputDigest(scan, output)
  return { items, parsed, unchanged }
}

/** 将已写入的数据与目标构建绑定，包被移除、版本改变或产物损坏时必须重新汇总。 */
function outputDigest(scan: Scan, output: Buffer) {
  return createHash('sha256').update(scan.build.fingerprint).update(output).digest('hex')
}

/** 仅写入本轮包的解析产物和摘要。摘要绑定输入及对应结果，局部损坏只使该包失效。 */
export function cacheBytes(scan: Scan, plan: ReturnType<typeof planExtraction>, results: Parsed[], output: Buffer) {
  const packages: PackageCache['packages'] = {}
  for (const [index, { key, cached }] of plan.items.entries()) {
    const result = results[index]
    packages[key] = cached ?? { digest: sha256(JSON.stringify([key, result])), result }
  }
  return Buffer.from(`${JSON.stringify({ schemaVersion, output: outputDigest(scan, output), packages })}\n`)
}
