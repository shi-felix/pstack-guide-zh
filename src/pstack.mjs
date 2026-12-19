import {skills} from './catalog.mjs';

// Preserve the original articles, examples and comparisons. Add source-specific execution details.
function detail(flow, output, avoid, next, extra = {}) {
  return {flow:flow.split(' → '),output,avoid,next,...extra};
}
const tasks = {
  sharpen:detail('确认不扩大的目标 → 列出一手材料、专业方法和外部判据 → 重写任务，能实验的取舍先设计验证',
    '可直接发送的新提示词及其验收依据。','只需修改一个明确参数时，重新设计提示词会增加沟通。','还不清楚目标时先用 grill-me，明确后再打磨措辞。'),
  interrogate:detail('复述变更意图与范围 → 多位审查者隔离验证不同判断 → 复跑证据，只报告能证明的失败',
    '附位置、复现方式、预期与实际结果的只读结论。','想让 AI 采访你、梳理产品需求时用 grill-me。这里审查已有方案或变更。','先看 blast-radius 找关键调用方，再对高风险改动做一次独立审查。',{
      tags:['design','test'],cost:3,load:'env',needs:['in-your-own-words','arena'],env:['独立审查子 Agent、隔离工作区及可运行的验证入口'],
      limits:'只读审查，不自动修复。只有一个上下文时只能自查，未复现实验不能列作已证实问题。'}),
  how:detail('明确要解释的入口 → 只读子任务沿实现追踪一次完整操作 → 汇总文件、分支和数据变化',
    '可以沿文件位置复查的调用路径和架构说明。','追问历史动机时，当前代码只能说明现状。','理解当前流程后，如果仍不清楚设计取舍，再用 why。',{
      load:'env',env:['可读的源码与只读子 Agent'],limits:'没有子 Agent 时可自行读代码并注明降级。缺源码只能讲一般原理。'}),
  unslop:detail('识别空洞措辞和机械句式 → 保留事实、限定和语气重写 → 检查是否加入了原文没有的观点',
    '保留信息与个人口吻的精简成稿。','不处理冗余代码。简化实现请选 code-simplification 或 ponytail。','技术文档先组织结构，再检查措辞。technical-writing 已含此步骤。',{
      cost:0,limits:'规则举例多为英文，中文只采用能保留原意的表达原则。'}),
  'blast-radius':detail('从差异中找变化的契约 → 追到间接调用方、依赖版本和时序 → 用真实调用验证最关键的兼容假设',
    '受影响路径、真实调用证据和应补的回归范围。','想做无具体改动的全仓盘点时，缺少追踪起点。','缩小到可复现的路径后，用 tdd 写回归。',{
      load:'env',tags:['test','debug'],env:['仓库、变更范围及能执行关键调用的环境'],limits:'静态引用列表无法证明运行时行为，无法执行时要标明假设。'}),
  architect:detail('追踪受影响系统 → 草拟两种类型、签名和模块划分 → 按状态归属、使用路径和调用方负担取舍',
    '模块边界、接口草图、状态归属和备选取舍。','只改局部常量或已有结构足够清楚时。','已有架构耦合难解时先看 improve-codebase-architecture，再为选中边界给出具体形状。',{
      tags:['api','code'],conditional:['大型或争议设计可改用 arena，先核对并行条件'],human:'裁决业务约束和难以逆转的选项'}),
  tdd:detail('把 Bug 变成最小测试或可执行复现 → 看见旧版本因预期原因失败 → 最小修复，重跑原例及相邻契约',
    '修复前失败与修复后通过的成对证据。','还不知道怎样稳定复现时，先建立可靠的反馈路径。','先用 diagnosing-bugs 稳定复现，再用本项固化这条回归。',{
      category:'test',tags:['debug'],load:'env',env:['可复现的缺陷与低成本的验证入口'],conditional:['正式用例代价过高时用可重跑脚本、快照或浏览器复现代替'],
      limits:'专门用于 Bug 修复。没有失败前证据应说明原因，不能把测试改成接受错误行为。'}),
  'benchmark-checklist':detail('先写明测量要改变的决定 → 对齐版本、负载、冷暖状态和噪声 → 核实工作量及边界，解释结果',
    '可复跑的对照条件、可信范围和影响结论的偏差。','还没有性能目标或可比基线时，先定位慢在哪一段。','确定测量可信后，再用 Perf 或 Hillclimb 工作流优化。',{
      category:'perf',tags:['test'],load:'env',env:['可比的基线、候选版本及测量记录'],limits:'只有单个百分比时无法证明提升，最多给出补测清单。'}),
  why:detail('定位引入与后续改动 → 核对提交、PR 讨论和其他原始记录 → 将作者依据与推断分开',
    '按时间排列、带出处的设计取舍解释。','只想知道函数现在如何运行时不用翻遍历史。','把尚未确认的历史推断与当前 how 路径交叉核对。',{
      load:'env',env:['可读的版本历史或决策记录'],conditional:['需要引用远端 PR 讨论时核对访问权限'],limits:'找不到历史就明确说不知道，不能把现状推断当作作者原意。'}),
  'in-your-own-words':detail('提取目标与实际问题 → 用自己的话复述 → 让委托人纠正可能的误解',
    '一段可核对的目标与问题描述。','想得到完整 PRD 或多轮访谈时，这一步过短。','目标一致后按需用 to-spec 记录验收标准。',{cost:0,human:'确认复述是否准确'}),
  'poteto-mode':detail('识别任务并选择对应 Playbook → 只读触发的原则和步骤 → 依条件分派、核验并说明证据',
    '围绕任务选择的工作流、执行结果与验证记录。','小改动、只想用单个技能或预算有限时，直接选择具体能力。','明确需要整套模式时才点名。已选对应 Playbook 时不用再重复调用。',{
      load:'env',cost:3,tags:['plan','review'],required:['按任务选一份同目录 playbooks/ 流程及其触发的 principle-* 原文'],
      conditional:['委派前读 worker.md 与 pstack/agents/poteto-agent.md','文案、设计、验证等按触发条件读取同仓技能。部分步骤使用 cursor-team-kit'],
      env:['完整流程需要对应的宿主角色、工具和可用子 Agent'],limits:'Codex 未必支持 Cursor 的角色、模型和外部插件。不要为了本任务改写配置、开启常驻模式或扩大授权。',human:'关键决策及有外部影响的操作须确认'}),
  recall:detail('圈定相关主题和可用历史 → 对照当前仓库与共享记录 → 给每条线索标状态并选一个下一步',
    '紧凑的现状、重复问题与下一步工作摘要。','只问本轮刚刚改了什么时，直接用 ketchup。','需要给下一位接手者留材料时，用 handoff 输出交接说明。',{
      category:'context',tags:['learn'],load:'env',env:['经许可的相关会话记录与当前项目状态'],limits:'只能依赖实际可见的历史，无法访问旧会话时改用已提供的交接资料。'}),
  ketchup:detail('以用户上次发言为起点 → 只读整理本次变化及已有证据 → 单列尚待用户决定的事项',
    '短进展说明与待决事项。','要跨会话恢复历史时，当前对话的时间窗太窄。','需要长期交接时另用 handoff。',{category:'context',tags:['learn'],cost:0,load:'deps',needs:['bro'],limits:'只借用 bro 的表达方式。只读已有证据，不为汇报重新运行任务。'}),
  teach:detail('定位学习对象和读者水平 → 并行获取 how 的现状与 why 的历史 → 用示例逐层解释并按反馈调整',
    '同时解释运行路径与设计原因的教学说明。','只查一个调用位置或一个历史决定时，选单项更快。','要由学习者主动回答练习题时选 Matt 的 teach。',{
      load:'env',cost:2,needs:['how','why','unslop'],env:['源码、历史记录及可用子任务'],human:'按理解程度调整节奏',limits:'缺少记录时不能确认历史动机。单上下文串行讲解应标出差异。'}),
  reframe:detail('看原始描述和文件 → 区分几种接近的专业概念 → 给出对应术语和重述',
    '术语、各概念的边界和更准确的需求表达。','只想把已经清楚的话缩短时用 bro。','确定术语后用 sharpen 补齐一手材料和验收方式。',{cost:0}),
  bro:detail('取助手上条回答 → 去掉术语和冗长解释 → 用口语保留重点',
    '上一条回复的简明版本。','需要严谨引用、改写外部稿件或整理长文时。','外部稿件换用 unslop，通常无需叠加。',{cost:0}),
  'technical-writing':detail('确认读者与文档用途 → 区分教程、操作指南、参考和解释 → 核对术语、步骤和语气',
    '读者能按步骤执行或快速查阅的技术文档。','短消息或只有一句状态更新时。','涉及技术决策来历时先用 why 取证，再写说明。',{load:'deps',needs:['unslop'],conditional:['有可运行示例时应当按原环境核对命令与输出']}),
  'ketchup-video':detail('沿用 ketchup 的时间范围 → 选择已有截图、差异与数据 → 编排变化和字幕，渲染并检查画面',
    '横向无声进展短片与单列的待决事项。','缺少真实素材，或只要一段进展文字时。','只需文字时选 ketchup，不用启动渲染。',{
      category:'context',tags:['learn'],load:'env',needs:['ketchup'],env:['可用素材、视频渲染与检查工具'],cost:2,limits:'没有渲染器时只能交付分镜或字幕草稿。'}),
  correct:detail('从多次纠正中找重复错误 → 优先用架构、类型和检查消除误用 → 以真实反例验证并记录规则',
    '可阻止同类错误的工程机制和对应证据。','只出现一次且无重复迹象的偶发错误。','可执行的规则落地后，再用 no-prose 评估是否还需长篇说明。',{
      tags:['setup'],load:'env',env:['重复反馈记录、仓库和可运行的检查'],cost:2,limits:'只有一次投诉时先核实是否确实构成同类错误，不擅自改全局规则。'}),
  'create-verification-skill':detail('从项目找启动方式、用户动作和观察点 → 写可重复的验收步骤与功能图 → 在真实入口跑通证明',
    '项目级验收技能草稿、功能清单及实跑证据。','只要这一次验收时，无需维护长期技能。','页面和功能变化后用 maintain-verification-skill 更新。',{
      tags:['setup','web'],load:'env',env:['可启动的应用、隔离测试数据和合适的驱动工具'],conditional:['按项目选择浏览器、终端或接口驱动，参考同目录 references/feature-map-example/'],
      cost:2,limits:'生成草稿不等于安装。无应用环境时只提供待验证说明，不写入默认扫描目录。'}),
  'maintain-verification-skill':detail('比对应用与现有功能图 → 识别入口、断言和覆盖的偏移 → 最小修订并重跑',
    '更新建议、验收步骤差异与重新验证结果。','项目还没有可维护的验收技能时。','没有原始清单时先用 create-verification-skill。',{
      tags:['setup'],load:'env',env:['现有验收技能、功能图和可驱动应用'],cost:1,limits:'先区分陈旧步骤与真实回归，不因测试失败就放宽断言。'}),
  arena:detail('统一题目和可测标准 → 候选在各自目录独立完成 → 交叉评价并选底稿 → 移植有效差异后重新验证',
    '候选比较、选择理由、合成结果及验证证据。','确定方案的机械任务，或只需把不同模块分给不同人。','选定实现后验证真实结果。多个互不相干的任务改用 swarm。',{
      tags:['design'],load:'env',cost:3,needs:['principle-separate-before-serializing-shared-state'],required:['pstack/skills/poteto-mode/SKILL.md 中的 Subagents 约定'],
      env:['至少两个独立候选执行者、隔离输出目录和共同判据'],conditional:['有其他模型供应方时加入独立交叉评判'],limits:'不能把自己多想两次描述成多 Agent 实验，缺少外部评判要说明。',human:'确定评价取舍和资源上限'}),
  swarm:detail('给出完成条件 → 切分不重叠的工作并分发输入 → 核对每个分片证据 → 汇总成功、失败和阻塞项',
    '按分片可追踪的结果清单与未完成范围。','需要共同迭代一个设计，或不同任务必须修改同一位置。','要对同一道题比较多个候选时改用 arena。',{
      load:'env',cost:3,required:['pstack/skills/poteto-mode/SKILL.md 中的 Subagents 约定'],env:['支持子 Agent 和独立分片的环境'],limits:'单会话顺序执行只是降级，不产生真实并行收益。'}),
  'figure-it-out':detail('建立可证伪的完成条件 → 优先实验最大未知项 → 将工作拆为可验证阶段 → 留下选择、结果与复查位置',
    '针对复杂工作的阶段方案、实验记录和验收结论。','已有适合的标准 Playbook 或只有一个明确步骤时。','只需要规划交付物时可用 Multi-phase Plan，无需再执行完整循环。',{
      tags:['plan'],load:'deps',cost:2,required:['pstack/skills/poteto-mode/SKILL.md 的原则索引及命中的原则文件'],needs:['show-me-your-work','principle-prove-it-works'],
      conditional:['涉及不可轻易撤销的架构选择时参考 architect，分片时参考 swarm'],limits:'长时间或高成本实验仍受当前预算、工具与授权限制。'}),
  'show-me-your-work':detail('用统一 TSV 表头立日志 → 逐项写下关键决定、原因、证据指针与结果 → 对照对话检查遗漏',
    '可回放关键取舍的决策日志。','极短任务或只要一句结果时不需要维护日志。','交接时把日志位置与关键未决项写入 handoff。',{
      category:'context',tags:['flow'],load:'env',needs:['unslop'],required:['同目录 references/decision-log-template.tsv 和 scripts/log.sh'],env:['可写的授权目录和兼容 Shell'],conditional:['需要独立核对日志时再使用额外审查者'],limits:'先审查脚本。仅用文字记录时说明没执行日志工具，日志避免写入隐私信息。'}),
  'typescript-best-practices':detail('先核对类型系统原则 → 检查变体、收窄和穷尽分支 → 结合项目类型检查复核',
    '具体到 TS 或 TSX 位置的改进建议和验证方法。','普通 JavaScript 文案改动或与类型无关的页面排版。','对服务边界再用 boundary-discipline 检查不可信输入。',{
      tags:['review'],load:'deps',needs:['principle-type-system-discipline'],conditional:['需要代码模式示例时读同目录 references/patterns.md','证明类型结果时使用项目现有类型检查器']}),
  'no-comments':detail('限定文件或差异 → 独立角色检查注释与掩盖的问题 → 复核受保护注释和越界改动 → 按授权处理根因',
    '应保留、删改或转成约束的注释清单与理由。','许可证、工具指令、反直觉设计原因，不能仅按行数删除。','若原因是重复的代码结构，再用 architect 讨论边界。',{
      tags:['simplify','review'],load:'env',required:['pstack/agents/comment-sicko.md 与 poteto-mode 的子任务约定'],env:['可用的 comment-sicko 角色和独立工作范围'],conditional:['需要调整设计时读 architect'],limits:'原流程可能改动文件。本手册示例只要求清单。没有该角色时只能按规则人工复核。'}),
  'create-formal-verification-skill':detail('选出最难靠样例覆盖的性质 → 依据问题选择模型、证明或有界检查 → 建立可复跑入口，用反例检验',
    '项目验证技能草稿、模型、性质与适用范围。','普通表单错误能用少量样例完整说明时。','已有模型随代码漂移时改用 maintain-formal-verification-skill。',{
      tags:['setup'],load:'env',env:['实际系统约束及适合的验证或证明工具'],conditional:['需要展示 TLA+ 或 Lean 路径时读 statechart'],cost:2,limits:'只对已建模性质和明确边界负责，不能外推为整个实现正确。'}),
  'maintain-formal-verification-skill':detail('定位实现变化 → 对照模型与性质，区分真实缺陷和模型过期 → 修正映射后重新验证',
    '变化分类、模型更新范围与验证结果。','尚无可核对的既有模型或性质时。','若需要向团队解释失败路径，可接 statechart。',{
      tags:['setup'],load:'env',env:['已有验证技能、模型、对应实现和工具链'],cost:2,limits:'不得放宽待证性质来掩盖实现回归。'}),
  statechart:detail('识别 TLA+ 或 Lean 输入及版本 → 运行配套脚本并核对报告 → 用图解释状态、证明和缺口',
    '带模型边界或证明依赖的 Mermaid 图与检查报告。','普通 UI 流程图无需专门验证工具。','没有模型时先选择目标性质，再决定是否使用形式化验证技能。',{
      load:'env',cost:2,required:['同目录 scripts/ 与 references/render.md'],env:['符合脚本要求的 Node、Bun 或 Deno，以及对应的 TLC 或 Lean 工具链'],
      conditional:['Lean 分支核对 v4.34.1，原生 Windows 按上游说明选择解释器'],limits:'不能用手绘图替代工具的验证结论。'}),
  'poteto-help':detail('确认要解决的问题 → 只读对应的指南、技能或流程 → 给出可发送的用法和出处',
    '基于原文件的 pstack 入口建议与调用示例。','已经明确选择某项能力并希望立即执行时。','选择一个合适入口即可，不会因为咨询就启动整套模式。',{
      load:'deps',cost:0,required:['按问题读取 pstack/README.md、docs/guide/ 或目标技能中的相应原文'],conditional:['查任务配方或提问方式时用同目录 references/recipes.md 或 references/prompting.md'],
      limits:'上游以 Cursor 为主，使用 Codex 时需核对当前会话的实际名称。'}),
  'setup-pstack':detail('确认宿主可见的模型 → 选择角色与推理预算 → 解释配置将作用于哪些后续任务',
    '角色、模型和预算的配置建议，默认只读。','只想使用一个临时技能，不希望更改长期配置时。','只问用法选 poteto-help。',{
      load:'env',env:['原流程面向 Cursor 的模型列表、Task 与规则文件机制'],limits:'原版会写 ~/.cursor/rules/pstack-models.mdc。Codex 仅解释差异，不按该路径写配置。',human:'由使用者决定可用模型和预算'}),
  'automate-me':detail('核对已有个人模式和历史习惯 → 访谈哪些约定值得保留 → 写成可复用的模式草稿并让本人试读',
    '反映个人工作约定的模式技能草稿。','单一任务流程或偶尔出现的偏好。','只想编写具体任务技能时选 writing-skills。',{
      load:'env',cost:2,needs:['unslop'],env:['可用的个人材料和 Cursor 内置 create-skill 能力'],limits:'在 Codex 中可整理草稿，不能冒充 Cursor 原生创建流程。不得直接写进扫描目录。',human:'本人筛选约定并审阅草稿'}),
  reflect:detail('读本次对话中的纠正与发现 → 只保留长期有效且能改变行为的经验 → 定位已用技能，提出修改并等待审阅',
    '建议采纳、舍弃与待办三类清单，附具体目标技能。','普通进展总结或从未用过目标技能时。','明确要修改的条目后再用 writing-skills 做对照试验。',{
      tags:['context'],load:'deps',required:['当前对话及实际使用过的目标 SKILL.md'],limits:'不得改插件缓存。默认只给建议，持久记忆和配置写入另需授权。',human:'确认哪些改动值得保留'}),
  'no-prose':detail('盘点规则和说明 → 将能执行的规则转成检查 → 对剩余文字做盲测删减对照 → 根据证据决定去留',
    '规则去留依据、自动检查建议和待验证项。','只是想让一段文案更短，或没有可重复的任务样本时。','先用 writing-for-agents 理清信息结构，只有要验证去留时再做对照。',{
      category:'context',tags:['setup'],load:'env',needs:['principle-encode-lessons-in-structure'],required:['pstack/skills/poteto-mode/playbooks/eval.md'],env:['可隔离的对照样本与独立评判条件'],cost:3,
      limits:'没有对照只可标记删减候选，不自动改动 AGENTS.md 或全局规则。'}),
  'make-bot-ui':detail('明确按钮和例程契约 → 设计浏览器到服务端的转发 → 验证请求与状态反馈',
    '可交互控制页的原型或可行性分析。','一般网页表单，或没有 Grok Bot 例程支持时。','只做前端体验时选 frontend-ui-engineering。',{
      tags:['web'],load:'env',env:['Grok Bot 例程、Webhook、可用的本地服务及受控网络环境'],cost:2,limits:'默认只用模拟数据。真实服务、外部请求与凭据处理必须单独获准。'})
};

// Principles are independently named SKILL.md entries, unlike the playbooks.
const principles = {
  'fix-root-causes':detail('稳定复现 → 追到首个违背约定的步骤 → 在源头修复并回放原例','最早偏差位置与回归路径。','只有静态片段且没有现场时，不能直接声称根因已证实。','复现不稳定时先用 diagnosing-bugs。',{category:'debug',tags:['review'],conditional:['验证根因时需能复现问题的输入和环境']}),
  'attack-the-premise':detail('列出同一处失败的不同修法 → 写出共享前提 → 用最小实验直接反证','得到支持或被推翻的前提与下一项实验。','首次出现且原因清楚的错误。','如果前提不成立，重新确定边界后再修复。',{category:'debug',tags:['design']}),
  'prove-it-works':detail('识别真实交付物 → 走用户入口并查看实际状态 → 将观察与承诺逐项对应','真实入口、结果与未覆盖的检查。','只在讨论备选概念、尚无产物时。','要把重复验收做成固定流程，再用 create-verification-skill。',{load:'env',env:['可观察的实际产物与必要运行条件'],limits:'截图不能替代数据写入证据。不可达的入口须列为未验。'}),
  'test-behavior-not-implementation':detail('列出公开行为 → 断言结果、错误和可见副作用 → 用内部重构检验测试稳定性','关注对外契约的断言建议。','内部操作顺序本身就是公开契约时，要保留相应约束。','将断言交给一套 TDD 流程验证。'),
  'explain-the-number':detail('写下影响决策的阈值 → 核对工作量、瓶颈和噪声 → 用额外观测排除替代解释','带适用条件和不确定性的数字解释。','没有原始记录时不能给精确结论。','拿到基准实验后用 benchmark-checklist 核查可比性。',{category:'perf',tags:['test']}),
  'sequence-verifiable-units':detail('按依赖排序 → 为每步定义检查点 → 通过后继续下一步','每个阶段都能验收的变更顺序。','一次独立改动无须再拆阶段。','跨多次合并时使用 Multi-phase Plan 补全每步证据。',{category:'plan',tags:['flow']}),
  'guard-the-context-window':detail('估计材料体量 → 大段读取按目标切分 → 主会话保留结论与原文位置','可回查的浓缩证据和上下文分工。','短小而相互依赖的材料不宜反复分割。','跨会话转交时用 handoff 保留决策。',{category:'context',tags:['flow'],conditional:['适合委派的大块材料需获准的独立读取者'],limits:'减少重复读取无法消除已经进入当前上下文的内容。'}),
  'never-block-on-the-human':detail('区分已授权可逆操作与关键决策 → 做可继续的工作 → 汇总假设、阻塞与待决项','已完成部分、可回退选择与必要决策。','有外部影响或缺授权的操作不能据此直接进行。','长任务先用 show-me-your-work 记录关键选择。',{human:'仅裁决不可替代的决策'}),
  'outcome-oriented-execution':detail('明确迁移后应有形态 → 识别短命的中间状态 → 按最终路径检查进度','最终架构与阶段验收条件。','仍有正式对外兼容义务时不能跳过迁移窗口。','涉及外部消费者时配合 deprecation-and-migration。',{category:'plan',tags:['flow','design']}),
  'foundational-thinking':detail('列出读写与并发模式 → 明确状态所有者 → 先验证基础结构再加特性','核心数据形状、访问模式与基础检查。','一次性无状态小函数无需设计整套数据模型。','多分支业务再用 model-the-domain 表达合法变化。',{tags:['api']}),
  'model-the-domain':detail('列出状态、事件和不变量 → 选择表、状态机或类型 → 用非法转换检查边界','状态转换和规则归属明确的模型。','只想统一团队词汇、尚不涉及代码结构时。','先用 domain-modeling 确定词义，再将规则编进结构。',{tags:['api','code']}),
  'type-system-discipline':detail('区分同形异义的数据 → 用类型表达合法组合 → 穷尽分支并在边界解析','能阻止错误组合的类型与签名。','动态输入还未校验时，单纯类型断言无效。','TypeScript 项目可直接选 typescript-best-practices，已包含这条原则。',{tags:['code','api']}),
  'boundary-discipline':detail('找出系统边界 → 校验外部输入并转换错误 → 内层使用可信结构','边界解析、错误分类和内层契约。','函数只是转发已验证的内部数据时避免重复校验。','面向使用者设计接口时接 api-and-interface-design。',{tags:['api']}),
  'redesign-from-first-principles':detail('假设需求从开始就存在 → 对照原有结构和理想边界 → 明确值得迁移的差异','留用、替换和迁移的判断依据。','不改变现有结构就能完整实现的小需求。','确认边界后用 Refactoring 按行为不变的次序实施。',{tags:['simplify']}),
  'experience-first':detail('还原用户目标 → 逐步检查操作负担 → 以用户结果而非开发便利取舍','保留、简化或去掉某项交互的理由。','没有用户路径的纯内部实现细节。','界面方案落定后用 frontend-ui-engineering 检查实际状态。',{tags:['web','words']}),
  'exhaust-the-design-space':detail('提出互相有差异的方向 → 做两三个小原型 → 用同一任务比较手感与成本','原型差异与取舍建议。','团队已经有适用的交互规范或技术约束时。','决定做试验时用 prototype 选择最小验证形式。',{cost:2,tags:['web','words'],conditional:['需要验证交互手感时应提供能运行的原型环境']}),
  'laziness-protocol':detail('定位重复决策 → 尝试删除或复用 → 只保留解决问题所需的路径','最小方案、可删除的层次和验证范围。','删减会破坏明确业务要求、可访问性或必要保护时。','若偏好按已有代码、标准库、已装依赖依次选择，可换用 ponytail。',{category:'simplify',tags:['code']}),
  'minimize-reader-load':detail('沿调用路径数跳转层次 → 找出同时要记住的状态 → 消除无收益的中转并缩短作用域','阅读路径和具体简化建议。','边界承担隔离责任时，不能只为减少行数合并。','明确目标路径后用 code-simplification 核验语义。',{category:'simplify',tags:['code','review']}),
  'subtract-before-you-add':detail('先列出失效路径 → 核实没有使用方 → 隔离删减与新增并分开验证','删减候选、依赖证据与后续变更顺序。','尚不能确认老路径是否有外部调用者时。','用 blast-radius 先追踪不明显的使用者。',{category:'simplify',tags:['code']}),
  'migrate-callers-then-delete-legacy-apis':detail('盘清内部调用方 → 切换并按新契约验证 → 核实旧引用清零再退役','调用方迁移清单与旧接口退役条件。','无法一次性控制外部消费者的公共 API。','公开接口用 deprecation-and-migration 设计过渡期。',{category:'api',tags:['code','ops']}),
  'build-the-lever':detail('圈出可重复动作 → 设计可重跑工具 → 用代表输入校验结果和重跑行为','可重复使用的脚本、生成器或验证方法。','只会执行一次且几行就能验证的修改。','有副作用的工具再用 make-operations-idempotent 验证重试。',{tags:['ops']}),
  'make-operations-idempotent':detail('列举重试与中断点 → 设计可识别的目标状态 → 重放相同操作验证收敛','幂等策略及重复请求、中途失败用例。','不可重复的真实操作要先准备隔离环境。','若还有多方并发写入，检查是否能先隔离共享状态。',{tags:['api','ops']}),
  'separate-before-serializing-shared-state':detail('定位竞争的共享对象 → 优先按任务隔离写入 → 必须合并时指定单一写入者','并行工作区或数据隔离策略与合并点。','本来就是单写入者的顺序任务。','确认隔离后再交给 dispatching-parallel-agents。',{tags:['flow','api']}),
  'encode-lessons-in-structure':detail('找出重复纠正的规则 → 选择类型、检查或脚本 → 让错误示例触发失败，保留必要判断说明','工程化约束或带示例的判断规则。','偏好不稳定、无法定义正反例时。','积累了多类反复错误时，先用 correct 找系统性原因。',{tags:['context','test']})
};

// Keep the original Astra guidance separate from the problem each article addresses.
const problems={
  sharpen:'含糊的提示词经常引来更多功能，却没有更可靠的结果。把原始材料、专业方法和验收依据补齐，任务范围仍保持不变。',
  interrogate:'作者和同一段对话里的审查者容易共享盲点。把意图和差异交给独立审查者，每个发现都要能重新观察到。',
  how:'只按目录讲解，很难知道一次操作究竟经过哪些模块。跟着实际输入走，能看清数据在哪里变化、错误从哪里返回。',
  unslop:'文字可能读起来很流畅，却堆满重复判断和虚假细节。逐句删掉无信息量的表达，再核对事实和语气。',
  'blast-radius':'只查函数引用会漏掉默认值、间接使用者和异步时序。沿真实契约找到关键假设，再验证它是否仍成立。',
  architect:'直接开始写代码，往往写到一半才发现多个模块都在维护同一份状态。先比较两套边界，找出哪一种最少让调用方操心。',
  tdd:'先修再测，可能得到一条在旧代码上也会通过的测试。先证明它能抓住这个 Bug，再用同一例子证明修复。',
  'benchmark-checklist':'看似更快的版本也可能少做了工作，或者只命中了热缓存。先确认两轮真的可比，再讨论数字。',
  why:'代码只能证明现在怎么做。引入时的限制和被否决的选项，要回到当时的提交和讨论中查。',
  'in-your-own-words':'同一句需求可能被理解成两个不同目标。让模型先用自己的话复述，容易在开工前发现偏差。',
  'poteto-mode':'跨模块任务容易漏掉设计、影响核对或最终验证。它根据任务选一条主流程，在实际步骤上补充所需能力。',
  recall:'旧对话里的下一步可能早已完成。结合当前分支和可见记录，分清哪些线索还能用。',
  ketchup:'长时间的工作记录混着计划、尝试和实际结果。只回看上次发言后的变化，单独标出你需要决定的事项。',
  teach:'只讲实现容易忽略设计动机，只讲历史又难以定位源码。把两条线放在同一例子里，按学习者的理解速度讲解。',
  reframe:'同一个口语描述可能对应不同专业问题。找到可查证的术语和边界，后续检索和讨论才不会走偏。',
  bro:'上一条回复术语密集，读完仍不清楚结论。用简短的日常说法保留真正需要知道的内容。',
  'technical-writing':'一篇文档同时教入门、罗列参数和解释历史，读者往往找不到下一步。先决定读者是来学习、操作、查阅还是理解。',
  'ketchup-video':'界面变化和连续操作很难用文字说清楚。用已有画面串起关键变化，减少读者来回翻看记录的时间。',
  correct:'同一条口头提醒在下一次会话可能丢失。追踪多次纠正的共性，优先让项目结构或检查机制拦住错误。',
  'create-verification-skill':'每次验收都从头猜启动方式、测试数据和操作入口，容易漏步骤。把真实跑通的方法整理成可重用说明。',
  'maintain-verification-skill':'验收脚本可能仍然绿灯，却只走了旧入口。将当前功能逐项对回操作和断言。',
  arena:'只做一种方案，难以判断质量差异来自设计还是执行。让候选独立完成同一个目标，再用共同标准比较。',
  swarm:'同一类检查要覆盖许多目录，单个会话容易遗漏或装入太多材料。给分片统一格式，并列出所有没能完成的部分。',
  'figure-it-out':'既有流程套不上当前问题时，固定清单可能让工作一直绕着未知点走。把最大的未知先变成可检查的实验。',
  'show-me-your-work':'最终差异通常看不到哪些尝试失败了。记录改变方向的决定和证据位置，便于接手者快速复核。',
  'typescript-best-practices':'随处使用类型断言会把不合法状态留到运行时。用具体的联合类型、收窄规则和穷尽分支压缩出错空间。',
  'no-comments':'重复描述会随代码变化而过时，但删掉关键原因也会制造误解。让独立审阅者提出候选，由上层复核例外。',
  'create-formal-verification-skill':'普通用例只能覆盖手写的执行顺序。把关键性质、状态空间和边界写清，才有办法系统地检验并发交错。',
  'maintain-formal-verification-skill':'验证工具通过可能只说明旧模型成立。核实模型与最新实现的映射，再判断是哪一方需要修正。',
  statechart:'长状态轨迹和证明依赖难以直接阅读。将关键转移和分支画成图，保留可以回到原报告的证据。',
  'poteto-help':'同一套插件里同时有技能、角色和工作流。先找对应原文，再给出适合当前宿主的入口，避免误触发完整工作。',
  'setup-pstack':'不同角色的可用模型和推理预算未必相同。先检查宿主实际支持的选项，避免照抄不兼容的配置。',
  'automate-me':'个人习惯散落在多次对话中。筛出稳定、可复用且真的会改变行动的约定，整理成可审阅的草稿。',
  reflect:'复盘容易得到一串泛泛建议。把每条经验关联到本次用过的技能，检查它下次是否真的会改变做法。',
  'no-prose':'越积越多的常驻说明会挤占当前任务的空间。能执行的先落成检查，其余用对照样本判断能否删减。',
  'make-bot-ui':'把调用细节直接塞进页面会混淆浏览器和服务端的职责。把按钮交互、请求转发和结果反馈分开描述。'
};
const writing=new Set(['sharpen','reframe','unslop','bro','technical-writing']);
export const pstack = skills.map(article=>{
  const {id, related, ...original}=article;
  const leaf=id.startsWith('principle-');
  const extra=leaf?principles[id.slice(10)]:tasks[id];
  if(!extra) throw new Error('缺少 pstack 说明 '+id);
  const tags=new Set(extra.tags||[]);
  if(leaf) tags.add('principle');
  if(writing.has(id))tags.add('words');
  return {
    ...original,slug:id,kind:leaf?'principle':'skill',path:'pstack/skills/'+id+'/SKILL.md',
    related:'pstack:'+related,load:'solo',cost:leaf?0:1,required:[],conditional:[],env:[],
    human:'有关键歧义时确认',limits:leaf?'可单独点名这条原则。验证结论取决于可用的项目证据。':'临时使用仅覆盖所读指令，任务需要的真实材料仍须可用。',
    problem:leaf?original.when:problems[id],...extra,
    category:writing.has(id)?'writing':extra.category||original.category,tags:[...tags]
  };
});
