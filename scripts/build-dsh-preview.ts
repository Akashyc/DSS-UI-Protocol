import { access, copyFile, cp, readFile, writeFile } from 'node:fs/promises'

import { readSpecimenPage, specimenGallery as gallery } from './preview/specimen-page.ts'

const native = new URL('../native/', import.meta.url)
const output = new URL('../dist/preview/native/', import.meta.url)
const sourceFile = new URL('source.json', native)
const source = JSON.parse(await readFile(sourceFile, 'utf8')) as { commit: string; dshSourceDate: string }
const inventory = JSON.parse(await readFile(new URL('data/components.json', native), 'utf8')) as { sourceDate: string }

if (!/^[a-f0-9]{40}$/u.test(source.commit) || !/^\d{4}-\d{2}-\d{2}$/u.test(source.dshSourceDate) || source.dshSourceDate !== inventory.sourceDate) {
  throw new Error('原生图鉴基线的来源提交或源码快照日期不匹配')
}

await Promise.all([new URL('index.html', gallery), new URL('data/tokens.json', native), new URL('specimens.json', native)].map((file) => access(file)))
await cp(gallery, output, { recursive: true })
await writeFile(new URL('product.html', output), await readSpecimenPage('product.html'), 'utf8')
await Promise.all([copyFile(sourceFile, new URL('source.json', output)), copyFile(new URL('DSH-UIUX-LICENSE', native), new URL('DSH-UIUX-LICENSE', output))])
console.log(`已生成原生图鉴：dist/preview/native/index.html（${source.dshSourceDate}，${source.commit.slice(0, 7)}）`)
