import { mkdirSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

import { scanHost } from './inventory.ts'
import { locateHost, openHost } from './source.ts'

/** 即使未选定目标，也要让本次报告和上一次的成功结果明确区分。 */
function save(report: object) {
  const output = new URL('../../dist/baseline/', import.meta.url)
  mkdirSync(output, { recursive: true })
  writeFileSync(new URL('scan.json', output), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
}

function scan() {
  const { values } = parseArgs({ options: { source: { type: 'string', multiple: true } } })
  if (values.source && values.source.length > 1) throw new Error('每次只能指定一个 --source。')
  const target = locateHost(values.source?.[0])
  const source = openHost(target)
  try {
    const result = scanHost(source)
    const { totals, clientUi, build, issues } = result
    save({ ...result, source: { kind: target.kind, label: target.label } })
    console.log(`来源  ${target.label}`)
    console.log(`宿主  DSH ${build.version ?? '未知'} · ${build.platform ?? '未知'} / ${build.arch ?? '未知'} · 协议 ${build.hostProtocolVersion ?? '未知'}`)
    console.log(`构建  ${build.commit ?? '未知'}${build.dirty ? '（含未提交更改）' : ''}\n指纹  ${build.fingerprint}`)
    console.log(`常规 UI 包  ${clientUi.packages} 个 · ${clientUi.tsx} 份 TSX · ${clientUi.cssModules} 份 CSS 模块`)
    console.log(`其他含界面源码的包  ${totals.packages - clientUi.packages} 个 · 合计 ${totals.clientBundles} 个客户端入口`)
    console.log(`扫描清单  dist/baseline/scan.json · ${issues.length} 项缺口`)
    if (issues.length) {
      for (const issue of issues.slice(0, 8)) console.error(`- ${issue}`)
      if (issues.length > 8) console.error('其余缺口见扫描清单。')
      process.exitCode = 1
    }
  } finally {
    source.close()
  }
}

try {
  scan()
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code
  const reason = error instanceof SyntaxError ? 'ASAR 目录解析失败' : (code ?? (error instanceof Error ? error.message : '无法读取来源'))
  console.error(`扫描中止。${reason}\n用法  pnpm run baseline:scan [--source <本地安装目录、app.asar 或已解包目录>]`)
  try {
    save({ schemaVersion: 1, status: 'unavailable', issues: [reason] })
  } catch {
    console.error('无法写入本次报告，请勿使用上次的扫描结果。')
  }
  process.exitCode = 1
}
