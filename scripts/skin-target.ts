import { lstatSync, readFileSync } from 'node:fs'
import { readFile, readdir, stat } from 'node:fs/promises'
import { registerHooks } from 'node:module'
import { resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'

import { drawingNeeds } from '../packages/ui/dsh/catalog.ts'
import { defineSkin } from '../packages/ui/index.ts'

export const protocolRoot = new URL('./', import.meta.resolve('dss-ui-protocol/package.json'))
const protocol = JSON.parse(readFileSync(new URL('package.json', protocolRoot), 'utf8'))
const skins = new URL('packages/skins/', protocolRoot)
const validId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(value) && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(value)

type SkinManifest = { id: string; name: string; version: string; author: string; previewDirectory?: string }

function inputError(file: URL, cause: unknown) {
  return new Error(`${fileURLToPath(file)} · ${cause instanceof Error ? cause.message : '内容无效'}`, { cause })
}

async function readTarget(directory: URL, expected?: string) {
  const file = new URL('skin.json', directory)
  let manifest: SkinManifest
  try {
    manifest = JSON.parse(await readFile(file, 'utf8'))
  } catch (error) {
    if (error instanceof SyntaxError) throw inputError(file, error)
    throw error
  }
  if (!validId(manifest?.id) || (expected && manifest.id !== expected))
    throw new Error(`${fileURLToPath(directory)}skin.json 的 id 必须有效${expected ? '且与目录名相同' : ''}。`)
  const { id, previewDirectory = id } = manifest
  for (const key of ['name', 'version', 'author'] as const) {
    if (typeof manifest[key] !== 'string' || !manifest[key].trim()) throw new Error(`${id}/skin.json 的 ${key} 不能为空。`)
  }
  if (!validId(previewDirectory) || previewDirectory === 'native') throw new Error(`skin.json 的 previewDirectory 无效，收到 ${previewDirectory}`)
  for (const name of ['plugin.ts', 'preview.ts']) {
    const file = new URL(name, directory)
    if (lstatSync(file, { throwIfNoEntry: false }))
      throw new Error(
        `${fileURLToPath(file)}:1 是旧版入口。请将样式和装饰迁移到 index.ts 的 defineSkin，设置页改用 settingsView，再移除旧文件。仅使用配置时可改用 theme.json。`
      )
  }
  return { id, directory, manifest }
}

/** 按 ID 稳定列出根目录下带 skin.json 的皮肤，读取全部清单时统一校验预览目录。 */
export async function listSkins(root: URL = skins) {
  const base = new URL(root)
  if (!base.pathname.endsWith('/')) base.pathname += '/'
  const folders = (await readdir(base, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  const previews = new Map<string, string>()
  const targets = []
  for (const id of folders) {
    const directory = new URL(`${encodeURIComponent(id)}/`, base)
    try {
      const target = await readTarget(directory, id)
      const preview = target.manifest.previewDirectory ?? id
      const other = previews.get(preview)
      if (other) throw new Error(`皮肤 ${id} 与 ${other} 使用了相同的预览目录：${preview}`)
      previews.set(preview, id)
      targets.push(target)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }
  return targets
}

/** 单款构建直接定位作品，只有整批更新才枚举其他清单。 */
export async function resolveSkin({ args = process.argv.slice(2), build = false }: { args?: string[]; build?: boolean } = {}) {
  const {
    values: { project, source },
    positionals
  } = parseArgs({ args, allowPositionals: true, options: { project: { type: 'string' }, source: { type: 'string', multiple: true } } })
  if (source && !build) throw new Error('预览使用协议锁定的组件，--source 仅用于构建组件库和插件。')
  if (source && source.length > 1) throw new Error('每次只能指定一个 --source。')
  const [id = 'my-skin'] = positionals
  if (positionals.length > 1 || !validId(id) || (project !== undefined && (!project || positionals.length)))
    throw new Error('用法：[skin-id] 或 --project <皮肤项目目录>')
  const root = project ? pathToFileURL(resolve(project) + sep) : protocolRoot
  const target = project ? await readTarget(root) : await readTarget(new URL(`${id}/`, skins), id)
  return { ...target, root, source: source?.[0] }
}

export type SkinTarget = Awaited<ReturnType<typeof resolveSkin>>

type DshTarget = { version: string; commit: string; fingerprint: string }

export function skinMetadata({ manifest: { id, version } }: SkinTarget, verifiedHost?: { version: string | null; commit: string | null; fingerprint: string }) {
  const dsh = protocol.dssTarget as DshTarget
  return {
    id,
    version,
    protocolVersion: protocol.version as string,
    dsh,
    ...(verifiedHost && verifiedHost.fingerprint !== dsh.fingerprint && { verifiedHost })
  }
}

export function skinAssets({ directory }: SkinTarget) {
  const assets = new URL('assets/', directory)
  const entry = lstatSync(assets, { throwIfNoEntry: false })
  if (!entry) return
  if (!entry.isDirectory()) throw new Error('assets 应为普通目录')
  return assets
}

// memo 与 forwardRef 返回可渲染的对象，不能仅用 typeof function 判断组件。
function isViewComponent(value: unknown) {
  if (typeof value === 'function') return true
  if (!value || typeof value !== 'object' || !('$$typeof' in value)) return false
  return value.$$typeof === Symbol.for('react.memo') || value.$$typeof === Symbol.for('react.forward_ref')
}

/** 批量检查仅读 JSON。TypeScript 的依赖由选中该作品的构建提供。 */
export function readTheme(directory: URL) {
  const file = new URL('theme.json', directory)
  try {
    const theme = JSON.parse(readFileSync(file, 'utf8'))
    return { definition: defineSkin(theme), theme }
  } catch (error) {
    throw inputError(file, error)
  }
}

/** 代码入口决定是否读取配置。入口内部依赖缺失时保留原始错误，不回退到配置。 */
export async function readSkinSource({ id, directory }: SkinTarget) {
  const entry = new URL('index.ts', directory)
  const code = await stat(entry).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
  })
  if (code) {
    // 从仓内指定独立项目时，作者和工具也要共用同一个 defineSkin，避免再次解析已展开的参数。
    const sdk = import.meta.resolve('dss-ui-protocol')
    const hooks = registerHooks({
      resolve(specifier, context, next) {
        return next(specifier === 'dss-ui-protocol' ? sdk : specifier, context)
      }
    })
    try {
      const module = await import(entry.href).finally(() => hooks.deregister())
      const exportName = module.default == null ? 'skin' : 'default'
      const definition = defineSkin(module[exportName])
      const view = module.settingsView
      if (view !== undefined) {
        if (!definition.settings || !view || typeof view !== 'object' || !(view.Page || view.controls))
          throw new TypeError(`${id} 的 settingsView 需要已声明的参数和 Page 或 controls`)
        if (view.Page !== undefined && !isViewComponent(view.Page)) throw new TypeError(`${id} 的 Page 应为组件`)
        for (const [key, component] of Object.entries(view.controls ?? {})) {
          if (!Object.hasOwn(definition.settings, key) || !isViewComponent(component)) throw new TypeError(`${id} 的自定义设置控件 ${key} 无效`)
        }
      }
      return { definition, exportName, drawing: drawingNeeds(definition), viewEntry: view ? fileURLToPath(entry) : undefined }
    } catch (error) {
      throw inputError(entry, error)
    }
  }
  const { theme, definition } = readTheme(directory)
  return { definition, theme, viewEntry: undefined }
}
