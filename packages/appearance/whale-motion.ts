/** GPU/浏览器进行材质绘制；正式宿主与离线部件共用关键帧。Lite 不给部件挂动效。 */
export const whaleMotion = `
@media (prefers-reduced-motion: no-preference) and (forced-colors: none) {
  @keyframes dss-whale-page-line { from { background-size:0% 1px } to { background-size:100% 1px } }
  @keyframes dss-whale-brand-sway { 0%,16%,100% { transform:rotate(0) } 5% { transform:rotate(-3.5deg) } 11% { transform:rotate(2.5deg) } }
  @keyframes dss-whale-session-flash { from { background-color:color-mix(in srgb,var(--dss-whale-accent) 16%,transparent) } to { background-color:rgb(255 255 255 / .10) } }
  @keyframes dss-whale-send-ripple { from { opacity:.55; transform:scale(.25) } to { opacity:0; transform:scale(1.7) } }
  @keyframes dss-whale-cursor { 0%,49% { opacity:1 } 50%,100% { opacity:0 } }
  @keyframes dss-whale-stream { from { background-position:-60% 0 } to { background-position:160% 0 } }
  @keyframes dss-whale-tool-run { from { background-position:-40% 0 } to { background-position:140% 0 } }
  @keyframes dss-whale-draw { from { transform:scaleX(0); opacity:.2 } to { transform:scaleX(1); opacity:1 } }
  @keyframes dss-whale-content-in { from { opacity:0; translate:14px 0 } to { opacity:1; translate:0 0 } }
}`
