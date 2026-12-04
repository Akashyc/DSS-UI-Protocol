/** 沿用旧操作终端的纸质海图与深海底色，供本地与全局适配共用。 */
export const sonarChartSurfaces = {
  light: 'linear-gradient(180deg, #f5f7fa 0%, #e8edf4 60%, #dce4ee 100%)',
  dark: 'radial-gradient(ellipse at 30% 0%, rgba(40, 90, 150, 0.22), transparent 60%), linear-gradient(180deg, #0c1d33 0%, #07101f 55%, #03070f 100%)'
} as const
