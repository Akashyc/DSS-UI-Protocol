import { parseAppearancePreferences } from '../preferences.js'
import { DSS_DATA_ROOT_PATH } from './appearance-wire.js'
import type { DssAppearanceRequest, DssAppearanceResponse } from './appearance-wire.js'

export type { AppearancePreferences } from '../preferences.js'
export type { DssAppearanceRequest, DssAppearanceResponse } from './appearance-wire.js'

/** 同一文档的无载荷失效提示；接收方只能据此重新读取，不能据此确认保存。 */
export const DSS_APPEARANCE_PREFERENCES_INVALIDATED = 'dss-soul-system:appearance-preferences-invalidated'

function decodeReply(value: unknown): DssAppearanceResponse | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 2 || !Object.hasOwn(value, 'ok')) return
  const reply = value as Record<string, unknown>
  if (reply.ok === true && Object.hasOwn(reply, 'preferences')) {
    const parsed = parseAppearancePreferences(reply.preferences)
    if (parsed.ok) return parsed
  }
  if (reply.ok === false && Object.hasOwn(reply, 'reason')) {
    const { reason } = reply
    if (reason === 'invalid' || reason === 'unsupported-version' || reason === 'unavailable' || reason === 'save-unconfirmed') {
      return { ok: false, reason }
    }
  }
}

/** 外观请求沿用 Host 同源协议；无法验证回包时不推断已派发的写入是否完成。 */
export async function postAppearance(request: DssAppearanceRequest, signal: AbortSignal): Promise<DssAppearanceResponse | undefined> {
  try {
    const response = await fetch(DSS_DATA_ROOT_PATH, {
      method: 'POST',
      mode: 'same-origin',
      credentials: 'same-origin',
      redirect: 'error',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      signal
    })
    if (response.status === 200) return decodeReply(await response.json())
  } catch {
    // 连接中断、取消或无效响应都不能说明已派发的写入是否完成。
  }
}

/** 只读取主 Host 已确认数据根的偏好，不查询目录或发失效通知。 */
export function readAppearancePreferences(signal: AbortSignal): Promise<DssAppearanceResponse | undefined> {
  return postAppearance({ action: 'appearance-read' }, signal)
}
