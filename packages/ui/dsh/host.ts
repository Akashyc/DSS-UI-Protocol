import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, isAbsolute, join, relative } from 'node:path'
import process from 'node:process'

const name = '__DSS_DSH_BUILD__'
const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex')
const localAbsolute = (path: string) =>
  typeof path === 'string' && isAbsolute(path) && !/^[\\/]{2}/u.test(path) && (process.platform !== 'win32' || /^[a-z]:[\\/]/iu.test(path))

/** 只认安装包自带的桌面和网页入口，按构建端的顺序核对三份清单。 */
function readHostBuild() {
  const [, entry, arg, profile] = process.argv
  if (!localAbsolute(entry)) return
  // CLI 可以用自定义配置启动网页。配置名不参与定位安装目录。
  const web = basename(entry) === 'cli.js'
  if (web) {
    const selected = arg === '--profile' ? profile : arg?.replace(/^--profile=/u, '')
    if (!selected || arg === 'plugin' || selected.startsWith('-') || selected.toLowerCase() === 'desktop' || /[\\/]/u.test(selected)) return
  }
  const runtime = web ? join(dirname(entry), '../../../..') : arg
  if (!localAbsolute(runtime)) return
  const root = dirname(runtime)
  if (basename(runtime) !== 'dsh' || !['app.asar', 'app'].includes(basename(root))) return
  if (relative(join(runtime, 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', web ? 'cli.js' : 'index.js'), entry)) return

  try {
    const hashes: string[] = []
    for (const file of [join(root, 'package.json'), join(runtime, 'desktop-runtime.json'), join(runtime, 'package.json')]) {
      const bytes = readFileSync(file)
      if (!bytes.length) return
      hashes.push(sha256(bytes))
    }
    return sha256(hashes.join(''))
  } catch {
    // 不能确认构建时留给客户端沿用原生显示，不影响页面启动。
  }
}

export function publishHostBuild(table: unknown): void {
  if (!Array.isArray(table) || table.some((row) => row?.kind === 'global' && row.name === name)) return
  const value = readHostBuild()
  if (value) table.push({ kind: 'global', name, value })
}

/** 已打开的页面不会补发启动注入。用宿主自己的只读常量随插件激活同步同一份标识。 */
export function createHostConfig(): object | undefined {
  const build = readHostBuild()
  if (!build) return
  try {
    const schema: typeof import('@deepseek-ai/schemastery').default = createRequire(process.argv[1])('@deepseek-ai/schemastery')
    return schema.object({ hostBuild: schema.const(build).default(build).hidden().volatile() })
  } catch {
    // 宿主不支持配置同步时，只有已取得启动标识的窗口可以换肤。
    return
  }
}

/** 随页面启动发布构建标识。同一张注入表只写一次。 */
export function apply(ctx: { on(event: 'webserver/index-inject', listener: (table: unknown) => void): unknown }): void {
  ctx.on('webserver/index-inject', publishHostBuild)
}
