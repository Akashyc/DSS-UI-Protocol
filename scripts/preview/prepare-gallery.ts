import { access, copyFile, cp, readFile } from 'node:fs/promises'

import { specimenGallery } from './specimen-page.ts'

/** 两种图鉴共用冻结基线，来源和清单日期不一致时，在写入输出目录前停止。 */
export async function prepareGallery(output: URL) {
  const native = new URL('../../native/', import.meta.url)
  const sourceFile = new URL('source.json', native)
  const license = new URL('DSH-UIUX-LICENSE', native)
  const source = JSON.parse(await readFile(sourceFile, 'utf8')) as { commit: string; dshSourceDate: string }
  const inventory = JSON.parse(await readFile(new URL('data/components.json', native), 'utf8')) as { sourceDate: string }

  if (!/^[a-f0-9]{40}$/u.test(source.commit) || !/^\d{4}-\d{2}-\d{2}$/u.test(source.dshSourceDate) || source.dshSourceDate !== inventory.sourceDate) {
    throw new Error('原生图鉴基线的来源提交或源码快照日期不匹配')
  }

  await Promise.all([new URL('index.html', specimenGallery), new URL('data/tokens.json', native), license].map((file) => access(file)))
  await cp(specimenGallery, output, { recursive: true })
  await Promise.all([copyFile(sourceFile, new URL('source.json', output)), copyFile(license, new URL('DSH-UIUX-LICENSE', output))])
  return source
}
