import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { createExploreWhaleSkin } from '../packages/appearance/explore-whale.ts'
import { loadDshUiuxTokenCss } from './preview/dsh-uiux-tokens.ts'
import { dssTerminalCards, dssTerminalStyles } from './preview/gallery-dss-terminal.ts'
import { foundationTokenCards, foundationTokensStyles } from './preview/gallery-foundation-tokens.ts'
import { loadNativeSpecimenCards, whaleMappedNativeIds } from './preview/gallery-native-specimens.ts'
import { renderGallery } from './preview/gallery-page.ts'
import { buildWhaleGallerySurfaces } from './preview/whale-surfaces.ts'

const root = new URL('../', import.meta.url)
const css = (await Promise.all(['gallery-page.css', 'gallery-native.css'].map((file) => readFile(new URL(`./preview/${file}`, import.meta.url), 'utf8')))).join(
  '\n'
)
const dshUiuxTokenCss = await loadDshUiuxTokenCss()

const preview = createExploreWhaleSkin()
if (!preview.ok) throw new Error(preview.error)

const nativeCards = await loadNativeSpecimenCards(preview.material)
const allCards = [...foundationTokenCards, ...nativeCards, ...dssTerminalCards]
const surfaces = buildWhaleGallerySurfaces(preview.material, [], '')
const styles = `${dshUiuxTokenCss}\n${css}\n${foundationTokensStyles}\n${dssTerminalStyles}`

const themed = renderGallery(allCards, styles, surfaces.css, '探索鲸影 · 深海蓝', surfaces.scrollbarClient, whaleMappedNativeIds)

const output = new URL('dist/preview/', root)
await mkdir(output, { recursive: true })
await writeFile(new URL('DSS-探索鲸影-深海蓝.html', output), themed.html, 'utf8')
console.log(`已生成探索鲸影离线预览（基于 DSH-UIUX 真实组件）：${themed.cardCount} 张卡，${themed.exampleCount} 个样例`)
