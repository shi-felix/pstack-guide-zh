# 维护 Skill Atlas

读者用网站或单文件。维护者修改 `src/`，同一次构建生成两种交付物。内容、检索、浏览器数据和页面互相独立，新增来源通常只需写一个来源包并注册一次。

## 先理解一条技能

`sales:call-prep` 是目录标识。前半段是来源键，后半段来自上游 `SKILL.md` 的 `name`。收藏、最近复制、对比、必要依赖和详情链接都依赖这个标识。发布后尽量保持稳定。若必须改名，同时迁移本机收藏、备份与历史链接。

一条记录回答五个问题。可以从 [work-library.mjs](../src/work-library.mjs) 找一个同类条目开始。

| 问题 | 字段 |
| --- | --- |
| 它能解决什么 | `name`、`summary`、`problem`、`when`、`avoid` |
| 实际如何操作 | `flow`、`prompt`、`output`、`human`、`next` |
| 运行前必须有什么 | `load`、`needs`、`required`、`env`、`conditional`、`limits` |
| 怎样找到它 | `category`、`tags`、`keys`、`icon`、`level`、`cost` |
| 如何回到原文 | `slug`、`path`、必要时的 `directory`，以及来源的 `repo`、`rev` 和 `date` |

- 中文名写动作和对象。案例用可替换的脱敏任务，写明交付物和要避免的副作用。把非必需的工具放进条件说明，不把某一宿主独有的能力写成所有客户端都有。
- `needs` 写同仓库的必要技能名，构建时会补来源键。`required` 记录必需文件，`conditional` 写触发条件和具体参考路径。只检查必要依赖的循环。可以相互对比的替代项不构成依赖。
- `solo` 能独立读取，`deps` 还需参考文件或其他技能，`env` 完整执行需要工具或外部环境，`plugin` 需要宿主注册。`level` 的 0、1、2 依次表示优先推荐、按需使用和原生优先。`cost` 为 0～3 的定性估计。
- `category` 决定主要浏览大类。工程原则统一归到「工程准则」。多选细分类还会匹配 `tags`。要增加类别，在 [guide.mjs](../src/guide.mjs) 中同时维护 `categories` 和 `sections`，并给类别选择已有图标和色板。

## 扩展目录

1. **核查来源。** 只读查看上游仓库、目标入口、相对文件、工具要求和许可。记录完整提交与日期。记录能证实的版本。没有插件版本时直接省略。目录名不同于技能名时保留 `directory`，不要把目录名当成调用名。
2. **整理内容。** 已有来源直接在对应包增加条目，给新条目设置 `added`，日期格式为 `YYYY-MM-DD`。全新来源在 `src/` 中新建模块，导出 `sources`、`libraries`、`groups`、`intents`，在 [packs.mjs](../src/packs.mjs) 登记模块和首次收录日期。条目的 `added` 优先于来源包的默认日期。日期最新的一批出现在「新收录」，更新核验日期不会让旧条目重复显示。
3. **写好取舍。** 每项至少归属一个对比场景，每组至少两项。`choices` 的第一项作为默认首选及场景分类依据。`reason` 要能说清什么条件下该选它。`native`、`pair`、`avoid` 分别说明直接处理的情形、配合顺序和重复工作。给既有场景添加备选时可直接修改 [scenes.mjs](../src/scenes.mjs) 或该来源包的组。
4. **检验真实说法。** 在 `intents` 中写任务短语，空格分隔不同说法，`+` 表示同一句中需要同时出现的词。只在需要更改组内首选时提供优先 ID。给新条目至少补一句会命中的自然表达，也测一个容易混淆的相邻任务，见 [library.test.mjs](../tools/library.test.mjs)。
5. **构建与复验。** 运行下方命令，复查来源、模板、无结果提示、手机布局和复制结果。对比 `index.html` 与本次修改，一起交付。来源增多时保持首页精选数量稳定。优先收录能解决新问题或给出明确改选理由的能力。

## 获取记录

[cli-checks.json](../src/cli-checks.json) 仅记录验证过的临时获取方式。仓库、提交、路径或 CLI 版本变更后，旧记录自动失效。收录本身无需运行第三方脚本。没有正向记录的条目只按固定版本读取官方资料。

可选的复核需要准备仓库外的干净 Git 快照，目录名与来源键相同，以及已核对的 Skills CLI。`--sources` 可只核对指定来源，默认检查全部。联网样本用各来源 `remote` 中的技能名。只有显式带上 `--online-samples --record` 才写回核验记录。多组核验写同一文件时依次执行。

```sh
node tools/build.mjs --check --upstreams /path/to/checkouts
node tools/verify-cli.mjs /path/to/checkouts /path/to/skills/bin/cli.mjs --sources=sales,obsidian
node tools/verify-cli.mjs /path/to/checkouts /path/to/skills/bin/cli.mjs --sources=sales,obsidian --online-samples --record
```

Vercel 四个 React 入口的目录含 `metadata.json`。当前 CLI 会省略它们，目录以 `fileOnly` 标记这四项，验证程序必须复现具体遗漏、逐项比对其他文件，并拒绝为它们生成可用记录。升级 CLI 时重新检验。只有能取回完整文件后才去掉标记。见[核验记录](verification.md)。

## 两种构建

| 层次 | 入口与职责 |
| --- | --- |
| 内容 | [guide.mjs](../src/guide.mjs) 整合原六源、精选、分类和依赖。[packs.mjs](../src/packs.mjs) 装配 [设计](../src/design-library.mjs)、[办公与客户](../src/work-library.mjs)、[图表](../src/charts-library.mjs) |
| 匹配与调用 | [search.mjs](../src/search.mjs) 索引和场景排序，[library.mjs](../src/library.mjs) 过滤与备份合并，[invoke.mjs](../src/invoke.mjs) 限制命令来源和生成指令 |
| 浏览器 | [app.js](../src/app.js) 初始化与公用组件，[directory.js](../src/directory.js) 浏览与分批呈现，[personal.js](../src/personal.js) 本机资料，[detail.js](../src/detail.js) 详情与草稿，[compare.js](../src/compare.js) 对比，[events.js](../src/events.js) 事件、快捷键与详情链接 |
| 视觉 | [template.html](../src/template.html)、[style.css](../src/style.css)、[dialogs.css](../src/dialogs.css) 和 [responsive.css](../src/responsive.css)。品牌矢量见 [art.svg](../src/art.svg)，昼夜插画与主屏图标在 [assets](../src/assets) |
| 手机 | [mobile.js](../src/mobile.js) 处理视图恢复、搜索、可视区域和标题栏手势。[mobile.css](../src/mobile.css) 适配竖屏、安全区、软键盘与横屏侧边导航。复用电脑端的分类、排序和编辑控件 |
| 输出 | [build.mjs](../tools/build.mjs) 调用 [validate.mjs](../tools/validate.mjs) 与 [bundle.mjs](../tools/bundle.mjs)。根目录 `index.html` 可直接离线打开。加 `--site` 另生成 `_site/`，包含独立目录、脚本、样式、插画、清单和离线工作线程 |

共享纯函数使用命名导出，页面脚本按 `bundle.mjs` 的清单组合。在脚本新增共享代码时，避免依赖构建器未处理的导入或顶层重名。构建会检查合成脚本的语法。站点资源名称由内容决定，修改技能说明只需更新目录资源及指向它的页面与缓存清单。

网站版使用相对路径，支持 GitHub Pages 的项目子目录。用户在「使用指南」中主动保存后，[offline.js](../src/offline.js) 才注册 [worker.js](../src/worker.js)。缓存只包含版本清单中的本站文件。正常导航优先联网，无法访问时回到整套已缓存的版本。新版本启用时只清理同一作用域下 Skill Atlas 的旧缓存。单页版没有这个注册流程。

## 验收与发布

```sh
node --test tools/*.test.mjs
node tools/build.mjs --site
node tools/build.mjs --check
node tools/preview.mjs
```

启动预览后，访问 [手机视口切换器](http://127.0.0.1:4178/phone) 可在本机选择四种尺寸。它加载同一站点的实际页面，收藏与偏好会共享。切换器只在本机预览中提供，不进入发布文件。

以下脚本可复用现有 Playwright。必要时将 `PLAYWRIGHT_CORE` 指向 `playwright-core` 目录，并用 `CHROME_CHANNEL=chrome` 选择已安装的 Chrome。手机专项脚本需要先生成 `_site/`，自行在回环地址开临时服务。最后一条需提供上一版本的独立页面，用于同目录规模的对照。

```sh
node tools/browser-smoke.mjs chromium --catalog
node tools/browser-smoke.mjs firefox
node tools/browser-smoke.mjs webkit
node tools/mobile-smoke.mjs chromium
node tools/mobile-smoke.mjs firefox
node tools/mobile-smoke.mjs webkit
node tools/site-smoke.mjs
node tools/benchmark.mjs /path/to/previous/index.html
```

如更改品牌图标，用 `node tools/prepare-icons.mjs` 重新渲染两种 PNG 后再构建。发布由 [Pages 工作流](../.github/workflows/pages.yml) 在授权推送至 `main` 后执行。发布后核对 `revision.txt` 和首页实际加载的资源，再使用已保存过离线副本的浏览器验证更新。
