import { closeSync, fstatSync, lstatSync, openSync, readSync, realpathSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'

export class HostNotFoundError extends Error {}

type Target = { path: string; label: string; kind: 'asar' | 'directory' }
export type Source = { read: (name: string) => Buffer; close: () => void }

const maxBytes = 64 * 1024 * 1024
const networkPath = (path: string) => /^[\\/]{2}/u.test(path)

/** 只在标准安装位置查询。显式指定的位置没有目标时，不再回落到其他安装。 */
export function locateHost(input?: string): Target {
  const found = new Map<string, Target>()

  const add = (path: string, label: string, kind: Target['kind']) => {
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (!stat || (kind === 'asar' ? !stat.isFile() : !stat.isDirectory())) return
    const canonical = realpathSync.native(path)
    const key = process.platform === 'win32' ? canonical.toLowerCase() : canonical
    if (!found.has(key)) found.set(key, { path: canonical, label, kind })
  }
  const resources = (dir: string, label: string) => {
    add(join(dir, 'app.asar'), `${label}/app.asar`, 'asar')
    add(join(dir, 'app'), `${label}/app`, 'directory')
  }

  if (input !== undefined) {
    if (!input.trim() || networkPath(input) || networkPath(resolve(input))) throw new Error('请给 --source 指定本地安装包或已解包的应用目录。')
    const path = resolve(input)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (stat?.isFile() && path.toLowerCase().endsWith('.asar')) add(path, '指定的 ASAR', 'asar')
    if (stat?.isDirectory()) {
      resources(join(path, 'resources'), '指定目录/resources')
      resources(path, '指定目录')
      if (lstatSync(join(path, 'dsh'), { throwIfNoEntry: false })?.isDirectory() || !found.size) add(path, '指定的解包目录', 'directory')
    }
  } else if (process.platform === 'win32') {
    for (const key of ['LOCALAPPDATA', 'ProgramFiles', 'ProgramW6432', 'ProgramFiles(x86)']) {
      const parent = process.env[key]
      if (!parent || !isAbsolute(parent) || networkPath(parent)) continue
      const suffix = key === 'LOCALAPPDATA' ? 'Programs/DeepSeek Harness/resources' : 'DeepSeek Harness/resources'
      resources(join(parent, suffix), `%${key}%/${suffix}`)
    }
  }
  const candidates = [...found.values()]
  if (!candidates.length) throw new HostNotFoundError('未找到 DSH 桌面应用。请用 --source 指定 app.asar 或已解包的应用根目录。')
  if (candidates.length > 1) throw new Error(`找到多个 DSH 来源，请用 --source 明确选择其中一个：\n${candidates.map(({ label }) => label).join('\n')}`)
  return candidates[0]
}

/** 清单路径始终相对应用根，拒绝越界、Windows 驱动器或数据流以及空路径段。 */
export function isAppPath(name: string) {
  return !name.includes('\0') && !/[\\:\r\n]/u.test(name) && name.split('/').every((part) => part.length > 0 && !/[. ]$/u.test(part))
}

function readBytes(fd: number, position: number, size: number) {
  if (!Number.isSafeInteger(size) || size < 0 || size > maxBytes) throw new Error('文件或 ASAR 目录大小超出读取范围')
  const bytes = Buffer.alloc(size)
  let offset = 0
  while (offset < size) {
    const read = readSync(fd, bytes, offset, size - offset, position + offset)
    if (!read) throw new Error('文件提前结束')
    offset += read
  }
  return bytes
}

/** 已解包目录和 app.asar.unpacked 都只读根目录内的普通文件。 */
function readLocal(root: string, name: string) {
  const path = join(root, name)
  const physical = realpathSync.native(path)
  const local = relative(root, physical)
  if (isAbsolute(local) || local === '..' || local.startsWith(`..${sep}`) || relative(path, physical)) throw new Error('路径被重定向')
  const stat = lstatSync(physical)
  if (!stat.isFile()) throw new Error('需要普通文件')
  const fd = openSync(physical, 'r')
  try {
    return readBytes(fd, 0, fstatSync(fd).size)
  } finally {
    closeSync(fd)
  }
}

type Entry = { files?: Record<string, Entry>; offset?: string; size?: number; unpacked?: boolean; link?: string }

/** Electron ASAR 的两个 Pickle 分别存目录长度和 JSON 目录，文件偏移从目录末尾算起。 */
function readArchive(fd: number, path: string) {
  const length = fstatSync(fd).size
  const prefix = readBytes(fd, 0, 16)
  const header = prefix.readUInt32LE(4)
  const size = prefix.readUInt32LE(12)
  const start = 8 + header
  if (prefix.readUInt32LE(0) !== 4 || prefix.readUInt32LE(8) !== header - 4 || header !== 8 + 4 * Math.ceil(size / 4) || start > length) {
    throw new Error('ASAR 目录长度无效')
  }
  const root = JSON.parse(readBytes(fd, 16, size).toString('utf8')) as Entry
  if (!root?.files || typeof root.files !== 'object') throw new Error('ASAR 目录无效')

  return (name: string) => {
    let entry = root
    for (const segment of name.split('/')) {
      if (!entry.files || !Object.hasOwn(entry.files, segment)) throw new Error('ASAR 中缺少文件')
      entry = entry.files[segment]
      if (!entry || entry.link !== undefined) throw new Error('不读取 ASAR 链接')
    }
    if (entry.unpacked === true) return readLocal(`${path}.unpacked`, name)
    const offset = Number(entry.offset)
    if (
      typeof entry.offset !== 'string' ||
      !/^\d+$/u.test(entry.offset) ||
      !Number.isSafeInteger(offset) ||
      typeof entry.size !== 'number' ||
      offset + entry.size > length - start
    ) {
      throw new Error('ASAR 文件位置无效')
    }
    return readBytes(fd, start + offset, entry.size)
  }
}

/** 读取按需定位的文件，调用方在 finally 中关闭来源。 */
export function openHost(target: Target): Source {
  const fd = target.kind === 'asar' ? openSync(target.path, 'r') : undefined
  const close = () => {
    if (fd !== undefined) closeSync(fd)
  }
  try {
    const read = fd === undefined ? (name: string) => readLocal(target.path, name) : readArchive(fd, target.path)
    return {
      read(name) {
        if (!isAppPath(name)) throw new Error('无效的应用内路径')
        return read(name)
      },
      close
    }
  } catch (error) {
    close()
    throw error
  }
}
