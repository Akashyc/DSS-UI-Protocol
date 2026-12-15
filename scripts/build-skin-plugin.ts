import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

import { prepareSkinBundle } from './baseline/bundle.ts'
import { resolveSkin } from './skin-target.ts'

const skin = await resolveSkin()
const { id, directory, manifest } = skin
const { hostEntry, define } = await prepareSkinBundle(new URL('../', import.meta.url), skin, 'plugin')
const name = `dsh-skin-${id}`
const output = new URL(`../dist/plugins/${id}/`, import.meta.url)
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
const client = await build({
  stdin: { contents: "export { default as factory } from './plugin.ts'", resolveDir: fileURLToPath(directory) },
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  globalName: 'skin',
  bundle: true,
  write: false,
  metafile: true,
  minify: true,
  legalComments: 'inline',
  external: ['react', 'react-dom'],
  define,
  banner: { js: `window.__ModuleLoader__.load({id:${JSON.stringify(name)},factory(require){` },
  footer: { js: 'return skin.factory(require)}});' }
})

// Host 单独编译，只公开 DSH 的 apply 入口。纯样式皮肤继续使用空入口。
let host = 'export function apply() {}\n'
if (hostEntry) {
  const result = await build({
    stdin: { contents: "export { apply } from './host.ts'", resolveDir: dirname(hostEntry) },
    platform: 'node',
    target: 'es2022',
    format: 'esm',
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'inline'
  })
  host = result.outputFiles[0].text
}

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`
const metadata = (description: string) => json({ meta: { title: manifest.name, description } })
const usesMotion = Object.keys(client.metafile.inputs).some((path) => /(?:^|\/)packages\/motion\//u.test(path))
const files = {
  ...(usesMotion ? { 'THIRD-PARTY-NOTICES.txt': await (await import('./build-motion.ts')).motionNotices() } : {}),
  LICENSE: await readFile(new URL('../LICENSE', import.meta.url), 'utf8'),
  'index.js': host,
  'client.js': client.outputFiles[0].text,
  'cordis.patch.yml': `- insert:\n    - id: ${name}\n      name: ${JSON.stringify(name)}\n      config: {}\n`,
  'locale/en.json': metadata(`Enable to apply ${manifest.name}; disable to remove the skin.`),
  'locale/zh.json': metadata(`启用以应用「${manifest.name}」，停用即撤销皮肤。`),
  'icon.svg':
    '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><path fill="#8796ae" d="m6 21 12 6 12-6v3l-12 6-12-6z"/><path fill="#607da8" d="m6 15 12-6 12 6-12 6z"/></svg>\n'
}
const assets = new URL('assets/', directory)
const hasAssets = (
  await stat(assets).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== 'ENOENT') throw error
  })
)?.isDirectory()
const pkg = {
  name,
  version,
  private: true,
  type: 'module',
  exports: { '.': './index.js', './client': './client.js', './locale/*.json': './locale/*.json', './icon': './icon.svg' },
  files: [...Object.keys(files), ...(hasAssets ? ['assets/'] : [])],
  dsh: { bundle: { patch: './cordis.patch.yml' }, client: { platform: 'web', immediately: true, inject: ['@deepseek-ai/dsh-client-ui-theme'] } }
}
await rm(output, { recursive: true, force: true })
await mkdir(new URL('locale/', output), { recursive: true })
if (hasAssets) await cp(assets, new URL('assets/', output), { recursive: true })
for (const [path, content] of Object.entries({ ...files, 'package.json': json(pkg) })) await writeFile(new URL(path, output), content)
console.log(`已构建 ${name}：${fileURLToPath(output)}`)
