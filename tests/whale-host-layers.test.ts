import assert from 'node:assert/strict'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { build } from 'esbuild'

import type * as HostLayers from '../packages/skins/explore-whale/dsh/host-layers.ts'

test('两份鲸影独立构建共享一套宿主监听，两种停用次序都恢复最初状态', async () => {
  const { outputFiles } = await build({
    entryPoints: ['packages/skins/explore-whale/dsh/host-layers.ts'],
    bundle: true,
    write: false,
    format: 'iife',
    globalName: 'skin'
  })
  for (const first of [0, 1]) {
    const values = new Map([['data-dss-whale-scheme', 'initial']])
    const body = Object.assign(new EventTarget(), {
      getAttribute: (key: string) => values.get(key) ?? null,
      setAttribute: (key: string, value: string) => values.set(key, value),
      removeAttribute: (key: string) => values.delete(key),
      toggleAttribute: (key: string, set: boolean) => (set ? values.set(key, '') : values.delete(key)),
      querySelectorAll: () => [],
      ownerDocument: { defaultView: null }
    })
    const document = Object.assign(new EventTarget(), { body, querySelector: () => null })
    let resizeObservers = 0
    class Observer {
      observe() {}
      disconnect() {}
    }
    class Resize extends Observer {
      constructor() {
        super()
        resizeObservers++
      }
    }
    const context = {
      document,
      MutationObserver: Observer,
      ResizeObserver: Resize,
      matchMedia: () => Object.assign(new EventTarget(), { matches: false }),
      cancelAnimationFrame() {}
    }
    const load = () => runInNewContext(`${outputFiles[0].text}; skin`, { ...context }) as typeof HostLayers
    const owners = [load(), load()].map((module, i) => ({
      stop: module.installWhaleShellGeometry(),
      scheme: module.mountWhaleScheme(body as unknown as HTMLElement, i === 0 ? 'light' : 'dark')
    }))
    assert.equal(resizeObservers, 1)
    for (const i of [first, 1 - first]) {
      owners[i].stop()
      owners[i].scheme.dispose()
      owners[i].stop()
      owners[i].scheme.update('light')
      assert.equal(values.get('data-dss-whale-scheme'), i === first ? (first === 0 ? 'dark' : 'light') : 'initial')
    }
    assert.equal(Object.getOwnPropertySymbols(document).filter((key) => Symbol.keyFor(key)?.startsWith('dss.explore-whale.')).length, 0)
    assert.equal(Object.getOwnPropertySymbols(body).filter((key) => Symbol.keyFor(key)?.startsWith('dss.explore-whale.')).length, 0)
  }
})
