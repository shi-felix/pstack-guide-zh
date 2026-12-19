# Skills 选择器 · AI 编程手册

**[打开在线手册](https://shi-felix.github.io/pstack-guide-zh/)** · [手机扫码](docs/phone.svg) · [下载离线版](https://github.com/shi-felix/pstack-guide-zh/raw/refs/heads/main/index.html)

用一句中文描述任务，选一种合适的方法，复制到当前 Codex 会话。离线时用浏览器打开下载的 `index.html`，即可检索、查看中文说明、对比和生成提示词。

在原有 pstack 手册的基础上，整合六个来源，收录 **101 个任务技能、24 条独立工程原则、22 份工作流、2 个 Agent 角色和 1 份 Hook 说明**。首页先展示 12 个常用入口，完整目录保留全部 60 篇原有 pstack 条目。可从 25 个主题中按场景查看取舍，或直接[预览手机对比界面](docs/mobile-compare.png)。

![桌面版首页](docs/preview.png)

## 用一次就能上手

1. 搜索“Bug 很难复现”“帮我写 PRD”或“代码太多”。可按来源、加载方式、类别、调用建议和能力类型缩小范围。
2. 读首选理由，点「对比前三项」或「全组对比」。也可以在任意卡片上选 2～4 项自由对比。手机上用下拉框切换对比维度。
3. 若搜索内容就是具体任务，勾选「将搜索内容带入任务」。点「复制智能调用」即可。也可以点详情，填入案例或自己的任务，修改精简版或完整版。空任务保留占位符。
4. 粘贴到 Codex，检查任务对象、期望结果和权限后发送。浏览器只生成文字。由接收方核对本地来源、按需获取资料，并报告实际使用范围。

按 `/` 聚焦搜索，`Enter` 打开首项，`Esc` 关闭窗口或清空输入。编辑任务或提示词时按 `Ctrl / ⌘ + Enter` 复制。浏览器拒绝自动复制时会显示可手动选取的内容。

| 现在的问题 | 先看哪项 | 改选条件 |
| --- | --- | --- |
| 不确定需求 | Matt 的 grill-me | 需要同步维护术语和决策时改用 grill-with-docs |
| Bug 反复修不好 | Superpowers 的 systematic-debugging | 还无法稳定复现时先用 Matt 的 diagnosing-bugs |
| AI 引入多余结构 | Ponytail 的 ponytail | 已经有一段工作正常的冗长代码时用 Agent Skills 的 code-simplification |
| 想知道项目怎样运行 | pstack 的 how | 查历史动机时用 why |
| 想做测试驱动开发 | 搜索 TDD 比较四种方法 | 修已知缺陷可用 pstack 的 tdd，需约定测试边界可用 Matt 的 tdd |
| AI 说已经完成 | Superpowers 的 verification-before-completion | 需要真实页面操作时看 browser-testing-with-devtools 的环境要求 |

## 使用边界

- 全部索引随页面提供。页面不会调用大模型、执行 Shell、扫描设备、自动安装或上传输入。访问来源链接、接收方获取远程资料需要网络。
- 收藏、最近成功复制的条目标识、主题和视图保留在当前浏览器。兼容旧版 pstack 收藏和历史。切换设备、浏览器、文件位置或站点地址可能看到不同记录。搜索和草稿只在当前页面，刷新后清空。
- 「智能调用」先核对本地匹配项。缺失时，已核实的技能入口使用固定提交的 [Skills CLI 临时获取](https://github.com/vercel-labs/skills/blob/97dc068369c333513f644050f39315cb745d73d4/docs/commands.md#skills-use)，不可用时按需读取对应的官方文件。没有完整依赖时必须说明降级。临时获取仍会产生上下文开销，CLI、npm 和 Git 也可能保留临时文件或缓存。
- 原生名称取决于安装方式。Codex CLI 或 IDE 可用 `$` 或 `/skills` 核对可选名称。未启用的专用角色、MCP 或事件不能靠复制提示词激活。详见 [Codex 技能](https://developers.openai.com/codex/skills/)、[插件](https://developers.openai.com/codex/plugins/)与[配置](https://developers.openai.com/codex/config-reference/)。
- 场景排序、优先级和开销是编辑判断。未对 GPT-6.3 Astra 做效果或用量跑分。完整收录依据、筛选理由及验证限制见[内容与核验记录](docs/verification.md)。

## 手机版和已发布版本

[GitHub Pages](https://shi-felix.github.io/pstack-guide-zh/) · [线上版本号](https://shi-felix.github.io/pstack-guide-zh/revision.txt) · [发布工作流](.github/workflows/pages.yml)

二维码指向上一次成功发布的站点。本地修改不会自动改变线上版本。网页端可在手机浏览器菜单中添加到主屏幕。离线使用请传输单个 `index.html`，用支持 JavaScript 的浏览器打开。

<img src="docs/phone.svg" width="138" height="138" alt="打开已发布的 GitHub Pages 版本">

## 本地开发与验证

构建与单元测试只用 Node.js 标准库，推荐 Node.js 24。源文件在 `src/`，请勿直接修改生成页。

```sh
node --test tools/search.test.mjs tools/guide.test.mjs
node tools/build.mjs
node tools/build.mjs --check
```

| 文件 | 修改内容 |
| --- | --- |
| [guide.mjs](src/guide.mjs) | 来源、命名空间、固定提交、分类、首页精选与依赖整合 |
| [catalog.mjs](src/catalog.mjs)、[pstack.mjs](src/pstack.mjs)、[workflows.mjs](src/workflows.mjs) | 原文条目、补充的执行边界、工作流与角色 |
| [matt.mjs](src/matt.mjs)、[superpowers.mjs](src/superpowers.mjs)、[addy.mjs](src/addy.mjs)、[guidelines.mjs](src/guidelines.mjs) | 其他五个项目的中文说明、案例和依赖 |
| [scenes.mjs](src/scenes.mjs)、[intents.mjs](src/intents.mjs) | 对比组、编辑理由、自然语言匹配与顺序调整 |
| [search.mjs](src/search.mjs)、[invoke.mjs](src/invoke.mjs) | 本地检索与统一提示词生成 |
| [template.html](src/template.html)、[app.js](src/app.js)、[style.css](src/style.css) | 页面、交互与响应式布局 |
| [build.mjs](tools/build.mjs)、[validate.mjs](tools/validate.mjs) | 单文件打包、语法、字段、来源、依赖图和模板校验 |
| [verify-cli.mjs](tools/verify-cli.mjs)、[cli-checks.json](src/cli-checks.json) | 可选的命令复核与固定版本获取记录 |
| [browser-smoke.mjs](tools/browser-smoke.mjs) | 可选的真实浏览器回归，使用现有的 Playwright 安装 |

每个 ID 由来源键和上游标识组成，例如 `matt:tdd` 和 `pstack:tdd`。内部 ID 用于关联资料，实际调用要看详情中的宿主名称。把不可缺少的同仓依赖记入 `needs`，必要资源记入 `required`，按条件加载的资料留在 `conditional`。只在单向的必要依赖图中检查循环。替代选项与可选搭配可以相互指向。

推送或合并到 `main` 后，Pages 工作流会运行两组测试，重新构建并校验站点。源文件与离线版应一起更新。原有 pstack 的许可声明见 [NOTICE-pstack.txt](NOTICE-pstack.txt)。
