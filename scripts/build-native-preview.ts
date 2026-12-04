import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { previewStyleFiles, renderSkinCss } from '../packages/ui/preview/preview.ts'
import { parseCatalog } from './preview/catalog.ts'
import { chatStyles } from './preview/chat-batch.ts'
import { loadDshUiuxTokenCss } from './preview/dsh-uiux-tokens.ts'
import { conversationPack } from './preview/gallery-conversation.ts'
import { experimentsPack } from './preview/gallery-experiments.ts'
import { foundationTokenCards, foundationTokensStyles } from './preview/gallery-foundation-tokens.ts'
import { foundationPack } from './preview/gallery-foundation.ts'
import { assertMigrationBaseline, type GalleryMigrationBaseline } from './preview/gallery-migration.ts'
import { renderGallery } from './preview/gallery-page.ts'
import { settingsPack } from './preview/gallery-settings.ts'
import { toolsPack } from './preview/gallery-tools.ts'
import { referenceStyles } from './preview/render.ts'
import { sharedStyles } from './preview/shared-batch.ts'
import { usepointStyles } from './preview/usepoint-batch.ts'

const root = new URL('../', import.meta.url)
const docsRoot = new URL('../Docs/', root)
const paths = ['草案/组件样式清单样板.md', '草案/版本清单共用基元与外壳.md', '草案/版本清单会话与右栏.md', '草案/版本清单设置与扩展.md']
// 物理文件从同级文档仓读取；保留迁移基线用来识别登记项的原路径键。
const sources = await Promise.all(
  paths.map(async (path) => ({
    path: `docs/${path}`,
    text: await readFile(new URL(path, docsRoot), 'utf8')
  }))
)
const rows = parseCatalog(sources)
const css = (await Promise.all(['gallery-page.css', 'gallery-native.css'].map((file) => readFile(new URL(`./preview/${file}`, import.meta.url), 'utf8')))).join(
  '\n'
)
const packs = [foundationPack, conversationPack, toolsPack, settingsPack, experimentsPack]
const primitiveCss = (await Promise.all(previewStyleFiles.map((file) => readFile(new URL(`../packages/ui/preview/${file}`, import.meta.url), 'utf8')))).join(
  '\n'
)
const dshUiuxTokenCss = await loadDshUiuxTokenCss()
const styles = `${dshUiuxTokenCss}\n${referenceStyles + chatStyles + sharedStyles + usepointStyles + css}\n${primitiveCss}\n${foundationTokensStyles}`
const result = renderGallery(rows, packs, styles, '', undefined, '', foundationTokenCards)
const baselineFile = new URL('./preview/migration-baseline.json', import.meta.url)
if (process.argv.includes('--capture-migration-baseline')) {
  await writeFile(baselineFile, `${JSON.stringify(result.migrationBaseline, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
  console.log('已捕获预览迁移基线：scripts/preview/migration-baseline.json')
} else {
  const baseline = await readFile(baselineFile, 'utf8').catch((cause: NodeJS.ErrnoException) => {
    if (cause.code !== 'ENOENT') throw cause
    throw new Error('缺少预览迁移基线；请从版本控制恢复。仅在迁移开工前使用 --capture-migration-baseline 首次捕获。', { cause })
  })
  assertMigrationBaseline(JSON.parse(baseline) as GalleryMigrationBaseline, result.migrationBaseline)
  const output = new URL('dist/preview/', root)
  await mkdir(output, { recursive: true })
  await writeFile(new URL('DSH-Native-0.2.2-rc.5.html', output), result.html, 'utf8')
  await writeFile(new URL('DSH-Native-0.2.2-rc.5-coverage.md', output), result.report, 'utf8')
  if (process.argv.includes('--explore-whale')) {
    const { createExploreWhaleSkin } = await import('../packages/appearance/explore-whale.ts')
    const preview = createExploreWhaleSkin()
    if (!preview.ok) throw new Error(preview.error)
    const { buildWhaleGallerySurfaces } = await import('./preview/whale-surfaces.ts')
    const { dssTerminalCards, dssTerminalStyles } = await import('./preview/gallery-dss-terminal.ts')
    const surfaces = buildWhaleGallerySurfaces(preview.material, packs, renderSkinCss(preview.skin))
    const themed = renderGallery(
      rows,
      packs,
      `${styles}\n${dssTerminalStyles}`,
      surfaces.css,
      '探索鲸影 · 深海蓝',
      surfaces.scrollbarClient,
      [...foundationTokenCards, ...dssTerminalCards],
      surfaces.mappedCardIds
    )
    await writeFile(new URL('DSS-探索鲸影-深海蓝.html', output), themed.html, 'utf8')
    await writeFile(new URL('DSS-探索鲸影-深海蓝-部位对照.md', output), surfaces.report, 'utf8')
    console.log(`已生成探索鲸影离线图库与逐部位对照；${surfaces.missingCount} 项部位或条件未绑定（不表示宿主覆盖）。`)
  }
  console.log(
    `已生成组件预览与对账：${rows.length} 条登记，${result.cardCount} 张组件卡，${result.exampleCount} 个用点样例，${result.diagnostics.length} 条联结诊断`
  )
  console.log(`旧覆盖待处理 ${result.counts.pending}；迁库待处理：登记 ${result.migrationCounts.pending}，壳层 ${result.shellMigrationCounts.pending}`)
}
