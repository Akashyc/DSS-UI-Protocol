#!/usr/bin/env node
// 独立项目默认在当前目录读写，仓内命令仍接受皮肤 ID。
const [command] = process.argv.splice(2, 1)
if (!process.argv.some((arg) => arg === '--project' || arg.startsWith('--project='))) process.argv.push('--project', '.')
switch (command) {
  case 'build':
    await import('./build-protocol.ts')
    break
  case 'build:plugin':
    await import('./build-skin-plugin.ts')
    break
  case 'preview:skin':
    await (await import('./build-skin-preview.ts')).previewSkin()
    break
  default:
    throw new Error('用法：dss-ui <build | build:plugin | preview:skin> [--project 皮肤项目目录]。build 和 build:plugin 可加 --source <DSH 来源>')
}
