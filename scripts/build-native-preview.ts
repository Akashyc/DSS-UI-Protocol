import { prepareGallery, writeGallery } from './preview/prepare-gallery.ts'

/** 单独预览或与皮肤一起生成时，都从同一份原生页面集合写出。 */
export async function buildNativePreview(gallery = prepareGallery()) {
  await writeGallery(new URL('../dist/preview/native/', import.meta.url), gallery)
  const { source, report } = gallery
  const { cards, samples, missingComponents, assets, notRendered } = report.totals
  console.log(`已生成原生图鉴：dist/preview/native/index.html（${source.dshSourceDate}，${source.commit.slice(0, 7)}）`)
  console.log(`${cards} 张卡片 · ${samples} 个标本 · ${missingComponents} 个组件缺样例 · 仅图像 ${assets} · 未渲染 ${notRendered}`)
  const { missingCards, missingSamples, unassigned } = report.totals
  if (missingCards || missingSamples || unassigned || report.issues.length) {
    console.warn(
      `无样例卡片 ${missingCards} · 标本缺项 ${missingSamples} · 原标本待核 ${unassigned} · 组件关联问题 ${report.issues.length}，详见 specimens.json`
    )
  }
}

if (import.meta.main) await buildNativePreview()
