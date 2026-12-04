export interface CatalogSource {
  path: string
  text: string
}

export interface CatalogRow {
  sourcePath: string
  sourceLine: number
  section: string
  parts: readonly string[]
  details: string
  scope: string
  mapping: string
  evidence: string
}

const tableShapes = {
  '部位标识|属性与状态|DSH 原生基准|路径与证据': 'sample',
  '使用点|部位、属性与变体|DSH 原生基准|路径与证据': 'progress',
  '候选部位|属性、变体与已见状态|适用与路径|证据': 'shared',
  '候选标识|范围|真实部位、属性与状态|路径／静态证据': 'conversation',
  '候选标识|实际部位、属性与已见状态|适用范围|静态依据|路径': 'settings'
} as const

function cells(line: string): string[] {
  const values: string[] = []
  let start = 1
  let code = 0
  for (const match of line.slice(1).matchAll(/\\.|`+|\|/gu)) {
    const marker = match[0]
    if (marker.startsWith('`')) {
      if (code === 0) code = marker.length
      else if (code === marker.length) code = 0
    } else if (marker === '|' && !code) {
      const end = match.index + 1
      values.push(line.slice(start, end).trim().replaceAll('\\|', '|'))
      start = end + 1
    }
  }
  if (start !== line.length) throw new Error('缺少表格结束符或代码跨度未闭合')
  return values
}

/** 仅解析权威分册的登记表；未知表形或破损行不能悄悄进入输出。 */
export function parseCatalog(sources: readonly CatalogSource[]): CatalogRow[] {
  return sources.flatMap((source) => {
    const rows: CatalogRow[] = []
    const lines = source.text.split(/\r?\n/u)
    const headings: string[] = []
    let intro: string[] = []
    const refs = new Map(
      lines.flatMap((line) => {
        const m = /^\[([^\]]+)\]:\s+(?:<([^>]+)>|(\S+))/u.exec(line)
        return m ? [[m[1], m[2] ?? m[3]] as const] : []
      })
    )
    const evidenceText = (body: string): string =>
      body.replace(/\[([^\]]+)\]\[([^\]]+)\]/gu, (whole, label: string, ref: string) => {
        const target = refs.get(ref)
        return target ? `[${label}](${target})` : whole
      })
    const split = (i: number): string[] => {
      try {
        return cells(lines[i].trim())
      } catch (cause) {
        throw new Error(`${source.path}:${i + 1} ${String(cause)}`, { cause })
      }
    }
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i].trim()
      const heading = /^(#{2,6})\s+(.+)/u.exec(line)
      if (heading) {
        headings.length = heading[1].length - 2
        headings.push(heading[2])
        intro = []
      }
      if (!line.startsWith('|')) {
        if (!heading && line) intro.push(line)
        continue
      }
      if (!/^\s*\|\s*:?-{3,}/u.test(lines[i + 1] ?? '')) {
        throw new Error(`${source.path}:${i + 1} 表格行没有对应的表头和分隔`)
      }
      const header = split(i)
      const key = header.join('|')
      if (key === '样板|本版复用范围|不外推') {
        i += 1
        while (lines[i + 1]?.trim().startsWith('|')) i += 1
        continue
      }
      if (!Object.hasOwn(tableShapes, key)) {
        throw new Error(`${source.path}:${i + 1} 无法识别登记表：${key}`)
      }
      const shape = tableShapes[key as keyof typeof tableShapes]
      const section = headings.filter(Boolean).join(' / ')
      const rowStart = i + 2
      const separator = split(i + 1)
      if (separator.length !== header.length || separator.some((value) => !/^:?-{3,}:?$/u.test(value))) {
        throw new Error(`${source.path}:${i + 2} 表格分隔列不匹配`)
      }
      for (i = rowStart; i < lines.length && lines[i].trim().startsWith('|'); i += 1) {
        const row = split(i)
        if (row.length !== header.length || row.some((value) => !value)) throw new Error(`${source.path}:${i + 1} 登记表列数不匹配或有空列`)
        const [first, second, third, fourth, fifth] = row
        const idSource = shape === 'progress' ? second : first
        const ids = [...idSource.matchAll(/`([\w-]+(?:\.[\w-]+)+)`/gu)].map((match) => match[1])
        const record = { sourcePath: source.path, sourceLine: i + 1, section, parts: ids.length ? ids : [first] }
        if (shape === 'sample' || shape === 'progress') {
          rows.push({
            ...record,
            details: `${second}；${third}`,
            scope: shape === 'progress' ? first : section,
            mapping: fourth,
            evidence: evidenceText(intro.join(' '))
          })
        } else if (shape === 'shared') {
          rows.push({ ...record, details: second, scope: third, mapping: third, evidence: evidenceText(fourth) })
        } else if (shape === 'conversation') {
          rows.push({ ...record, details: third, scope: second, mapping: fourth, evidence: evidenceText(fourth) })
        } else {
          rows.push({ ...record, details: second, scope: third, mapping: fifth, evidence: evidenceText(fourth) })
        }
      }
      if (i === rowStart) throw new Error(`${source.path}:${rowStart} 登记表为空`)
      i -= 1
    }
    if (!rows.length) throw new Error(`${source.path} 未找到登记表`)
    return rows
  })
}
