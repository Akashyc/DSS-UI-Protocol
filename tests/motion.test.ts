import assert from 'node:assert/strict'
import { test } from 'node:test'

import { defineSkin, motionAction, motionEffects, motionPresets, resolveMotion } from '../packages/ui/index.ts'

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

test('JSON 和组件按同一份预设解析动效，退出参数独立且只读', () => {
  const soft = defineSkin({ motion: { preset: 'soft' } }).motion!
  assert.equal(Object.keys(motionEffects).length, 9)
  assert.deepEqual(motionPresets, ['instant', 'quick', 'soft', 'spring'])
  assert.deepEqual(resolveMotion(soft, 'tabs'), { effect: 'handoff', duration: 280, ease: [0.28, 0.12, 0.5, 1] })
  assert.deepEqual(resolveMotion(soft, 'panel'), { effect: 'float', duration: 340, ease: [0.3, 0.1, 0.56, 1] })
  assert.deepEqual(resolveMotion(soft, 'sidebar'), { effect: 'resize', duration: 360, ease: [0.35, 0.02, 0.5, 1] })
  const menu = motionAction(soft, 'menu')
  assert.deepEqual([menu.durationMs, menu.ease, menu.exitDurationMs, menu.exitEase], [240, [0.26, 0.12, 0.52, 1], 150, [0.32, 0.08, 0.54, 1]])
  const exitEase = [0.3, 0, 0.7, 1]
  const custom = defineSkin({ motion: { ...soft, overrides: { menu: { exitDuration: 175, exitEase }, tabs: false } } }).motion!
  exitEase[1] = 1
  assert.deepEqual(resolveMotion(custom, 'menu'), resolveMotion(soft, 'menu'))
  assert.deepEqual(resolveMotion(custom, 'menu', true), { effect: 'fade', duration: 175, ease: [0.3, 0, 0.7, 1] })
  assert(Object.isFrozen(resolveMotion(custom, 'menu', true).ease))
  assert.equal(resolveMotion(custom, 'tabs').duration, 0)
  assert.equal(resolveMotion({ ...custom, preset: 'instant' }, 'menu', true).duration, 0)
  for (const menu of [{ effect: 'press' }, { exitDuration: -1 }, { ease: [0, 0, 2, 1] }, { speed: 0.5 }])
    assert.throws(() => defineSkin({ motion: { ...soft, overrides: { menu } } }))
  assert.throws(() => defineSkin(Object.create({ rules: [] })))
})
