/** DSH 通用样式词元分组，供组件库与皮肤统一定位并覆盖基础外观。 */
export type FoundationCategory = 'palette' | 'typography' | 'geometry' | 'spacing'

export interface FoundationTokenSpec {
  readonly token: string
  readonly label: string
  readonly role: string
  readonly fallback: string
  readonly category: FoundationCategory
}

/** 记录 DSH 通用样式（语义色、字阶、圆角阴影、间距尺度），皮肤可直接据此覆盖全局词元。 */
export const dshFoundationTokens: readonly FoundationTokenSpec[] = [
  // 语义配色与表面层级
  { token: '--base', label: '主画布底色', role: '页面与窗口最底层背景', fallback: '#ffffff / #0d0e10', category: 'palette' },
  { token: '--layer-1', label: '一层表面', role: '侧栏、主卡片与容器面板', fallback: '#ffffff / #1b1c20', category: 'palette' },
  { token: '--layer-2', label: '二层表面', role: '嵌套画布、输入底与代码块', fallback: '#f5f6f8 / #23252a', category: 'palette' },
  { token: '--primary', label: '主文本色', role: '标题、正文与强强调文字', fallback: '#14161a / #f3f4f6', category: 'palette' },
  { token: '--secondary', label: '次文本色', role: '说明、副标题与次要图标', fallback: '#60646c / #a1a7b3', category: 'palette' },
  { token: '--tertiary', label: '弱文本色', role: '占位符、禁用与辅助元信息', fallback: '#8b909a / #717682', category: 'palette' },
  { token: '--edge-1', label: '一级分割线', role: '弱分割与内层容器描边', fallback: 'rgba(20,22,26,0.08)', category: 'palette' },
  { token: '--edge-2', label: '二级边框', role: '卡片、输入框与按钮常规描边', fallback: 'rgba(20,22,26,0.14)', category: 'palette' },
  { token: '--brand', label: '品牌强调色', role: '主操作、激活态与重点指示', fallback: '#4c6afc', category: 'palette' },
  { token: '--error', label: '错误状态色', role: '校验失败与危险操作警示', fallback: '#dc2626 / #f87171', category: 'palette' },

  // 字体与排印
  { token: '--ds-font-sans', label: '无衬线正文字体', role: '全局 UI 文本与标签', fallback: 'system-ui, sans-serif', category: 'typography' },
  { token: '--ds-font-mono', label: '等宽字体', role: '代码、路径、终端与 Token 值', fallback: 'ui-monospace, monospace', category: 'typography' },
  { token: '--dsh-content-font-size-secondary', label: '辅助信息字号', role: '工具行、提示与次级标签', fallback: '13px', category: 'typography' },

  // 圆角与阴影层级
  { token: '--dsw-radius-xs', label: '极小圆角', role: '徽标、角标与小标签', fallback: '4px', category: 'geometry' },
  { token: '--dsw-radius-sm', label: '小圆角', role: '开关轨道、紧凑按钮与列表项', fallback: '6px', category: 'geometry' },
  { token: '--dsw-radius-md', label: '中圆角', role: '输入框、标准按钮与分段控件', fallback: '8px', category: 'geometry' },
  { token: '--dsw-radius-lg', label: '大圆角', role: '卡片、代码块与弹出菜单', fallback: '12px', category: 'geometry' },
  { token: '--dsw-radius-xl', label: '超大圆角', role: '模态弹窗与大型容器', fallback: '16px', category: 'geometry' },
  { token: '--dsw-elevation-panel', label: '浮层阴影', role: '菜单、悬停卡与模态框投影', fallback: '0 8px 24px rgb(0 0 0 / 12%)', category: 'geometry' },

  // 间距与控件尺度
  { token: '--dsh-control-height', label: '标准控件高度', role: '按钮、输入框与下拉触发框统一高度', fallback: '32px', category: 'spacing' },
  { token: '--dsh-control-height-sm', label: '紧凑控件高度', role: '顶栏小按钮与紧凑分段控件', fallback: '28px', category: 'spacing' },
  { token: '--dsh-form-label-width', label: '表单标签列宽', role: '同页表单左侧标签对齐列宽', fallback: '6.5rem', category: 'spacing' },
  { token: '--dsh-form-field-width', label: '表单控件标准宽', role: '同页输入与选择框统一宽度', fallback: '16rem', category: 'spacing' }
] as const
