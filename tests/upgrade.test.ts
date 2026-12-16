import assert from 'node:assert/strict'
import { test } from 'node:test'

import { rematchClasses } from '../packages/ui/host-bindings.ts'
import { defineSkin } from '../packages/ui/index.ts'

const selectors = (prefix: string) => [{ selector: `.${prefix}_primary, .${prefix}_input` }, { selector: `.${prefix}_primary:hover:not(:disabled)` }]

test('只替换编译前缀时，按局部类与状态重新匹配', () => {
  const resolve = rematchClasses(selectors('old'), selectors('next'))
  assert.equal(resolve('primary', 'old_primary'), '.next_primary')
})

test('重名或状态不一致时只停用受影响的部位', () => {
  for (const extra of ['.other_primary', '.next_primary:disabled']) {
    const resolve = rematchClasses(selectors('old'), [...selectors('next'), { selector: extra }])
    assert.equal(resolve('primary', 'old_primary'), undefined)
    assert.equal(resolve('input', 'old_input'), '.next_input')
  }
})

test('协议不支持的部位定位到对应规则字段', () => {
  assert.throws(() => defineSkin({ rules: [{ part: 'button.obsolete', light: { background: '#abc' } }] }), /rules\[0\]\.part.*button\.obsolete/u)
})
