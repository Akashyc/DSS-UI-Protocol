import { componentId, moduleId, type Extraction, type Frozen, type FrozenComponent, type HostPackage } from './catalog.ts'
import type { SourceEvidence } from './evidence.ts'
import type { ModuleDiff } from './parts.ts'

type Control = HostPackage['components'][number]
type Location = Pick<Control, 'exportName' | 'file' | 'line' | 'name'>
type Match = {
  status: 'matched' | 'moved' | 'renamed' | 'removed' | 'unknown' | 'ambiguous' | 'added'
  reason: string
  target?: Control
  candidates?: Location[]
}

/** 同一个导出必须能追到同一包。只在原文件保留、包与入口完整且导出消失时才报告移除。 */
function identify(item: FrozenComponent, pkg: HostPackage, proof: SourceEvidence, complete: boolean, known: Set<string>): Match {
  const { exportName } = item
  const declarations = proof.declarations.filter((row) => row.exportName === exportName)
  const candidates = pkg.components.filter((row) => row.exportName === exportName)
  const entry = pkg.clientExports.filter((row) => row.name === exportName)
  if (!item.file.startsWith(`${item.package}/`)) return { status: 'unknown', reason: '原文件路径与控件所属包不一致', candidates }
  const original = item.file.slice(item.package.length + 1)
  if (candidates.length > 1 || declarations.length > 1 || entry.length > 1)
    return { status: 'ambiguous', reason: '同包存在多个同名导出', candidates: declarations }
  const target = candidates[0]
  if (!target) {
    if (declarations.length || proof.indirect.has(exportName) || entry.length)
      return { status: 'unknown', reason: '保留了导出或声明，渲染实现未确认', candidates: declarations }
    if (!complete || !proof.files.has(original) || proof.forwarded.has(original) || !pkg.client || !pkg.clientExports.length)
      return { status: 'unknown', reason: '缺少完整来源、原文件或客户端入口证据' }
    const aliases = pkg.components.filter((row) => row.file === original && row.name === item.name)
    if (aliases.length) {
      const alias = aliases[0]
      if (
        aliases.length !== 1 ||
        known.has(componentId(item.package, alias.exportName)) ||
        proof.declarations.filter((row) => row.exportName === alias.exportName).length !== 1
      ) {
        return { status: 'ambiguous', reason: '实现名还在，但新导出无法唯一关联', candidates: aliases }
      }
      if (item.publicExport && pkg.clientExports.filter((row) => row.name === alias.exportName).length !== 1)
        return { status: 'unknown', reason: '不能确认改名后的客户端导出', candidates: aliases }
      return { status: 'renamed', reason: '原文件保留同一实现名，导出别名变化', target: alias }
    }
    if (proof.localNames.has(item.name) || proof.localNames.has(exportName)) return { status: 'unknown', reason: '仍有同名实现，可能转为内部使用' }
    return { status: 'removed', reason: '原文件仍在，已解析源码与客户端均未保留该导出' }
  }
  if (target.file === original) return { status: 'matched', reason: '包、导出和文件相同', target }
  if (exportName === 'default' || !complete) return { status: 'unknown', reason: '文件移动，默认导出或来源缺口无法确认身份', candidates }
  if (item.cssModule) {
    const key = moduleId(item.package, item.cssModule)
    const sheets = pkg.modules.filter((row) => moduleId(item.package, row.file) === key)
    const sheet = sheets[0]
    if (sheets.length > 1) return { status: 'ambiguous', reason: '同名样式表不唯一', candidates }
    if (!sheet || !target.styles.includes(sheet.file) || !sheet.classes.some((part) => part.className && item.cssClasses.includes(part.local))) {
      return { status: 'unknown', reason: '文件移动，缺少同一组件对应部位的证据', candidates }
    }
  } else if (target.name !== item.name) return { status: 'unknown', reason: '没有可核对的原部位，且实现名称变化', candidates }
  return { status: 'moved', reason: '同包唯一导出，已核对原样式部位或无样式控件的实现名', target }
}

/** 将冻结身份、客户端入口和源码定位分别列出。人工记录只用稳定 ID 关联，不复制未核实的插件权限。 */
export function compareControls(frozen: Frozen, host: Extraction, proofs: Map<string, SourceEvidence>, sheets: ModuleDiff[]) {
  const known = new Set(frozen.components.flatMap((item) => [item.id, componentId(item.package, item.exportName)]))
  const byModule = new Map(sheets.map((row) => [row.id, row]))
  const pending = new Set<string>()
  const rows = []

  /** 同一包内合并候选，避免把尚待判定的改名同时计成新控件。 */
  function create(id: string, item: FrozenComponent | null, pkg: HostPackage | undefined, match: Match) {
    const { target, status, reason } = match
    const directory = item?.package ?? pkg?.repositoryDirectory
    const location = ({ name, exportName, file, line }: Location) => ({ name, exportName, file, line })
    if (directory) for (const alias of target ? [target] : (match.candidates ?? [])) pending.add(componentId(directory, alias.exportName))
    const styles = target?.styles ?? []
    const previous = item?.cssModule ? moduleId(item.package, item.cssModule) : null
    const current = directory ? styles.map((file) => moduleId(directory, file)) : []
    const targetExport = target?.exportName ?? item?.exportName
    const clientExports = pkg?.clientExports.filter((row) => row.name === targetExport) ?? []
    const clientStatus = clientExports.length > 1 ? 'ambiguous' : clientExports.length === 1 ? 'export-found' : item?.publicExport ? 'review' : 'unconfirmed'
    return {
      id,
      status,
      reason,
      previous: item ? { ...location(item), kind: item.kind, publicExport: item.publicExport } : null,
      package: directory ?? null,
      hostPackage: pkg?.name ?? null,
      current: target
        ? {
            ...location(target),
            id: componentId(directory ?? '', target.exportName),
            structure: target.structure,
            props: target.props,
            unresolvedProps: target.unresolvedProps,
            styleReferences: target.styleReferences
          }
        : null,
      candidates: match.candidates?.map(location) ?? [],
      clientExports,
      clientStatus,
      styles: {
        previous,
        current,
        comparison: previous ? (target && current.includes(previous) ? (byModule.get(previous)?.status ?? 'unknown') : 'unknown') : null
      },
      cards: frozen.materials.cards.filter((card) => card.componentIds.includes(id)).map((card) => `${card.page}#${card.id}`)
    }
  }
  /** 摘要或语法不完整时，仍有直接对应的控件独立列证，不能断言缺失、删除或新增。 */
  function complete(pkg: HostPackage) {
    return (
      host.status !== 'incomplete' &&
      Boolean(pkg.client) &&
      proofs.has(pkg.name) &&
      !host.issues.some((note) => note.startsWith(`${pkg.name} · `) && /语法错误|入口工厂|无法归属|工厂无法/u.test(note))
    )
  }
  for (const item of frozen.components) {
    const packages = host.packages.filter((pkg) => pkg.repositoryDirectory === item.package)
    const pkg = packages.length === 1 ? packages[0] : undefined
    const proof = pkg ? proofs.get(pkg.name) : undefined
    let match: Match
    if (frozen.components.some((other) => other !== item && other.package === item.package && other.exportName === item.exportName))
      match = { status: 'ambiguous', reason: '同包冻结控件的导出名重复', candidates: pkg?.components.filter((row) => row.exportName === item.exportName) }
    else if (!pkg || !proof)
      match = packages.length > 1 ? { status: 'ambiguous', reason: '多个包声明相同仓库目录' } : { status: 'unknown', reason: '缺少对应包或源码' }
    else match = identify(item, pkg, proof, complete(pkg), known)
    rows.push(create(item.id, item, pkg, match))
  }
  const added = new Set<string>()
  for (const pkg of host.packages) {
    const directory = pkg.repositoryDirectory
    if (!directory) continue
    for (const target of pkg.components) {
      const id = componentId(directory, target.exportName)
      if (known.has(id) || added.has(id) || pending.has(id)) continue
      added.add(id)
      const candidates = host.packages
        .filter((p) => p.repositoryDirectory === directory)
        .flatMap((p) => p.components.filter((c) => c.exportName === target.exportName))
      const declarations = proofs.get(pkg.name)?.declarations.filter((row) => row.exportName === target.exportName) ?? []
      const mixed = candidates.length > 1 || declarations.length > 1 || host.packages.filter((p) => p.repositoryDirectory === directory).length > 1
      rows.push(
        create(
          id,
          null,
          mixed ? undefined : pkg,
          mixed
            ? { status: 'ambiguous', reason: '候选同包同名，不能建立唯一标识', candidates: declarations.length > candidates.length ? declarations : candidates }
            : !complete(pkg) || declarations.length !== 1
              ? { status: 'unknown', reason: '来源不完整，暂不计为新增', candidates }
              : { status: 'added', reason: '冻结清单未收录，待补标本与接入依据', target }
        )
      )
    }
  }
  return rows
}
