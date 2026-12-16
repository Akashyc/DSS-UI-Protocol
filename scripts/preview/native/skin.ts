import { primaryButtonBindings, renderSurfaceRules, type SurfaceRule } from '../../../packages/ui/index.ts'

import connectors from '@deepseek-ai/dsh-client-ui-connectors/src/client/CustomServers.module.css'
import plugins from '@deepseek-ai/dsh-client-ui-plugin-manager/src/client/PluginManagerPage.module.css'
import button from '@deepseek-ai/dsh-client-ui-primitives/src/client/Button.module.css'
import modal from '@deepseek-ai/dsh-client-ui-primitives/src/client/Modal.module.css'
import models from '@deepseek-ai/dsh-client-ui-settings-models/src/client/ModelsSection.module.css'

/** 与控件共用本次编译的 CSS Modules，弹窗通过 Portal 挂在同一文档下。 */
export function installSkin(rules: readonly SurfaceRule[]) {
  const { document } = globalThis
  const bindings = primaryButtonBindings({
    button: button.button,
    primary: button.primary,
    editorActions: models.editorActions,
    primaryButton: models.primaryButton,
    connectorDanger: connectors.dangerButton,
    pluginDanger: plugins.dangerButton,
    modalFooter: modal.footer
  })
  const style = document.createElement('style')
  style.textContent = renderSurfaceRules(rules, bindings, {
    base: 'body',
    light: 'body:not([data-ds-dark-theme])',
    dark: 'body[data-ds-dark-theme]',
    lite: 'body'
  })
  document.head.append(style)
  return () => style.remove()
}
