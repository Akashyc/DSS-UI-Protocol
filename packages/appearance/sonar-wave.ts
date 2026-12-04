/** 背景圆波的逻辑像素轮廓：高斯波前、仅向内的余辉与合成增益。 */
export const SONAR_WAVE = { front: 4.5, trail: 28, trailLevel: 0.25, opacity: 0.42 } as const

export interface SonarWave {
  x: number
  y: number
  radius: number
  fade: number
}

/** Offset 为当前像素到波前的有符号距离，负值表示已扫过。 */
export function sonarWaveLevel(offset: number, fade: number) {
  const front = offset / SONAR_WAVE.front
  const trail = offset <= 0 ? fade * SONAR_WAVE.trailLevel * Math.exp(offset / SONAR_WAVE.trail) : 0
  return fade * fade * Math.exp(-front * front) + trail
}
