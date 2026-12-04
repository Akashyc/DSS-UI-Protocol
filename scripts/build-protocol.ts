import { execFileSync } from 'node:child_process'
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const distDir = fileURLToPath(new URL('../dist/protocol/', import.meta.url))
const mainVendorDir = fileURLToPath(new URL('../../DSS-Soul-System/vendor/dss-ui-protocol/', import.meta.url))

const tscBin = fileURLToPath(new URL('../node_modules/typescript/bin/tsc', import.meta.url))

await rm(distDir, { recursive: true, force: true })
execFileSync(process.execPath, [tscBin, '-p', 'tsconfig.build.json'], { cwd: root, stdio: 'inherit' })
await writeFile(new URL('../dist/protocol/package.json', import.meta.url), '{\n  "type": "module"\n}\n', 'utf8')

if (process.argv.includes('--sync')) {
  await rm(mainVendorDir, { recursive: true, force: true })
  await mkdir(mainVendorDir, { recursive: true })
  await cp(distDir, mainVendorDir, { recursive: true })
  console.log(`已同步 DSS·UI协议 构建产物至：${mainVendorDir}`)
} else {
  console.log(`已构建 DSS·UI协议 产物至：${distDir}`)
}
