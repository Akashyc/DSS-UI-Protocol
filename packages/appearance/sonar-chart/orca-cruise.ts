const travelSeconds = 42
const cycleSeconds = 60

export const orcaLanes = [
  { delay: 0, center: 0.25, direction: 1 },
  { delay: 17, center: 0.5, direction: -1 },
  { delay: 34, center: 0.75, direction: 1 }
] as const

type OrcaLane = (typeof orcaLanes)[number]

/** 背景专用巡游。只依赖画布时钟，重建和暂停不会重置航次。 */
export function sampleOrcaCruise(lane: OrcaLane, seconds: number, width: number, height: number) {
  const elapsed = seconds - lane.delay
  if (elapsed <= 0 || width <= 0 || height <= 0) return null
  const segment = elapsed % cycleSeconds
  const alpha = Math.min(1, segment / 4, (travelSeconds - segment) / 4)
  if (alpha <= 0) return null
  const dir = Math.floor(elapsed / cycleSeconds) % 2 === 0 ? lane.direction : -lane.direction
  const progress = segment / travelSeconds
  const edge = Math.min(100, width * 0.12)
  const x = progress * (width + 2 * edge) - edge
  const drift = progress * Math.PI * 3
  return {
    x: dir > 0 ? x : width - x,
    y: height * lane.center + Math.sin(drift) * Math.min(height * 0.027, 14),
    rotation: Math.cos(drift) * 0.03 * dir,
    alpha,
    dir
  }
}
