import {packs} from './packs.mjs';
// Order and recommendation reasons are editorial decisions for each scenario, not measured scores.
// One row is one choice, followed by the concrete condition that makes it worth choosing.
function group(id,title,goal,native,pair,avoid,rows) {
  return {id,title,goal,native,pair,avoid,choices:rows.map(([id,reason])=>({id,reason}))};
}
const originalGroups=[
  group('clarify','需求澄清与方案探索','先分清要解决的问题，再决定是否值得做原型。',
    '只需确认理解时，让模型用两三句话复述目标、约束和验收标准。','追问达成共识后，用 to-spec 记录范围。决定不了交互时再做原型。','访谈选一种。interrogate 面向已有方案，不替代需求访谈。',[
      ['matt:grill-me','你能参与讨论，希望按决策依赖逐层追问。'],
      ['super:brainstorming','从零做新项目，需要在不同方案间取舍。'],
      ['matt:grill-with-docs','已有代码和团队术语，需要边谈边记词表和决策。'],
      ['addy:idea-refine','只有一个点子，先比较产品路线并圈定首版。'],
      ['addy:interview-me','连实际用户和动机都还不清楚，逐问校准。'],
      ['matt:to-questionnaire','答案在外部负责人手里，改为准备书面问卷。'],
      ['pstack:in-your-own-words','只有一次理解偏差，快速核对复述。'],
      ['pstack:interrogate','已经有方案，需要独立验证关键风险时再用。']
    ]),
  group('spec','产品与需求规格','把范围、边界和验收条件整理成一份规格。',
    '范围只涉及一个小改动时，写出用户、预期行为和一个反例就够了。','访谈后选一种规格写法，确认后再拆工单。','不要对同一范围重复生成两份互相冲突的 PRD。',[
      ['addy:spec-driven-development','从零起草 PRD，需要首版范围、拆分能力和验收标准。'],
      ['matt:to-spec','已有完整讨论和团队工单约定，直接整理决定和测试边界。'],
      ['matt:grill-with-docs','规则有歧义，先把业务术语和关键取舍谈清。'],
      ['matt:domain-modeling','争议在名词和业务规则，先用具体例子验证含义。']
    ]),
  group('plan','项目规划与任务拆解','从可验收的交付切片开始，按实际依赖安排顺序。',
    '一两个文件就能完成时，直接列出改动点和复测步骤。','选择一个规划层级。已经有规格时再用 to-tickets 分成可追踪工单。','不必把一份简短清单先后转写成路线图、工单和超细计划。',[
      ['addy:planning-and-task-breakdown','从一个开发目标出发，先切成小而可验证的任务。'],
      ['super:writing-plans','规格已确定，需要细到路径、步骤与命令的执行稿。'],
      ['matt:to-tickets','希望在工单体系里表达依赖、阻塞与可并行部分。'],
      ['pstack:multi-phase-plan','涉及多个 PR，需要明确依赖和每次合入的验收依据。'],
      ['matt:wayfinder','跨很多次会话，需要长期路线和阶段性决策。'],
      ['pstack:principle-sequence-verifiable-units','已有计划，但每步缺少独立的验证点。'],
      ['pstack:figure-it-out','目标跨领域，标准计划装不下关键实验。']
    ]),
  group('read','读懂陌生项目','区分当前实现、历史动机和需要系统学习的内容。',
    '看单个函数时贴上输入和期望，让模型解释关键分支即可。','how 查今天的运行路径，why 再补历史。想两者一起讲可选 pstack teach。','两套 teach 目标不同，一次讲解无需建立长期学习档案。',[
      ['pstack:how','顺着一个用户操作定位真实入口、调用方和数据流。'],
      ['pstack:why','查为什么这样设计，重点找引入变更时的原始记录。'],
      ['pstack:teach','把设计历史和运行方式串成一堂讲解。'],
      ['matt:teach','想通过持续练习检验掌握程度，并保留学习进度。'],
      ['pstack:investigation','有明确技术疑问，只需带出处的调查结论。'],
      ['addy:context-engineering','仓库太大，先挑出值得读的材料。']
    ]),
  group('research','调研与决策记录','核对会影响实现的事实，再保留可追溯的理由。',
    '已有一小段版本明确的说明时，直接让模型解释含义。','research 比较证据，定案后用 documentation-and-adrs 记录选择。','已有足够一手材料时，不必重复做两轮相同资料检索。',[
      ['addy:source-driven-development','担心 API 已经变更，需要按当前版本官方文档核实用法。'],
      ['matt:research','要比较多个来源，留下下次能继续用的研究笔记。'],
      ['addy:documentation-and-adrs','决定已作出，需要说明当时的背景、代价和替代项。'],
      ['pstack:why','项目已经这样设计了，先从历史找依据。'],
      ['pstack:technical-writing','材料齐备，想让面向使用者的文档更清楚。']
    ]),
  group('architecture','架构设计与重构','先确定边界和必须保留的行为，再安排迁移。',
    '单个函数的命名或提取，给出输入输出和限制即可。','找出耦合热点后用 architect 画边界，实际改造时用 Refactoring 守住原行为。','同一边界无需再跑三轮架构探索。公开 API 的兼容单独核对。',[
      ['matt:improve-codebase-architecture','已有老项目，需要先找出最有价值的重构切入点。'],
      ['pstack:architect','要设计新结构，比较状态归属、接口和调用方负担。'],
      ['pstack:refactoring','目标已定，需要实际改代码且证明外部行为不变。'],
      ['matt:codebase-design','正在讨论一个模块的接口应该隐藏多少复杂度。'],
      ['addy:api-and-interface-design','关键交界处是对外 API，需要明确请求和错误契约。'],
      ['addy:deprecation-and-migration','必须分阶段替换旧技术或兼容外部使用方。'],
      ['pstack:principle-redesign-from-first-principles','多轮局部修补后需要重新判断设计起点。']
    ]),
  group('api','领域、数据库与 API','先确定业务含义和读写方式，再决定对外契约。',
    '只改一条已定字段说明时，直接指出接口与预期即可。','先以业务例子澄清规则，再设计类型和 API，最后核对外部输入。','这些方法可以帮助设计数据模型。具体数据库的索引与事务还要查引擎文档并实测。',[
      ['addy:api-and-interface-design','要设计 HTTP 接口或公共函数，包括错误和兼容约定。'],
      ['matt:domain-modeling','需要梳理业务流程、角色和容易混淆的概念。'],
      ['pstack:principle-foundational-thinking','设计数据库或核心数据结构，先核对访问路径与所有权。'],
      ['pstack:principle-model-the-domain','规则已经明确，需要把状态和转换写进数据结构。'],
      ['pstack:principle-boundary-discipline','要把外部数据校验集中在系统边界。'],
      ['pstack:principle-make-operations-idempotent','重复提交或重试必须得到一致结果。'],
      ['addy:security-and-hardening','设计新功能时要明确授权边界与数据保护要求。'],
      ['pstack:typescript-best-practices','边界落到 TS 或 TSX，需要具体的类型写法。']
    ]),
  group('implement','功能开发与执行','根据输入是功能、计划还是工单，挑选合适的实施方式。',
    '小功能边界和验证都很明确时，直接要求完成最小修改并复测。','已定方案先拆成可用切片，最后用交付前核验检查真实结果。','按工单开发与按整份计划开发二选一，不重复派发同一工作。',[
      ['addy:incremental-implementation','做一个新功能，希望每一步都能运行和验证。'],
      ['matt:implement','已有单张工单和项目约定，要按该工单完成。'],
      ['super:executing-plans','已有实施计划，希望当前会话逐项完成并留存验证。'],
      ['pstack:feature','涉及多个模块，需要设计、委派、真实入口验收。'],
      ['matt:implement-spec','规格和工单依赖都已明确，按可执行集合推进。'],
      ['pstack:principle-build-the-lever','同类修改反复出现，需要生成器或可重复脚本。']
    ]),
  group('debug','Bug 修复与调试','复现是否稳定、原因是否清楚，决定从哪一步开始。',
    '拼写或明确的一行错误，直接要求最小修复并重跑原例。','先建立可重复的失败信号，再查根因并固化一条回归。','已有稳定复现就跳过专门的复现流程。不要同时启动三份完整调试流程。',[
      ['super:systematic-debugging','跨层报错、反复修不好，先对照正常路径逐一验证假设。'],
      ['matt:diagnosing-bugs','偶发或难以复现，先建立能稳定判断对错的反馈循环。'],
      ['addy:debugging-and-error-recovery','构建、配置或运行失败，需要保留现场并有序恢复。'],
      ['pstack:bug-fix','有独立执行环境，需要从复现跟进到修复和真实验收。'],
      ['pstack:principle-attack-the-premise','多次失败都依赖同一前提，先直接验证这个前提。'],
      ['pstack:principle-fix-root-causes','只想约束排查方向，追踪源头即可。'],
      ['pstack:tdd','根因清楚，已有低成本复现，重点是留下回归。'],
      ['pstack:runtime-forensics','问题只在真实运行时发生，需要采样。']
    ]),
  group('tdd','测试驱动开发','根据测试入口、项目习惯和失败类型选择一套红绿循环。',
    '已有明确用例，只是调整固定输入时，直接运行目标测试并核对结果。','先确定可观察的行为，选一种 TDD，最后再走真实用户入口。','四套 TDD 不要叠加。pstack 的 tdd 专注缺陷修复。',[
      ['super:test-driven-development','希望严格看到预期的红灯，再用最小实现转绿和重构。'],
      ['matt:tdd','与团队先约定通过哪些公开接口测行为，避免断言内部实现。'],
      ['addy:test-driven-development','要先识别项目已有测试工具，再写适合该工程的用例。'],
      ['pstack:tdd','修已知 Bug，有成本很低的回归入口。'],
      ['pstack:principle-test-behavior-not-implementation','只想改进现有断言，避免和内部结构绑定。']
    ]),
  group('simplify','代码精简与反过度设计','先判断是现有实现太复杂，还是写之前就要限制扩张。',
    '已知一段无用分支，直接说明行为约束和验证方法即可。','动手前用 Ponytail 收敛范围，已有冗余时再选代码简化。','无需同时套三份极简原则。unslop 针对文案，不能用来清理代码。',[
      ['addy:code-simplification','代码已能运行，想在保持行为的前提下降低理解成本。'],
      ['pony:ponytail','希望 AI 少加新层次，按项目、平台、已有依赖的顺序复用。'],
      ['karpathy:karpathy-guidelines','同时存在擅自假设、顺手改动和缺少验证的问题。'],
      ['pstack:principle-laziness-protocol','只约束一处改动，保留最小完整路径。'],
      ['pstack:principle-minimize-reader-load','问题是调用层次和同时要记住的状态太多。'],
      ['pstack:principle-subtract-before-you-add','准备加新功能，先确认可以移走哪些旧分支。'],
      ['pstack:no-comments','代码本身清楚，想专项复核重复的注释。'],
      ['pstack:comment-sicko','只想了解注释审阅角色如何处理保留例外。'],
      ['pstack:unslop','仅当要处理的是说明文字或汇报里的 AI 腔时选它。']
    ]),
  group('review','代码审查与质量保证','区别审查一份差异、整个仓库、已有反馈和完成证据。',
    '范围很小且预期清楚，要求按影响列出有依据的问题即可。','先按范围选择评审方式，收到建议后逐条核实，最后复测。','同一份差异优先做一轮有范围的评审。验证结果和评审代码分别回答不同问题。',[
      ['pony:ponytail-review','审查当前修改，希望只读、快速判断先修什么。'],
      ['addy:code-review-and-quality','需要多维度检查，并能提供可验证的隔离环境。'],
      ['matt:code-review','规格已知，要把项目规范与实际需求分开审。'],
      ['pstack:interrogate','高影响变更，需要多个独立视角并实跑关键结论。'],
      ['pony:ponytail-audit','目标是整个仓库，需按影响选取关键路径。'],
      ['super:requesting-code-review','想把明确的提交范围交给独立评审者。'],
      ['super:receiving-code-review','已经收到评审意见，担心照单全收。'],
      ['addy:doubt-driven-development','需要独立复核关键判断，而非再给同一会话追加问题。'],
      ['super:verification-before-completion','关注的是“已完成”是否有刚刚运行过的证据。'],
      ['pstack:principle-prove-it-works','要从真实入口和写入结果证明交付。'],
      ['pstack:blast-radius','改动不大，但很难判断间接受影响的使用方。']
    ]),
  group('verify','验收与真实效果','把完成声明还原为用户可观察的步骤和证据。',
    '只有固定的构建或测试命令时，要求给出当前版本的实际结果和退出状态。','先做真实操作，再根据证据逐项核对承诺。','一次验收不必先生成长期维护的技能。不能把静态检查当作界面已通过。',[
      ['super:verification-before-completion','想确认 AI 的每条完成声明都有新鲜的验证依据。'],
      ['addy:browser-testing-with-devtools','必须打开浏览器操作、查看网络请求或确认渲染结果。'],
      ['pstack:principle-prove-it-works','想把验收从编译通过推进到实际结果。'],
      ['pstack:create-verification-skill','每次发布都重复验收同一应用，需要固定步骤。'],
      ['pstack:maintain-verification-skill','已有验收脚本与真实页面发生偏移。'],
      ['pstack:visual-parity','组件迁移后要求像素差异可核查。']
    ]),
  group('agents','多 Agent 协作','先分清是不同目标并行、同题竞选，还是按计划串行评审。',
    '任务共享同一状态或只有一个改动点时，用一个会话顺序处理。','先隔离写入范围，再选一种派发方式，最后由主会话统一验收。','同题多方案与分片并行不要混用。没有独立执行条件时如实改成串行。',[
      ['super:dispatching-parallel-agents','任务互不依赖，想并行处理不同模块。'],
      ['pstack:swarm','同一检查需要覆盖很多对象，结果要按统一格式汇总。'],
      ['pstack:arena','同一问题想比较多个独立实现并组合长处。'],
      ['super:subagent-driven-development','已有明确计划，每项需要独立实现、复审和返修。'],
      ['matt:implement-spec','输入是规格与依赖工单，需按就绪顺序分配实现。'],
      ['pstack:principle-separate-before-serializing-shared-state','瓶颈在共享写入，先设计隔离方式。'],
      ['pstack:poteto-agent','想了解 pstack 的执行角色和主会话怎样分工。']
    ]),
  group('performance','性能优化与对照实验','分清定位瓶颈、校验测量和持续迭代。',
    '只是解读一小段已有统计时，给出样本与指标口径直接问即可。','先验证测量方法，再选择一次修复或多轮实验。','已有轨迹就优先分析，不重复抓取。没有可比基线时不宣称提升。',[
      ['addy:performance-optimization','网站或 API 变慢，先确定该量什么、哪里最值得优化。'],
      ['pstack:perf-issue','有具体可复现的性能退化，需要基线、修正和复测。'],
      ['pstack:benchmark-checklist','已有提速数字，重点怀疑测量口径或工作量变化。'],
      ['pstack:hillclimb','指标与预算已定，需要持续试验、逐项保留或撤回。'],
      ['pstack:trace-forensics','手里已经有性能轨迹或堆快照。'],
      ['pstack:runtime-forensics','需要从运行中的应用取得现场数据。'],
      ['pstack:principle-explain-the-number','更关心数字能否支持具体决策。']
    ]),
  group('skills','编写、评测与改进 Agent','分清是在写技能、测效果、复盘过程，还是改进工作环境。',
    '一次性的请求直接补充材料和验收标准，无需创建永久 Skill。','从复盘提取一个反复出现的问题，改成可测试的指令或检查，再用对照样本验证。','简单文字调整不用多轮盲测。能用工程检查保障的规则，无须反复塞进上下文。',[
      ['super:writing-skills','创建或修改 Skill，想用失败案例证明指令有用。'],
      ['pstack:eval','构建评测集，在相同条件下比较多个版本。'],
      ['matt:retro','复盘一次 AI 开发，找到流程、环境和沟通中的摩擦。'],
      ['matt:writing-for-agents','改善 AGENTS.md、技能说明和代理会读到的文档。'],
      ['addy:context-engineering','模型遗漏关键信息或上下文被无关材料挤满。'],
      ['addy:constraint-driven-development','要把质量要求变成能稳定执行的工程检查。'],
      ['pstack:reflect','想把本次教训具体定位到已用技能的修改位置。'],
      ['pstack:authoring-a-skill','在 Cursor 体系里检查技能结构、元数据与引用。'],
      ['pstack:no-prose','需要用盲测判断常驻规则的删减是否安全。'],
      ['pstack:automate-me','想把个人工作约定汇成一份模式草稿。'],
      ['pstack:correct','同类错误多次发生，需要从仓库结构预防。']
    ]),
  group('principles','工程原则与开发习惯','按问题选择一条约束，或一套覆盖完整任务的规则。',
    '要求仅有一两条时，直接写在任务里，明确哪些文件不能动。','需要更细时，用一条 pstack 原则约束具体问题，再按真实结果验收。','Ponytail、Karpathy 和懒惰协议都限制无谓扩张，通常选一种即可。',[
      ['karpathy:karpathy-guidelines','希望在一次任务里兼顾假设、简洁、改动范围和验证。'],
      ['pony:ponytail','主要担心过度设计，还希望按强度决定是否挑战需求。'],
      ['pstack:principle-laziness-protocol','单独约束修改规模和重复判断。'],
      ['pstack:principle-prove-it-works','只想纠正跳过真实验收的习惯。'],
      ['pstack:principle-encode-lessons-in-structure','同类错误反复出现，可以把要求变成机器检查。'],
      ['addy:constraint-driven-development','希望团队能持续执行看得见的质量门槛。'],
      ['addy:doubt-driven-development','重要判断需要第二个独立视角复核。'],
      ['pstack:principle-type-system-discipline','希望在编译时阻止非法状态。'],
      ['pstack:principle-never-block-on-the-human','希望减少低风险决定上的往返确认。'],
      ['pony:lifecycle','想核对常驻规则与临时点名之间的实际差异。']
    ]),
  group('web','前端界面与可用性','区分设计、浏览器交互和可访问性验收。',
    '颜色、间距等明确的小改动，沿用现有组件并看一眼实际渲染即可。','用 frontend-ui-engineering 完成页面，再用浏览器走一次真实路径。','没有旧版基线时不要用像素一致性来评判新设计。',[
      ['addy:frontend-ui-engineering','想改善页面层级、布局、交互和各种界面状态。'],
      ['addy:browser-testing-with-devtools','页面已经实现，需要实际操作并查看渲染或网络。'],
      ['addy:accessibility-engineering','需要键盘、焦点、语义或读屏专项验收。'],
      ['pstack:visual-parity','希望技术迁移前后保持相同外观。'],
      ['matt:prototype','方案尚未决定，先做一个小的可操作样品。'],
      ['pstack:prototype','需要同一入口切换不同方案，用测量或观察做选择。'],
      ['pstack:make-bot-ui','已有 Grok Bot 例程，需要专用控制页。'],
      ['pstack:principle-experience-first','争议在功能取舍和用户的操作成本。'],
      ['pstack:principle-exhaust-the-design-space','现有方案过于相像，需要探索不同交互方向。']
    ]),
  group('delivery','上线、监控与回滚','先明确变更发生在哪里，以及怎样发现失败和恢复。',
    '只是解释一段已有构建日志时，直接给脱敏后的错误与项目命令。','先补观测与回退条件，再核对发布准备。迁移项目额外检查旧消费者。','部署应用和合并 PR 是两个步骤。准备清单不会自动授予任何生产权限。',[
      ['addy:shipping-and-launch','需要部署准备、分批发布策略、上线检查与回滚条件。'],
      ['addy:ci-cd-and-automation','要改构建、测试和交付管线。'],
      ['addy:observability-and-instrumentation','要补日志、指标、跟踪与告警，发现线上问题。'],
      ['addy:deprecation-and-migration','要替换技术栈，保留迁移窗口和退路。'],
      ['pstack:principle-migrate-callers-then-delete-legacy-apis','所有使用方都受控，目标是一次迁完内部接口。'],
      ['pstack:principle-outcome-oriented-execution','迁移中间态太多，需要核对目标架构。'],
      ['addy:security-and-hardening','上线前需要确认数据保护和访问控制设计。']
    ]),
  group('git','Git 分支与 PR','区分本地隔离、准备评审、跟进检查与合并决策。',
    '仅问当前分支或暂存范围时，直接让模型只读查看 Git 状态。','开发前准备隔离工作区，完成测试后选分支去向，再考虑是否发 PR。','一次 PR 不需要常驻跟踪和自动合并。外部动作只能在原有授权范围内执行。',[
      ['super:using-git-worktrees','开发前保护当前工作区，并核对干净基线。'],
      ['addy:git-workflow-and-versioning','要安排分支、提交粒度、版本与变更记录。'],
      ['super:finishing-a-development-branch','已经测试通过，需要选择合并、提 PR 或暂时保留。'],
      ['pstack:opening-a-pr','整理改动动机、影响和验证，准备审阅材料。'],
      ['pstack:babysit','已有 PR，跟进冲突、讨论和持续集成。'],
      ['pstack:shipping','有依赖链的 PR，需要核对哪几项能按序合并。'],
      ['pony:ponytail-task-to-pr','用户明确点名且有远端授权才考虑多轮评审流程。'],
      ['pstack:autopilot-stack','多 PR 独立复核后停下，交给人合并。'],
      ['pstack:autopilot-full','多 PR 需要负责人协作并具备完整授权。'],
      ['pstack:worktree-cleanup','要盘点遗留工作树与本地未提交成果。']
    ]),
  group('context','上下文与会话交接','区分正在做交接、恢复现场和控制当前会话用量。',
    '只要一句上次做到哪里，直接要求总结当前可见信息。','结束前用 handoff 写交接，下一次从记录和工作区恢复。','不必同时让两套技能重复总结，临时读取的文字仍占当前上下文。',[
      ['addy:context-engineering','控制 Token 和上下文，挑选最相关的项目资料。'],
      ['matt:handoff','准备换会话，要把下一步需要的材料和决定交出去。'],
      ['pstack:recall','要从可用历史和现状恢复进度。'],
      ['pstack:session-pickup','有交接记录，想定位未完成项并继续执行。'],
      ['pstack:principle-guard-the-context-window','只是日志和原始输出太长，先缩短回传内容。'],
      ['pstack:ketchup','只看当前会话最近一轮的进展与待决问题。'],
      ['pstack:ketchup-video','要把已有的真实进展素材剪成无声字幕短片。'],
      ['pstack:pause-safely','明确需要停下并留可恢复的检查点。'],
      ['pstack:show-me-your-work','长任务中要持续保留决策和证据位置。'],
      ['matt:retro','目标是改进下一次协作，而非恢复工作。']
    ]),
  group('debt','技术债与维护成本','先判断要找的是已记录的欠账、未知问题还是具体冗余。',
    '已知一个过期 TODO 时，追踪当前调用方并确认是否仍适用即可。','从全仓盘点中选一个有证据的热点，再独立简化并验收。','未使用 shortcut 标记时不要用台账结果判断仓库健康。',[
      ['pony:ponytail-audit','技术债散落在仓库中，需要先按影响找重点。'],
      ['pony:ponytail-debt','已有明确的临时取舍标记，想汇总上限和触发条件。'],
      ['addy:code-simplification','已知一段工作正常但难理解的代码。'],
      ['matt:improve-codebase-architecture','维护难点来自模块耦合和接口不清。'],
      ['pstack:principle-subtract-before-you-add','在加新逻辑前核实还能删掉哪些旧路径。']
    ]),
  group('writing','提示词与技术表达','分清要修改的是给模型的指令，还是给人看的内容。',
    '只需删掉一段重复文字时，说明希望保留的事实和格式。','先找准确术语，再写提示词。技术说明先核对事实，最后处理语气。','technical-writing 已包含 unslop，通常不用再跑一遍。',[
      ['pstack:sharpen','任务目标已知，想提升指令的具体程度和可验收性。'],
      ['pstack:reframe','知道要做什么，但不确定专业上叫什么。'],
      ['matt:writing-for-agents','内容将被智能体反复读取，需要减少歧义。'],
      ['pstack:unslop','已有成稿，想去掉机械套话和空泛夸赞。'],
      ['pstack:technical-writing','要围绕读者目标编写教程或操作文档。'],
      ['pstack:bro','只需把上一条回复改成大白话。']
    ]),
  group('formal','形式化验证与模型','先界定要检查的性质和适用范围，再决定工具。',
    '普通边界样例用自动化测试即可，不必引入形式化工具。','先定义性质和模型，再按需要展示反例或证明。','说明图只帮助理解，不能代替验证证据。',[
      ['pstack:create-formal-verification-skill','要为难以穷举的状态变化建立第一套验证入口。'],
      ['pstack:maintain-formal-verification-skill','已有模型，要检查它是否落后于真实实现。'],
      ['pstack:statechart','已有 TLA+ 或 Lean 资料，想理解状态路径和证明。']
    ]),
  group('guide','选择工作流与插件边界','先看目标与宿主条件，确定是否需要整套模式。',
    '只需要一个具体建议时直接描述困难，先用本页筛选。','了解入口后选一个能力。只有确实需要整套流程时才点名模式。','不要同时启用多套全局工作方式，临时说明不会自动变成常驻配置。',[
      ['pstack:poteto-help','只想了解 pstack 如何选入口或如何用。'],
      ['matt:ask-matt','想从 Matt 的工作流中确定下一步。'],
      ['pstack:poteto-mode','明确要求把多种能力按任务路由成完整流程。'],
      ['pstack:setup-pstack','需要辨别 Cursor 模型配置与 Codex 的差异。'],
      ['pony:lifecycle','需要核对哪些行为依赖插件 Hooks。'],
      ['pstack:autonomous-run','有明确终点和支持长任务的宿主。']
    ])
];
export const groups=[...originalGroups,...packs.flatMap(p=>p.groups)];
