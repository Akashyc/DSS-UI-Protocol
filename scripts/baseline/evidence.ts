import ts from 'typescript'

import type { InspectFile } from './components.ts'

export type SourceEvidence = {
  files: Set<string>
  declarations: { file: string; line: number; name: string; exportName: string }[]
  indirect: Set<string>
  localNames: Set<string>
  forwarded: Set<string>
}

/** 提取时收集已成功解析的文件与声明。导出名仍在但无法识别渲染函数时，不能计作控件删除。 */
export function collectEvidence(records: Map<string, SourceEvidence>, pkg: string): InspectFile {
  const result: SourceEvidence = { files: new Set(), declarations: [], indirect: new Set(), localNames: new Set(), forwarded: new Set() }
  records.set(pkg, result)
  return (source, index) => {
    const file = source.fileName
    result.files.add(file)
    for (const name of index.declarations.keys()) result.localNames.add(name)
    for (const [exportName, name] of index.exports) {
      const decl = index.declarations.get(name)
      if (!decl) result.indirect.add(exportName)
      else result.declarations.push({ file, line: source.getLineAndCharacterOfPosition(decl.getStart()).line + 1, name, exportName })
    }
    for (const node of source.statements) {
      if (ts.isExportDeclaration(node) && !node.isTypeOnly && !node.exportClause) result.forwarded.add(file)
      if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier && node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const specifier of node.exportClause.elements) if (!specifier.isTypeOnly) result.indirect.add(specifier.name.text)
      }
      if (ts.isClassDeclaration(node) && node.name) result.indirect.add(node.name.text)
    }
  }
}
