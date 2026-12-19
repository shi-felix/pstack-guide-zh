# 内容来源与核验记录

核对日期为 2026-12-19（北京时间）。目录按当时读取的公开提交固定，版本号取插件清单。下表链接指向与本次判断有关的原始文件。每篇详情还可以直接打开对应入口和完整提交。

| 来源 | 插件版本 | 收录 | 选择依据 |
| --- | --- | ---: | --- |
| [cursor/plugins 的 pstack](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack) | 0.15.51 | 84 | 原有 36 个任务技能、24 条原则全部保留，另列 22 份 [Playbook](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/skills/poteto-mode/playbooks) 和 2 个[角色](https://github.com/cursor/plugins/tree/6ddd43568b1b1629fa4a51a7e834324e8fae88eb/pstack/agents)。不重复收录宿主适配副本及自动化内部入口。 |
| [Matt Pocock](https://github.com/mattpocock/skills/tree/349eb107553f051004ac8fb48323ba4e0e804193) | 1.3.2 | 21 | 侧重访谈、规格、工单、领域语言、诊断与交接。补充 codebase-design，作为架构分析的基础。在研项目和初始化向导不作日常候选。 |
| [Superpowers](https://github.com/obra/superpowers/tree/522986dabe61efd8bee711a6ffe30df679cf6195) | 7.1.0 | 13 | 选取设计、计划、实现、调试、测试与审查入口。全局路由和该插件自己的故障诊断不作通用首选。 |
| [Agent Skills](https://github.com/addyosmani/agent-skills/tree/57d90c8b288b6d87787e6451f24af6e095ef4488) | 0.6.19 | 25 | 覆盖产品、工程与运行验证。保留访谈、创意收敛和 Git 工作方式，排除会话级总路由。 |
| [Ponytail](https://github.com/DietrichGebert/ponytail/tree/c01848810e995f356b91dfcf5d1d24fa8c5dda67) | 5.4.0 | 6 | 收录 5 项独立任务和一份 [Hook 机制说明](https://github.com/DietrichGebert/ponytail/blob/c01848810e995f356b91dfcf5d1d24fa8c5dda67/hooks/claude-codex-hooks.json)。帮助和历史用量工具不参与日常推荐。 |
| [Multica 的 Karpathy Guidelines](https://github.com/multica-ai/andrej-karpathy-skills/blob/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines/SKILL.md) | 1.0.0 | 1 | 四条准则合在一项独立能力，配上适合一次性使用、长期约定与专项检查的区别。 |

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

本地镜像逐项核对了 125 个可获取入口和 649 个随附文件。联网抽查为 pstack 的 tdd、Matt 的 grill-me 和 diagnosing-bugs、Superpowers 的 systematic-debugging、Agent Skills 的 frontend-ui-engineering、Ponytail 的 ponytail 及 karpathy-guidelines。比较时统一文本换行与首尾空白。测试只取回文件，不执行技能内容，不声称实际任务已由这些技能跑通。

上游源码可以在仓库外按 `pstack`、`matt`、`super`、`addy`、`pony`、`karpathy` 六个目录放置。每个目录均为对应仓库的根，固定版本见 [guide.mjs](../src/guide.mjs)。以下命令中的路径替换为实际位置。普通构建无需上游目录。

```sh
node tools/build.mjs --upstreams /path/to/checkouts --check
node tools/build.mjs --source /path/to/checkouts/pstack/pstack --check
node tools/verify-cli.mjs /path/to/checkouts /path/to/skills/bin/cli.mjs
```

最后一步需要现成的对应版本 CLI 和 Git。默认只通过本地快照逐项比对，增加 `--online-samples` 才联网复查样本，同时指定 `--record` 才更新[核实清单](../src/cli-checks.json)。其中每个入口后的数字是随附文件数。仓库、提交、入口或 CLI 版本不再匹配时，页面会收起未经复核的临时命令。测试进程关闭遥测，不更改用户设置。没有执行第三方 Skill 脚本。

## 使用体验与验收范围

| 检查 | 本地结果 |
| --- | --- |
| 搜索 | 任务书的 50 条场景与末尾 9 条验收查询合并去重后共 57 条，断言首选及场景。另测对象与意图冲突、同名技能和近义词。 |
| 数据 | 逐项核对固定提交、实际源码路径、技能名及必要依赖图。校验无效引用、重复 ID、循环、未渲染字段和命令拼接。 |
| 页面 | 在本地生成页遍历 150 个详情，核对源文件链接、两版提示词、填入示例、恢复及 25 个对比组。 |
| 桌面与手机 | Chrome、Firefox、WebKit 的桌面与触屏模拟。检查 14 种视口，含 320 像素窄屏和横屏。没有在实体 iPhone 或安卓机上测试。 |
| 剪贴板与存储 | Chrome 无头环境实际复制后粘贴，逐字核对。跨浏览器脚本另用可观测的剪贴板替身和拒绝分支，覆盖手动复制、旧记录兼容、禁用存储与草稿隐私。 |
| 类型和可访问性 | 在独立临时环境用 TypeScript 7.1.2 的 checkJs 检查生成页脚本和数据模块。用 axe-core 4.14.1 自动检查 11 个页面状态，不等于完整的读屏或无障碍认证。 |

[浏览器回归脚本](../tools/browser-smoke.mjs) 使用独立上下文，不会复用个人浏览器资料。若已安装 Playwright，可将 `PLAYWRIGHT_CORE` 指到其 `playwright-core` 目录。需要使用已安装的 Chrome 时设置 `CHROME_CHANNEL=chrome`。

```sh
node tools/browser-smoke.mjs chromium
node tools/browser-smoke.mjs firefox
node tools/browser-smoke.mjs webkit
```

### 检索开销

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
