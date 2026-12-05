import { readFile, writeFile } from 'node:fs/promises'

type ExtractedSpecimen = {
  label: string
  css: string
  html: string
}

type ExtractedEntry = {
  id: string
  page: string
  zh: string
  name: string
  group: string
  specimens: ExtractedSpecimen[]
}

const pages = ['primitives.html', 'product.html', 'product-shell.html', 'product-dock.html', 'product-panels.html', 'product-settings.html'] as const

const decodeBasic = (value: string) =>
  value.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'")

const stripTags = (value: string) => decodeBasic(value.replace(/<[^>]+>/gu, '').trim())

const entries: ExtractedEntry[] = []

for (const page of pages) {
  const html = await readFile(new URL(`../native/gallery/${page}`, import.meta.url), 'utf8')
  const sections = [...html.matchAll(/<section class="section" id="([^"]+)">\s*<h2>([^<]+)/gu)]
  const sectionAt = (pos: number) => {
    let current = page.replace('.html', '')
    for (const sec of sections) {
      if ((sec.index ?? 0) < pos) current = decodeBasic(sec[2].trim())
    }
    return current
  }

  // 标本可以嵌套 article；用下一张图鉴卡的起点划界。
  const cards = [...html.matchAll(/<article class="card" id="([^"]+)"/gu)]
  for (const [index, card] of cards.entries()) {
    const id = card[1]
    const block = html.slice(card.index, cards[index + 1]?.index)
    const group = sectionAt(card.index)
    const zh = stripTags(/<h3>([\s\S]*?)<\/h3>/u.exec(block)?.[1] ?? id)
    const name = stripTags(/<code class="var">([\s\S]*?)<\/code>/u.exec(block)?.[1] ?? id)
    const specimens: ExtractedSpecimen[] = []
    for (const specMatch of block.matchAll(
      /<figure class="spec">\s*<figcaption>([\s\S]*?)<\/figcaption>[\s\S]*?<template shadowrootmode="open"><style>([\s\S]*?)<\/style>([\s\S]*?)<\/template>/gu
    )) {
      specimens.push({
        label: stripTags(specMatch[1]),
        css: specMatch[2].trim(),
        html: specMatch[3].trim()
      })
    }
    if (specimens.length) entries.push({ id, page, zh, name, group, specimens })
  }
}

await writeFile(new URL('../native/specimens.json', import.meta.url), JSON.stringify({ count: entries.length, entries }, null, 2), 'utf8')
console.log(`已提取 ${entries.length} 个真实 DSH 组件（${entries.reduce((s, e) => s + e.specimens.length, 0)} 个样本）至 native/specimens.json`)
