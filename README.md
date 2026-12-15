# DSS·UI协议与皮肤库

为 DeepSeek Harness（DSH）制作皮肤，在离线图鉴里对照原生外观，再把结果交给其他插件使用，或构建成可安装的 DSH 皮肤插件。

**当前版本 `1.2.1`** · [更新日志](CHANGELOG.md) · [浮层背景](#浮层背景) · [从 1.1.x 升级](#从-11x-升级)

随仓皮肤「探索鲸影」采用细描边和角钉。切换会话或停靠页签时，顶线跟随选中项，快速切回时可以中途折返。会话面板浮在消息上方时，使用与设置窗口相同的背景，避免聊天文字透到「环境」和「子智能体」下方。停靠后，面板恢复页面底色。

| 我想做什么                 | 从这里开始                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| DSH 升级后更新全部皮肤     | [一键更新](#一键更新)，运行 `pnpm run baseline:update`                                                    |
| 对照原生与鲸影外观         | [准备环境并生成图鉴](#准备环境)，按同名卡片比较明暗和交互状态                                             |
| 查某个控件的接入方式       | [原生组件图鉴与 Agent 索引](#使用-dsh-原生组件图鉴目录)                                                   |
| 设计新皮肤或过渡动画       | [设计皮肤](#设计并生成新的皮肤组件) · [皮肤过渡动画制作指南](design/皮肤过渡动画制作指南.md)              |
| 查鲸影的视觉规则和实测范围 | [设计规范](design/探索鲸影/探索鲸影设计规范.md) · [组件覆盖清单](design/探索鲸影/探索鲸影组件覆盖清单.md) |
| 在自己的插件里使用皮肤     | [构建组件库](#构建皮肤组件库) · [接入页面与宿主](#使用皮肤组件库)                                         |
| 单独安装探索鲸影           | [构建并安装 DSH 皮肤插件](#构建-dsh-皮肤插件)                                                             |

本版 GitHub Release 提供源码，未附加预编译插件。已有构建好的 Bundle 时，直接在 DSH 中选择整个插件目录即可。

## 项目结构

```text
packages/ui/                 公共部位契约、颜色工具与样式渲染函数
packages/motion/             可选的 DOM 与 React 动效入口
packages/skins/<skin-id>/    各皮肤的样式库及按需提供的图鉴、DSH 适配和插件入口
native/                      冻结的 DSH-UIUX 基线、派生标本及插件接入证据
scripts/                     编译样式库、生成图鉴和索引、打包插件
design/                      通用动效指南、各皮肤的设计规范与组件覆盖清单
```

皮肤可以依赖公共协议。[构建器](scripts/build-protocol.ts)按目录和清单发现皮肤，拒绝所选皮肤导入其他皮肤的实现。新增皮肤无需维护中央清单或单独添加构建命令。

## 术语

- **原生基线与图鉴**保留固定上游提交的组件清单、设计变量和样例。可以离线看样式，宿主中的键盘行为和实际挂载需另行核对。
- **Agent 索引**是一份可单独复制的 JSON 组件目录。每个条目注明是否已有插件源码使用该导出。仅供查阅的条目不能直接导入。
- **皮肤组件库**提供配色、控件各部位的样式和动效绑定。控件行为由宿主或使用皮肤的插件实现。表单排版、通知、数据和设置保存归各自产品。
- **皮肤图鉴**把皮肤应用到同版原生标本，并可补充可操作的示例。每款皮肤的设计规范记录视觉和交互约定。
- **DSH 皮肤插件**是独立 Bundle，包含客户端接入代码和皮肤实现。安装后启用即可，无需另装组件库或手动注入 CSS。

## 准备环境

使用 Node.js 24 和[项目清单](package.json)指定的 pnpm 12.22.0。在协议仓根目录运行以下命令即可预览探索鲸影。无需同级 DSH 源码、文档仓或在线账号。

```sh
pnpm install --frozen-lockfile
pnpm --dir packages/motion install --frozen-lockfile
pnpm run preview
```

用浏览器打开 `dist/preview/native/index.html` 和 `dist/preview/whale/index.html`。两套图鉴使用相同的原生标本。鲸影图鉴中的「交互补充」使用模拟数据，操作仅在当前页面生效。

| 在鲸影图鉴中打开                          | 可以试什么                                                    |
| ----------------------------------------- | ------------------------------------------------------------- |
| `primitives.html`、`buttons.html`         | 看正式按钮的清晰描边，用 Tab 比较键盘焦点，再对照三种候选样式 |
| `product-shell.html`、`product-dock.html` | 快速来回切换会话和页签，观察顶线折返、分栏切换与关闭键焦点    |
| `product.html`                            | 触发并行工具，观察运行扫光和成功角钉                          |
| `product-panels.html`                     | 对照模型菜单、归档与删除确认框的明暗背景，用 Esc 逐级返回     |

查阅原始资料可直接打开[冻结图鉴](native/gallery/index.html)。要查看仓内组件、标本和主题变量的生成结果，安装根依赖后执行 `pnpm run preview:native`。只用 CSS 或自行实现动效的皮肤可以跳过 Motion 依赖安装。已有完整 pnpm 缓存时，安装命令可追加 `--offline`。

## 从 1.1.x 升级

- **复制组件库的插件**应重新[构建](#构建皮肤组件库)，整目录替换 `ui/`、所用的 `skins/<skin-id>/` 和依赖的 `motion/`，同时保留组件库根目录的 `package.json` 与许可文件。混用不同版本时，早期协议会拒绝带 `exitEase` 的动作声明。
- **保存自定义强调色的插件**需自行读取并保留用户偏好。鲸影入口已移除 `readExploreWhaleCustomAccent`。将当前生效的颜色字符串传给 `createExploreWhaleSkin(color)`，只需校验和规范化颜色时使用 `parseExploreWhaleAccent(color)`。切换预设时需保留的自定义色由插件另存。
- **直接引用内部源码的项目**需将 `packages/ui/notifications.tsx` 的通知逻辑放回自己的页面或服务。构建图鉴请使用 `pnpm run preview:native` 或 `pnpm run preview:skin <skin-id>`，避免依赖内部脚本文件名和已移除的 `native/specimens.json`。
- **独立插件作者**重新[构建 Bundle](#构建-dsh-皮肤插件)即可。版本取自本仓根 `package.json`，React 和 ReactDOM 由宿主提供。

## 更新 DSH 原生基线

### 一键更新

DSH 升级后，在装好依赖的协议仓根目录运行一次即可。

```sh
pnpm run baseline:update
```

[更新命令](scripts/baseline/update.ts)离线读取本机安装包，核验文件内容，按包复用解析结果，生成当前构建的原生基线并适配 `packages/skins/` 下全部皮肤。无需提前扫描、构建、运行 DSH 或逐条确认图鉴差异。命令不访问用户配置，不同步主仓，不安装或加载插件。

- **看结果**　控制台显示构建、重算与复用的包数、各款皮肤的部位变化和耗时。发生回退时，只撤下失去依据的样式和交互，其余继续更新。明细见 `dist/baseline/summary.md`。
- **仅预览**　运行 `pnpm run baseline:update --dry-run`。只在控制台显示结果，不创建输出目录或写入文件。
- **选择来源**　有多个安装位置时，指定安装目录、ASAR 或解包目录，例如 `pnpm run baseline:update --source "C:/Apps/DeepSeek Harness/resources/app.asar"`。可与 `--dry-run` 合用。
- **无变化或失败**　输入和产物都核对通过时跳过解析和写入。必要输入缺失或写入失败时，命令报告具体步骤并以非零状态退出。部分文件已写入时按相反顺序恢复。

交付目录为 `dist/baseline/`。`native.json` 是当前构建的基线，`skins.json` 提供各款皮肤的映射。`manifest.json` 最后写入，记录宿主构建指纹、解析与映射规则版本、各皮肤版本和文件摘要。`native-cache.json` 仅供本地解析提速。

构建侧用 [`readDelivery(root, fingerprint?)`](scripts/baseline/delivery.ts) 核对整组文件、解析与映射规则、皮肤版本。传入协议仓根目录 URL 时，以该批原生基线为准，也可以传入指定的构建指纹。`report.skins` 包含各皮肤的 `mapping` 和 `unavailable`。分步工具单独改动数据后，重新运行一键更新完成交付。图鉴和开发索引另按[冻结图鉴维护流程](#维护冻结图鉴)生成。

**要让窗口用上结果**，按用途[构建组件库](#构建皮肤组件库)或[打包独立插件](#构建-dsh-皮肤插件)。组件库需同步到消费仓并重新构建使用它的插件。部署对应包后重载窗口。只更新 `dist/baseline/` 不会改变已加载的页面。

### 识别本机宿主构建

在协议仓运行 `pnpm run baseline:scan`，从 Windows 的当前用户和系统程序目录查找 DeepSeek Harness。发现多个候选时会列出位置并停止。也可以直接指定安装目录、`resources/app.asar` 文件或包含 `package.json` 和 `dsh/` 的已解包应用根目录。

```sh
pnpm run baseline:scan --source "C:/Apps/DeepSeek Harness/resources/app.asar"
```

扫描只读宿主文件，不启动 DSH，不执行包内脚本，不访问用户配置。报告写入 `dist/baseline/scan.json`，不改 `native/`、图鉴、皮肤规则或主仓副本。

- `build` 记录版本、平台、架构、宿主协议、桌面构建提交及扫描指纹。指纹由实际读取的文件相对路径、大小和 SHA-256 生成，可区分同版本的不同构建。它不代表整份安装包的签名。
- `clientUi` 单列 `@deepseek-ai/dsh-client-ui-*`。`totals` 还包括随宿主提供、在 `src/` 下含 JSX、TSX 或 CSS 的其他 `@deepseek-ai/dsh-*` 包。`packages` 列出各包的源码目录、客户端入口和文件摘要。统计的是文件与入口，不能由此推算组件覆盖率。
- `status` 为 `incomplete` 时按 `issues` 处理缺失或不一致的文件。`matchesManifest` 为 `false` 的文件不计入可用文件数，`null` 表示只有实测摘要。未选定来源或无法读取安装包时，报告标为 `unavailable`。只有 `ok` 才返回退出码 0。

### 提取控件和样式

要直接从安装包生成该构建的原生基线，在协议仓运行 `node scripts/baseline/native.ts`，可用 `--source` 指定来源。一次读取后写入 `dist/baseline/native.json`。只需目标 DSH 安装文件，无需仓内图鉴、人工标本、插件接入记录或上次提取报告。内容相同不重写，来源核验失败则以非零状态退出，已有文件仍属于上次成功的构建。此入口只生成本地数据，不切换图鉴、皮肤或主仓副本。

命令会显示复用和重算的包数。每次都核验当前安装包的文件摘要，按包名、目录、入口、文件内容和提取规则复用 `dist/baseline/native-cache.json` 中的解析结果。仅版本号改变时刷新来源信息，移除的包退出清单。缓存缺失或损坏会自动重算，已有基线损坏时可从核验通过的包结果重新生成。构建与输出均未变化时跳过解析和写盘。缓存只在本地使用。

按 `packages[].name` 区分包。`components` 保存已识别的组件，`icons` 记录图标工厂导出和线宽，可切换紧凑图形的导出另记 `compactGlyph`。`unconfirmed` 单列未确认渲染实现的声明。`clientExports` 只记录客户端直接导出，不能据此开放插件调用。按同包完整的 `modules[].file` 和局部类名识别部位，`rules` 与 `compiledRules` 分别保留源码和编译规则的顺序及条件，缺失一侧为 `null`。只采用 `mapped` 的类名，`unknown`、`ambiguous` 和 `dynamic` 分别表示缺少对应、多重对应和运行时取值。

要用这份基线适配全部皮肤，运行 `node scripts/baseline/skins.ts`。命令从 `packages/skins/*/skin.json` 自动发现作品，把映射写入 `dist/baseline/skins.json`。每款皮肤的 `mapping` 包含构建指纹、皮肤 ID、规则版本、部位和可用的主题变量名。只有受影响的部位为 `null`，原因见同一项的 `unavailable`。输出相同不重写。分步命令只供开发核对，不单独更新交付清单。

[鲸影入口](packages/skins/explore-whale/dsh/index.ts)的 `getWhaleDelivery()` 只在页面的宿主摘要与随包目标一致时返回映射。用 `createWhaleHost(delivery.mapping, delivery.mappingVersion)` 取得同一组主题、样式和交互接口。图鉴单独使用标本选择器。

在协议仓运行 `node scripts/baseline/extract.ts`。这是开发阶段的独立入口，支持与扫描相同的 `--source`。它直接解析本次核对过摘要的字节，不需要预先运行扫描，也不执行宿主 JavaScript。结果保存在 `dist/baseline/extract.json`，不会替换已采用的基线。

在报告里查某个按钮时，先选定 `packages[].name`。例如 `@deepseek-ai/dsh-client-ui-primitives` 和上下文菜单包都有 `Button.tsx`，不能按文件名合并。

1. 查 `components` 的文件内导出、行号、属性、默认值和样式引用。`css[variant]` 这样的动态下标保留表达式，对照属性的 `values` 查看已知取值。外部继承及复杂类型记入 `unresolvedProps`。`clientExports` 只记录客户端入口的直接导出，插件接入仍查独立的使用证据。
2. 用引用的相对路径查 `modules`。`rules` 保留源码选择器、声明和媒体条件，`selectors` 列出客户端实际选择器。只有局部类名、编译器的 CSS 模块映射和同路径资源中的选择器唯一对应，`classes[].className` 才有值。缺少证据或出现歧义时保留 `candidates`，不猜测类名。选择器中的转义字符只在配对时解码。`@position-try` 作为定位声明保留，`compiled[].assetUrls` 记录分析选择器时跳过的动态素材地址数量。
3. 按规则中的变量名查 `theme.tokens`。`light`、`dark` 保留来源、原值和展开别名后的值，`compiled` 单列客户端的明暗值。平台、媒体及焦点等条件覆盖单列在 `theme.conditional`。这里没有应用皮肤，也不模拟浏览器计算或运行时设置。

`review` 表示已生成报告，仍有静态解析缺口，见 `issues`、未展开的属性和变量。`incomplete` 表示输入文件不完整或与清单不符，`unavailable` 表示本次提取中止，两者都返回非零退出码。`ok` 也只表示本次静态提取范围内没有待核项。

### 对照现用基线

在协议仓运行 `pnpm run baseline:diff`，也可以像扫描命令一样指定 `--source`。工具在一次读取中核对安装包、提取控件并与 `native/` 对照。无需预先生成报告、参考索引或预览页面。它只写 `dist/baseline/diff.md` 和 `dist/baseline/diff.json`，不修改已采用的基线、图鉴、皮肤或插件。

- 先看 `diff.md`。按钮和开关的类名对照采用探索鲸影的 Windows `0.2.2-rc.5` 映射，保留精确类和片段的区别。原生样式对照则使用仓内冻结图鉴，未给它指定发行版。组合按钮的主键、菜单键与单键分别列出，源码候选需在目标窗口复验。
- 在 `diff.json` 查 `components`。例如 `client/ui-primitives/Button` 由包目录和导出名确定。原文件和候选文件分别定位，卡片通过 `materials.cards` 关联到中文说明和具体标本。`reference` 从 `native/` 起算，`#` 后是 JSON 指针。多个同名候选保留各自位置，不能据此迁移说明。
- 按 `styles.previous` 或 `styles.current` 查 `modules`。模块由包和样式表名定位，部位再加局部类名。同名表无法唯一对应时保留歧义。`same-rules` 只说明可核对的选择器、条件和声明相同。两边都有确定的编译名并且规则一致时才能单列纯类名变化。`tokens` 比较默认明暗声明，客户端展开值另列。
- `plugin` 仅保留已有的插件调用证据、守卫和目标入口查询结果。`export-found` 表示找到该直接导出，不能证明该版本能按原参数调用。源码控件数、卡片数和标本数分开计算。

新增表示冻结清单中未收录。原文件或对应包缺失、导出仍在但渲染实现无法识别时，均留待核。只有证据能确认相应导出或局部类已消失时才列为移除，不能据此判断产品功能已下线。`review` 表示已输出差异或待核项，`incomplete` 与 `unavailable` 返回非零退出码。即使为 `ok` 也不自动采用候选。

### 核对皮肤覆盖

在协议仓运行 `pnpm run baseline:audit`，也可以指定 `--source`。命令只读本机 DSH 安装包、仓内冻结资料和已有图鉴，直接取探索鲸影的宿主绑定。无需先跑扫描或差异命令。只写 `dist/baseline/audit.md` 和 `dist/baseline/audit.json`，不执行宿主代码、不更新基线或皮肤。

1. 先看 `audit.md` 的目标构建、控件、部位和状态规则。自动化任务和插件页另列调用位置。控件只要有一个关联部位命中就会列入命中组，其他部位仍需逐项查看。
2. 在 `audit.json` 的 `skins[]` 中，按 `controls[].parts` 找 `parts[].id`，再用 `matches[].binding` 查 `bindings[].id`。同一分支的完整目标类和必要结构类都能唯一对应才记 `exact`。旧别名失配不抹掉其他分支的命中。祖先、兄弟、子项和排除项保留在原选择器中。片段匹配、纯结构条件和动态标记仍需人工核对。
3. `states` 保留源码选择器、媒体条件和行号，按目标上显式出现的状态对照。仅共用变量影响记为 `shared`，不会增加精确命中数。检查 `tokens` 时区分公开、窗口和局部赋值。`sampledRules` 只记录对应采样版本的公共颜色规则。
4. `candidate.mappings` 只提供当前构建指纹下有依据的部位和编译名。控件或样式表重名、枚举推断、结构或状态有变时不生成候选。候选不替换人工维护的条件和排除项。缺少直接绑定的部位保留宿主行为。
5. `gallery` 按冻结来源、卡片和标本核对 `dist/preview/` 已有的原生及皮肤清单。缺少记录或资料不符时注入总数为 `null`，可以另行生成图鉴。标本注入数不能推算实际生效数，`runtimeVerified` 始终为 `false`。

`review` 表示有差异或待核项。输入文件不完整时记 `incomplete`，读取中止时记 `unavailable`，两者均返回非零退出码。

### 维护冻结图鉴

需要连同原生标本、中文说明、控件属性、皮肤覆盖和开发索引一起核对时，运行 `pnpm run baseline:review --dry-run`。此命令可带 `--source`。演练会写入 `dist/baseline/candidate/` 及 `dist/baseline/update.md`、`update.json`，保留已采用的图鉴资料。候选目录下的 `diff.md`、`audit.md` 和 `dist/preview/` 可按需查阅，与日常交付清单分开。

- `review` 表示存在需人工核对的图鉴资料。跨包同名控件的标本归属、中文说明、交互例子和来源许可仍由作者确认。这些记录不影响日常皮肤更新。
- `ready` 表示候选满足采用条件。去掉 `--dry-run` 重新核对，通过后整组更新 `native/source.json`、`native/data/` 下的控件、词元与构建映射、`packages/ui/foundation-tokens.ts`、`dist/reference/dsh-native-components.json` 及两份图鉴。`updated` 和 `unchanged` 分别表示已采用和无变化。
- `incomplete`、`unavailable` 或 `failed` 表示本次核对中止，按本轮报告排查输入或生成问题。

[来源记录](native/source.json)保留 [liuke101/dsh-UIUX](https://github.com/liuke101/dsh-UIUX) 的固定提交和标本快照日期 `dshSourceDate`。尚未采用本机数据时 `dshVersion` 为 `null`，不能据日期推定 DSH 发行版。采用后由 `host` 另记安装包版本、构建提交和指纹。`preview:native` 只读取仓内资料。

1. **认清输入。** [基线数据](native/data/)提供组件清单、主题变量、中文说明和状态样例。[图鉴快照](native/gallery/)保留页面框架、分区顺序、局部样式表、静态资源与原始标本位置。生成时核对来源提交、源码快照日期及许可，无需本机 DSH、第三方仓库或上次生成的页面。
2. **更新派生数据。** 核对[插件接入证据](native/plugin-components.json)的模块、导出、实际使用的 Props 和代码位置。以下命令依次生成公共词元表、索引和两套图鉴，最后执行静态检查。

   ```sh
   node scripts/generate-tokens.ts
   pnpm run reference
   pnpm run preview
   pnpm run check
   ```

3. **生成并对照。** `pnpm run preview` 编译一次组件库，再由[共用生成器](scripts/preview/prepare-gallery.ts)组装九页原生图鉴。它从[中文资料](native/data/ENTRY-SCHEMA.md)重建六页标本，按清单重建首页和全量清单，按主题资料更新所有页面的变量和设计变量页。[原生图鉴](scripts/build-native-preview.ts)直接写入这批页面，[皮肤图鉴](scripts/build-skin-preview.ts)在同一批页面上叠加样式和演示。单独运行各自的命令也使用同一生成器。生成目录保留来源、许可和离线素材。[窄窗布局与离线图片适配](scripts/preview/specimen-page.ts)仅作用于生成页。

两份图鉴各自的 `specimens.json` 记录组件、卡片和标本。按 `cards[].id` 查页面、来源、成员和中文资料位置。每个标本保留当前序号、原始序号和资料指针，原卡片内同标题按出现顺序配对。标题改动或条目消失时，原位置列入 `unassigned` 待核。组件缺样例见 `missingComponents`，无可用样例的卡片见 `missingCards`。`exceptions` 分别标记内容或样式模板缺失、仅图像和未渲染，`issues` 记录组件关联问题。皮肤补例单列在 `supplements`，鲸影的样式注入数量另见 `coverage.json`。

资料中引用的 CSS 模块按路径和顺序匹配仓内样式模板。若组合缺失，生成器保留说明和缺项记录。采用新的样式时须同时提供相应模板和来源证据。生成图鉴不会采用 `baseline:diff` 的候选，也不会替换冻结原件。

设计变量页沿用 `tokens.json` 的分组资料。完整清单中没有分类且未在分组中列出的变量归入「未分类」，明暗值一同保留。这个展示分组只用于图鉴，不改公共词元表。

## 使用 DSH 原生组件图鉴目录

- **浏览外观。** 运行 `pnpm run preview:native`，用浏览器打开 `dist/preview/native/index.html`。按左侧目录查看组件、索引和设计变量。静态标本只展示外观。
- **给 Agent 提供控件索引。** 运行 `pnpm run reference`，把 `dist/reference/dsh-native-components.json` 复制到插件仓的开发资料目录，并在该仓 `AGENTS.md` 指明位置。无需把索引或图鉴打入插件。
- **读懂接入证据。** `plugin-use-evidence` 表示已有插件源码使用过该导出。按条目 `host` 中的 Client 工厂 `require`、`dsh.client.external` 和 `usedProps` 接入。`guarded: true` 的导出需先判断是否存在。`reference-only` 条目仅供查阅。`props: []` 表示尚未整理 Props。

## 设计并生成新的皮肤组件

先确定明暗配色、语义色、字体、尺寸和窄窗布局，再列出组件部位、变体、示例数据和交互状态。写明焦点如何进入、关闭后回到哪里、开启减少动态时保留哪些反馈。设计稿由作者实现为皮肤代码。可参考[探索鲸影设计规范](design/探索鲸影/探索鲸影设计规范.md)，不必沿用其视觉风格。

1. **列出部位和状态。** 按「组件 → 部位 → 变体 → 状态」对照原生标本，同时查看控件在其他组件中的嵌套状态。换肤保留控件自身的语义和操作。
2. **创建皮肤目录。** 在 `packages/skins/<skin-id>/` 放入 `skin.json`，例如 `{"id":"my-skin","name":"我的皮肤"}`。`id` 必须与目录同名，`name` 不能为空白。ID 以小写字母开头，短横线只能分隔非空的小写字母或数字段，并排除 Windows 保留设备名。完整校验见[清单解析器](scripts/skin-target.ts)。从 `index.ts` 导出供页面使用的实现，静态资源可放入 `assets/`。公共协议的类型、`defineSkin` 与 `renderSurfaceRules` 从[公共入口](packages/ui/index.ts)导出。
   有宿主适配目录时，按[鲸影部位声明](packages/skins/explore-whale/dsh/parts.json)提供 `dsh/parts.json`。`modules` 的每个别名对应包名和完整模块相对路径，`parts` 按局部类名保存[结构与状态摘要](scripts/baseline/part-signature.ts)。从已经确认的目标基线取包和模块，用 `createPartSignature(pkg, sheet)(local)` 生成摘要。只在核对过部位设计或宿主结构变化后更新声明。单纯编译名变化无需修改。`tokens` 列出用到的主题变量，`together` 列出必须一起使用的部位。无宿主适配的皮肤无需这些文件。

   [公共适配层](packages/ui/host-bindings.ts)通过 `createHostBindings(mapping, skinId)` 读取数据。用 `part('Button.button')` 组装选择器，再用 `bindings(table)` 生成样式绑定表、用 `selector(query)` 生成脚本查询，结果为空时跳过对应操作。排除条件失效时撤下对应分支。用 `token(name)` 判断能否投影皮肤自己的明暗值。生成数据不能提供选择器、脚本或任意样式。

3. **生成图鉴。** 在 `preview.ts` 命名导出 `createPreview({ compiledSkinDirectory, readNativePage })`。其中 `compiledSkinDirectory` 是编译后皮肤目录的 `URL`。可选的 `readNativePage(name)` 用于读取本轮生成的另一张原生页，页面不存在时返回 `undefined`。返回 `renderPage(name, html)` 和可选的 `finish(output)`，工厂和两个回调均支持异步。详见[图鉴接口](scripts/preview/gallery-types.ts)与[鲸影示例](packages/skins/explore-whale/preview.ts)。输出目录默认取皮肤 ID，可用 `skin.json` 的 `previewDirectory` 改名，不能用 `native` 或与其他皮肤冲突。鲸影配置为 `whale`。
4. **对照效果。** 按[组件覆盖清单](design/探索鲸影/探索鲸影组件覆盖清单.md)查部位与状态。以探索鲸影为例，`pnpm run preview:whale` 生成的 `dist/preview/whale/coverage.json` 记录 388 张原生卡片的 967 个样例。964 个样例注入了样式，另有 2 个图像样例和 1 个未渲染样例。补充标本与交互演示单列。统计反映样式注入范围，实际显示、操作和性能见[宿主实测与性能边界](design/探索鲸影/探索鲸影组件覆盖清单.md#宿主实测与性能边界)。

## 构建皮肤组件库

```sh
pnpm run build explore-whale         # 编译选中皮肤、公共协议及该皮肤可选的 DSH 适配入口
pnpm run preview:skin explore-whale  # 编译选中皮肤并生成其离线图鉴
pnpm run preview:native              # 只生成原生图鉴
```

不传 ID 时默认构建探索鲸影。`dist/protocol/` 是带类型声明和许可的本地 ESM 组件库。每次构建重建公共 `ui/` 和所选 `skins/<skin-id>/`，保留其他皮肤，不自动写入消费仓。消费方同步时整份替换所用目录，保留根 `package.json` 和 `LICENSE`，使用 Motion 时还要携带下面列出的完整动效目录。

[构建入口](scripts/baseline/bundle.ts)只嵌入所选皮肤的映射、版本与目标摘要。打包机有完整交付数据即可离线构建。首次从源码构建且没有交付数据时，组件库只提供本地样式与组件。已有数据残缺或过期时，正式构建会在替换产物前停止。离线图鉴可继续使用标本。

DSH 原生与皮肤图鉴只由本仓生成。消费方用自己的页面和组件建立示例，直接引用本地组件库，独立管理业务配置、操作通知和挂载生命周期。图鉴 HTML、样例脚本与覆盖统计留在 `dist/preview/`。

### 可选 Motion

基础协议只描述动作，不导入引擎或 React。皮肤可以省略 `actions`，也可以单独声明 `feedback`、`panel`、`layout`。每项必填 `from`、`to`、`durationMs`，进入曲线 `ease` 可选。退出可独立指定 `exit`、`exitDurationMs` 与 `exitEase`，省略时分别沿用 `from`、`durationMs` 和 `ease`。两条曲线接受相同的具名缓动或四个三次贝塞尔控制点数值。静态皮肤只复制前述目录及根 `LICENSE`，不需要 `motion/`。

选择 Motion 的皮肤源码从 `../../motion/react.ts` 或 `../../motion/dom.ts` 引入，路径随文件层级调整。构建器按实际导入决定是否生成动效目录。将 React 组件放入可选的 `react.tsx` 入口，可以让皮肤主入口保持独立。也可单独执行 `pnpm run build:motion`。复制到消费仓时应保留 `ui/`、**完整** `motion/`（包括共享分块、声明及 `THIRD-PARTY-NOTICES.txt`），保持相对路径。客户端构建将 React、ReactDOM 及其子路径设为 external。自行将库打进插件时，也须将第三方许可随插件交付。独立插件打包命令按实际导入自动附带许可。

- `motion/react.js` 导出 `motion`、`AnimatePresence`、`useIsPresent`、`useMotionValue` 和 `actionProps(action, reduced)`。把 `AnimatePresence` 放在条件节点外，对 `motion.section` 等展开 `actionProps`。预设时长为毫秒，转换器内部换算为秒。减少动态时传 `true`，直接采用目标态。播放中切换偏好时，可用组件持有的 Motion 值调用 `jump` 结束插值，见[鲸影面板](packages/skins/explore-whale/react.tsx)。
- `motion/dom.js` 导出原生 `animate` 和 `bindAction(element)`。绑定的 `play(target, action, reduced)` 从当前值转至目标。`playPhase(action, 'enter' | 'exit', reduced)` 按阶段选择目标、时长和曲线。销毁或换肤调用 `dispose()`，撤销绑定及它改过的内联样式。
- 设计动效时先看[皮肤过渡动画制作指南](design/皮肤过渡动画制作指南.md)。探索鲸影的[动效与系统例外](design/探索鲸影/探索鲸影设计规范.md#6-动效与系统例外)列出自有装饰层和宿主原生节点的控制边界。独立装饰层的样式随 `whaleMotionRules` 导出，由使用方按部位绑定。
- `pnpm run test:motion` 覆盖动作声明、纯 CSS 皮肤、Motion 双入口和宿主监听的共享与释放。`dist/motion-metafile.json` 供作者检查分块来源，无需随库复制。

## 使用皮肤组件库

从 `dist/protocol/` 复制构建产物后，按用途选择入口。下表的路径都相对于组件库根目录。

| 入口                                                                            | 适合的场景                                                                        |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| [`ui/index.js`](packages/ui/index.ts)                                           | 定义皮肤、渲染部位规则，使用 `accentText` 和 `contrast` 处理文字颜色与对比度      |
| [`skins/explore-whale/index.js`](packages/skins/explore-whale/index.ts)         | 生成配色、按钮与字段样式，绑定选中线、侧栏、工具反馈和浮层动效                    |
| [`skins/explore-whale/menu.js`](packages/skins/explore-whale/menu.ts)           | 只需要 `WhaleMenuSurface` 的 React 页面，使用浏览器原生动效，无需加载 Motion 面板 |
| [`skins/explore-whale/react.js`](packages/skins/explore-whale/react.tsx)        | 需要 `WhalePanelPresence` 的 React 页面，也可从此处引入 `WhaleMenuSurface`        |
| [`skins/explore-whale/dsh/index.js`](packages/skins/explore-whale/dsh/index.ts) | 在 DSH 窗口接入主题、控件识别和宿主动效                                           |
| [`ui/dsh/host.js`](packages/ui/dsh/host.ts)                                     | 仅在桌面 Host 端调用 `publishHostBuild`，将清单摘要交给页面                       |

### 为自己的页面生成按钮样式

假设组件库位于当前文件旁的 `protocol/`。下面的 React 页面用同一组 CSS 切换明暗主题。页面负责挂载样式、传入模式和处理保存。多个按钮可以共享页面上的同一份样式。

```tsx
import { createExploreWhaleSkin, renderWhaleButtonStyles, whaleButtonProps, whalePaint } from './protocol/skins/explore-whale/index.js'

const result = createExploreWhaleSkin('#4c6afc')
if (!result.ok) throw new Error(result.error)

const base = '[data-skin="whale"]'
const scopes = { base, light: `${base}[data-mode="light"]`, dark: `${base}[data-mode="dark"]`, lite: `${base}[data-lite]` }
const css = [
  `${scopes.light} { ${whalePaint(result.material, 'light')} }`,
  `${scopes.dark} { ${whalePaint(result.material, 'dark')} }`,
  renderWhaleButtonStyles(scopes)
].join('\n')
const saveButton = whaleButtonProps('primary')

type PageProps = { mode: 'light' | 'dark'; lite: boolean; onSave: () => void }

export function SettingsActions({ mode, lite, onSave }: PageProps) {
  return (
    <div data-lite={lite ? '' : undefined} data-mode={mode} data-skin="whale">
      <style>{css}</style>
      <button type="button" {...saveButton} onClick={onSave}>
        保存
      </button>
    </div>
  )
}
```

`WhaleControlPart` 提供控件部位类型。自有菜单可用 `selectionMenuGapPx` 设置触发器与面板的距离。菜单选项、键盘导航和选值由调用方管理。

### 浮层背景

探索鲸影的菜单、确认框、悬浮详情和浮动工具栏沿用[设置窗口的配色与材质](design/探索鲸影/探索鲸影设计规范.md#2-配色与材质)。浅色底为 `#F6F7FA`，不透明度 96%。深色底为 `#0C0E14`，不透明度 90%。磨砂使用 `blur(12px) saturate(110%)`。文字和图标保持原有对比度。

- **只绘制一层背景。** 自有页面使用 `renderWhaleSurfaces` 时，将 `material.palette` 绑定到主题容器，将 `popover.plate` 绑定到实际遮挡正文的背板。菜单外壳只负责定位和投影。弹窗遮罩只负责压暗周围内容。
- **按环境切换实底。** DSH 使用 Windows 自定义标题栏、开启轻量模式、系统要求减少透明度或浏览器不支持背景模糊时，保留顶部高光并关闭磨砂。嵌在面板内部的子浮层也使用实底。强制配色由系统接管。
- **单独生成实底样式。** `renderWhaleSolidSurfaces` 为 `settings.panel`、`dialog.surface`、`popover.plate` 输出实底规则，作用域由 `scopes.lite` 指定。已绑定鲸影配色时沿用主题底色。独立使用时可通过 `--dss-whale-surface-base` 指定底色，省略时采用系统色 `Canvas`。

### 样式与交互的边界

- **控件属性。** `whaleButtonProps(variant, size)` 返回可展开的按钮属性。`whaleInputProps`、`whaleSwitchProps` 的值是绑定到对应元素的属性名，需逐个设置。
- **样式作用域。** `renderWhaleButtonStyles(scopes)`、`renderWhaleInputStyles(skin, scopes)` 和 `renderWhaleSwitchStyles(skin, scopes)` 返回 CSS 字符串。`scopes` 必填 `base`、`light`、`dark`、`lite` 选择器，可另给 `motion`。图鉴在 Shadow Root 中使用 `:host`。普通页面使用自己的容器选择器。输入框、开关有直接匹配部位属性的基础规则，需要严格隔离时使用独立 Shadow Root。
- **动效与状态。** 用 `bindWhaleSelection`、`bindWhaleSidebar`、`bindWhaleToolFeedback` 或 `bindWhaleOverlay` 驱动装饰。选中、禁用、焦点与调用结果由控件自身决定。停用时释放绑定，移除挂入的样式。
- **DSH 原生控件。** 参考[独立插件入口](packages/skins/explore-whale/plugin.ts)。在 `webserver/index-inject` 事件中调用 `publishHostBuild(table)`。页面取得有效映射后，使用同一实例的 `projectPublicTheme`、`exploreWhaleWindowStyles` 和 `installWhaleShellGeometry`，通过 `mountWhaleScheme` 同步明暗。弹窗、设置页和账户通知按需挂载样式。同一文档的同批入口共用监听。停用时释放自己的监听、样式与主题覆盖。

## 构建 DSH 皮肤插件

**作者**在皮肤目录提供 `plugin.ts`，默认导出 DSH Client 工厂。构建探索鲸影时使用以下命令。

```sh
pnpm run build:plugin explore-whale
```

有 `dsh/` 适配的皮肤需要完整的[一键更新结果](#一键更新)。无宿主适配的皮肤可直接打包。[打包器](scripts/build-skin-plugin.ts)从 `plugin.ts` 直接生成 `dist/plugins/<skin-id>/`，无需先构建组件库。产物包含 Host 与 Client 入口、包清单、Cordis 补丁、图标、中英文元数据、许可文件和皮肤可选的 `assets/`。

**用户**在 DSH 添加本地 Bundle 时，选择含有 `package.json` 和 `cordis.patch.yml` 的整个目录，例如 `dist/plugins/explore-whale/`。安装启用或更新后，重载窗口以便 Host 在页面初始化时提供构建摘要。无法核实目标时保留原生显示。停用[鲸影插件](packages/skins/explore-whale/plugin.ts)会撤销该插件的主题覆盖并释放窗口绑定。

**核对生效版本**　将窗口样式表上的 `data-dss-skin-build`、`data-dss-skin-mapping`、`data-dss-skin-version` 分别与 `dist/baseline/summary.md` 中的构建指纹、映射版本和皮肤版本核对。DSS 终端使用同名属性。宿主端只读取安装包的 `package.json`、`dsh/desktop-runtime.json`、`dsh/package.json`。核对依据是三份清单的内容摘要，运行时不逐一重算客户端文件。

需要归档已构建的鲸影 Bundle 时，在协议仓根目录运行 `npm pack ./dist/plugins/explore-whale --offline --ignore-scripts`。

## 许可证与第三方标注

本项目原创部分采用 [MIT 许可证](LICENSE)，版权署名为 `Yuu (Akashyc) and DSS-UI-Protocol contributors`。构建时会将该许可证复制到 `dist/protocol/LICENSE` 和所选插件的 `dist/plugins/<skin-id>/LICENSE`。复制组件库或分发插件时保留该文件。

冻结基线来自 DSH-UIUX，其[来源与提交](native/source.json)及[上游 MIT 许可证](native/DSH-UIUX-LICENSE)单独保留，上游版权署名为 `LiuKe`。其他素材、字体、标识等权利仍归各自权利人。添加或分发素材时，请按各自的许可条款附上来源和版权信息。
