import assert from 'node:assert/strict'
import { test } from 'node:test'

import { defineSkin } from '../packages/ui/index.ts'

const panel = { from: { opacity: 0 }, to: { opacity: 1 }, durationMs: 250, ease: 'easeOut' } as const

test('动作可选、保留毫秒，拒绝不能执行的描述', () => {
  assert.deepEqual(defineSkin({ rules: [] }), { rules: [] })
  assert.deepEqual(defineSkin({ rules: [], actions: { panel } }).actions, { panel })
  const exitEase = [0.4, 0, 0.8, 0.45]
  const declared = defineSkin({ rules: [], actions: { panel: { ...panel, exitEase } } }).actions?.panel
  assert.deepEqual(declared?.exitEase, exitEase)
  assert.notEqual(declared?.exitEase, exitEase)
  assert(Object.isFrozen(declared?.exitEase))
  for (const invalid of [{ durationMs: -1 }, { to: { opacity: Infinity } }, { from: { html: '<b>' } }]) {
    assert.throws(() => defineSkin({ rules: [], actions: { panel: { ...panel, ...invalid } } }))
  }
  for (const key of ['ease', 'exitEase']) {
    for (const curve of ['unknown', [0, 1, 1], [0, 0, 1.1, 1], [0, Infinity, 0, 1]]) {
      assert.throws(() => defineSkin({ rules: [], actions: { panel: { ...panel, [key]: curve } } }), /未知的动作曲线/u)
    }
  }
})
