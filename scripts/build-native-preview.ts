import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { createExploreWhaleSkin } from '../packages/appearance/explore-whale.ts'
import { previewStyleFiles, renderSkinCss } from '../packages/ui/preview/preview.ts'
import { chatStyles } from './preview/chat-batch.ts'
import { loadDshUiuxTokenCss } from './preview/dsh-uiux-tokens.ts'
import { conversationPack } from './preview/gallery-conversation.ts'
import { dssTerminalCards, dssTerminalStyles } from './preview/gallery-dss-terminal.ts'
import { experimentsPack } from './preview/gallery-experiments.ts'
import { foundationTokenCards, foundationTokensStyles } from './preview/gallery-foundation-tokens.ts'
import { foundationPack } from './preview/gallery-foundation.ts'
import { renderGallery } from './preview/gallery-page.ts'
import { settingsPack } from './preview/gallery-settings.ts'
import { toolsPack } from './preview/gallery-tools.ts'
import { referenceStyles } from './preview/render.ts'
import { sharedStyles } from './preview/shared-batch.ts'
import { usepointStyles } from './preview/usepoint-batch.ts'
import { buildWhaleGallerySurfaces } from './preview/whale-surfaces.ts'

const root = new URL('../', import.meta.url)
const css = (await Promise.all(['gallery-page.css', 'gallery-native.css'].map((file) => readFile(new URL(`./preview/${file}`, import.meta.url), 'utf8')))).join(
  '\n'
)
const packs = [foundationPack, conversationPack, toolsPack, settingsPack, experimentsPack]
const primitiveCss = (await Promise.all(previewStyleFiles.map((file) => readFile(new URL(`../packages/ui/preview/${file}`, import.meta.url), 'utf8')))).join(
  '\n'
)
const dshUiuxTokenCss = await loadDshUiuxTokenCss()
const styles = `${dshUiuxTokenCss}\n${referenceStyles + chatStyles + sharedStyles + usepointStyles + css}\n${primitiveCss}\n${foundationTokensStyles}`

const preview = createExploreWhaleSkin()
if (!preview.ok) throw new Error(preview.error)

const surfaces = buildWhaleGallerySurfaces(preview.material, packs, renderSkinCss(preview.skin))
const themed = renderGallery(
  [],
  packs,
  `${styles}\n${dssTerminalStyles}`,
  surfaces.css,
  '探索鲸影 · 深海蓝',
  surfaces.scrollbarClient,
  [...foundationTokenCards, ...dssTerminalCards],
  surfaces.mappedCardIds
)

const output = new URL('dist/preview/', root)
await mkdir(output, { recursive: true })
await writeFile(new URL('DSS-探索鲸影-深海蓝.html', output), themed.html, 'utf8')
console.log(`已生成探索鲸影离线预览（含 DSH-UIUX 词元基准）：${themed.cardCount} 张卡，${themed.exampleCount} 个样例`)
