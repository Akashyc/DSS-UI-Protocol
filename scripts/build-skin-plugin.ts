import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build } from 'esbuild'

import { prepareSkinBundle } from './baseline/bundle.ts'
import { outputDirectory } from './baseline/publish.ts'
import { authorReport } from './baseline/report.ts'
import { protocolRoot, resolveSkin, skinAssets, skinMetadata } from './skin-target.ts'

const skin = await resolveSkin()
const { id, directory, manifest } = skin
const { hostEntry, define, adapter, settings, viewEntry, report } = await prepareSkinBundle(skin, 'plugin')
const name = `dsh-skin-${id}`
const output = new URL(`dist/plugins/${id}/`, skin.root)
const external = ['react', 'react-dom', '@deepseek-ai/dsh-client-ui-*']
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
  external,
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
    external,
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
  LICENSE: await readFile(new URL('LICENSE', protocolRoot), 'utf8'),
  'index.js': host,
  'client.js': client.outputFiles[0].text,
  'cordis.patch.yml': `- insert:\n    - id: ${name}\n      name: ${JSON.stringify(name)}\n      config: {}\n`,
  'locale/en.json': metadata(`Enable to apply ${manifest.name}; disable to remove the skin.`),
  'locale/zh.json': metadata(`启用以应用「${manifest.name}」，停用即撤销皮肤。`),
  'icon.svg':
    '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><path fill="#8796ae" d="m6 21 12 6 12-6v3l-12 6-12-6z"/><path fill="#607da8" d="m6 15 12-6 12 6-12 6z"/></svg>\n'
}
const assets = skinAssets(skin)
const meta = skinMetadata(skin)
const pkg = {
  name,
  version: manifest.version,
  dss: { ...meta, ...(report && report.dsh.fingerprint !== meta.dsh.fingerprint && { verifiedHost: report.dsh }) },
  private: true,
  type: 'module',
  exports: { '.': './index.js', './client': './client.js', './locale/*.json': './locale/*.json', './icon': './icon.svg' },
  files: [...Object.keys(files), ...(assets ? ['assets/'] : [])],
  dsh: { bundle: { patch: './cordis.patch.yml' }, client: { platform: 'web', immediately: true, inject } }
}
outputDirectory(skin.root, `dist/plugins/${id}`, false)
await rm(output, { recursive: true, force: true })
await mkdir(new URL('locale/', output), { recursive: true })
if (assets) await cp(assets, new URL('assets/', output), { recursive: true })
for (const [path, content] of Object.entries({ ...files, 'package.json': json(pkg) })) await writeFile(new URL(path, output), content)
if (report) authorReport(skin, report)
console.log(`已构建 ${name}：${fileURLToPath(output)}`)
