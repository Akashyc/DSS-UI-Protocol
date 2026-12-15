import { createHash } from 'node:crypto'
import { lstatSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { paths, readDelivery } from './delivery.ts'
import { outputDirectory } from './publish.ts'

/** 构建前核对整批交付，只把选中作品的部位、词元和版本交给客户端。 */
export async function prepareSkinBundle(root: URL, skin: { id: string; directory: URL }, target: 'library' | 'plugin' | 'gallery' = 'library') {
  const directory = join(fileURLToPath(skin.directory), 'dsh')
  const host = lstatSync(directory, { throwIfNoEntry: false })
  if (!host) return {}
  if (!host.isDirectory() || !lstatSync(join(directory, 'parts.json'), { throwIfNoEntry: false })?.isFile())
    throw new Error(`皮肤 ${skin.id} 的 dsh/parts.json 应为普通文件`)
  const hostEntry = join(fileURLToPath(root), 'packages/ui/dsh/host.ts')
  const define = { __DSS_SKIN_DELIVERY__: 'undefined' }
  // 干净工作区仍可构建本地组件或图鉴。交付文件残缺时不能覆盖已有的可用组件库。
  if (target !== 'plugin') {
    outputDirectory(root, 'dist/baseline', false)
    if (!Object.values(paths).some((file) => lstatSync(join(fileURLToPath(root), file), { throwIfNoEntry: false }))) {
      if (target === 'library') console.warn('仅构建本地组件。需要宿主适配时请先运行 pnpm run baseline:update。')
      return { hostEntry, define }
    }
  }

  const delivery = await readDelivery(root).catch((error: unknown) => {
    if (target !== 'gallery') throw error
    console.warn('当前交付未通过校验，图鉴使用未绑定的组件库。')
  })
  if (!delivery) return { hostEntry, define }
  const { manifest, report, hostDigests } = delivery
  const index = manifest.skins.findIndex((item) => item.id === skin.id)
  if (index === -1) throw new Error(`本批交付未包含皮肤 ${skin.id}`)
  const { fingerprint, mappingVersion } = manifest
  const { skinVersion } = manifest.skins[index]
  const { mapping } = report.skins[index]
  const hostKey = createHash('sha256').update(hostDigests.join('')).digest('hex')
  define.__DSS_SKIN_DELIVERY__ = JSON.stringify({ schemaVersion: 1, fingerprint, mappingVersion, skinVersion, hostKey, mapping })
  return { hostEntry, define }
}
