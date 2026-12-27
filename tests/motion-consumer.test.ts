import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { env, execPath } from 'node:process'
import { test } from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { runInNewContext } from 'node:vm'

import ts from 'typescript'

const root = fileURLToPath(new URL('../', import.meta.url))
const require = createRequire(import.meta.url)
const run = (cwd: string, ...args: string[]) => execFileSync(execPath, args, { cwd, stdio: 'inherit' })
const source = env.DSH_TEST_SOURCE ? ['--source', resolve(env.DSH_TEST_SOURCE)] : []

test('纯 CSS 皮肤可构建库和独立插件，不安装也不复制可选项目', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'dss-css-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  for (const path of ['packages/ui', 'scripts', 'tsconfig.build.json', 'package.json', 'LICENSE'])
    await cp(join(root, path), join(dir, path), { recursive: true })
  await symlink(join(root, 'node_modules'), join(dir, 'node_modules'), 'junction')
  assert.throws(() => createRequire(join(dir, 'package.json')).resolve('motion'), { code: 'MODULE_NOT_FOUND' })
  const skin = join(dir, 'packages/skins/css')
  await mkdir(skin, { recursive: true })
  await writeFile(join(skin, 'skin.json'), JSON.stringify({ id: 'css', name: 'CSS', version: '0.1.0', author: 'DSS' }))
  await writeFile(join(skin, 'theme.json'), '{"rules":[]}')
  await mkdir(join(dir, 'packages/skins/unrelated'))
  await writeFile(join(dir, 'packages/skins/unrelated/skin.json'), '{')
  run(dir, 'scripts/build-protocol.ts', 'css', ...source)
  run(dir, 'scripts/build-skin-plugin.ts', 'css', ...source)
  assert.deepEqual((await readdir(join(dir, 'dist/protocol'))).sort(), ['LICENSE', 'package.json', 'skins', 'ui'])
  assert(!(await readdir(join(dir, 'dist/plugins/css'))).includes('THIRD-PARTY-NOTICES.txt'))
  const { dss, version } = JSON.parse(await readFile(join(dir, 'dist/plugins/css/package.json'), 'utf8'))
  const library = JSON.parse(await readFile(join(dir, 'dist/protocol/skins/css/skin.json'), 'utf8'))
  assert.equal(version, '0.1.0')
  assert.deepEqual({ ...dss, name: 'CSS', author: 'DSS' }, library)
  assert.deepEqual((await import(pathToFileURL(join(dir, 'dist/protocol/skins/css/index.js')).href)).skin, { rules: [] })
})

async function prepareMotionProject(dir: string) {
  for (const path of ['scripts', 'package.json', 'LICENSE', 'packages/ui']) await cp(join(root, path), join(dir, path), { recursive: true })
  await cp(join(root, 'packages/motion'), join(dir, 'packages/motion'), { recursive: true, filter: (p) => !p.endsWith('node_modules') })
  for (const path of ['node_modules', 'packages/motion/node_modules']) await symlink(join(root, path), join(dir, path), 'junction')
}

test('自定义设置控件使用两种动效入口，独立插件只向宿主索取 React 和原生控件', async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'dss-plugin-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  const skin = join(dir, 'packages/skins/panel')
  await mkdir(skin, { recursive: true })
  await prepareMotionProject(dir)
  await writeFile(join(skin, 'skin.json'), '{"id":"panel","name":"Panel","version":"0.1.0","author":"DSS"}')
  await writeFile(
    join(skin, 'index.ts'),
    `import {motion} from '../../motion/react.ts'; import {animate} from '../../motion/dom.ts'; export const skin = {rules: [], settings: {accent: {type: 'color', label: '颜色', default: '#123456'}}}; export const settingsView = {controls: {accent: () => {if (!motion.section || !animate) throw new Error('missing motion'); return null}}}`
  )
  run(dir, 'scripts/build-skin-plugin.ts', 'panel', ...source)
  const bundle = join(dir, 'dist/plugins/panel')
  const pkg = JSON.parse(await readFile(join(bundle, 'package.json'), 'utf8'))
  assert(pkg.files.includes('THIRD-PARTY-NOTICES.txt'))
  assert((await readFile(join(bundle, 'THIRD-PARTY-NOTICES.txt'), 'utf8')).includes('motion@14.14.0'))
  const hostModules = new Set<string>()
  const result = runInNewContext(await readFile(join(bundle, 'client.js'), 'utf8'), {
    queueMicrotask: globalThis.queueMicrotask,
    window: {
      __ModuleLoader__: {
        load: ({ factory }: { factory: (load: (id: string) => unknown) => unknown }) =>
          factory((id) => {
            if (id === '@deepseek-ai/dsh-client-ui-primitives/client') return {}
            assert(['react', 'react/jsx-runtime', 'react-dom'].includes(id), id)
            hostModules.add(id)
            return require(id)
          })
      }
    }
  })
  assert(hostModules.has('react'))
  assert(result.inject.includes('slots'))
  assert.equal(typeof result.apply, 'function')

  // 组件库共用 motion 目录。单独构建第二款皮肤后，第一款的导入仍须可用。
  await cp(join(root, 'tsconfig.build.json'), join(dir, 'tsconfig.build.json'))
  await writeFile(join(skin, 'index.ts'), `export const skin = {rules: []}; export { motion } from '../../motion/react.ts'`)
  run(dir, 'scripts/build-protocol.ts', 'panel', ...source)
  const protocol = join(dir, 'dist/protocol')
  assert(!(await readdir(join(protocol, 'motion'))).includes('dom.js'))
  const toolbar = join(dir, 'packages/skins/toolbar')
  await mkdir(toolbar)
  await writeFile(join(toolbar, 'skin.json'), '{"id":"toolbar","name":"Toolbar","version":"0.1.0","author":"DSS"}')
  await writeFile(join(toolbar, 'index.ts'), `export const skin = {motion: {preset: 'soft'}}; export { bindAction } from '../../motion/dom.ts'`)
  run(dir, 'scripts/build-protocol.ts', 'toolbar', ...source)
  assert((await import(pathToFileURL(join(protocol, 'skins/panel/index.js')).href)).motion.section)
  const library = await import(pathToFileURL(join(protocol, 'skins/toolbar/index.js')).href)
  assert.equal(typeof library.bindAction, 'function')
  assert.deepEqual(library.skin.rules, [])
})

test('只复制产物和宿主 React 即可严格编译和执行双入口', async (t) => {
  const project = await mkdtemp(join(tmpdir(), 'dss-motion-project-'))
  t.after(() => rm(project, { recursive: true, force: true }))
  await prepareMotionProject(project)
  run(project, 'scripts/build-motion.ts')
  const dir = await mkdtemp(join(tmpdir(), 'dss-motion-'))
  t.after(() => rm(dir, { recursive: true, force: true }))
  for (const path of ['ui', 'motion', 'package.json']) await cp(join(project, 'dist/protocol', path), join(dir, path), { recursive: true })
  const types = require.resolve('@types/react/package.json')
  for (const name of ['react', '@types/react', ...Object.keys(require(types).dependencies)]) {
    const manifest = require.resolve(`${name}/package.json`, { paths: [dirname(types), root] })
    await cp(dirname(manifest), join(dir, 'node_modules', name), { recursive: true })
  }
  assert.throws(() => createRequire(join(dir, 'package.json')).resolve('motion'), { code: 'MODULE_NOT_FOUND' })
  await writeFile(
    join(dir, 'consumer.tsx'),
    `import {actionProps, useMotionProps, AnimatePresence, motion, useIsPresent} from './motion/react.js'; import {bindAction, animate} from './motion/dom.js';\nexport const Panel=()=> <AnimatePresence><motion.section {...actionProps({from:{opacity:0},to:{opacity:1},durationMs:250,exitEase:[0.4,0,0.8,0.45]})}>{String(useIsPresent())}</motion.section></AnimatePresence>; export const Preset=()=> <motion.section {...useMotionProps({preset:'soft'},'panel')} />; export {bindAction,animate};`
  )
  run(dir, require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--target', 'ES2022', '--module', 'NodeNext', '--jsx', 'react-jsx', 'consumer.tsx')
  const { actionProps } = await import(pathToFileURL(join(dir, 'motion/react.js')).href)
  const { bindAction, animate } = await import(pathToFileURL(join(dir, 'motion/dom.js')).href)
  const panel = { from: { opacity: 0 }, to: { opacity: 1 }, durationMs: 250, exitDurationMs: 120, ease: 'easeOut' }
  assert.deepEqual(actionProps(panel).transition, { duration: 0.25, ease: panel.ease })
  assert.deepEqual(actionProps(panel).exit.transition, { duration: 0.12, ease: panel.ease })
  const exitEase = [0.4, 0, 0.8, 0.45]
  const separate = actionProps({ ...panel, exitEase })
  assert.equal(separate.transition.ease, panel.ease)
  assert.deepEqual(separate.exit.transition.ease, exitEase)
  const instant = actionProps({ ...panel, durationMs: 0 })
  assert.equal(instant.initial, false)
  assert.deepEqual(instant.animate, panel.to)
  assert.equal(instant.exit.transition.duration, 0.12)
  assert.equal(actionProps({ ...panel, exitDurationMs: 0 }).exit.transition.duration, 0)
  const reduced = actionProps(panel, true)
  assert.equal(reduced.initial, false)
  assert.equal(reduced.transition.duration, 0)
  assert.deepEqual(reduced.animate, panel.to)
  assert.deepEqual(reduced.exit, panel.to)
  assert.deepEqual(actionProps(), { initial: false })
  assert.equal(typeof animate, 'function')
  let opacity = '.7'
  const binding = bindAction({
    style: {
      getPropertyValue: (key: string) => (key === 'opacity' ? opacity : ''),
      getPropertyPriority: () => '',
      setProperty: (key: string, value: string) => {
        if (key === 'opacity') opacity = value
      }
    }
  })
  binding.playPreset({ preset: 'soft' }, 'panel', 'exit', true)
  assert.equal(opacity, '0')
  binding.playPreset({ preset: 'soft', overrides: { panel: { effect: 'scale', exitEffect: 'scale' } } }, 'panel', 'enter', true)
  assert.equal(opacity, '.7')
  binding.play(panel.to, panel, true)
  assert.equal(opacity, '1')
  binding.playPhase(panel, 'exit', true)
  assert.equal(opacity, '0')
  binding.playPhase({ ...panel, exit: { opacity: 0.4 }, exitDurationMs: 0 }, 'exit')
  assert.equal(opacity, '0.4')
  binding.playPhase(panel, 'enter', true)
  assert.equal(opacity, '1')
  binding.dispose()
  binding.playPhase(panel, 'exit', true)
  binding.dispose()
  assert.equal(opacity, '.7')
  for (const file of await readdir(join(dir, 'motion'), { recursive: true })) {
    if (!file.endsWith('.js') && !file.endsWith('.d.ts')) continue
    const text = await readFile(join(dir, 'motion', file), 'utf8')
    assert(
      ts.preProcessFile(text).importedFiles.every(({ fileName }) => fileName.startsWith('.') || /^react(?:-dom)?(?:\/|$)/u.test(fileName)),
      file
    )
  }
  const meta: import('esbuild').Metafile = JSON.parse(await readFile(join(project, 'dist/motion-metafile.json'), 'utf8'))
  const entries = Object.values(meta.outputs).filter(({ entryPoint }) => entryPoint)
  assert.equal(entries.length, 2)
  assert(entries[0].imports.some((i) => i.path.includes('/chunks/') && entries[1].imports.some((j) => j.path === i.path)))
  const implementations = new Set<string>()
  for (const out of Object.values(meta.outputs))
    for (const [input, info] of Object.entries(out.inputs))
      if (info.bytesInOutput > 0) {
        assert(!implementations.has(input), input)
        implementations.add(input)
        assert(!/\/node_modules\/react(?:-dom)?\//u.test(input), input)
      }
  const notices = await readFile(join(dir, 'motion/THIRD-PARTY-NOTICES.txt'), 'utf8')
  for (const name of ['motion', 'framer-motion', 'motion-dom', 'motion-utils', 'tslib']) assert(notices.includes(`${name}@`))
})
