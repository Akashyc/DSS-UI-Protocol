import { readFile, writeFile } from 'node:fs/promises'

type TokenEntry = { name: string; category: string; light?: string; dark?: string }
type TokenGroup = { key: string; label: string; tokens?: readonly TokenEntry[] }
type TokensFile = { groups?: Record<string, TokenGroup> }

const raw = await readFile(new URL('../native/data/tokens.json', import.meta.url), 'utf8')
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

const out = `// 由 scripts/generate-tokens.ts 从 native/data/tokens.json（DSH-UIUX）自动生成，请勿手工改写。

export interface FoundationTokenSpec {
  readonly token: string
  readonly category: string
  readonly categoryLabel: string
  readonly light: string
  readonly dark: string
}

/** DSH 真实主题词元全表（${tokens.length} 项 --dsw-* 词元），皮肤可直接基于此覆盖全局通用样式。 */
export const dshFoundationTokens: readonly FoundationTokenSpec[] = ${JSON.stringify(tokens, null, 2)} as const
`

await writeFile(new URL('../packages/ui/foundation-tokens.ts', import.meta.url), out, 'utf8')
console.log(`已从 native/data/tokens.json 生成 ${tokens.length} 个真实 DSH 词元至 packages/ui/foundation-tokens.ts`)
