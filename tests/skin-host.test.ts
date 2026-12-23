import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { build } from 'esbuild'

import { skin } from '../packages/skins/explore-whale/index.ts'
import type * as Host from '../packages/ui/dsh/client.ts'
import { publishHostBuild } from '../packages/ui/dsh/host.ts'
import { createSkinSettings } from '../packages/ui/settings.ts'

test('桌面端和 dsh web 只从同一安装包的官方入口发布构建标识', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'dss-host-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const root = join(dir, 'app.asar')
  const runtime = join(root, 'dsh')
  const lib = join(runtime, 'node_modules', '@deepseek-ai', 'dsh-desktop-host', 'lib')
  mkdirSync(lib, { recursive: true })
  for (const file of [join(root, 'package.json'), join(runtime, 'desktop-runtime.json'), join(runtime, 'package.json')]) writeFileSync(file, '{}')

  const probe = (...args: string[]) => {
    const original = process.argv
    const table: { value: string }[] = []
    try {
      process.argv = [process.execPath, ...args]
      publishHostBuild(table)
      return table
    } finally {
      process.argv = original
    }
  }
  const desktop = probe(join(lib, 'index.js'), runtime)
  assert.match(desktop[0].value, /^[a-f0-9]{64}$/u)
  const cli = join(lib, 'cli.js')
  assert.deepEqual(probe(cli, 'web'), desktop)
  assert.deepEqual(probe(cli, '--profile', 'web'), desktop)
  assert.deepEqual(probe(cli, '--profile=web'), desktop)
  assert.deepEqual(probe(cli, '--profile', 'lab-a', '--host', '127.0.0.1'), desktop)
  assert.deepEqual(probe(cli, '--profile=lab-b'), desktop)
  assert.deepEqual(probe(cli, 'lab-a'), desktop)
  assert.deepEqual(probe(cli, 'plugin', '--profile', 'web'), [])
  assert.deepEqual(probe(join(runtime, 'cli.js'), 'web'), [])
  assert.deepEqual(probe(join(lib, 'index.js'), 'web'), [])
})

test('鲸影停用只撤回本层样式和换色订阅，初始化中断也不残留', async () => {
  const { outputFiles } = await build({ entryPoints: ['packages/ui/dsh/client.ts'], bundle: true, write: false, format: 'iife', globalName: 'host' })
  const sheets = new Set<{ textContent: string }>()
  const owner = 'a'.repeat(64)
  const { mountStyles, currentHostBuild }: typeof Host = runInNewContext(`${outputFiles[0].text};host`, {
    __DSS_DSH_BUILD__: owner,
    document: {
      head: { append: (style: { textContent: string }) => sheets.add(style) },
      createElement: () => ({
        textContent: '',
        remove() {
          sheets.delete(this)
        }
      })
    },
    MutationObserver: class {
      disconnect() {}
    }
  })
  assert.equal(currentHostBuild(), owner)
  assert.equal(currentHostBuild('b'.repeat(64)), undefined)
  const ctx = { modules: { activeRecords: () => [] }, theme: { overrideTokens: () => () => {} } }
  const adapter = { hostKey: owner, sheets: [], styles: [{ requires: [], css: '.target{color:red}' }], overrides: {} }
  const existing = { textContent: '.host{}' }
  sheets.add(existing)
  const settings = createSkinSettings(skin)
  const stop = mountStyles(ctx, 'whale', adapter, false, settings)
  const variables = [...sheets][1]
  settings.change('accent', '#438975')
  assert.match(variables.textContent, /#438975/u)
  assert.equal(sheets.size, 3)
  stop()
  settings.change('accent', '#8b5cf6')
  assert.match(variables.textContent, /#438975/u)
  assert.deepEqual([...sheets], [existing])
  const broken = {
    ...ctx,
    modules: {
      activeRecords() {
        throw new Error('stopped')
      }
    }
  }
  assert.throws(() => mountStyles(broken, 'whale', adapter, false, settings), /stopped/u)
  assert.deepEqual([...sheets], [existing])
})
