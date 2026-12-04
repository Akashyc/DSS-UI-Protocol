import type { LegacyPortraitOptions } from '../legacy-portrait-options.js'

export type BootPreviewState = 'unavailable' | 'reduced-motion' | 'preparing' | 'busy' | 'ready' | 'playing'
export type BootPreviewResult = 'ended' | 'failed' | 'cancelled' | Exclude<BootPreviewState, 'ready' | 'playing'>
export type BootPreviewOptions = Omit<LegacyPortraitOptions, 'frequency'>

type Playback = 'automatic' | 'preview'
type PreviewEndpoint = Readonly<{
  state: () => BootPreviewState
  play: (options: BootPreviewOptions, signal: AbortSignal) => Promise<BootPreviewResult>
}>

const publication = Symbol.for('dss.boot-preview.endpoint.v1')
const playback = Symbol.for('dss.boot-preview.playback.v1')
const changed = 'dss:boot-preview-changed:v1'
type Scope = Document & { [publication]?: PreviewEndpoint; [playback]?: Readonly<{ kind: Playback }> }

export function announceBootPreview(scope: Document): void {
  scope.dispatchEvent(new Event(changed))
}

/** 只在本页发布能力；两个独立 Client Bundle 不需要共享模块实例，也不广播文案。 */
export function publishBootPreview(scope: Scope, endpoint: PreviewEndpoint): () => void {
  Object.defineProperty(scope, publication, { configurable: true, value: endpoint })
  announceBootPreview(scope)
  return () => {
    if (scope[publication] !== endpoint) return
    delete scope[publication]
    announceBootPreview(scope)
  }
}

export function followBootPreview(scope: Scope, onState: (state: BootPreviewState) => void): () => void {
  const refresh = () => onState(scope[publication]?.state() ?? 'unavailable')
  scope.addEventListener(changed, refresh)
  refresh()
  return () => scope.removeEventListener(changed, refresh)
}

export async function requestBootPreview(scope: Scope, options: BootPreviewOptions, signal: AbortSignal): Promise<BootPreviewResult> {
  return scope[publication]?.play(options, signal) ?? 'unavailable'
}

export function currentBootPlayback(scope: Scope): Playback | undefined {
  return scope[playback]?.kind
}

/** 线稿开始读之前即可占用；归还时只撤下本次句柄，不影响后来接手的播放。 */
export function acquireBootPlayback(scope: Scope, kind: Playback): (() => void) | undefined {
  if (scope[playback]) return
  const lease = { kind }
  Object.defineProperty(scope, playback, { configurable: true, value: lease })
  announceBootPreview(scope)
  return () => {
    if (scope[playback] !== lease) return
    delete scope[playback]
    announceBootPreview(scope)
  }
}
