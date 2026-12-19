# 内容来源与核验记录

核对日期为 2026-12-19（北京时间）。13 个来源的 180 项中，131 项是任务技能，另有 24 条工程原则、22 份工作流、2 个角色和 1 份 Hook 说明。下表固定到本次查阅的公开提交。版本取插件清单或技能元数据，未找到统一版本时以提交为准。详情中的来源链接可直达对应入口。

| 来源 | 插件版本 | 收录 | 选择依据 |
| --- | --- | ---: | --- |
| [cursor/plugins 的 pstack](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack) | 0.15.51 | 84 | 原有 36 个任务技能、24 条原则全部保留，另列 22 份 [Playbook](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/poteto-mode/playbooks) 和 2 个[角色](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/agents)。不重复收录宿主适配副本及自动化内部入口。 |
| [Matt Pocock](https://github.com/mattpocock/skills/tree/349eb107553f051004ac8fb48323ba4e0e804193) | 1.3.2 | 21 | 侧重访谈、规格、工单、领域语言、诊断与交接。补充 codebase-design，作为架构分析的基础。在研项目和初始化向导不作日常候选。 |
| [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) | 7.1.0 | 13 | 选取设计、计划、实现、调试、测试与审查入口。全局路由和该插件自己的故障诊断不作通用首选。 |
| [Agent Skills](https://github.com/addyosmani/agent-skills/tree/57d90c8b288b6d87787e6451f24af6e095ef4488) | 0.6.19 | 25 | 覆盖产品、工程与运行验证。保留访谈、创意收敛和 Git 工作方式，排除会话级总路由。 |
| [Ponytail](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67) | 5.4.0 | 6 | 收录 5 项独立任务和一份 [Hook 机制说明](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/hooks/claude-codex-hooks.json)。帮助和历史用量工具不参与日常推荐。 |
| [Multica 的 Karpathy Guidelines](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md) | 1.0.0 | 1 | 四条准则合在一项独立能力，配上适合一次性使用、长期约定与专项检查的区别。 |
| [Impeccable](https://github.com/pbakaus/impeccable/blob/28f5b646621cecfd9b632d0064ca1f1bd9cb5076/.agents/skills/impeccable/SKILL.md) | 4.13.16 | 1 | 设计评审和界面打磨共享一个入口。标记启动器可能下载额外资源。 |
| [Vercel Agent Skills](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills) | 按提交 | 5 | 网页规范、React 组件组合、渲染、转场和移动端。四个 React 入口的目录名与实际调用名不同。 |
| [Web Quality Skills](https://github.com/addyosmani/web-quality-skills/tree/afa8da942115f2961fdbfa80807ea0b232ff6c00/skills) | 2.0.0 | 3 | 区分整站检查、核心网页指标和搜索可见性。与 Agent Skills 共享作者，按仓库分别筛选。 |
| [Anthropic Skills](https://github.com/anthropics/skills/tree/c82f95bc9d46711013adb11f692bcd915f559ce0/skills) | 按提交 | 5 | 周报、Word、Excel、演示文稿和 PDF。分别核对所选目录的许可和工具要求。 |
| [Anthropic Sales](https://github.com/anthropics/knowledge-work-plugins/tree/cda82fc853026cda5cfac488ea6d931cf5c89859/sales/skills) | 2.1.0 | 7 | 会前准备、会后跟进、商机盘点、输赢单复盘、异议、竞品和客户材料。用脱敏输入可先写草稿，外部操作需要单独授权。 |
| [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/43d0e1faa2c671b07264cfd5e2406d6f5745eba5/plugins/obsidian/skills) | 1.2.4 | 3 | 区分双链笔记、按属性筛选与可编辑知识画布。 |
| [OpenAI Web 数据可视化](https://github.com/openai/plugins/tree/9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4/plugins/build-web-data-visualization) | 0.1.21 | 6 | 图表选择、看板、甘特图、系统图、分布及验收。按[旧目录迁移说明](https://github.com/openai/skills)使用插件仓库。 |

只写中文使用说明和自拟案例，站点不打包上游插件、脚本或完整英文指令。原仓库的 [pstack 许可](../NOTICE-pstack.txt) 保留。使用上游资源时请核对其对应条款。

## 容易选错的地方

- [grill-me](https://github.com/mattpocock/skills/blob/349eb107553f051004ac8fb48323ba4e0e804193/skills/productivity/grill-me/SKILL.md) 只转交给 [grilling](https://github.com/mattpocock/skills/blob/349eb107553f051004ac8fb48323ba4e0e804193/skills/productivity/grilling/SKILL.md)。后者按决策依赖组织多轮问题，作为必要依赖显示。grill-with-docs 还需要 domain-modeling。缺少工单约定时，to-spec 等流程的文稿可以先在本地生成，远端交付要另行核实。
- [interrogate](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/interrogate/SKILL.md) 核验既有方案或实现，只有在已形成候选设计后才适合作为需求探索的补充。 [unslop](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/unslop/SKILL.md) 润色文字，精简实现优先看 [code-simplification](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/code-simplification/SKILL.md)。
- [pstack tdd](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/tdd/SKILL.md) 聚焦可低成本复现的缺陷，[Matt tdd](https://github.com/mattpocock/skills/blob/349eb107553f051004ac8fb48323ba4e0e804193/skills/engineering/tdd/SKILL.md) 先确认公开测试边界。另两份 test-driven-development 分别重视[失败原因与最小实现](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md)和[项目现有工具与测试约定](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/test-driven-development/SKILL.md)。在手册中输入 TDD 可直接比较。
- [Eval](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/poteto-mode/playbooks/eval.md) 固定对照和评分条件，检查盲测、污染与失败样本。[Hillclimb](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/poteto-mode/playbooks/hillclimb.md) 冻结负载、指标和终点，逐轮测量一个改变。两者都在 [poteto-mode](https://github.com/cursor/plugins/blob/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/poteto-mode/SKILL.md) 下，没有独立命令。
- [Ponytail 单次规则](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/skills/ponytail/SKILL.md) 的 lite、full、ultra 对应不同的范围取舍。共享清单声明三个事件，[Codex 安装说明](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/INSTALL.md#codex) 提及两个生命周期钩子。手册不承诺所有宿主都能注入子任务。文件读取不会注册事件。
- [Superpowers 的计划执行](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/executing-plans/SKILL.md) 还引用邻接目录的脚本与审查模板。[浏览器验证](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/browser-testing-with-devtools/SKILL.md) 原版需要 Chrome DevTools MCP。只取得入口时，必须继续核实相应条件。

## 获取检查怎样复核

以 [Vercel Skills CLI 1.11.0 的命令说明](https://github.com/vercel-labs/skills/blob/97dc068369c333513f644050f39315cb745d73d4/docs/commands.md#skills-use)、[解析和获取逻辑](https://github.com/vercel-labs/skills/blob/97dc068369c333513f644050f39315cb745d73d4/src/commands/use.ts)和实际返回内容为准。已联网核对简写与固定提交两种形式。手册选择固定提交与完整目录，避免第三方插件仓库中的同名入口发生混淆。

```sh
npx skills@1.11.0 use obra/superpowers@systematic-debugging
npx skills@1.11.0 use https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging --skill systematic-debugging
```

没有传递启动 Agent 的参数。该子命令会输出说明并创建临时目录，使用者要审查输出与附件。它不自动补全其他目录的技能、注册角色、启动浏览器或提供登录授权。页面上的安装命令只在有独立意义的入口手动展开，未实际安装验证。

对 155 个独立技能或原则逐项尝试临时获取。**151 项**的入口和对应目录中 **947 个随附文件**与固定快照比对一致。其中 14 项另外按线上仓库抽查入口，具体名单见[核验清单](../src/cli-checks.json)中的 `remote`。比较文本时统一换行与首尾空白。临时获取不代表安装成功、依赖齐全或模型能完成业务任务。没有执行上游技能脚本。

另外 4 项分别是 Vercel 的组件组合、React 性能、转场和 React Native。CLI 的[文件排除规则](https://github.com/vercel-labs/skills/blob/97dc068369c333513f644050f39315cb745d73d4/src/skills/hash.ts#L8)会省略 `metadata.json`，例如[组件组合的版本说明](https://github.com/vercel-labs/agent-skills/blob/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/composition-patterns/metadata.json)。加深目录搜索未解决这个问题。验证脚本逐项复现了具体遗漏，核对了其余文件。四项均不生成临时或安装命令，缺少本地能力时改为按固定提交读取官方文件。

在仓库外按 `pstack`、`matt`、`super`、`addy`、`pony`、`karpathy`、`impeccable`、`vercel`、`quality`、`anthro`、`sales`、`obsidian`、`oai` 放置快照。每个目录都是对应仓库的根。以下命令中的路径替换为实际位置。普通构建无需上游目录。

```sh
node tools/build.mjs --upstreams /path/to/checkouts --check
node tools/build.mjs --source /path/to/checkouts/pstack/pstack --check
node tools/verify-cli.mjs /path/to/checkouts /path/to/skills/bin/cli.mjs
```

最后一步需要现成的对应版本 CLI 和 Git。默认把 Git 获取映射到本地快照，CLI 对部分来源也可能访问公开接口。增加 `--online-samples` 时额外抽查线上样本，同时指定 `--record` 才更新[核实清单](../src/cli-checks.json)。其中每个入口后的数字是随附文件数。仓库、提交、入口或 CLI 版本不再匹配时，页面会收起未经复核的临时命令。测试进程关闭遥测，不更改用户设置。

## 使用体验与验收范围

| 检查 | 本地结果 |
| --- | --- |
| 搜索 | 原有 57 条不同任务查询及新增 30 项的中文示例均断言首选和场景。另测拼写建议、同名技能、跨库作者、精确链接、快捷词与相邻场景。 |
| 数据 | 逐项核对固定提交、实际源码路径、技能名及必要依赖图。校验无效引用、重复 ID、循环、未渲染字段和命令拼接。 |
| 页面 | 在本地生成页遍历 180 个详情，核对源文件链接、两版指令、填入示例与恢复。检查 35 组场景的排序与 12 个对比维度。 |
| 桌面与手机 | Chrome、Firefox、WebKit 的桌面与触屏模拟。检查 14 种视口，含 320 像素窄屏和横屏。没有在实体 iPhone 或安卓机上测试。 |
| 手机专项 | 用[触屏回归](../tools/mobile-smoke.mjs)在三种引擎检查 16 种尺寸，覆盖 320 × 568 到 932 × 430。检查主要按钮触控面积、横屏首项复制、标签切换、筛选暂存、对比、收藏和快捷搜索。用模拟可视区域检查软键盘遮挡，Chrome 还用触摸事件复核下拉关闭、短拖取消和内容滚动。 |
| 剪贴板与存储 | Chrome 无头环境复制后实际粘贴，逐字核对。三引擎另测剪贴板替身、拒绝分支、旧记录迁移、禁用存储、收藏分组与撤销、快捷词、备份预览和跨浏览器上下文合并。 |
| 网站与离线 | 在本机子路径启动网站，用隔离的 Chrome 验证跨标签收藏同步、草稿互不共享、详情链接去除查询、浏览器前进后退，以及主动保存 10 个本站文件后断网重开和检索。线上部署的提交可查阅 [Pages 版本记录](https://shi-felix.github.io/pstack-guide-zh/revision.txt)。 |
| 类型和可访问性 | 在独立临时环境用 TypeScript 7.1.2 的 checkJs 检查生成页脚本和数据模块。手机专项用 axe-core 4.14.1 自动检查 21 个状态，包含筛选各面板、候选选择、详情编辑、收藏备份、横屏和深色模式。未进行真人读屏测试或无障碍认证。 |

[浏览器回归脚本](../tools/browser-smoke.mjs) 使用独立上下文，不会复用个人浏览器资料。若已安装 Playwright，可将 `PLAYWRIGHT_CORE` 指到其 `playwright-core` 目录。需要使用已安装的 Chrome 时设置 `CHROME_CHANNEL=chrome`。

```sh
node tools/browser-smoke.mjs chromium
node tools/browser-smoke.mjs firefox
node tools/browser-smoke.mjs webkit
```

### 手机版布局对照

同一台电脑使用 Chrome 无头模式，竖屏 390 × 844、触屏、浅色、默认字号，对比手机专项改造前后的同一份 180 项目录。通过实际 DOM 边界测量，不包含浏览器自身的工具栏。

| 操作 | 改造前 | 改造后 |
| --- | ---: | ---: |
| 首页第一张卡片距视口顶部 | 375 px | 302 px |
| 全部技能列表第一项的高度 | 158 px | 72 px |
| 首页第一张卡片复制按钮的高度 | 40 px | 44 px |
| 568 × 320 横屏的第一项距视口顶部 | 375 px | 111 px |

紧凑列表显示标题、来源、英文名与常用操作，点开后查看完整说明。横屏改用侧边导航，第一项的复制按钮在 568 × 320 下完整可见。浏览器尺寸模拟不能覆盖真实系统输入法、厂商手势和异形屏的全部差异。

### 打开完整目录的耗时

使用 [benchmark.mjs](../tools/benchmark.mjs) 和提交 `71a718a` 的单页，在同一台 Windows 主机的 Chrome 159 无头环境、1440 × 900 视口下比较。两版输入相同的原始 150 条数据。大目录由复制同一批条目并修改标识合成。每组预热 3 次，采样 15 次，计时从点击「全部技能」到同步布局完成。

| 目录规模 | 旧版中位数 | 新版中位数 | 两版首次渲染的卡片数 |
| --- | ---: | ---: | --- |
| 150 项 | 63.0 ms | 7.4 ms | 150 / 24 |
| 1,500 项模拟目录 | 565.2 ms | 8.3 ms | 1,500 / 24 |

检索和统计仍覆盖完整结果集。分批显示降低了首次创建卡片的工作量。上述数字不含首次加载页面、实际绘制、用户点击「展开全部」的耗时，也不能代表实体手机速度。两轮同条件测试有波动，首轮 150 项为 77.7 ms 与 13.2 ms。

### 旧版检索开销记录

在同一台 Windows 主机、Node.js 24.12.0 和 150 项目录上，对每种输入连续调用检索函数 30 次，按耗时排序取第 16 次数值。把中文相邻字对的提取从每个条目各做一遍改为每次查询只做一遍。以下只计本地匹配和排序，不含页面渲染、网络或助手执行。

| 输入 | 改前 | 改后 |
| --- | ---: | ---: |
| Bug 很难复现 | 1.33 ms | 0.80 ms |
| 帮我看看这个项目要怎么调整目录结构更易维护 | 1.81 ms | 0.95 ms |
| 324 字的合成描述 | 8.00 ms | 1.17 ms |
| 1,375 字的合成描述 | 26.27 ms | 2.10 ms |

长输入分别由“我想做一个发货管理及用户管理的后台页面，订单经常出错。”重复 12 次、“这是个长需求希望能分析”重复 125 次生成。它们用于检查重复计算，不能据此推断其他设备或任意自然语言的延迟。

## 交互参考

从 [pstack 中文速查](https://pstack.xiaoxiaodong.ai/skills/) 借鉴按宿主区分调用方式，从 [Matt 中文手册](https://mps.simonsynapse.net/) 借鉴按问题和流程选择入口。参考 [Suede 对比](https://suedeai.directory/compare/) 的并列表达，以及 [SkillsMP](https://skillsmp.com/) 和[公开检索文档](https://skillsmp.com/docs/api)的分类与来源组合。SkillsMP 的中文页面直接访问返回 403，未核对该本地化页面。推荐采用人工排序，没有使用热度或宣称实测成功率。
