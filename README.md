# DSS UI 协议与皮肤库

为 DeepSeek Harness（DSH）制作皮肤。一份定义可以生成双栏预览、独立插件和组件库。想直接换肤，安装「探索鲸影」即可。想自己做皮肤，可以从两份 JSON 文件开始。

**当前源码**　制作工具锁定 DSH `0.4.0-rc.1`（`ffc697bec91f`）。公共协议、探索鲸影和示例皮肤已分别对照 Windows x64 的 `0.4.0-rc.1` 与 `0.4.0-alpha.2` 安装包核对。为指定构建制作插件或组件库时，用 [`--source` 指定 DSH 来源](#指定-dsh-来源)。

**已发布的 2.0.0**　发行包锁定 DSH `0.4.0-alpha.1`（`30555dc7f7cc`）。探索鲸影已在该版本的 Windows x64 网页端验证，支持默认配置和自定义名称的配置。其他构建按[宿主匹配规则](#dsh-升级核对)逐项应用。详见[更新日志](CHANGELOG.md)。

| 使用场景     | 在 [GitHub Releases](https://github.com/Akashyc/DSS-UI-Protocol/releases) 中选择 | 下一步                                                                                                          |
| ------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 给 DSH 换肤  | `dsh-skin-explore-whale-2.0.0.zip`                                               | [安装探索鲸影](#安装探索鲸影)，无需 Node.js 或 pnpm                                                             |
| 自己制作皮肤 | `dss-ui-protocol-2.0.0.tgz`                                                      | [在独立项目中安装](#独立项目)，无需解压工具包                                                                   |
| 从源码构建   | 对应版本的源码                                                                   | [准备环境](#准备环境)，运行[双栏对照](#双栏对照)、[构建组件库](#构建皮肤组件库)或[构建插件](#构建-dsh-皮肤插件) |

请按版本名查找附件。若发行页尚未列出所需版本，可从对应源码构建。已有 1.x 作品请先看[迁移步骤](#从-1x-迁移)。

## 安装探索鲸影

1. 解压插件 ZIP，把 `dsh-skin-explore-whale` 放到准备长期保留的位置。打开该目录应能直接看到 `package.json` 和 `cordis.patch.yml`。复制目录的完整路径，例如 `C:\Plugins\dsh-skin-explore-whale`。
2. 在要使用的 DSH 配置中打开「插件 → 添加插件」，在「包名或地址」粘贴刚才复制的目录路径，点「安装」。核对来源并按提示确认，安装后检查「探索鲸影」已启用。桌面端与 `dsh web` 分别管理插件。
3. 进入「设置 → 探索鲸影」。选择七种预设色之一或输入自定义色，明暗跟随 DSH。选项自动保存，恢复默认会回到深海蓝和「轻微跟随」。停用插件可恢复原生界面。

**设置窗动效**　「轻微跟随」让窗面随指针小幅倾斜，「仅拖转」让窗面在拖动前保持静止，「仅动背景」让背景随指针移动。三种模式都可以按住设置窗的空白处拖转，松手回位。普通立体弹窗和风险确认窗也可拖转。开启系统「减少动态」后，透视和附加动效暂停。

**更新已有插件**　若 DSH 已链接到同一个本地目录，原地更新文件后重启对应的 `dsh web` 并刷新浏览器。若要换目录安装同一款皮肤，在「插件」中核对旧版来源，按宿主提示卸载旧版，再填写新目录路径安装。

**启用后没有变化**　先核对当前使用的 DSH 配置和插件目录，同一窗口建议只启用一款皮肤。宿主构建标识无法核实时，插件会保留原生外观，详见[生效范围](#构建-dsh-皮肤插件)。

## 项目结构

```text
packages/ui/                 公共部位契约、颜色工具与样式渲染函数
packages/motion/             可选的 DOM 与 React 动效入口
packages/skins/<skin-id>/    作品清单、皮肤定义及可选的设置控件、资源
scripts/preview/native/      官方组件源码解析与离线交互页面
scripts/                     生成三类产物，维护原生索引和升级报告
design/                      皮肤视觉规范与动效指南
```

皮肤可以依赖公共协议。[构建器](scripts/build-protocol.ts)按 ID 或项目目录读取选中作品。组件库拒绝导入其他皮肤的实现。新增皮肤无需维护中央清单或单独添加构建命令。

## 准备环境

使用 Node.js 24 和[项目清单](package.json)指定的 pnpm 12.22.0。在协议仓根目录运行以下命令。默认作品是 `my-skin`，预览无需安装 DSH 或准备同级源码仓。安装可选的 Motion 依赖后，还可构建鲸影的 React 组件库。

```sh
pnpm install --frozen-lockfile
pnpm run preview
pnpm run preview:whale
```

如果安装时报 `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`，请查看报错里列出的依赖和发布时间，等这些版本满足 [pnpm 的最短发布时长](https://pnpm.io/settings/dependency-resolution#minimumreleaseage)后重试。直接安装鲸影 ZIP 无需这一步。

只看原生组件时，在根目录安装依赖后运行 `pnpm run preview:native`，直接打开 `dist/preview/native/index.html`。页面内含官方组件、主题、字体和图标，可断网使用，无需启动 DSH。

页顶可切换明暗和四个目录。全局视觉展示配色、文字、图标与层次。基础控件按 10 类归并尺寸、变体和状态。特殊组件分 5 组展示 18 项。组合场景复用这些实例，提供 7 类交互示例。文件、发送、审批、录音、浏览和终端使用本地示例，不连接真实服务。

`pnpm run preview` 同时生成原生页和默认作品的双栏页。`pnpm run preview:whale` 只生成 `dist/preview/whale/index.html`。所有作品共用同一个双栏生成器，直接编译项目锁定的 DSH 官方包。预览、组件库和插件构建都无需先运行 `baseline:*`。

## 独立项目

使用 Node.js 24 和 pnpm 12.22.0。从发行页取得工具包，或在已安装依赖的协议仓根目录执行 `pnpm pack --pack-destination dist`。将 `dss-ui-protocol-2.0.0.tgz` 放在自己项目的上一级目录。尚未初始化的项目先运行 `pnpm init`。

工具包提供 `dss-ui` 命令和公共协议。示例皮肤、鲸影作品和设计文档保存在[源码仓库](https://github.com/Akashyc/DSS-UI-Protocol)，阅读工具包内的 README 时可到仓库查看文中的源码链接。

新项目可从[示例皮肤源码](https://github.com/Akashyc/DSS-UI-Protocol/tree/main/packages/skins/my-skin)复制 `skin.json` 和 `theme.json` 到项目根目录，也可直接用下面两份文件。这个例子只改输入卡获得焦点时的边框颜色。

`skin.json`

```json
{ "id": "my-skin", "name": "我的皮肤", "version": "1.0.0", "author": "Studio" }
```

`theme.json`

```json
{
  "rules": [{ "part": "composer.surface", "state": "focus", "light": { "border": "#00806f" }, "dark": { "border": "#55dbbf" } }]
}
```

使用 pnpm 12 新建独立项目时，在项目根目录的 `pnpm-workspace.yaml` 中加入以下配置，明确跳过 esbuild 的安装脚本，避免安装时出现 `ERR_PNPM_IGNORED_BUILDS`。已有工作区按原有依赖策略合并这一项，保留其他设置。

```yaml
allowBuilds:
  esbuild: false
```

在项目目录安装工具并生成双栏。打开 `dist/preview/my-skin/index.html`，切到「特殊组件 → 会话输入」，点击右侧输入框，检查聚焦边框。左栏保留原生样式。

```sh
pnpm add -D ../dss-ui-protocol-2.0.0.tgz
pnpm exec dss-ui preview:skin
```

按需要构建组件库或插件。插件打包需要本机安装可供核对的 DSH。

```sh
pnpm exec dss-ui build
pnpm exec dss-ui build:plugin
```

独立项目的目录名可以与作品 ID 不同。用 TypeScript 时，在项目 `package.json` 中设置 `"type": "module"`，在作品目录创建 `index.ts`，从 `dss-ui-protocol` 导入 `defineSkin` 和所需类型。构建器优先读取 `index.ts`。如需沿用 JSON 规则，请在入口文件中显式导入。使用 React 编写控件时，在作者项目安装与目标宿主主版本一致的 `react` 和 `@types/react` 作为开发依赖。DSH `0.4.0-rc.1` 使用 React 19。

| 产物     | 仓内命令                        | 版本记录                                                     |
| -------- | ------------------------------- | ------------------------------------------------------------ |
| 双栏对照 | `pnpm run preview:skin my-skin` | `dist/preview/my-skin/index.html` 的 `meta[name="dss-skin"]` |
| 组件库   | `pnpm run build my-skin`        | `dist/protocol/skins/my-skin/skin.json`                      |
| DSH 插件 | `pnpm run build:plugin my-skin` | `dist/plugins/my-skin/package.json` 的 `dss` 字段            |

独立项目默认在当前目录生成 `dist/`。指定其他目录时，仓内和独立命令均可使用 `--project ./作品目录` 代替 ID。三个产物共用 `skin.json` 的 ID 和版本，并记录工具版本与目标 DSH 构建。预览使用协议锁定的组件。没有安装 DSH 时，组件库可只生成本地组件，插件必须核对目标安装包。作品的 `assets/` 随插件和组件库交付，对照页内嵌所用的样式、字体和图标。

### 指定 DSH 来源

若同时找到 `app.asar` 和解包目录，先选定与目标宿主对应的一份。以下 PowerShell 示例使用 Windows 安装包。

```powershell
$dsh = Join-Path $env:LOCALAPPDATA 'Programs\DeepSeek Harness\resources\app.asar'
pnpm exec dss-ui build --source "$dsh"
pnpm exec dss-ui build:plugin --source "$dsh"
```

仓内同样支持 `pnpm run build explore-whale --source "$dsh"` 和 `pnpm run build:plugin explore-whale --source "$dsh"`。每次只指定一个本地安装目录、`app.asar` 或已解包的应用目录。指定后若目标缺失或不唯一，构建会停止。未指定时自动查找。仓内运行 `node --test` 的构建测试可先设置 `$env:DSH_TEST_SOURCE = $dsh`。

**实时对照**　运行 `pnpm run preview:skin my-skin --watch` 或 `pnpm exec dss-ui preview:skin --watch`，打开终端显示的本机地址。保存当前作品后页面自动刷新。按 `Ctrl+C` 停止监听。直接打开生成的 HTML 仍能独立使用。

## 从 1.x 迁移

1. 保留 `skin.json` 的 `id`，独立维护作品版本。把旧 `plugin.ts` 和 `preview.ts` 的外观定义收进 `index.ts`，或用 `theme.json` 表达标准规则。2.0 发现旧入口会列出文件路径并停止，迁移完成后移走这两个文件。
2. 把 `dsh/parts.json` 和手写选择器换成[公开部位](packages/ui/style-parts.ts)。主按钮用 `button.surface` 配合 `variant: 'primary'`，模型设置和普通提交共用基础规则。颜色计算可继续用 `resolveButtonColors`。旧的 `primaryButtonBindings`、`primaryButtonRules`、`createHostBindings` 和 `HostBindings` 已撤下。
3. 自定义材质和角钉交给[部位装饰](#部位装饰)，整窗或动态效果可用[专属绘制](#typescript-专属绘制)。设置交给 `settings` 和 `settingsView`。旧图鉴的演示内容无需移入作品。预览用真实原生组件，右栏试调只在本次页面生效。
4. 重新生成三类产物，查看 `dist/reports/<作品 ID>.md` 和双栏效果。在当前 DSH 验证后再发版。需要旧构建方式时，可继续使用[1.2.1 源码和历史发行](https://github.com/Akashyc/DSS-UI-Protocol/releases/tag/v1.2.1)。

复制组件库的插件应同步 `ui/`、所用 `skins/<skin-id>/` 和需要的完整 `motion/` 目录，保留根目录下的 `package.json` 与 `LICENSE`。旧鲸影 `dsh/index.js` 由生成的 `host.js` 接替。已有偏好由消费方继续读写，使用 `createExploreWhaleSkin(accent)` 传递所选颜色。

**无 React 的服务端**　鲸影的 `index.js` 会导出设置控件，需要 React。只校验颜色或读取色板时，从 `skins/explore-whale/explore-whale.js` 导入 `parseExploreWhaleAccent`、`exploreWhalePalette` 或 `createExploreWhaleSkin`。桌面端和 `dsh web` 的构建标识均使用 `ui/dsh/host.js`。

## 控件索引

- **给 Agent 提供控件索引。** 在协议仓运行 `pnpm run reference`，从当前 DSH 安装包提取组件、图标和客户端导出。把 `dist/reference/dsh-native-components.json` 复制到插件仓的开发资料目录，并在该仓 `AGENTS.md` 指明位置。无需把索引打入插件。
- **读懂接入证据。** `plugin-use-evidence` 表示项目有接入记录，且本次安装包能确认对应导出。按条目 `host` 中的 Client 工厂 `require`、`dsh.client.external` 和 `usedProps` 接入。`guarded: true` 的导出需先判断是否存在。`reference-only` 仅供查阅。`props: []` 不保证没有属性，未展开的类型见 `unresolvedProps`。

## 双栏对照

运行 `pnpm run preview:skin my-skin`，打开 `dist/preview/my-skin/index.html`。左栏显示 DSH 原生外观，右栏应用示例皮肤。两栏共用目录和明暗开关。

- 在「基础控件 → 操作」悬停右栏的「保存」和「提交」，核对同一条主按钮规则的效果。右栏顶部可临时试调底色，点「默认」恢复。试调不会改写皮肤文件。
- 在「基础控件 → 浮层」打开菜单或弹窗。两栏同步显示，在操作栏按 Esc 返回触发按钮。切换场景会清除当前示例的操作状态。
- 在「特殊组件 → 会话输入」键入文字，切换模型，再发送和停止。输入卡只画一层外框。下方文件和图片展示同一套上传进度颜色。预览只在页面内回显，不发送请求。

**查看探索鲸影**　运行 `pnpm run preview:whale` 并打开 `dist/preview/whale/index.html`。在「基础控件 → 导航」切换页签，在「浮层」对比水平菜单和可拖转弹窗，在「反馈」显示倾斜通知。「组合场景 → 风险确认弹窗」可对比两栏的留白和右栏窗体的侧面与投影。拖动窗内空白处即可旋转，正文仍可选中，菜单和遮罩保持水平。

### 编写部位规则

[示例皮肤](packages/skins/my-skin/)只需两份文件。[skin.json](packages/skins/my-skin/skin.json) 填写 `id`（仓内需与目录同名）、名称 `name`、版本 `version` 和作者 `author`。[theme.json](packages/skins/my-skin/theme.json) 演示完整规则。新皮肤可以只写需要改的部位，参见[输入卡示例](#独立项目)。

在[部位和状态表](packages/ui/style-parts.ts)查找 `part` 和 `state`。同类按钮用 `button.surface`，选择器用 `select.trigger`，命令候选和菜单选项共用 `menu.item`。组合场景复用这些部位。改完后重新运行预览命令即可，无需先构建组件库。

`light` 和 `dark` 可单独填写。常用属性有前景 `foreground`、底色 `background`、边线 `border`、装饰线 `decoration` 和像素圆角 `radius`。颜色使用十六进制。特定部位受[校验规则](packages/ui/style-contract.ts)限制，例如敏感文本遮罩只接受前景色。

同一属性依次从全局配色、控件、变体 `variant`、状态 `state` 和场景 `scene` 继承。省略表示继承，写 `false` 恢复该范围内的原生值。按钮、图标按钮和选择器触发器支持弹窗操作区 `dialog.actions`、输入卡 `composer` 和工具栏 `toolbar`。

需要用代码时，在同目录添加 `index.ts`，默认导出或具名导出 `skin`。工具只读取代码导出的最终定义。纯代码可以直接把规则写入 `defineSkin({ rules: [...] })`，也可以像下面这样保留配置，只在弹窗中取消浅色悬停底色。

```ts
import { defineSkin } from 'dss-ui-protocol'

import theme from './theme.json' with { type: 'json' }

export default defineSkin({
  ...theme,
  rules: [...theme.rules, { part: 'button.surface', variant: 'primary', state: 'hover', scene: 'dialog.actions', light: { background: false } }]
})
```

### 部位装饰

TypeScript 作者可给 `defineSkin` 传第二个参数。下面的样式只作用于主按钮边框，鼠标、键盘和点击区域继续由原按钮处理。

```ts
import { defineSkin } from 'dss-ui-protocol'

export const skin = defineSkin({ rules: [{ part: 'button.surface', light: { radius: 2 }, dark: { radius: 2 } }] }, [
  { part: 'button.surface', variant: 'primary', css: 'box-shadow:inset 0 0 0 1px currentColor' }
])
```

装饰可按 `variant`、`state`、`scene`、`when` 和 `media` 限定。`css` 只写部位内的声明，选择器和官方类名留给适配层。用 `pseudo: 'after'` 单画背板时，协议让伪元素脱离布局并穿透指针。占位文字、复选框、弹窗遮罩、回合标记和滚动条等部位已有伪元素或由浏览器绘制，不能再附加 `pseudo`。局部磨砂与斜面优先落在装饰背板上，避免改变原控件和内部浮层的定位、焦点和点击范围。参考[鲸影装饰](packages/skins/explore-whale/decorations.ts)。JSON 只接收标准规则。

### TypeScript 专属绘制

大部分作品只需规则和部位装饰。需要改写开关面板、让整窗内容随外框倾斜，或在宿主的选中项之间移动同一条线时，可给 `defineSkin` 传第三个参数。下面用语言选择器示范如何只在正确部位可用时绘制。

```ts
import { defineSkin } from 'dss-ui-protocol'

export const skin = defineSkin({ rules: [] }, [], {
  render(host) {
    const language = host.selector(host.part('LanguageRow.selector'))
    return { css: language ? `body ${language} { border-radius: 2px; }` : '' }
  }
})
```

- `render(host)` 在构建时执行一次依赖收集，预览和宿主会再次调用。保持纯函数，不在这里读取页面。用 `part` 向[官方部位表](packages/ui/dsh/modules.ts)声明依赖。每次执行都声明全部可能使用的部位，避免根据页面状态临时拼接部位名。
- 单条选择器经 `selector` 处理，批量使用 `bindings`。检查返回值再写样式或查询节点。失配时跳过该分支，缺失排除条件时放弃整条受影响的规则。向宿主变量写值前用 `host.token('--dsw-…')` 核对。升级报告将这些依赖标作 `drawing`。
- 返回的 `css` 由协议安装与撤回。可选的 `mount(body)` 在样式生效后执行，须返回清理函数，撤回本层注册的监听、标记和动画。遇到初始化异常先释放已取得的资源。整窗透视要处理视口定位的子浮层，不能改变原生焦点、交互和滚动。
- 可选的 `colors(values)` 根据已校验的设置值返回配色样式。只拼接确定有效的颜色。参考[鲸影的绘制与撤销](packages/skins/explore-whale/drawing/window.ts)和[配色计算](packages/skins/explore-whale/material.ts)。专属绘制会执行作者代码，JSON 入口只接受声明式配置。

### 皮肤设置与自动保存

在双栏页点「皮肤设置」，试调右栏的主按钮和文字配色。切到「特殊组件 → 会话输入」调面板透明度。临时选择只留在本页，刷新即复原。「动效调试」仍以构建时的预设为起点。

在 [theme.json](packages/skins/my-skin/theme.json) 加入 `settings` 即可生成设置页。省略它或留空时没有设置入口。比如只让用户修改主按钮底色，可以这样写。

```json
{
  "settings": { "accent": { "type": "color", "label": "主题色", "default": "#087568", "dark": "#37c5ad" } },
  "rules": [
    {
      "part": "button.surface",
      "variant": "primary",
      "light": { "background": "$accent", "foreground": "#ffffff/$accent", "radius": 10 },
      "dark": { "background": "$accent", "foreground": "#042f2e/$accent", "radius": 10 }
    }
  ]
}
```

键名由作者指定，以字母开头，可含数字、下划线和短横线。每项填写 `type`、显示名 `label` 和默认值 `default`。`$accent` 引用该项，名称区分大小写。以 [示例皮肤](packages/skins/my-skin/theme.json) 的六项为例。

| 参数类型       | 作者填写                                                             | 作用与保存时机                                                                                         |
| -------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `palette` 色板 | `options` 每项含 `label` 和六位十六进制颜色 `value`，可加暗色 `dark` | 选中即保存，所有 `$palette` 配色同步变化。                                                             |
| `color` 主题色 | 六位十六进制颜色，可加暗色默认值 `dark`                              | 调色时实时显示，选定后保存。`#ffffff/$accent` 在默认时用白字，改色后随底色选择对比度更高的黑字或白字。 |
| `range` 滑块   | `min`、`max`、`step` 限定范围和步长                                  | `#fbfffe/$transparency` 表示从原色向透明过渡的百分比，范围限于 0 至 100。松手后保存。                  |
| `switch` 开关  | 布尔值，`bind: "motion.enabled"`                                     | 立即保存。关闭时使用即时过渡，保留已选预设。                                                           |
| `select` 下拉  | `options` 含 `label` 和 `value`，`bind: "motion.preset"`             | 选择[过渡预设](#公共动效)后立即保存。两项动效绑定都需要先声明 `motion`。                               |
| `text` 输入框  | `maxLength` 限制字数，`bind: "title"`                                | 只修改设置标题和右栏标题。输入中实时显示，回车或结束输入后保存。                                       |

**替换控件或整页**　在 `index.ts` 的皮肤定义旁具名导出 `settingsView`。例如，用下面的按钮替换示例的开关。自定义整页时改用 `Page` 组件，接收 `fields`、`values`、`title`、`change(key, value)`、`finish(key)` 和 `reset()`。两种入口都用 `change` 校验和试调，连续调整的控件在操作完成时调用 `finish`。

```ts
import type { SkinSettingsView } from 'dss-ui-protocol'
import { createElement } from 'react'

export const settingsView: SkinSettingsView = {
  controls: {
    enabled: ({ value, change }) => createElement('button', { type: 'button', onClick: () => change(!value) }, value ? '关闭动效' : '开启动效')
  }
}
```

**接入组件库**　从 [公共入口](packages/ui/index.ts) 导入 `validateSkinSettings(skin.settings, saved)` 补齐默认值，或直接调用 `applySkinSettings(skin, saved)` 获取校验后的 `values`、容器 CSS 变量 `variables`、`motion` 和 `title`。要复用自动保存，调用 `createSkinSettings(skin, saved, save)`。用 `getSnapshot()` 读取初始状态，`subscribe` 订阅变化，`unsaved` 列出写入失败的键。接入方按皮肤读取 `saved`，`save(values, changed)` 接收整份有效选择和本次改动的键。按 `changed` 合并到最新记录，恢复默认时覆盖全部键。失败时抛错或拒绝 Promise，可用 `finish()` 重试。

## 构建皮肤组件库

```sh
pnpm --dir packages/motion install --frozen-lockfile  # 使用可选 Motion 时安装
pnpm run build explore-whale         # 编译鲸影、公共协议及原生窗口适配
pnpm run preview:skin explore-whale  # 只生成这款皮肤的双栏页
pnpm run preview:native              # 只生成原生组件交互页
```

不传 ID 时默认构建 `my-skin`。`dist/protocol/` 是带类型声明和许可的本地 ESM 组件库。每次只重建所选 `skins/<skin-id>/`，按差异更新所用的公共模块，保留其他皮肤。消费方同步时整份替换所用目录，保留根 `package.json` 和 `LICENSE`，使用 Motion 时还要携带下面列出的完整动效目录。

纯配置皮肤也有组件库入口。从 `skins/my-skin/index.js` 默认导入或按名称导入 `skin`，从 `ui/index.js` 取用接口。下例在 `dist/protocol/` 下运行。

```js
import { skin } from './skins/my-skin/index.js'
import { applySkinSettings } from './ui/index.js'

const { variables } = applySkinSettings(skin, {})
```

### 公共动效

在 [theme.json](packages/skins/my-skin/theme.json) 里写 `"motion": { "preset": "soft" }` 即可启用柔和过渡。省略 `motion` 保持 DSH 原生动效。可选 `instant`（即时）、`quick`（轻快）、`soft`（柔和）和 `spring`（弹性）。TypeScript 用 `defineSkin` 读取同一份声明。

在双栏页点「动效调试」。左栏保留构建时的参数，右栏试调。暂停后切换预设，拖动时间轴或按上一帧、下一帧，观察同一时刻的差异。选「菜单」后试试在收起途中点「重开」和「替换」。点「导出」得到只含 `motion` 的 JSON，把这一项合入原来的 `theme.json`，保留原有的颜色和样式规则。

例如，让侧栏展开用 380 毫秒、菜单退出用 160 毫秒，其他动作沿用柔和预设。

```json
{
  "motion": {
    "preset": "soft",
    "overrides": {
      "sidebar": { "duration": 380 },
      "menu": { "exitDuration": 160 }
    }
  }
}
```

[控件与效果表](packages/ui/motion.ts)中的 `button`、`input`、`switch`、`tabs`、`menu`、`panel`、`sidebar`、`list`、`toast` 均可按需调整。`effect`、`duration`、`ease` 分别指定效果、毫秒数和四个贝塞尔曲线参数。退出时用 `exitEffect`、`exitDuration`、`exitEase`。将某一控件设为 `false` 可让它立即到达目标态。轻量模式和系统的减少动态偏好优先。

DSH 原生控件用 CSS 和浏览器动画接口。右键菜单从关闭信号开始淡出，原节点移除后只保留不可交互的画面。没有可靠关闭信号的宿主弹窗沿用原生关闭。作者自行控制的组件可按需接入下面的 Motion 入口。

### 可选 Motion

基础协议独立于动效引擎和 React。皮肤可以省略 `actions`，也可以单独声明 `feedback`、`panel`、`layout`。每项必填 `from`、`to`、`durationMs`，进入曲线 `ease` 可选。退出可独立指定 `exit`、`exitDurationMs` 与 `exitEase`，省略时分别沿用 `from`、`durationMs` 和 `ease`。两条曲线接受相同的具名缓动或四个三次贝塞尔控制点数值。静态皮肤只复制前述目录及根 `LICENSE`，不需要 `motion/`。

仓内选择 Motion 的皮肤源码从 `../../motion/react.ts` 或 `../../motion/dom.ts` 引入，路径随文件层级调整。构建器只为用到的入口打包 Motion。将 React 组件放入可选的 `react.tsx` 入口，可以让皮肤主入口保持独立。也可单独执行 `pnpm run build:motion`。复制到消费仓时应保留 `ui/`、**完整** `motion/`（包括共享分块、声明及 `THIRD-PARTY-NOTICES.txt`），保持相对路径。客户端构建将 React、ReactDOM 及其子路径设为 external。自行将库打进插件时，也须将第三方许可随插件交付。独立插件打包命令按实际导入自动附带许可。

- 在 `AnimatePresence` 内部的子组件中调用 `useMotionProps(config, 'panel')`，把结果展开给 `motion.section`。`config` 是皮肤的 `motion` 字段。退出时立即停止交互。普通 DOM 可用 `bindAction(element).playPreset(config, 'menu', 'enter')`，保留同一份绑定用于退出和释放。
- `motion/react.js` 导出 `motion`、`AnimatePresence`、`useIsPresent`、`useMotionValue` 和 `actionProps(action, reduced)`。把 `AnimatePresence` 放在条件节点外，对 `motion.section` 等展开 `actionProps`。预设时长为毫秒，转换器内部换算为秒。减少动态时传 `true`，直接采用目标态。播放中切换偏好时，可用组件持有的 Motion 值调用 `jump` 结束插值，见[鲸影面板](packages/skins/explore-whale/react.tsx)。
- `motion/dom.js` 导出原生 `animate` 和 `bindAction(element)`。绑定的 `play(target, action, reduced)` 从当前值转至目标。`playPhase(action, 'enter' | 'exit', reduced)` 按阶段选择目标、时长和曲线。销毁或换肤调用 `dispose()`，撤销绑定及它改过的内联样式。
- 设计动效时先看[皮肤过渡动画制作指南](design/皮肤过渡动画制作指南.md)。探索鲸影的[动效与系统例外](design/探索鲸影/探索鲸影设计规范.md#6-动效与系统例外)列出自有装饰层和宿主原生节点的控制边界。
- `pnpm run test:motion` 覆盖公共预设、进退场参数、纯 CSS 皮肤、Motion 双入口和换色订阅和停用清理。`dist/motion-metafile.json` 供作者检查分块来源，无需随库复制。

## 使用皮肤组件库

从 `dist/protocol/` 复制构建产物后，按用途选择入口。下表的路径都相对于组件库根目录。

| 入口                                                                     | 适合的场景                                                                                                                          |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| [`ui/index.js`](packages/ui/index.ts)                                    | 定义皮肤、渲染部位规则，使用 `accentText` 和 `contrast` 处理文字颜色与对比度                                                        |
| [`skins/explore-whale/index.js`](packages/skins/explore-whale/index.ts)  | 生成配色、按钮与字段样式，在自有页面接入滚动条与浮层动效                                                                            |
| [`skins/explore-whale/menu.js`](packages/skins/explore-whale/menu.ts)    | 只需要 `WhaleMenuSurface` 的 React 页面，使用浏览器原生动效，无需加载 Motion 面板                                                   |
| [`skins/explore-whale/react.js`](packages/skins/explore-whale/react.tsx) | 需要 `WhalePanelPresence` 的 React 页面，也可从此处引入 `WhaleMenuSurface`                                                          |
| `skins/<skin-id>/host.js`                                                | 安装了 DSH 时由[构建器](scripts/build-protocol.ts)生成。提供 `currentHostBuild`、`hostKey` 和 `mountSkin`，用于接入或撤销宿主外观。 |
| [`ui/dsh/host.js`](packages/ui/dsh/host.ts)                              | 在桌面或网页服务端调用 `publishHostBuild`，将清单摘要交给页面                                                                       |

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

探索鲸影的菜单、确认框、悬浮详情和浮动工具栏沿用[设置窗口的配色与材质](design/探索鲸影/探索鲸影设计规范.md#2-配色与材质)。浅色底为 `#F6F7FA`，不透明度 96%。深色底为 `#0C0E14`，不透明度 90%。自有页面的磨砂使用 `blur(12px) saturate(110%)`。文字和图标保持原有对比度。

- **只绘制一层背景。** 自有页面使用 `renderWhaleSurfaces` 时，将 `material.palette` 绑定到主题容器，将 `popover.plate` 绑定到实际遮挡正文的背板。菜单外壳只负责定位和投影。弹窗遮罩只负责压暗周围内容。
- **按环境切换实底。** 自有页面在 Windows 使用自定义标题栏、开启轻量模式、系统要求减少透明度或浏览器不支持背景模糊时，保留顶部高光并关闭磨砂。嵌在面板内部的子浮层也使用实底。强制配色由系统接管。
- **单独生成实底样式。** `renderWhaleSolidSurfaces` 为 `dialog.surface`、`popover.plate` 输出实底规则，作用域由 `scopes.lite` 指定。已绑定鲸影配色时沿用主题底色。独立使用时可通过 `--dss-whale-surface-base` 指定底色，省略时采用系统色 `Canvas`。

### 样式与交互的边界

- **控件属性。** `whaleButtonProps(variant, size)` 返回可展开的按钮属性。`whaleInputProps`、`whaleSwitchProps` 的值是绑定到对应元素的属性名，需逐个设置。
- **样式作用域。** `renderWhaleButtonStyles(scopes)`、`renderWhaleInputStyles(skin, scopes)` 和 `renderWhaleSwitchStyles(skin, scopes)` 返回 CSS 字符串。`scopes` 必填 `base`、`light`、`dark`、`lite` 选择器，可另给 `motion`。普通页面使用自己的容器选择器。输入框、开关有直接匹配部位属性的基础规则，需要严格隔离时使用独立 Shadow Root。
- **动效与状态。** 自有浮层可用 `bindWhaleOverlay`，滚动容器可用 `mountWhaleScrollbars`。选中、禁用、焦点与调用结果由控件自身决定。
- **DSH 原生控件。** 独立插件已包含接入逻辑。自行接入的插件在桌面或网页服务端通过 `publishHostBuild` 传递宿主标识，客户端在 `ctx.effect` 内调用 `mountSkin(ctx, name, settings)` 并返回清理函数。缺少 DSH 时组件库只生成本地能力，宿主接入需安装 DSH 后重新构建。

## 构建 DSH 皮肤插件

**构建示例皮肤**　使用与[双栏对照](#双栏对照)相同的 `skin.json` 和 `theme.json`。在安装了目标 DSH 的 Windows 电脑上，从协议仓根目录运行以下命令。

```sh
pnpm run build:plugin my-skin
```

[打包器](scripts/build-skin-plugin.ts)读取作品版本，按[公共适配规则](packages/ui/dsh/catalog.ts)核对本机安装包，生成 `dist/plugins/my-skin/`。目录内含宿主与客户端入口、包清单、Cordis 补丁、图标、中英文元数据、许可文件和可选的 `assets/`。无需手写 `plugin.ts` 或 `dsh/parts.json`，也无需先构建组件库。

**在 DSH 里查看**　打开「插件 → 添加插件」，在「包名或地址」粘贴 `dist/plugins/my-skin/` 的完整路径，点「安装」并按提示确认。启用仓内的「示例皮肤」后，先看输入卡和模型菜单，再分别悬停插件页的「添加插件」和「设置 → 模型」里的「保存」。两处浅色时为青绿色，深色时为薄荷绿。无需点击保存。停用后检查原生外观是否恢复。

**在「设置 → 示例皮肤」调整**　选择立即生效，滑块和输入框只保存最后的有效值。插件按皮肤 ID 在当前 DSH 的本地存储中保留选择，停用再启用会自动读取。「恢复默认设置」只重置这款皮肤。保存失败时显示未保存的项目，下一次成功写入会一并保存。

**生效范围**　[适配表](packages/ui/dsh/targets.ts)识别部位和状态，[模块签名](packages/ui/dsh/modules.ts)用于核对原生样式。宿主启动或插件启用时会核对 DSH 的构建标识。标识缺失、无效或互相矛盾时保留原生外观。核实为另一构建时，按当前窗口的包名与样式文件路径重查局部类、控件结构和状态。匹配唯一的部位继续换肤，缺失或冲突的部位沿用原生外观。

**构建鲸影**　在协议仓运行 `pnpm run build:plugin explore-whale`。按[安装探索鲸影](#安装探索鲸影)的步骤，在「包名或地址」粘贴 `dist/plugins/explore-whale/` 的完整路径。插件版本取自[作品清单](packages/skins/explore-whale/skin.json)，发行版解压后目录名为 `dsh-skin-explore-whale`。

## DSH 升级核对

1. 预览使用工具锁定的官方组件包，实际窗口的编译类名可能不同。插件构建会直接核对当前 DSH 安装包。维护者若要先查看多款皮肤的影响，可在协议仓运行 `pnpm run baseline:update --dry-run`，查看部位、变量变化与局部回退。
2. 按需运行 `pnpm run build:plugin my-skin`，独立项目使用 `pnpm exec dss-ui build:plugin`。只构建选中的作品。[作者报告](scripts/baseline/skin-report.ts)位于 `dist/reports/<作品 ID>.md`，与插件、预览和组件库分开保存。
3. 在 DSH 中核对实际效果。安装包与工具锁定的构建不同时，插件清单中的 `dss.verifiedHost` 和报告记录本次核对的安装包，三种产物的版本记录仍保留制作时的目标构建。

| 检查结果                     | 作者如何处理                                                                                    |
| ---------------------------- | ----------------------------------------------------------------------------------------------- |
| 只有编译前缀或主题默认值变化 | 新协议插件自动匹配。宿主显示正确时无需重发。                                                    |
| 部位不唯一或主题变量缺失     | 先核对报告中的受影响规则和回退外观。修正公共适配后只重建用到该部位或变量的皮肤。                |
| 结构匹配，外观变化           | 对照实际效果。只有某款皮肤出现偏差时，由作者在该款皮肤里调整。                                  |
| 配置不兼容                   | 根据文件名和字段路径修改，再构建。例如 `rules[0].part` 指第一条规则的部位。历史发布包保持原样。 |

批量检查直接读取 `theme.json`。仓内 TypeScript 作品在单独核对宿主并构建插件或组件库时生成同目录的依赖索引 `<作品 ID>.json`。适配规则更新时，检查器沿用索引中的声明，按当前规则重新计算依赖。作品源码改变或索引缺失、损坏时，检查器提示先构建该作品。批量检查不会执行作者代码。

### 可选的升级对照

以下命令在协议仓运行。默认读取本机 DSH，可加 `--source <安装目录、app.asar 或已解包目录>`。基线指上次确认的安装包解析记录，仅供对照和复用解析结果。报告与记录均在本地 `dist/baseline/`，不改写预览、皮肤或官方包。

| 命令                                 | 用途                                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `pnpm run baseline:scan`             | 查看当前安装包的版本、来源与文件清单，生成 `scan.json`。                                       |
| `pnpm run baseline:diff`             | 与上次确认的安装包对照组件、图标、导出、样式和主题变量，生成 `diff.md` 和 `diff.json`。        |
| `pnpm run baseline:audit`            | 仅核对当前安装包中的公共部位和各作品覆盖情况，生成 `audit.md` 和 `audit.json`。                |
| `pnpm run baseline:review`           | 汇总差异、覆盖和各作品的升级影响。带或不带 `--dry-run` 都只生成 `update.md` 和 `update.json`。 |
| `pnpm run baseline:update --dry-run` | 预检批量适配，输出到终端，不保存记录。                                                         |
| `pnpm run baseline:update`           | 确认当前版本后，保存本次安装包解析结果、皮肤映射、清单、简报和缓存，供下次升级使用。           |

首次使用可直接检查当前覆盖。没有上次记录时，差异和审阅会注明暂无对照。已保存的清单与数据不匹配时，比较会停止并报告原因。若要追踪版本变化，请在升级前保存一次记录，升级后先审阅，再决定是否更新记录。

## 许可证与第三方标注

本项目原创部分采用 [MIT 许可证](LICENSE)，版权署名为 `Yuu (Akashyc) and DSS-UI-Protocol contributors`。构建时会将该许可证复制到 `dist/protocol/LICENSE` 和所选插件的 `dist/plugins/<skin-id>/LICENSE`。复制组件库或分发插件时保留该文件。

[预览构建器](scripts/build-native-preview.ts)将实际打入页面的组件依赖许可和 Montserrat 字体许可嵌入 HTML。其他素材、字体、标识等权利仍归各自权利人。添加或分发素材时，请按各自的许可条款附上来源和版权信息。

鲸影沿用 DSS-Operation-UI 的部分材质，保留 Paper Skin contributors 和 Yuu (Akashyc) 的 MIT 署名，见[材质源码](packages/skins/explore-whale/decorations.ts)。可选 Motion 的分发要求见[可选 Motion](#可选-motion)。
