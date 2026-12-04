import { readFile } from 'node:fs/promises'

type TokenEntry = { name: string; light?: string; dark?: string }
type TokenGroup = { tokens?: readonly TokenEntry[] }
type TokensFile = { groups?: Record<string, TokenGroup> }

/** 从仓内 native/data/tokens.json（源自 DSH-UIUX）读取真实 --dsw-* 词元，作为预览与通用样式基准。 */
export async function loadDshUiuxTokenCss(): Promise<string> {
  const file = new URL('../../native/data/tokens.json', import.meta.url)
  let raw: string
  try {
    raw = await readFile(file, 'utf8')
  } catch {
    return ''
  }
  const parsed = JSON.parse(raw) as TokensFile
  const lightDecls: string[] = []
  const darkDecls: string[] = []
  for (const group of Object.values(parsed.groups ?? {})) {
    for (const token of group.tokens ?? []) {
      if (!token.name.startsWith('--')) continue
      if (token.light) lightDecls.push(`${token.name}:${token.light}`)
      if (token.dark) darkDecls.push(`${token.name}:${token.dark}`)
    }
  }
  if (!lightDecls.length && !darkDecls.length) return ''
  return `:root[data-theme="light"], .specimen-light{${lightDecls.join(';')}}\n:root[data-theme="dark"], .specimen-dark{${darkDecls.join(';')}}`
}
