import { readFile, readdir, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { defineSkin } from '../packages/ui/index.ts'

const skins = new URL('../packages/skins/', import.meta.url)
const validId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(value) && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(value)

type SkinManifest = { id: string; name: string; version?: string; author?: string; previewDirectory?: string }

/** 按 ID 稳定列出根目录下带 skin.json 的皮肤，读取全部清单时统一校验图鉴目录。 */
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
    let manifest: SkinManifest
    try {
      manifest = JSON.parse(await readFile(new URL('skin.json', directory), 'utf8'))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
      throw error
    }
    if (!validId(id) || manifest?.id !== id || typeof manifest.name !== 'string' || !manifest.name.trim())
      throw new Error(`${id}/skin.json 的 id 必须有效且与目录名相同，name 不能为空。`)
    const preview = manifest.previewDirectory === undefined ? id : manifest.previewDirectory
    if (!validId(preview) || preview === 'native') throw new Error(`无效的图鉴目录：${preview}`)
    const other = previews.get(preview)
    if (other) throw new Error(`皮肤 ${id} 与 ${other} 使用了相同的图鉴目录：${preview}`)
    previews.set(preview, id)
    targets.push({ id, directory, manifest })
  }
  return targets
}

/** 按构建参数选择一款皮肤，省略 ID 时沿用探索鲸影。 */
export async function resolveSkin(args = process.argv.slice(2)) {
  const [id = 'explore-whale'] = args
  if (args.length > 1 || !validId(id)) throw new Error('用法：[skin-id]；ID 使用小写字母、数字和短横线。')
  const targets = await listSkins()
  const target = targets.find((skin) => skin.id === id)
  if (!target) throw new Error(`未找到皮肤 ${id}。可选：${targets.map((skin) => skin.id).join('、')}`)
  return target
}

// memo 与 forwardRef 返回可渲染的对象，不能仅用 typeof function 判断组件。
function isViewComponent(value: unknown) {
  if (typeof value === 'function') return true
  if (!value || typeof value !== 'object' || !('$$typeof' in value)) return false
  return value.$$typeof === Symbol.for('react.memo') || value.$$typeof === Symbol.for('react.forward_ref')
}

/** 代码入口决定是否读取配置。入口内部依赖缺失时保留原始错误，不回退到配置。 */
export async function readSkinSource({ id, directory, manifest }: Awaited<ReturnType<typeof resolveSkin>>) {
  for (const key of ['version', 'author'] as const) {
    if (typeof manifest[key] !== 'string' || !manifest[key].trim()) throw new Error(`${id}/skin.json 的 ${key} 不能为空。`)
  }
  const entry = new URL('index.ts', directory)
  const code = await stat(entry).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
  })
  if (code) {
    const module = await import(entry.href)
    const definition = defineSkin(module.default ?? module.skin)
    const view = module.settingsView
    if (view !== undefined) {
      if (!definition.settings || !view || typeof view !== 'object' || !(view.Page || view.controls))
        throw new TypeError(`${id} 的 settingsView 需要已声明的参数和 Page 或 controls`)
      if (view.Page !== undefined && !isViewComponent(view.Page)) throw new TypeError(`${id} 的 Page 应为组件`)
      for (const [key, component] of Object.entries(view.controls ?? {})) {
        if (!Object.hasOwn(definition.settings, key) || !isViewComponent(component)) throw new TypeError(`${id} 的自定义设置控件 ${key} 无效`)
      }
    }
    return { definition, viewEntry: view ? fileURLToPath(entry) : undefined }
  }
  return { definition: defineSkin(JSON.parse(await readFile(new URL('theme.json', directory), 'utf8'))), viewEntry: undefined }
}
