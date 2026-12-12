import * as React from 'react'
import { createRoot } from 'react-dom/client'

import { WhaleColorPicker, WhaleSelect, WhaleSwitch } from '../controls.ts'
import { createExploreWhaleSkin, exploreWhalePalette, whalePaint } from '../index.ts'

const { document } = globalThis
const schemeOptions = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' }
]

/** 只使用浏览器的主题与页面内状态，模拟一个独立的控件消费方。 */
function FormSamples() {
  const [scheme, setScheme] = React.useState('light')
  const [lite, setLite] = React.useState(false)
  const [accent, setAccent] = React.useState<string>(exploreWhalePalette[0].accent)
  const [custom, setCustom] = React.useState('#528fcc')
  const [message, setMessage] = React.useState('')
  const media = React.useMemo(() => globalThis.matchMedia('(prefers-color-scheme: dark)'), [])
  const [systemDark, setSystemDark] = React.useState(media.matches)
  const dark = scheme === 'system' ? systemDark : scheme === 'dark'
  const theme = React.useMemo(() => createExploreWhaleSkin(accent), [accent])
  React.useEffect(() => {
    const update = () => setSystemDark(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [media])
  React.useLayoutEffect(() => {
    const root = document.documentElement
    root.toggleAttribute('data-ds-dark-theme', dark)
    root.toggleAttribute('data-dss-hud-lite', lite)
  }, [dark, lite])
  // 颜色只来自解析器的成功结果。提示由消费页面显示，控件不创建全局通知。
  const paint = theme.ok ? whalePaint(theme.material, dark ? 'dark' : 'light') : ''
  return (
    <>
      <style>{`@media (forced-colors: none) { :root { ${paint} } }`}</style>
      <section id="switch" aria-labelledby="switch-name">
        <div>
          <h2 id="switch-name">开关</h2>
          <code>WhaleSwitch</code>
        </div>
        <WhaleSwitch label="减少动态" hint="开启后，下拉菜单直接显示或收起。" checked={lite} onChange={(event) => setLite(event.currentTarget.checked)} />
      </section>
      <section id="select" aria-labelledby="select-name">
        <div>
          <h2 id="select-name">下拉选择器</h2>
          <code>WhaleSelect</code>
        </div>
        <div className="select-row">
          <label htmlFor="scheme">页面配色</label>
          <WhaleSelect id="scheme" aria-label="页面配色" animated={!lite} value={scheme} options={schemeOptions} onValueChange={setScheme} />
        </div>
      </section>
      <section id="color-picker" aria-labelledby="color-name">
        <div>
          <h2 id="color-name">颜色选择器</h2>
          <code>WhaleColorPicker</code>
        </div>
        <div>
          <WhaleColorPicker
            value={accent}
            customValue={custom}
            presets={exploreWhalePalette}
            dark={dark}
            onPreset={(color) => {
              setMessage('')
              setAccent(color)
            }}
            onCustom={(color) => {
              setMessage('')
              setCustom(color)
              setAccent(color)
              return true
            }}
            onInvalid={setMessage}
          />
          {message && (
            <div className="advice" role="status">
              {message}
              <button type="button" onClick={() => setMessage('')}>
                关闭
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  )
}

createRoot(document.querySelector('main')!).render(<FormSamples />)
