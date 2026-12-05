import { readFile, readdir } from 'node:fs/promises'

const skins = new URL('../packages/skins/', import.meta.url)
const validId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u.test(value) && !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])$/u.test(value)

type SkinManifest = { id: string; name: string; previewDirectory?: string }

export async function resolveSkin(args = process.argv.slice(2)) {
  const [id = 'explore-whale'] = args
  if (args.length > 1 || !validId(id)) throw new Error('用法：[skin-id]；ID 使用小写字母、数字和短横线。')
  const folders = (await readdir(skins, { withFileTypes: true })).filter((entry) => entry.isDirectory())
  if (!folders.some((entry) => entry.name === id)) throw new Error(`未找到皮肤 ${id}。可选：${folders.map((entry) => entry.name).join('、')}`)
  const directory = new URL(`${id}/`, skins)
  const manifest: SkinManifest = JSON.parse(await readFile(new URL('skin.json', directory), 'utf8'))
  if (manifest?.id !== id || typeof manifest.name !== 'string' || !manifest.name.trim())
    throw new Error(`${id}/skin.json 的 id 必须与目录名相同，name 不能为空。`)
  const preview = manifest.previewDirectory ?? id
  if (!validId(preview) || preview === 'native') throw new Error(`无效的图鉴目录：${preview}`)
  for (const other of folders) {
    if (other.name === id) continue
    const metadata = JSON.parse(await readFile(new URL(`${other.name}/skin.json`, skins), 'utf8'))
    if ((metadata.previewDirectory ?? other.name) === preview) throw new Error(`皮肤 ${id} 与 ${other.name} 使用了相同的图鉴目录：${preview}`)
  }
  return { id, directory, manifest }
}
