import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative } from 'node:path'
import process from 'node:process'

const name = '__DSS_DSH_BUILD__'
const sha256 = (bytes: Buffer | string) => createHash('sha256').update(bytes).digest('hex')
const localAbsolute = (path: string) =>
  typeof path === 'string' && isAbsolute(path) && !/^[\\/]{2}/u.test(path) && (process.platform !== 'win32' || /^[a-z]:[\\/]/iu.test(path))

/** 只认桌面 Host 自身的入口和运行目录。与构建端按相同顺序核对三份清单，不读取项目或用户配置。 */
export function publishHostBuild(table: unknown): void {
  if (!Array.isArray(table) || table.some((row) => row?.kind === 'global' && row.name === name)) return
  const [, entry, runtime] = process.argv
  if (!localAbsolute(entry) || !localAbsolute(runtime)) return
  const root = dirname(runtime)
  if (basename(runtime) !== 'dsh' || !['app.asar', 'app'].includes(basename(root))) return
  if (relative(join(runtime, 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib', 'index.js'), entry)) return

  try {
    const hashes: string[] = []
    for (const file of [join(root, 'package.json'), join(runtime, 'desktop-runtime.json'), join(runtime, 'package.json')]) {
      const bytes = readFileSync(file)
      if (!bytes.length) return
      hashes.push(sha256(bytes))
    }
    table.push({ kind: 'global', name, value: sha256(hashes.join('')) })
  } catch {
    // 不能确认构建时留给客户端沿用原生显示，不影响页面启动。
  }
}

/** 随页面启动发布构建标识。同一张注入表只写一次。 */
export function apply(ctx: { on(event: 'webserver/index-inject', listener: (table: unknown) => void): unknown }): void {
  ctx.on('webserver/index-inject', publishHostBuild)
}
