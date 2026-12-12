# DSS·UI协议与皮肤库

本仓面向 DeepSeek Harness（DSH）皮肤作者，提供公共部位契约、离线对照图鉴和随仓皮肤「探索鲸影」。作者可以编译皮肤组件库，或打包供 DSH 用户安装的独立插件。宿主原生控件保留自己的行为。自有页面还可直接复用本仓的 React 表单控件，数据和保存由消费方管理。

| 要做什么                    | 作者或用户的入口                                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 浏览默认 DSH 外观           | 直接打开[冻结原生图鉴](native/gallery/index.html)；生成仓内对照版用 `pnpm run preview:native`                           |
| 对照探索鲸影                | `pnpm run preview` 生成原生、鲸影两套图鉴，再打开 `dist/preview/native/index.html` 和 `dist/preview/whale/index.html`   |
| 试用通用控件和比较按钮      | 在鲸影图鉴进入[通用控件](dist/preview/whale/controls.html)或[按钮样片](dist/preview/whale/buttons.html)，后者仅供评审。 |
| 在别的插件仓查 DSH 控件接入 | `pnpm run reference` 生成可单独复制的索引                                                                               |
| 制作或复用皮肤组件库        | [设计皮肤](#设计并生成新的皮肤组件)，再[构建](#构建皮肤组件库)和[接入页面](#使用皮肤组件库)                             |
| 交付或安装独立皮肤          | 作者[构建 DSH 皮肤插件](#构建-dsh-皮肤插件)；用户安装作者提供的 Bundle，不需要编译环境                                  |
| 查看版本变更                | 阅读[更新日志](CHANGELOG.md)（当前版本 `1.1.2`）                                                                        |

## 项目结构

```text
packages/ui/                 公共部位契约、颜色工具与样式渲染函数
packages/motion/             可选的 DOM 与 React 动效入口
packages/skins/<skin-id>/    各皮肤的样式库及按需提供的图鉴、DSH 适配和插件入口
native/                      冻结的 DSH-UIUX 基线、派生标本及插件接入证据
scripts/                     编译样式库、生成图鉴和索引、打包插件
design/                     按作品组织的皮肤设计规范与覆盖清单
```

皮肤可以依赖公共协议；[构建器](scripts/build-protocol.ts)拒绝所选皮肤导入其他皮肤的实现。皮肤目录和其中的清单直接参与发现，无须另建中央清单或 npm 命令。

## 术语

- **原生基线与图鉴**：基线是固定上游提交的组件清单、词元、样例页面等资料。原生图鉴用离线 HTML 和 CSS 展示基线外观，不是宿主运行时。
- **Agent 索引**：可单独复制的 JSON 组件目录，区分已有插件源码接入证据和仅供查阅的条目；不是模块导出表。
- **皮肤与设计规范**：皮肤决定外观；设计规范记录该作品的视觉、排版、状态与交互反馈约定，不是运行产物。
- **皮肤组件库与图鉴**：组件库提供词元、部位绑定、样式生成函数和独立的 React 控件入口；皮肤图鉴将它们应用到同版基线标本，与原生图鉴对照。
- **DSH 皮肤插件**：独立 Bundle，包含客户端接入代码和皮肤实现。用户安装并启用插件，不需另装组件库或手动注入 CSS。

## 准备环境

使用 Node.js 24 和[项目清单](package.json)锁定的 pnpm，在协议仓根目录执行：

```sh
pnpm install --frozen-lockfile
```

只写 CSS 或自行动效的皮肤安装以上基础依赖即可。选择共享 Motion（含探索鲸影）时，再在协议仓运行 `pnpm --dir packages/motion install --frozen-lockfile`；已有完整 pnpm store 可追加 `--offline`。可选项目独立锁定依赖，插件使用宿主提供的 React 和 ReactDOM。离线试用页由本仓的 React 18 和 ReactDOM 18 开发依赖独立打包。

下列命令均从协议仓根目录运行。编译和生成图鉴不需要同级 DSH-UIUX、DSH 源码或文档仓。

## 更新 DSH 原生基线

[来源记录](native/source.json)将上游固定为 [liuke101/dsh-UIUX](https://github.com/liuke101/dsh-UIUX) 的一个提交。`dshSourceDate` 是源码快照日期；`dshVersion` 目前为 `null`，不能据日期推定 DSH 发行版。`preview:native` 不下载上游，也不更新冻结基线。

1. **固定来源。** 更新时记录完整提交 SHA 和快照日期，用同一提交的页面、资源和数据替换[图鉴快照](native/gallery/)与[基线数据](native/data/)。保留上游许可证及署名；有发行版依据才填 `dshVersion`。
2. **更新派生数据。** 核对[插件接入证据](native/plugin-components.json)的模块、导出、实际使用的 Props 和代码位置。执行下列命令，从词元数据生成公共词元表，并重新生成索引与两套图鉴：

   ```sh
   node scripts/generate-tokens.ts
   pnpm run reference
   pnpm run preview
   pnpm run check
   ```

3. **对照变化。** 核对组件、部位、词元和状态的增删。[原生图鉴](scripts/build-native-preview.ts)和[皮肤图鉴](scripts/build-skin-preview.ts)共用[基线准备](scripts/preview/prepare-gallery.ts)，检查来源提交格式及快照日期与组件清单是否一致，复制页面、资源、来源和上游许可证。两种图鉴的 `product.html` 都应用[输入栏与会话标本的布局修正](scripts/preview/specimen-page.ts)。

## 使用 DSH 原生组件图鉴目录

- **浏览外观**：运行 `pnpm run preview:native`，用浏览器打开 `dist/preview/native/index.html`。按左侧目录查看组件、索引和设计变量；卡片展示的信息以该卡为准，静态标本不演示真实宿主操作。
- **给 Agent 接入控件**：运行 `pnpm run reference`，把 `dist/reference/dsh-native-components.json` 复制到插件仓的开发资料目录，并在该仓 `AGENTS.md` 指明位置。无需把索引或图鉴打入插件。
- **读懂接入证据**：`plugin-use-evidence` 表示已有插件源码使用过该导出；按条目 `host` 中的 Client 工厂 `require`、`dsh.client.external` 和 `usedProps` 接入，不按 Node 包导入。`guarded: true` 的导出需先判存在；`reference-only` 不能据此导入。`props: []` 表示未整理 Props，不表示组件不接受 Props。

## 设计并生成新的皮肤组件

没有从设计稿自动生成皮肤代码的命令。独立设计时写明关键假设；互动共创时先确认会改变方案的选择。设计稿应说明视觉标准（明暗、语义色、字体、尺寸）、排版与窄窗布局、组件部位与变体、展示数据、页面与控件状态，以及键盘、返焦和减少动态时的反馈。可参考[探索鲸影设计规范](design/探索鲸影/探索鲸影设计规范.md)，不必沿用其视觉风格。

1. **列出部位和状态。** 按「组件 → 部位 → 变体 → 状态」对照原生标本，包括嵌套用点；换肤不替换控件自身的语义和操作。
2. **创建皮肤目录。** 在 `packages/skins/<skin-id>/` 放入 `skin.json`，例如 `{"id":"my-skin","name":"我的皮肤"}`。`id` 必须与目录同名，`name` 不能为空白。ID 以小写字母开头，短横线只能分隔非空的小写字母或数字段，并排除 Windows 保留设备名；完整校验见[清单解析器](scripts/skin-target.ts)。从 `index.ts` 导出供页面使用的实现，静态资源可放入 `assets/`。公共协议的类型、`defineSkin` 与 `renderSurfaceRules` 从[公共入口](packages/ui/index.ts)导出。
3. **生成图鉴。** 在 `preview.ts` 命名导出 `createPreview({ compiledSkinDirectory })`；传入值是编译后皮肤目录的 `URL`。返回 `renderPage(name, html)` 和可选的 `finish(output)`，工厂和两个回调均支持异步；详见[图鉴接口](scripts/preview/gallery-types.ts)与[鲸影示例](packages/skins/explore-whale/preview.ts)。输出目录默认取皮肤 ID，可用 `skin.json` 的 `previewDirectory` 改名，不能用 `native` 或与其他皮肤冲突。鲸影配置为 `whale`。
4. **对照效果。** 基线图鉴既有基础控件，也有会话、停靠区、设置等宿主产品标本。鲸影图鉴另有明确标注的静态补充标本，不计入冻结样例。运行 `pnpm run preview:whale` 后，`dist/preview/whale/coverage.json` 按卡记录冻结样例数、命中样式的样例数和例外原因；它不统计每个可见部位是否渲染正确，也不是宿主兼容率。按[组件覆盖清单](design/探索鲸影/探索鲸影组件覆盖清单.md)定位要看的部位与状态。

## 构建皮肤组件库

```sh
pnpm run build explore-whale         # 编译选中皮肤、公共协议及该皮肤可选的 DSH 适配入口
pnpm run preview:skin explore-whale  # 编译选中皮肤并生成其离线图鉴
pnpm run preview:native              # 只生成原生图鉴
```

不传 ID 时默认构建探索鲸影。`dist/protocol/` 是带类型声明和许可的本地 ESM 组件库。每次构建重建公共 `ui/` 和所选 `skins/<skin-id>/`，保留其他皮肤，不自动写入消费仓。消费方同步时整份替换所用目录，保留根 `package.json` 和 `LICENSE`，使用 Motion 时还要携带下面列出的完整动效目录。

DSH 原生与皮肤图鉴只由本仓生成。消费方用自己的页面和组件建立示例，直接引用本地组件库，独立管理业务配置、操作通知和挂载生命周期。图鉴 HTML、样例脚本与覆盖统计留在 `dist/preview/`。

### 可选 Motion

基础协议只描述动作，不导入引擎或 React。皮肤可以省略 `actions`，也可以单独声明 `feedback`、`panel`、`layout`。每项必填 `from`、`to`、`durationMs`，进入曲线 `ease` 可选。退出可独立指定 `exit`、`exitDurationMs` 与 `exitEase`，省略时分别沿用 `from`、`durationMs` 和 `ease`。两条曲线接受相同的具名缓动或四个三次贝塞尔控制点数值。静态皮肤只复制前述目录及根 `LICENSE`，不需要 `motion/`。

选择 Motion 的皮肤源码从 `../../motion/react.ts` 或 `../../motion/dom.ts` 引入，路径随文件层级调整。构建器按实际导入决定是否生成动效目录；可选的 `react.tsx` 独立入口可供页面使用而不让皮肤主入口依赖 React。也可单独执行 `pnpm run build:motion`。复制到消费仓时应保留 `ui/`、**完整** `motion/`（包括共享分块、声明及 `THIRD-PARTY-NOTICES.txt`），保持相对路径。客户端构建将 React、ReactDOM 及其子路径设为 external；自行将库打进插件时，也须将第三方许可随插件交付。独立插件打包命令按实际导入自动附带许可。

- `motion/react.js` 导出 `motion`、`AnimatePresence`、`useIsPresent`、`useMotionValue` 和 `actionProps(action, reduced)`。把 `AnimatePresence` 放在条件节点外，对 `motion.section` 等展开 `actionProps`。预设时长为毫秒，转换器内部换算为秒。减少动态时传 `true`，直接采用目标态。播放中切换偏好时，可用组件持有的 Motion 值调用 `jump` 结束插值，见[鲸影面板](packages/skins/explore-whale/react.tsx)。
- `motion/dom.js` 导出原生 `animate` 和 `bindAction(element)`。绑定的 `play(target, action, reduced)` 从当前值转至目标。`playPhase(action, 'enter' | 'exit', reduced)` 按阶段选择目标、时长和曲线。销毁或换肤调用 `dispose()`，撤销绑定及它改过的内联样式。
- 探索鲸影的[动效与系统例外](design/探索鲸影/探索鲸影设计规范.md#6-动效与系统例外)列出自有装饰层和宿主原生节点的控制边界。独立装饰层的样式随 `whaleMotionRules` 导出，由消费方按部位绑定。
- `pnpm run test:motion` 用临时工程验证纯 CSS 库与插件，以及只复制产物和 React 的双入口消费者；`dist/motion-metafile.json` 可检查分块来源，不是消费附件。

## 使用皮肤组件库

公共契约、部位渲染和颜色工具（`accentText`、`contrast`）从 `ui/index.js` 读取。探索鲸影的控件部位类型 `WhaleControlPart`、实底材质渲染 `renderWhaleSolidSurfaces` 和菜单间距 `selectionMenuGapPx` 由 `skins/explore-whale/index.js` 提供。需要指定实底色时，消费方在自身根节点设置 `--dss-whale-surface-base`，默认取系统 `Canvas`。

鲸影的 [`controls.js`](packages/skins/explore-whale/controls.ts) 供 React 18 页面直接引用，路径为 `skins/explore-whale/controls.js`。它与 `menu.js` 均不加载面板动效。只需浮层时从 `menu.js` 取 `WhaleMenuSurface`，由调用方提供键盘操作与选项。需要面板动效时可从 `react.js` 统一引入控件、菜单和面板。DSH 适配由 `dsh/index.js` 单独提供。

| 控件                                                                       | 页面负责                                                                                                                       | 组件负责                                                                      |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| [WhaleSwitch](packages/skins/explore-whale/controls/switch.tsx)            | 传入 `label`、`checked`、`onChange`，按需附加提示与禁用状态。                                                                  | 关联说明和可访问名称，直接使用原生勾选状态。                                  |
| [WhaleSelect](packages/skins/explore-whale/controls/select.tsx)            | 提供标签、`value`、`options` 和 `onValueChange`，轻量时传 `animated={false}`。可通过 `onMenuOpen` 处理页面滚动。               | 展开与收起、方向键选择、跳过禁用项、外部点击判断与返焦。                      |
| [WhaleColorPicker](packages/skins/explore-whale/controls/color-picker.tsx) | 提供 `value`、`customValue`、`presets` 和 `dark`。预设走 `onPreset`，自定义值走 `onCustom`，接受后返回 `true` 或对应 Promise。 | 保留草稿、转换 HEX 和 RGB、处理键盘与拖动、计算对比度。首个有效预设用于重置。 |

控件页在自己的样式作用域内引入 `whaleControlLayout`，叠加下方的按钮、输入框、开关样式和 `renderWhaleFormStyles(scopes)`，再用 `whalePaint` 应用强调色。可参考[试用页样式](packages/skins/explore-whale/preview/sample-pages.ts)及[受控值示例](packages/skins/explore-whale/preview/form-samples.tsx)。在 [基础控件](dist/preview/whale/primitives.html#g-controls) 可分别进入试用页和按钮评审页。这两个独立页面不计入原生标本统计。

- **插件自有界面**从 `skins/<skin-id>/index.js` 引入实现，公共契约从 `ui/index.js` 引入；编译入口旁提供 `.d.ts`。以[鲸影的公开导出](packages/skins/explore-whale/index.ts)为例：`createExploreWhaleSkin()` 成功后提供 `skin` 和 `material`；`whalePaint(material, mode)` 返回对应明暗的 CSS 变量声明。`whaleButtonProps(variant, size)` 返回可展开到真实按钮的属性对象；`whaleInputProps`、`whaleSwitchProps` 的值是要绑定到对应元素的**属性名**，不是可以整体展开的 React props。
- **挂载样式**：`renderWhaleButtonStyles(scopes)`、`renderWhaleInputStyles(skin, scopes)` 和 `renderWhaleSwitchStyles(skin, scopes)` 返回 CSS 字符串，不自行挂载。`scopes` 必填 `base`、`light`、`dark`、`lite` 选择器，可另给 `motion`。图鉴把 CSS 放进标本的 Shadow Root，使用 `:host`；普通页面应换成自己容器的选择器。输入框、开关有直接匹配部位属性的基础规则，把 `<style>` 放在普通容器内并不能隔离它们。需要严格隔离时使用独立 Shadow Root；消费方负责主题切换、事件、禁用语义和停用时清理样式。
- **DSH 原生控件**来自有接入证据的宿主 Client 模块。需要为整个宿主窗口换肤时，使用皮肤可选的 `skins/<skin-id>/dsh/index.js`，而不是把窗口级样式贴进插件自有面板。[鲸影的 DSH 适配入口](packages/skins/explore-whale/dsh/index.ts)单独导出公开词元投影、窗口样式、外壳几何和滚动条接入函数。版本化映射里的私有选择器不是 DSH 的公共 API。

## 构建 DSH 皮肤插件

**作者**在皮肤目录提供 `plugin.ts`，默认导出 DSH Client 工厂，再执行：

```sh
pnpm run build:plugin explore-whale
```

[鲸影插件](packages/skins/explore-whale/plugin.ts)通过主题服务覆写公开词元，在宿主窗口挂载样式、跟随明暗变化，并登记停用时的清理。[打包器](scripts/build-skin-plugin.ts)直接打包 `plugin.ts`，不要求先运行组件库构建；输出 `dist/plugins/<skin-id>/`，包含 Host/Client 入口、包清单、Cordis 补丁、图标、中英文元数据，以及该皮肤可选的 `assets/`。

**用户**在 DSH 添加本地 Bundle 时选择整个产物目录，不是单个 `client.js`；安装后启用。作者要归档鲸影 Bundle，可执行 `npm pack ./dist/plugins/explore-whale --offline --ignore-scripts`。打包完成只说明文件已生成，不能据此宣称所有目标宿主通过测试。

## 许可证与第三方标注

本项目原创部分采用 [MIT 许可证](LICENSE)，版权署名为 `Yuu (Akashyc) and DSS-UI-Protocol contributors`。构建时会将该许可证复制到 `dist/protocol/LICENSE` 和所选插件的 `dist/plugins/<skin-id>/LICENSE`；复制组件库或分发插件时保留该文件。

冻结基线来自 DSH-UIUX，其[来源与提交](native/source.json)及[上游 MIT 许可证](native/DSH-UIUX-LICENSE)单独保留；`LiuKe` 是上游版权署名，不是本项目原创部分的署名。其他素材、字体、标识等权利仍归各自权利人；皮肤作者添加或分发素材时，应按其各自条款附上来源、版权与许可标注，不能以项目 MIT 许可证替代。
