import { randomUUID } from 'node:crypto'
import { closeSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** 更新只在协议仓内写普通文件，拒绝经由链接或联接点写到其他位置。 */
export function outputDirectory(root: URL, relative: string, create = true) {
  let path = fileURLToPath(root)
  for (const part of relative.split('/')) {
    if (!part || part === '.' || part === '..' || /[\\:]/u.test(part)) throw new Error('更新输出目录无效')
    path = join(path, part)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (stat && !stat.isDirectory()) throw new Error(`输出目录不是普通目录 ${relative}`)
    if (!stat && create) mkdirSync(path)
  }
  return path
}

/** 文件名只来自本轮新建的输出树。构建包内的相对路径不能指定写入目的地。 */
export function generatedFiles(root: URL) {
  const files = new Map<string, Buffer>()
  function collect(dir: string, prefix: string) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const name = `${prefix}${entry.name}`
      if (entry.isDirectory()) collect(join(dir, entry.name), `${name}/`)
      else if (entry.isFile()) files.set(name, readFileSync(join(dir, entry.name)))
      else throw new Error(`候选目录包含非普通文件 ${name}`)
    }
  }
  collect(fileURLToPath(root), '')
  return files
}

type Change = { name: string; path: string; previous: Buffer | undefined; content: Buffer }

const adoptedInputs = [
  'native/source.json',
  'native/data/components.json',
  'native/data/tokens.json',
  'native/data/host-mappings.json',
  'packages/ui/foundation-tokens.ts'
]

/** 用生成开始时的原件做比较，避免覆盖另一轮生成或人工修改。默认只读取候选流程的现用文件。 */
export function readInputs(root: URL, files: readonly string[] = adoptedInputs) {
  const original = new Map<string, Buffer | undefined>()
  for (const name of files) {
    const path = join(fileURLToPath(root), name)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (stat && !stat.isFile()) throw new Error(`现用文件类型不符 ${name}`)
    original.set(name, stat ? readFileSync(path) : undefined)
  }
  return original
}

/** 预读目标并逐字节比对，内容相同的文件连修改时间也不变。 */
export function changes(root: URL, files: Map<string, Buffer>, prefix = '', inputs?: ReturnType<typeof readInputs>) {
  const result: Change[] = []
  for (const [key, content] of files) {
    const name = `${prefix}${key}`
    const base = name.slice(name.lastIndexOf('/') + 1)
    if (!base || base === '.' || base === '..' || /[\\:]/u.test(base)) throw new Error('更新文件名无效')
    const dir = outputDirectory(root, name.slice(0, name.lastIndexOf('/')))
    const path = join(dir, base)
    const stat = lstatSync(path, { throwIfNoEntry: false })
    if (stat && !stat.isFile()) throw new Error(`输出目标不是普通文件 ${name}`)
    const previous = stat ? readFileSync(path) : undefined
    if (inputs?.has(name)) {
      const before = inputs.get(name)
      if (previous ? !before?.equals(previous) : before) throw new Error(`生成期间现用文件已被修改 ${name}`)
    }
    if (!previous || !content.equals(previous)) result.push({ name, path, previous, content })
  }
  return result
}

/** 同目录写完再改名。文件已被其他进程改变时停止，避免覆盖同时编辑的内容。 */
function replace(path: string, expected: Buffer | undefined, next: Buffer | undefined) {
  const stat = lstatSync(path, { throwIfNoEntry: false })
  if (expected ? !stat?.isFile() || !readFileSync(path).equals(expected) : stat) throw new Error('更新时文件已被其他进程修改')
  if (!next) return unlinkSync(path)
  const temp = join(dirname(path), `.baseline-${randomUUID()}.tmp`)
  const fd = openSync(temp, 'wx')
  try {
    try {
      writeFileSync(fd, next)
    } finally {
      closeSync(fd)
    }
    renameSync(temp, path)
  } catch (error) {
    unlinkSync(temp)
    throw error
  }
}

/** 全部生成与校验完成后才发布。写入中途抛错时，用本轮预读的原内容逆序恢复，移除本轮新建的文件。 */
export function publish(items: Change[]) {
  const done: Change[] = []
  try {
    for (const item of items) {
      replace(item.path, item.previous, item.content)
      done.push(item)
    }
  } catch (error) {
    const conflicts: string[] = []
    for (const item of done.reverse()) {
      try {
        replace(item.path, item.content, item.previous)
      } catch {
        conflicts.push(item.name)
      }
    }
    if (conflicts.length) throw new Error(`更新中断，以下路径需要人工核对：${conflicts.join('、')}`, { cause: error })
    throw error
  }
}
