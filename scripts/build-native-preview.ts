import { readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build, type Metafile } from 'esbuild'

import { skinRequirements } from '../packages/ui/dsh/catalog.ts'
import type { SkinDefinition } from '../packages/ui/index.ts'
import { outputDirectory } from './baseline/publish.ts'
import { escapeHtml } from './preview/markup.ts'
import { comparisonSources, nativeSources, webStylesheet } from './preview/native/sources.ts'
import { protocolRoot, skinMetadata, type SkinTarget } from './skin-target.ts'

const root = fileURLToPath(protocolRoot)

/** 只随页面保留实际打包的依赖许可，包括网页入口字体。 */
async function notices(metafile: Metafile) {
  const directories = new Set<string>()
  for (const output of Object.values(metafile.outputs)) {
    for (const input of Object.keys(output.inputs)) {
      const directory = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//u)?.[1]
      if (directory && !input.startsWith('controls:')) directories.add(join(root, directory))
    }
  }
  const texts = await Promise.all(
    Array.from(directories, async (directory) => {
      const license = (await readdir(directory)).find((name) => /^licen[cs]e(?:\.(?:md|txt))?$/iu.test(name))
      if (!license) throw new Error(`未找到预览依赖的许可文件 ${directory}`)
      return readFile(join(directory, license), 'utf8')
    })
  )
  texts.push(await readFile(new URL(import.meta.resolve('@deepseek-ai/dsh-web-frontend/dist/assets/fonts/Montserrat-OFL.txt')), 'utf8'))
  return [...new Set(texts)].join('\n\n').replaceAll('-->', '-- >')
}

/** 编译为可直接从磁盘打开的单页，不请求宿主服务或额外资源。 */
export async function buildNativePreview(skin?: SkinTarget & { definition: SkinDefinition; exportName?: string; viewEntry?: string }) {
  const name = skin?.manifest.name ?? '原生组件'
  const directory = skin?.manifest.previewDirectory ?? skin?.id ?? 'native'
  const sheets = skin ? Object.entries(skinRequirements({ ...skin.definition, motion: skin.definition.motion ?? { preset: 'instant' } }).modules) : []
  const imports = sheets.map(([name, ref]) => `import css_${name} from ${JSON.stringify(`${ref.package}/${ref.file}`)}`).join('\n')
  const bindings = sheets.map(([name]) => `${name}:css_${name}`).join(',')
  const settings = skin?.definition.settings
  const preferences = settings
    ? `
    import { createSkinSettings } from './packages/ui/settings.ts'
    import { createSettingsPage } from './packages/ui/dsh/settings.tsx'
    ${skin.viewEntry ? `import { settingsView } from ${JSON.stringify(skin.viewEntry)}` : ''}
    const store = createSkinSettings(definition)
    const Page = createSettingsPage(process.env.DSS_PREVIEW_NAME, definition.settings, store${skin.viewEntry ? ', settingsView' : ''})
  `
    : ''
  const { outputFiles, metafile } = await build({
    absWorkingDir: root,
    stdin: {
      resolveDir: root,
      contents: `
        import '${webStylesheet()}'
        import { installThemeStyles } from '@deepseek-ai/dsh-client-ui-theme/src/client/styles.ts'
        import { installIconSprite } from '@deepseek-ai/dsh-client-ui-theme/src/client/icon-sprite.ts'
        import { mount } from './scripts/preview/native/client.tsx'
        ${imports}
        ${
          skin
            ? `import { installSkin } from './scripts/preview/native/skin.ts'
        ${skin.definition.drawing ? `import { ${skin.exportName} as definition } from ${JSON.stringify(fileURLToPath(new URL('index.ts', skin.directory)))}` : `const definition = ${JSON.stringify(skin.definition)}`}`
            : ''
        }
        ${preferences}
        mount(host => {
          installThemeStyles(host)
          installIconSprite(host)
        }${skin ? `, (debug, selection) => installSkin(definition, {${bindings}}, debug, selection), definition.motion ?? { preset: 'instant' }${settings ? ', {store, Page}' : ''}` : ''})
      `
    },
    plugins: skin ? [nativeSources, comparisonSources] : [nativeSources],
    define: {
      'process.env.DSH_CLIENT_TITLE': JSON.stringify('DSH · 原生组件'),
      'process.env.DSS_PREVIEW_NAME': JSON.stringify(name),
      'process.env.DSH_CLIENT_VERSION': 'undefined',
      'process.env.DSH_CLIENT_COMMIT_HASH': 'undefined',
      'process.env.DSH_CLIENT_GIT_DIRTY': 'undefined'
    },
    nodePaths: [join(root, 'node_modules'), dirname(root)],
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    loader: { '.woff2': 'dataurl', '.woff': 'dataurl', '.ttf': 'dataurl', '.png': 'dataurl', '.svg': 'dataurl' },
    charset: 'utf8',
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    outfile: 'native.js'
  })

  const css = outputFiles.find((file) => file.path.endsWith('.css'))?.text
  const script = outputFiles.find((file) => file.path.endsWith('.js'))?.text
  if (!css || !script || outputFiles.length !== 2) throw new Error('原生预览需要完整的内联样式和脚本')
  if (script.includes('__ModuleLoader__')) throw new Error('原生预览不能使用宿主模块加载器')
  const html = `<!doctype html>
<html lang="zh-CN" data-platform="win32">
<head>
<meta charset="utf-8">
${skin ? `<meta name="dss-skin" content="${escapeHtml(JSON.stringify(skinMetadata(skin)))}">` : ''}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';${skin ? " frame-src 'self';" : ''} script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:">
<title>DSH · ${escapeHtml(name)}${skin ? ' · 组件对照' : ''}</title>
<style id="preview-style">${css}</style>
</head>
<body>
<div id="root"></div>
<script id="preview-script">${script}</script>
<!--
${await notices(metafile)}
-->
</body>
</html>
`
  const output = outputDirectory(skin?.root ?? protocolRoot, `dist/preview/${directory}`)
  await writeFile(join(output, 'index.html'), html)
  console.log(`已生成${name}离线预览：dist/preview/${directory}/index.html`)
}

if (import.meta.main) await buildNativePreview()
