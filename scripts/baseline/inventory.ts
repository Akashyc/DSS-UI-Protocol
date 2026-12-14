import { createHash } from 'node:crypto'

import { isAppPath, type Source } from './source.ts'

type Fields = Record<string, unknown>
type FileDigest = { path: string; bytes: number; sha256: string; matchesManifest: boolean | null }
type Expected = Map<string, Fields>

const desktopPath = 'package.json'
const runtimePath = 'dsh/desktop-runtime.json'
const runtimePackage = 'dsh/package.json'
const uiName = /^@deepseek-ai\/dsh-client-ui-[a-z0-9-]+$/u
const sourceFile = /^src\/.+\.(?:[cm]?[jt]sx?|css)$/u
const uiFile = /^src\/.+\.(?:[jt]sx|css)$/u
const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const fields = (value: unknown): Fields => (value && typeof value === 'object' && !Array.isArray(value) ? (value as Fields) : {})
const identifier = (value: unknown) => (typeof value === 'string' && /^[a-z0-9][a-z0-9.+_-]*$/iu.test(value) ? value : null)

/** 清单中的 path 以 dsh/ 为根。按官方包归组，额外保留含 JSX 或 CSS 的扩展包。 */
function collectPackages(manifest: Fields, issues: string[]) {
  const expected: Expected = new Map()
  const groups = new Map<string, string[]>()
  if (!Array.isArray(manifest.files)) {
    issues.push(`${runtimePath} 缺少 files 清单`)
    return { expected, groups }
  }
  for (const row of manifest.files) {
    const file = fields(row)
    const path = file.path
    if (typeof path !== 'string' || !isAppPath(path)) {
      issues.push('运行时清单含无效文件路径')
      continue
    }
    if (path === 'package.json') {
      if (expected.has(runtimePackage)) issues.push(`清单重复列出 ${runtimePackage}`)
      expected.set(runtimePackage, file)
      continue
    }
    const match = /^node_modules\/(@deepseek-ai\/dsh-[a-z0-9-]+)\/(.+)$/u.exec(path)
    if (!match) continue
    const [, name, item] = match
    if (item !== 'package.json' && !sourceFile.test(item) && !/^lib\/.+\.(?:[cm]?js|css)$/u.test(item)) continue
    const key = `dsh/${path}`
    if (expected.has(key)) {
      issues.push(`清单重复列出 ${key}`)
      continue
    }
    expected.set(key, file)
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name)?.push(item)
  }
  for (const [name, files] of groups) {
    if (!uiName.test(name) && !files.some((item) => uiFile.test(item))) groups.delete(name)
  }
  if (![...groups.keys()].some((name) => uiName.test(name))) issues.push('未找到 DSH 客户端 UI 包')
  return { expected, groups }
}

/** 只记录可唯一确定的客户端导出。类型声明、条件分支和仅存在于磁盘的文件不能证明入口。 */
function clientEntry(pkg: Fields) {
  const entry = fields(pkg.exports)['./client']
  const targets =
    typeof entry === 'string'
      ? [entry]
      : Object.entries(fields(entry))
          .filter(([key]) => key !== 'types')
          .map(([, value]) => value)
  if (new Set(targets).size !== 1) return null
  const [target] = targets
  if (typeof target === 'string' && /^\.\/lib\/.+\.[cm]?js$/u.test(target) && isAppPath(target.slice(2))) return target.slice(2)
  return null
}

/** 只把摘要和大小均匹配的原始字节交给提取器，避免二次读盘遇到宿主更新。 */
export function scanHost(source: Source, onVerified?: (path: string, content: Buffer) => void) {
  const issues: string[] = []
  const metadata: FileDigest[] = []

  function read(path: string, digests: FileDigest[], expected?: Expected) {
    const entry = expected?.get(path)
    if (expected && !entry) {
      issues.push(`运行时清单未列出 ${path}`)
      return
    }
    let bytes: Buffer
    try {
      bytes = source.read(path)
    } catch (error) {
      const reason = (error as NodeJS.ErrnoException).code ?? (error instanceof Error ? error.message : '读取失败')
      issues.push(`无法读取 ${path}（${reason}）`)
      return
    }
    const hash = sha256(bytes)
    const matchesManifest = entry ? entry.bytes === bytes.length && entry.sha256 === hash : null
    digests.push({ path, bytes: bytes.length, sha256: hash, matchesManifest })
    if (matchesManifest === false) {
      issues.push(`${path} 的字节数或 SHA-256 与运行时清单不符`)
      return
    }
    if (matchesManifest) onVerified?.(path, bytes)
    return bytes
  }

  function json(path: string, digests: FileDigest[], expected?: Expected): Fields {
    const bytes = read(path, digests, expected)
    if (!bytes) return {}
    try {
      return fields(JSON.parse(bytes.toString('utf8')))
    } catch {
      issues.push(`${path} 无法解析为 JSON`)
      return {}
    }
  }

  const desktop = json(desktopPath, metadata)
  const manifest = json(runtimePath, metadata)
  const release = fields(manifest.release)
  const version = identifier(release.version)
  const platform = identifier(manifest.platform)
  const arch = identifier(manifest.arch)
  const protocol = release.hostProtocolVersion
  const hostProtocolVersion = typeof protocol === 'number' && Number.isSafeInteger(protocol) && protocol > 0 ? protocol : null
  const commit = typeof desktop.dshBuildCommit === 'string' && /^[a-f0-9]{40}$/u.test(desktop.dshBuildCommit) ? desktop.dshBuildCommit : null
  const dirty = typeof desktop.dshBuildDirty === 'boolean' ? desktop.dshBuildDirty : null
  if (desktop.name !== '@deepseek-ai/dsh-desktop' || !version || desktop.version !== version) issues.push('桌面应用名称无效或版本与运行时不一致')
  if (!commit || dirty === null) issues.push('桌面应用缺少构建提交或工作区状态')
  if (manifest.schemaVersion !== 1 || release.schemaVersion !== 1) issues.push('无法识别运行时清单版本')
  if (!platform || !arch || !hostProtocolVersion) issues.push('运行时缺少平台、架构或宿主协议版本')

  const { expected, groups } = collectPackages(manifest, issues)
  const runtime = json(runtimePackage, metadata, expected)
  if (runtime.name !== '@deepseek-ai/dsh-desktop-runtime' || runtime.version !== version) issues.push('运行时包名称无效或版本与发布信息不一致')
  const dependencies = fields(runtime.dependencies)
  for (const name of Object.keys(dependencies)) {
    if (uiName.test(name) && !groups.has(name)) issues.push(`运行时清单未列出已声明的界面包 ${name}`)
  }

  const packages = [...groups.keys()].sort().map((name) => {
    const base = `dsh/node_modules/${name}/`
    const files: FileDigest[] = []
    const pkg = json(`${base}package.json`, files, expected)
    const packageVersion = identifier(pkg.version)
    if (pkg.name !== name || !packageVersion) issues.push(`${name} 缺少对应的包名或版本`)
    const directory = fields(pkg.repository).directory
    const repositoryDirectory = typeof directory === 'string' && isAppPath(directory) ? directory : null
    if (!repositoryDirectory) issues.push(`${name} 缺少可用的 repository.directory`)
    const entry = clientEntry(pkg)
    const paths = groups.get(name) ?? []
    const sources = paths.filter((item) => sourceFile.test(item)).sort()
    if (!sources.some((item) => !/\.d\.[cm]?ts$/u.test(item))) issues.push(`${name} 未随包提供可用的 src 源码`)
    if (!entry) issues.push(`${name} 未找到唯一的 ./client 导出`)
    // 一并核对入口旁的客户端分片，即使导出尚待确认也保留实际读到的文件证据。
    const compiled = paths.filter((item) => /^lib\/(?:client[./-]|chunks?[/-]|.+\.css$)/u.test(item))
    if (entry && !compiled.includes(entry)) compiled.push(entry)
    for (const item of [...sources, ...compiled.sort()]) {
      read(`${base}${item}`, files, expected)
    }
    const client = entry && files.some((file) => file.path === `${base}${entry}` && file.matchesManifest) ? entry : null
    return { name, version: packageVersion, repositoryDirectory, client, files }
  })

  function count(items: typeof packages) {
    const files = items.flatMap((item) => item.files).filter((file) => file.matchesManifest)
    return {
      packages: items.length,
      clientBundles: items.filter((item) => item.client).length,
      tsx: files.filter(({ path }) => path.endsWith('.tsx')).length,
      cssModules: files.filter(({ path }) => path.endsWith('.module.css')).length
    }
  }

  // 指纹只使用实际文件的相对路径、大小、摘要。安装位置、存储方式和扫描时间均不参与。
  const observations = [...metadata, ...packages.flatMap((item) => item.files)]
  const fingerprint = sha256(JSON.stringify(observations.map((file) => [file.path, file.bytes, file.sha256])))
  return {
    schemaVersion: 1,
    status: issues.length ? 'incomplete' : 'ok',
    build: { version, platform, arch, hostProtocolVersion, commit, dirty, fingerprint },
    metadata,
    totals: count(packages),
    clientUi: count(packages.filter((item) => uiName.test(item.name))),
    packages,
    issues
  }
}
