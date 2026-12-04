/** 只投递明确允许在本页显示的昵称、头像；不是画像、账户或角色卡接口。 */
export type SoulIdentityCard = Readonly<{ name?: string; avatarDataUrl?: string }>

/** 单次完整替换。userMessageKeys 是该会话中已确认由本人发出的消息键，不含他人的共享消息。 */
export type SoulIdentitySnapshot = Readonly<{
  user?: SoulIdentityCard
  conversation?: Readonly<{
    sessionId: string
    userMessageKeys?: readonly string[]
    speakers?: readonly Readonly<{ turn: number; identity: SoulIdentityCard }>[]
  }>
}>

/** 消费方只能拿到一个具体落点的显示字段，没有枚举会话、导出画像或编辑来源的操作。 */
export type SoulIdentitySeat =
  | { place: 'account' }
  | { place: 'user' | 'steering'; sessionId: string; messageKey: string }
  | { place: 'assistant'; sessionId: string; turn: number }

export type SoulIdentityLookup = (seat: SoulIdentitySeat) => SoulIdentityCard | undefined

const publication = Symbol.for('dss.soul.identity.presentation.v1')
const changed = 'dss:soul-identity-presentation-changed:v1'
type Scope = EventTarget & { [publication]?: Readonly<{ owner: symbol; lookup: SoulIdentityLookup }> }

/** 只允许本地内嵌位图；不接受站内路径、重定向、blob URL、SVG 或其它可加载资源。 */
function rasterUrl(value: unknown): string | undefined {
  if (typeof value !== 'string' || value.length > 2_800_000) return
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/u.exec(value)
  if (!match || match[0] !== value || match[2].length < 16 || match[2].length % 4 !== 0) return
  const header = atob(match[2].slice(0, 16))
  if (match[1] === 'png' && header.startsWith('\x89PNG\r\n\x1a\n')) return value
  if (match[1] === 'jpeg' && header.startsWith('\xff\xd8\xff')) return value
  if (match[1] === 'webp' && header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') return value
}

function displayCard(card?: SoulIdentityCard): SoulIdentityCard | undefined {
  const raw = typeof card?.name === 'string' ? card.name.trim() : ''
  const name = raw && raw.length <= 256 && !/[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(raw) ? raw : undefined
  const avatarDataUrl = rasterUrl(card?.avatarDataUrl)
  return name || avatarDataUrl ? Object.freeze({ name, avatarDataUrl }) : undefined
}

function projection(snapshot: SoulIdentitySnapshot | null): SoulIdentityLookup | undefined {
  const user = displayCard(snapshot?.user)
  const chat = snapshot?.conversation
  const sessionId = typeof chat?.sessionId === 'string' && chat.sessionId.trim() ? chat.sessionId : undefined
  const own = new Set<string>(
    sessionId && user && Array.isArray(chat?.userMessageKeys) ? chat.userMessageKeys.filter((key) => typeof key === 'string' && key !== '') : []
  )
  const speakers = new Map<number, SoulIdentityCard | undefined>()
  if (sessionId && Array.isArray(chat?.speakers)) {
    for (const item of chat.speakers) {
      if (!item || !Number.isSafeInteger(item.turn) || item.turn < 0) continue
      // 同轮收到两份署名是歧义，不取最后一份充当真相。
      speakers.set(item.turn, speakers.has(item.turn) ? undefined : displayCard(item.identity))
    }
  }
  if (!user && !Array.from(speakers.values()).some(Boolean)) return
  return (seat) => {
    if (seat.place === 'account') return user
    if (!sessionId || seat.sessionId !== sessionId) return
    if (seat.place === 'assistant') return speakers.get(seat.turn)
    if (seat.place === 'user' || seat.place === 'steering') return own.has(seat.messageKey) ? user : undefined
  }
}

/** 撤销句柄只带所有者标记；被替换的旧句柄不再持有显示数据，也不会撤销新发布。 */
function release(scope: Scope, owner: symbol): () => void {
  return () => {
    if (scope[publication]?.owner !== owner) return
    delete scope[publication]
    scope.dispatchEvent(new Event(changed))
  }
}

/** Soul Core 在自己的客户页调用 publishSoulIdentity(document, snapshot)；再调用即完整替换，null 清空，卸载时调用最近的返回函数。 不依赖两个 Bundle 共享模块实例。只在显式传入的同一目标上暂存单点查询函数，无载荷的变更事件不传播到其它页面。 */
export function publishSoulIdentity(scope: Scope, snapshot: SoulIdentitySnapshot | null): () => void {
  const lookup = projection(snapshot)
  if (!lookup) {
    const current = scope[publication]
    if (current) release(scope, current.owner)()
    return () => {}
  }
  const owner = Symbol()
  Object.defineProperty(scope, publication, { configurable: true, value: Object.freeze({ owner, lookup }) })
  scope.dispatchEvent(new Event(changed))
  return release(scope, owner)
}

/** 订阅本页显示来源，立即交付当前查询函数或 undefined；清空与替换同步生效。 */
export function followSoulIdentity(scope: Scope, listener: (lookup?: SoulIdentityLookup) => void): () => void {
  const refresh = () => {
    const owner = scope[publication]?.owner
    listener(
      owner
        ? (seat) => {
            const current = scope[publication]
            return current?.owner === owner ? current.lookup(seat) : undefined
          }
        : undefined
    )
  }
  scope.addEventListener(changed, refresh)
  try {
    refresh()
  } catch (error) {
    scope.removeEventListener(changed, refresh)
    throw error
  }
  return () => scope.removeEventListener(changed, refresh)
}
