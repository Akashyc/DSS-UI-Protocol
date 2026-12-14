import { mkdir, readFile, writeFile } from 'node:fs/promises'

import { format, type FormatConfig } from 'oxfmt'

type TokenEntry = { name: string; category: string; light?: string; dark?: string }
type TokenGroup = { key: string; label: string; tokens?: readonly TokenEntry[] }
type TokensFile = { groups?: Record<string, TokenGroup> }

/** 仅导出指定 native/ 清单中已公开分组的词元，按仓内配置排版后写入目标文件并返回数量。 */
export async function generateTokens(root: URL, output: URL) {
  const raw = await readFile(new URL('data/tokens.json', root), 'utf8')
  const parsed = JSON.parse(raw) as TokensFile
  const tokens: { token: string; category: string; categoryLabel: string; light: string; dark: string }[] = []
  for (const group of Object.values(parsed.groups ?? {})) {
    for (const item of group.tokens ?? []) {
      if (!item.name.startsWith('--')) continue
      tokens.push({
        token: item.name,
        category: item.category || group.key,
        categoryLabel: group.label,
        light: item.light ?? '',
        dark: item.dark ?? ''
      })
    }
  }

  const out = `// 由 scripts/generate-tokens.ts 从 native/data/tokens.json 自动生成，请勿手工改写。

export interface FoundationTokenSpec {
  readonly token: string
  readonly category: string
  readonly categoryLabel: string
  readonly light: string
  readonly dark: string
}

/** DSH 主题词元（${tokens.length} 项），皮肤可直接基于此覆盖全局通用样式。 */
export const dshFoundationTokens: readonly FoundationTokenSpec[] = ${JSON.stringify(tokens, null, 2)} as const
`

  const config = await readFile(new URL('../.oxfmtrc.json', import.meta.url), 'utf8')
  const { $schema: _schema, ignorePatterns: _ignorePatterns, ...options } = JSON.parse(config) as FormatConfig & { $schema?: string; ignorePatterns?: string[] }
  const { code, errors } = await format('foundation-tokens.ts', out, options)
  if (errors.length) throw new Error(`词元文件生成失败：${errors.map((error) => error.message).join('、')}`)
  await mkdir(new URL('.', output), { recursive: true })
  await writeFile(output, code, 'utf8')
  return tokens.length
}

if (import.meta.main) {
  const count = await generateTokens(new URL('../native/', import.meta.url), new URL('../packages/ui/foundation-tokens.ts', import.meta.url))
  console.log(`已从 native/data/tokens.json 生成 ${count} 个真实 DSH 词元至 packages/ui/foundation-tokens.ts`)
}
