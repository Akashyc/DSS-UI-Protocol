import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { build } from 'esbuild'

import { skin } from '../packages/skins/explore-whale/index.ts'
import type * as Host from '../packages/ui/dsh/client.ts'
import { createSkinSettings } from '../packages/ui/settings.ts'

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
