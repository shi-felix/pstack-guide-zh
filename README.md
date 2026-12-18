# pstack 中文技能速查手册

用一句中文找到适合当前任务的 pstack 技能。以 **pstack 0.15.51** 为依据，收录 **36 个任务技能** 和 **24 条可单独调用的工程原则**。

**[打开在线手册](https://shi-felix.github.io/pstack-guide-zh/)** · [下载离线版](https://github.com/shi-felix/pstack-guide-zh/raw/refs/heads/main/index.html) · [编辑技能数据](src/catalog.mjs) · [查看自动发布记录](https://github.com/shi-felix/pstack-guide-zh/actions/workflows/pages.yml)

在电脑和手机上访问同一网址，无需登录。用手机扫描下方二维码即可打开。在 iPhone 的 Safari 分享菜单中选择「添加到主屏幕」，以后可以从桌面直达。要离线使用，下载单个 `index.html` 文件并用浏览器打开。

<img src="docs/phone.svg" width="164" height="164" alt="扫码打开 pstack 中文技能速查手册">

![pstack 手册桌面界面](docs/preview.png)

## 第一次使用

1. 搜索“代码审查”“去 AI 味”或“这次改动会影响哪里”，也可以按场景、技能类型和调用建议组合筛选。
2. 点卡片了解适用场景、相似技能区别和面向 GPT-6.3 Astra 的使用建议。点星标加入收藏。
3. 直接复制完整指令，或进入详情编辑中文示例，也能单独复制 `$pstack:技能名`。
4. 粘贴到安装了 pstack 的 Codex 对话。若客户端没有自动识别，输入 `$` 并在技能列表中选中相应条目。粘贴后核对材料、任务范围与授权，再发出。

| 需求 | 建议先看 | 区别 |
| --- | --- | --- |
| Bug 从哪来 | `$pstack:principle-fix-root-causes` | 有可复现的测试入口后用 `tdd` 固化回归 |
| 改动影响了谁 | `$pstack:blast-radius` | 审查设计与实现本身用 `interrogate` |
| 理解项目 | `$pstack:how` | 设计原因用 `why`，从头讲解用 `teach` |
| 只想选技能 | `$pstack:poteto-help` | 明确需要整套工作模式才用 `poteto-mode` |

按 `/` 聚焦搜索，按 `Enter` 打开首项，按 `Esc` 退出弹窗或清空搜索。编辑指令时按 `Ctrl / ⌘ + Enter` 可以复制。浏览器拒绝自动复制时会提供可选中文本。

## 使用边界

- 本页仅检索和复制，不执行技能，不连接模型，不收集使用数据。搜索使用本地名称、关键词及短语匹配。
- 收藏、最近复制的技能标识、视图和主题仅保存在当前浏览器的本地存储中。换设备、网址或文件位置可能看不到原记录。自定义指令保存在当前页面内存，刷新后恢复示例。
- 调用建议属于编辑判断，未用 Astra 做对照跑分。部分技能原本依赖 Cursor 的角色、配置、Grok Bot、浏览器驱动或形式化验证工具。复制指令不会补装工具或改变权限。
- 手册独立维护。上游更新及重新构建均不会自动更新已下载的副本。

## 更新手册

内容以 `src/` 为准。推送或合并到 `main` 后，[Pages 工作流](.github/workflows/pages.yml) 自动运行搜索测试，重新构建并校验页面。成功后发布最新版本，测试或构建失败时线上保留上次成功版本。也可在 Actions 中手动运行。访问 [revision.txt](https://shi-felix.github.io/pstack-guide-zh/revision.txt) 可核对线上提交。

只在 GitHub 网页上修改 `src/catalog.mjs` 也会触发构建。请勿只改 `index.html`，工作流会用源码重新生成它。仓库中的离线文件需要在本地重新构建并一起提交才能同步更新。

用 Node.js 22 或更高版本即可构建，无需安装 npm 包。本仓库在 Node.js 24 上验证。

| 文件 | 修改内容 |
| --- | --- |
| [src/catalog.mjs](src/catalog.mjs) | 版本号、分类、各技能中文内容、推荐顺序和搜索词 |
| [src/search.mjs](src/search.mjs) | 关键词规范化和排序 |
| [src/app.js](src/app.js) | 页面交互、复制和本地偏好 |
| [src/template.html](src/template.html)、[src/style.css](src/style.css) | 页面结构、响应式布局和深色主题 |
| [src/icons.mjs](src/icons.mjs)、[src/art.svg](src/art.svg) | 内联图标和插图 |
| [tools/build.mjs](tools/build.mjs) | 生成与校验独立单页 |

在数据文件中找到对应的 `skill(...)`。前五个参数依次为英文标识、中文名、分类键、建议级别、图标键。级别 0 表示优先调用，1 表示按需调用，2 表示通常用模型原生能力就够。修改名称时同步检查引用它的 `difference`。示例只写中文任务，构建后的页面会自动拼上调用名。

```sh
node tools/build.mjs
node tools/build.mjs --check
node --test tools/search.test.mjs
```

如果本机装有插件，可以额外对照插件目录逐项核对版本和技能名。下面是 Windows PowerShell 示例，请按实际版本调整路径。

```powershell
$plugin = Join-Path $HOME '.codex\plugins\cache\cursor-plugins\pstack\0.15.51'
node tools/build.mjs --source "$plugin" --check
```

检查脚本只读取本地插件的元数据。升级时对照新版 `SKILL.md` 手动核对用途、示例、依赖和相似技能，再更新版本号与数量。将源文件与生成的 `index.html` 一起提交。请勿直接修改生成页，下一次构建会覆盖它。

## 来源

本手册独立编写，依据 Lauren Tan 的 [pstack](https://github.com/cursor/plugins) 0.15.51 插件说明及各技能定义整理。中文示例按 Codex 的使用习惯编写。上游许可见 [NOTICE-pstack.txt](NOTICE-pstack.txt)。
