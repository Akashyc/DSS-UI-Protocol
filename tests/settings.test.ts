import assert from 'node:assert/strict'
import { test } from 'node:test'

import { applySkinSettings, createSkinSettings, defineSkin, type SkinValues } from '../packages/ui/index.ts'

test('连续试调只写最终值，慢写入、失败与恢复默认不串到预览', async () => {
  const skin = defineSkin({
    motion: { preset: 'soft' },
    settings: {
      alpha: { type: 'range', label: '透明度', min: 0, max: 80, step: 5, default: 0 },
      enabled: { type: 'switch', label: '动效', default: true, bind: 'motion.enabled' },
      title: { type: 'text', label: '标题', default: '原题', maxLength: 6, bind: 'title' }
    }
  })
  const preview = createSkinSettings(skin)
  const writes: SkinValues[] = []
  const first = Promise.withResolvers<void>()
  const settings = createSkinSettings(skin, { alpha: 25, enabled: '错误' }, (values) => {
    writes.push(values)
    if (writes.length === 1) return first.promise
    if (writes.length === 2) throw new Error('写入失败')
  })
  assert.equal(settings.change('alpha', 31), false)
  assert.equal(settings.change('unknown', '忽略'), false)
  settings.change('alpha', 35)
  settings.change('title', '试调')
  settings.change('enabled', false)
  assert.deepEqual(writes, [{ alpha: 25, enabled: false, title: '原题' }])
  assert.equal(settings.getSnapshot().motion?.preset, 'instant')
  settings.change('alpha', 45)
  settings.finish('alpha')
  settings.change('title', '新标题')
  settings.finish('title')
  assert.equal(writes.length, 1)
  first.resolve()
  await first.promise
  assert.deepEqual(writes[1], { alpha: 45, enabled: false, title: '新标题' })
  assert.deepEqual(settings.getSnapshot().unsaved, ['alpha', 'title'])
  assert.equal(settings.getSnapshot().title, '新标题')
  assert.deepEqual(preview.getSnapshot().values, applySkinSettings(skin).values)
  settings.reset()
  assert.deepEqual(settings.getSnapshot().unsaved, [])
  assert.deepEqual(writes[2], preview.getSnapshot().values)
  assert.deepEqual(createSkinSettings(skin, writes[2]).getSnapshot(), preview.getSnapshot())
})

test('自定义整页保存失败后，结束操作可直接重试原值', () => {
  let attempts = 0
  const config = defineSkin({ rules: [], settings: { title: { type: 'text', label: '标题', maxLength: 8, default: '初始' } } })
  const store = createSkinSettings(config, undefined, () => {
    if (++attempts === 1) throw new Error('写入失败')
  })
  store.change('title', '更新')
  store.finish()
  assert.deepEqual(store.getSnapshot().unsaved, ['title'])
  store.finish()
  assert.deepEqual(store.getSnapshot().unsaved, [])
  assert.equal(attempts, 2)
})
