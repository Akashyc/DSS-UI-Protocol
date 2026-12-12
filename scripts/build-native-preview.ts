import { writeFile } from 'node:fs/promises'

import { prepareGallery } from './preview/prepare-gallery.ts'
import { layoutPages, readSpecimenPage } from './preview/specimen-page.ts'

const output = new URL('../dist/preview/native/', import.meta.url)
const source = await prepareGallery(output)
for (const name of layoutPages) await writeFile(new URL(name, output), await readSpecimenPage(name), 'utf8')
console.log(`已生成原生图鉴：dist/preview/native/index.html（${source.dshSourceDate}，${source.commit.slice(0, 7)}）`)
