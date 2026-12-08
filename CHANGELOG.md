# 更新日志

本文件记录 `DSS-UI-Protocol`（公共部位契约、可选 Motion 动效包及示例皮肤「探索鲸影」）的版本变更。

## 1.1.2（2026-12-08）

### 修复

- 图片灯箱不再套用弹层材质：`modal.plane` 绑定去掉灯箱图片选择器，灯箱外观交回宿主原生，不再叠鲸影弹层的底与边。
- 原生图鉴删除 `image-lightbox` 标本里对应的 `modal.plane` 样本，避免继续把灯箱当作弹层展示。

## 1.1.1（2026-12-07）

### 优化

- 全局统一 5px 鲸影细滚动条，移除对话区常亮特例，平时隐藏、仅在滚动与悬停/按住轨道时显示。
- 提升「探索鲸影」过程树一级节点（24px）与子调用嵌套层级缩进。

### 修复

- 补全 `host.material.tokens` 中的 `--dss-whale-host-success`、`--dss-whale-host-warning`、`--dss-whale-host-idle` 状态色投影，修复状态指示点等成功/警告/空闲取色缺失。
- 收紧 `shell.frame-wide` 上下边距，协调 Windows 标题栏 `shell.caption-band` 底色，并消除 Windows 标题栏模式下左侧栏双层角标叠影。
- 修复 `button.frame`、`action.button` 与 `switch.face` 文案垂直居中对齐。

## 1.1.0（2026-12-06）

### 新增

- 提供可选 `motion/` 动效包（`motion/react.js`、`motion/dom.js`），并在「探索鲸影」接入宿主弹出菜单、React 面板进出及侧栏局部反馈。

### 优化

- 侧栏开合（`data-animating`）与拖拽调宽（`data-dragging`）期间跳过 `ResizeObserver` 逐帧回流，拖拽期间临时放平左右侧栏与输入区 3D 变换，并暂停过程树 CSS Anchor Positioning 与全视口叠加层重绘。
- 移除 `material.elevation` 的 `:where(*)` 全树通配绑定，仅保留 `:scope` 继承。
- 关闭 `:scope` 全局正文 `text-shadow`。
- 主对话滚动区 `[data-conversation-scroll]` 移出 `mountWhaleScrollbars` 的 JS 监听热路径，改由 CSS 保持滚动条可见。
- `pnpm run build` 发出的 `dist/protocol/**/*.js` 默认启用 `esbuild` 压缩，保留 `.d.ts` 类型声明与内联许可头。

### 修复

- 恢复 Windows 自定义标题栏下左栏按钮的原生定位。
- 收窄鲸影面板透视，校正过程树与滚动口。
- 恢复过程树与工具运行顶部 `dss-whale-tool-run` 扫光动画，并补全 `--dsw-alias-label-shimmer` 投影。

## 1.0.0（2026-12-06）

- 发布首个正式版本：包含 DSH 公共部位契约、冻结原生图鉴基线、Agent 控件索引及示例皮肤「探索鲸影」（组件库与独立 DSH 插件）。
