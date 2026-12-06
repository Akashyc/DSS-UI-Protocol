import assert from 'node:assert/strict'
import { test } from 'node:test'

import { defineSkin } from '../packages/ui/index.ts'

const panel = { from: { opacity: 0 }, to: { opacity: 1 }, durationMs: 250, ease: 'easeOut' } as const

test('动作可选、保留毫秒，拒绝不能执行的描述', () => {
  assert.deepEqual(defineSkin({ rules: [] }), { rules: [] })
  assert.deepEqual(defineSkin({ rules: [], actions: { panel } }).actions, { panel })
  for (const invalid of [{ durationMs: -1 }, { to: { opacity: Infinity } }, { ease: 'unknown' }, { from: { html: '<b>' } }]) {
    assert.throws(() => defineSkin({ rules: [], actions: { panel: { ...panel, ...invalid } } }))
  }
})
