import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { build, type Metafile } from 'esbuild'

import { nativeSources, webStylesheet } from './preview/native/sources.ts'

const root = fileURLToPath(new URL('../', import.meta.url))

/** 只随页面保留实际打包的依赖许可，包括网页入口字体。 */
async function notices(metafile: Metafile) {
  const files = new Set<string>()
  for (const output of Object.values(metafile.outputs)) {
    for (const input of Object.keys(output.inputs)) {
      const directory = input.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)\//u)?.[1]
      if (directory) files.add(join(root, directory, directory.endsWith('/clsx') ? 'license' : 'LICENSE'))
    }
  }
  files.add(fileURLToPath(import.meta.resolve('@deepseek-ai/dsh-web-frontend/dist/assets/fonts/Montserrat-OFL.txt')))
  const texts = await Promise.all(Array.from(files, (file) => readFile(file, 'utf8')))
  return [...new Set(texts)].join('\n\n').replaceAll('-->', '-- >')
}

/** 编译为可直接从磁盘打开的单页，不请求宿主服务或额外资源。 */
export async function buildNativePreview() {
  const { outputFiles, metafile } = await build({
    absWorkingDir: root,
    stdin: {
      resolveDir: root,
      contents: `
        import '${webStylesheet()}'
        import { installThemeStyles } from '@deepseek-ai/dsh-client-ui-theme/src/client/styles.ts'
        import { installIconSprite } from '@deepseek-ai/dsh-client-ui-theme/src/client/icon-sprite.ts'
        import { mount } from './scripts/preview/native/client.tsx'
        mount(host => {
          installThemeStyles(host)
          installIconSprite(host)
        })
      `
    },
    plugins: [nativeSources],
    nodePaths: [join(root, 'node_modules')],
    platform: 'browser',
    target: 'es2022',
    jsx: 'automatic',
    loader: { '.woff2': 'dataurl', '.png': 'dataurl', '.svg': 'dataurl' },
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    outfile: 'native.js'
  })

  const css = outputFiles.find((file) => file.path.endsWith('.css'))?.text
  const script = outputFiles.find((file) => file.path.endsWith('.js'))?.text
  if (!css || !script || outputFiles.length !== 2) throw new Error('原生预览需要完整的内联样式和脚本')
  const html = `<!doctype html>
<html lang="zh-CN" data-platform="win32">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:">
<title>DSH · 原生组件</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script>${script}</script>
<!--
${await notices(metafile)}
-->
</body>
</html>
`
  const output = join(root, 'dist/preview/native')
  await mkdir(output, { recursive: true })
  await writeFile(join(output, 'index.html'), html)
  console.log('已生成原生组件离线预览：dist/preview/native/index.html')
}

if (import.meta.main) await buildNativePreview()
