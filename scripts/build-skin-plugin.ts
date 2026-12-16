import { cp, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

import { prepareSkinBundle } from './baseline/bundle.ts'
import { resolveSkin } from './skin-target.ts'

const skin = await resolveSkin()
const { id, directory, manifest } = skin
const { hostEntry, define, adapter, settings, viewEntry } = await prepareSkinBundle(new URL('../', import.meta.url), skin, 'plugin')
const name = `dsh-skin-${id}`
const output = new URL(`../dist/plugins/${id}/`, import.meta.url)
const version = manifest.version ?? JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).version
const inject = ['@deepseek-ai/dsh-client-ui-theme']
if (adapter) inject.push('@deepseek-ai/dsh-client-modules')
if (settings) inject.push('@deepseek-ai/dsh-client-ui-slots', '@deepseek-ai/dsh-client-ui-primitives')
const client = await build({
  stdin: adapter
    ? {
        contents: `import { createSkinPlugin } from './client.ts'
        ${adapter.motion ? "import { installMotion } from './transitions.ts'" : ''}
        ${settings ? "import { openPreferences } from './preferences.ts'" : ''}
        ${viewEntry ? `import { settingsView } from ${JSON.stringify(viewEntry)}` : ''}
        const adapter = {...${JSON.stringify(adapter)}${adapter.motion ? ',installMotion' : ''}}
        export const factory = () => createSkinPlugin(${JSON.stringify(name)}, adapter${settings ? `, slots => openPreferences(slots, ${JSON.stringify(name)}, ${JSON.stringify(manifest.name)}, { settings: ${JSON.stringify(settings)}, motion: adapter.motion }${viewEntry ? ', settingsView' : ''})` : ''})`,
        resolveDir: dirname(hostEntry)
      }
    : { contents: "export { default as factory } from './plugin.ts'", resolveDir: fileURLToPath(directory) },
  platform: 'browser',
  target: 'es2022',
  format: 'iife',
  globalName: 'skin',
  bundle: true,
  write: false,
  metafile: true,
  minify: true,
  legalComments: 'inline',
  jsx: 'automatic',
  external: ['react', 'react-dom', '@deepseek-ai/dsh-client-ui-primitives/client'],
  define,
  banner: { js: `window.__ModuleLoader__.load({id:${JSON.stringify(name)},factory(require){` },
  footer: { js: 'return skin.factory(require)}});' }
})

// 新插件随激活同步宿主标识，已有自定义插件保留原有入口。
let host = 'export function apply() {}\n'
if (hostEntry) {
  const contents = adapter
    ? "import { apply, createHostConfig } from './host.ts'; export { apply }; export const Config = createHostConfig()"
    : "export { apply } from './host.ts'"
  const result = await build({
    stdin: { contents, resolveDir: dirname(hostEntry) },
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
  dsh: { bundle: { patch: './cordis.patch.yml' }, client: { platform: 'web', immediately: true, inject } }
}
await rm(output, { recursive: true, force: true })
await mkdir(new URL('locale/', output), { recursive: true })
if (hasAssets) await cp(assets, new URL('assets/', output), { recursive: true })
for (const [path, content] of Object.entries({ ...files, 'package.json': json(pkg) })) await writeFile(new URL(path, output), content)
console.log(`已构建 ${name}：${fileURLToPath(output)}`)
