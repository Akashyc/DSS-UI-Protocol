import { primaryButtonRules, renderSurfaceRules } from '../component-surfaces.ts'
import { primaryButtonBindings, type HostMapping } from '../host-bindings.ts'
import type { SkinDefinition } from '../style-contract.ts'

// 由 createPartSignature 核对组件结构和状态。编译类名始终从目标安装包取得。
function sheet(owner: string, name: string, parts: Record<string, string>) {
  return { package: `@deepseek-ai/dsh-client-ui-${owner}`, file: `src/client/${name}.module.css`, parts }
}

export const buttonModules = {
  Button: sheet('primitives', 'Button', { button: 'nqQvimeIDqhtphOWEfRoO_', primary: 'DEsOqufj-NmPZOZt-OH-x9' }),
  ModelsSection: sheet('settings-models', 'ModelsSection', { editorActions: 'zh06vTAxF0ynf_mOqcVYQM', primaryButton: 'zj1l1oQXvxhGe8F3Uq5CS8' }),
  CustomServers: sheet('connectors', 'CustomServers', { dangerButton: 'ZY5hm2w6WGjdjUK1z8rI0h' }),
  PluginManagerPage: sheet('plugin-manager', 'PluginManagerPage', { dangerButton: 'G3RnEqlsLLu6cjISJjGiDb' }),
  Modal: sheet('primitives', 'Modal', { footer: 'sZYdcL_cXMEiMWykOk4Am0' })
}

export const themeColors = { foreground: '--dsw-alias-label-primary', background: '--dsw-alias-bg-base' }
type Module = keyof typeof buttonModules
const scopes = { base: 'body', light: 'body:not([data-ds-dark-theme])', dark: 'body[data-ds-dark-theme]', lite: 'body' }

/** 两种实现分开准备。某张样式表未加载时，另一种实现仍可独立生效。 */
export function prepareButtonStyles(skin: SkinDefinition, mapping: HostMapping) {
  const rules = primaryButtonRules(skin)
  const { parts } = mapping
  const overrides: Record<string, { light: string; dark: string }> = {}
  const styles: { requires: Module[]; css: string }[] = []
  for (const key of ['foreground', 'background'] as const) {
    const light = skin.global?.light?.[key]
    const dark = skin.global?.dark?.[key]
    const token = themeColors[key]
    if (!mapping.tokens.includes(token)) continue
    if (light && dark) overrides[token] = { light, dark }
    else if (light || dark) {
      // 主题服务要求明暗成对。只声明一侧时，另一侧继续使用宿主配色。
      const rule = { part: token, when: light ? 'light' : 'dark', css: `${token}:${light || dark};` } as const
      styles.push({ requires: [], css: renderSurfaceRules([rule], { [token]: ':scope' }, scopes) })
    }
  }

  for (const owner of ['Button', 'ModelsSection'] as const) {
    const bindings = primaryButtonBindings({
      button: owner === 'Button' ? (parts['Button.button'] ?? '') : '',
      primary: parts['Button.primary'] ?? '',
      connectorDanger: parts['CustomServers.dangerButton'] ?? '',
      pluginDanger: parts['PluginManagerPage.dangerButton'] ?? '',
      editorActions: owner === 'ModelsSection' ? (parts['ModelsSection.editorActions'] ?? '') : '',
      primaryButton: parts['ModelsSection.primaryButton'] ?? '',
      modalFooter: parts['Modal.footer'] ?? ''
    })
    for (const part of Object.keys(bindings)) {
      const group = rules.filter((rule) => rule.part === part)
      if (!group.length) continue
      const requires: Module[] = [owner]
      if (owner === 'Button') requires.push('CustomServers', 'PluginManagerPage')
      if (part === 'button.surface:dialog.actions') requires.push('Modal')
      styles.push({ requires, css: renderSurfaceRules(group, bindings, scopes) })
    }
  }

  const sheets = [...new Set(styles.flatMap((style) => style.requires))].map((name) => {
    const ref = buttonModules[name]
    const classes = Object.keys(ref.parts).map((key) => ({ key, value: parts[`${name}.${key}`] }))
    return { name, owner: ref.package, file: ref.file, classes }
  })
  return { styles, sheets, overrides }
}
