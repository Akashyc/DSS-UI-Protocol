import type { SurfaceBindings } from '../component-surfaces.ts'
import type { SkinValues } from '../style-contract.ts'

// 普通按钮的装饰与专属绘制共用同一组危险操作和组合按钮排除条件。
export const exclusions = [
  'CustomServers.dangerButton',
  'CustomServers.danger',
  'TaskManagerPage.deleteButton',
  'WorkspaceBrowser.deleteAction',
  'PluginManagerPage.dangerButton',
  'PluginManagerPage.danger',
  'ModelsSection.dangerButton',
  'ApprovalPanel.reject',
  'PluginManagerPage.addGroup'
]

const missing = '\0'

/** 不让缺失的排除条件放宽命中范围。并列的正向分支可以独立保留。 */
function prune(selector: string) {
  if (!selector.includes(missing)) return selector
  let index = 0
  function list(positive: boolean): string {
    const branches: string[] = []
    let branch = ''
    let failed = false
    while (index <= selector.length) {
      const char = selector[index++]
      if (!char || char === ',' || char === ')') {
        if (!branch.includes(missing)) branches.push(branch)
        else failed = true
        if (char !== ',') break
        branch = ''
      } else if (char === '(') {
        const clean = list(positive && /:(?:is|where|has)$/u.test(branch))
        branch += clean ? `(${clean})` : missing
      } else {
        branch += char
        if (char === '\\') branch += selector[index++]
        if (char === '"' || char === "'") {
          while (index < selector.length) {
            const quoted = selector[index++]
            branch += quoted
            if (quoted === '\\') branch += selector[index++]
            else if (quoted === char) break
          }
        }
      }
    }
    return failed && !positive ? '' : branches.join(',')
  }
  return list(true)
}

/** 绘制阶段只读已核实的部位。挂载阶段才能访问控件，返回值用于换肤和停用。 */
export type SkinDrawing = {
  render: (targets: DrawingTargets) => { css: string; mount?: (body: HTMLElement) => () => void }
  colors?: (values: SkinValues) => string
}

export type DrawingTargets = ReturnType<typeof drawingTargets>
export function drawingTargets(resolve: (id: string) => string | undefined, token: (name: string) => boolean) {
  function part(...ids: string[]) {
    const selectors = ids.map((id) => (id === 'Button.button' && !exclusions.every((key) => resolve(key)) ? missing : (resolve(id) ?? missing)))
    return selectors.length > 1 ? `:is(${selectors.join(',')})` : (selectors[0] ?? missing)
  }
  function bindings(table: SurfaceBindings): SurfaceBindings {
    const result: Record<string, string> = {}
    for (const [name, template] of Object.entries(table)) {
      const selector = prune(template)
      if (selector) result[name] = selector
    }
    return result
  }
  return { part, bindings, selector: prune, token }
}

export type DrawingNeeds = { parts: string[]; tokens: string[] }

/** 同一份绘制声明用于双栏和宿主。只要有一个有效部位就可局部恢复。 */
export function mountDrawing(drawing: SkinDrawing, needs: DrawingNeeds, resolve: (id: string) => string | undefined, token: (name: string) => boolean) {
  const parts = new Map(needs.parts.map((id) => [id, resolve(id)]))
  const tokens = new Set(needs.tokens.filter(token))
  if (!Array.from(parts.values()).some((value) => value && value !== ':not(*)')) return
  const { css, mount } = drawing.render(
    drawingTargets(
      (id) => parts.get(id),
      (name) => tokens.has(name)
    )
  )
  const { document } = globalThis
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  try {
    const stop = mount?.(document.body)
    return () => {
      style.remove()
      stop?.()
    }
  } catch (error) {
    style.remove()
    throw error
  }
}
