// Playbooks belong to poteto-mode. No standalone skill or slash command exists for them.
function book(slug,name,category,icon,level,details) {
  const {steps,requires=[],...other}=details;
  const env=details.env||[];
  return {
    slug,name,kind:'playbook',path:'pstack/skills/poteto-mode/playbooks/'+slug+'.md',
    category,icon,level,tags:[],flow:steps.split(' → '),cost:2,env,
    load:env.length?'env':'deps',required:['pstack/skills/poteto-mode/SKILL.md 的路由与本流程用到的原则原文',...requires],
    conditional:[],human:'确认范围及关键取舍',
    limits:'只读这份工作流不能启动整套模式。缺少原宿主工具时注明所采用的步骤与差异。',
    ...other
  };
}

const prStep='进入获授权的 PR 阶段才读同目录 opening-a-pr.md';
const surface='原版的界面或命令行驱动依赖 cursor-team-kit，缺失时核对可用的等效工具';
const delegate='原版委派时按入口约定读 worker.md 与 pstack/agents/poteto-agent.md';
export const playbooks = [
  book('bug-fix','复现到修复交付','debug','bug',0,{
    tags:['test','code'],keys:'bug fix bug修复 缺陷 修好 回归 验证 完整流程',
    summary:'主会话保留复现与验收责任，委派调查和修复后从同一入口重测。',
    problem:'只看单测可能错过用户现场。把原始失败路径留作最后的验收标准。',
    when:'跨层缺陷已经影响用户，希望从定位一直跟到修复证据。',
    steps:'从用户入口复现 → 按运行证据逐批排除假设 → 确认机制后限定修复范围并委派 → 回到同一入口复验并整理差异',
    avoid:'一条稳定失败用例就能说明问题时，直接用 pstack tdd 即可。',
    prompt:'订单详情在刷新后偶尔显示旧状态。复现原操作，排查缓存和请求顺序，修复后用相同入口验证，仅交付本地结果。',
    output:'原始复现、根因证据、修复差异和前后对照结果。',next:'不易复现先用 diagnosing-bugs。已有直接测试入口时不必重复整套排障。',
    needs:['why','principle-sequence-verifiable-units'],env:['应用入口、可采集运行证据的环境及独立子任务'],
    conditional:[surface,delegate,'跨函数边界读 architect，测试成本低时用 tdd',prStep]
  }),
  book('feature','完整功能开发','code','blocks',1,{
    tags:['design','test'],keys:'新增功能 新功能开发 feature 实现需求 开发功能',
    summary:'从子系统边界出发设计、分派实现，再核对用户可见效果。',
    problem:'只写功能主体容易遗漏调用方和入口验证。先划定状态归属，再给每块工作安排验收。',
    when:'新增行为涉及多个模块、真实用户界面或独立提交。',
    steps:'追踪受影响的子系统 → 设计类型和接口，确定可并行范围 → 分派实现 → 在对应入口验证并复查改动次序',
    avoid:'行为不变的重构或已确认的缺陷修复各有专门流程。',
    prompt:'新增订单列表批量导出。先确认选中范围和权限，划分前后端责任，在本地实现并用真实界面验证，不发布。',
    output:'功能实现、模块边界和真实操作证据。',next:'先用 to-spec 固定范围。若为小功能，单选 incremental-implementation 即可。',
    needs:['architect','principle-model-the-domain','principle-sequence-verifiable-units'],
    env:['可执行的用户入口、项目测试和子 Agent'],conditional:[delegate,surface,'争议设计按需用 arena 或 interrogate',prStep]
  }),
  book('refactoring','保持行为的重构','code','refresh',0,{
    tags:['design','simplify'],keys:'重构 老项目 整理代码 保持行为 重写 旧系统 refactoring',
    summary:'先固定外部可见行为，分步调整内部结构，再用同样输入证明等价。',
    problem:'混在重构里修 Bug、加功能会失去对照基线。先约定什么必须保持不变。',
    when:'老模块分支越来越多，要重排结构且不能改变既有行为。',
    steps:'记录旧行为与边界样例 → 找到缺失的数据结构并画目标接口 → 先减冗余，分小步迁移 → 在真实产物上比较新旧结果',
    avoid:'计划本身就要改变业务行为时，先区分新功能与重构。',
    prompt:'重构订单计价模块。先保留历史折扣、舍入和空购物车的行为样本，再分步拆分职责，对同一组输入比较新旧输出。',
    output:'行为契约、结构变化、等价证据及剩余差异。',next:'边界还不明确时先用 improve-codebase-architecture，确定切入点再实施。',
    needs:['architect','principle-model-the-domain','principle-foundational-thinking','principle-redesign-from-first-principles','principle-subtract-before-you-add','principle-prove-it-works','principle-sequence-verifiable-units'],
    env:['可对照的新旧实现和实际运行环境'],conditional:['范围远超局部重构时改走 figure-it-out',delegate,surface,prStep]
  }),
  book('multi-phase-plan','多阶段交付计划','plan','map',0,{
    tags:['flow','design'],keys:'多阶段计划 多PR 拆分迁移 multi phase plan 阶段交付',
    summary:'把跨多次合并的改造排出依赖顺序，并为每一步指定验收证据。',
    problem:'只写里程碑名称，接手者无法判断何时可以继续。把依赖、负责人要做的动作和审查点写清。',
    when:'跨模块迁移要分批交付，多位负责人需要共享同一份执行清单。',
    steps:'圈定阶段和开放问题 → 用小原型收敛可验证的疑问 → 写出依赖顺序与分阶段核验条件 → 交付计划后停下',
    avoid:'一两个文件的明确改动不需要多阶段计划。',
    prompt:'把旧支付接口迁到新版，按兼容、消费者切换和旧入口退役分成可独立审查的变更，列出每步证据和阻塞条件，只写计划。',
    output:'分阶段检查表、合并顺序、依赖关系和需要审阅的关键节点。',
    next:'已批准要开始实施时，选择按计划执行或逐项委派。',needs:['principle-sequence-verifiable-units'],
    conditional:['可由运行结果解决的疑问按同目录 prototype.md 试验'],human:'裁决产品取舍，批准后才转执行'
  }),
  book('investigation','只读技术调查','learn','search',1,{
    tags:['design'],keys:'investigation 只读 调查 研究 方案判断',
    summary:'围绕具体问题追踪实现，给出带出处的解释或技术建议。',
    problem:'没有引用位置的“应该可以”难以复查。把结论关联到实现和具体取舍。',
    when:'想知道某个功能是否可行，暂时不准备改代码。',
    steps:'定位相关代码 → 按问题决定是否补查历史 → 解释关键概念、位置和易错点 → 给出有依据的判断',
    avoid:'需要交付修复时还要进入相应开发流程。',
    prompt:'只读调查搜索框能否支持离线分词。追踪数据加载和查询路径，给出可行的改动位置、约束与建议。',
    output:'带文件依据的说明、可行性判断或建议。',next:'范围收敛后再决定是否需要 prototype。',cost:1,needs:['unslop'],
    conditional:['追问动机时读 why，涉及设计取舍时参考 architect']
  }),
  book('prototype','用原型裁决方案','design','bulb',1,{
    tags:['web','words'],keys:'原型 快速打样 技术验证 方案比较 prototype',
    summary:'只搭到能比较方案的程度，通过实测回答一个尚未确定的问题。',
    problem:'讨论交互手感或时序细节时，文字很容易让人各自想象出不同结果。',
    when:'两种交互看起来都合理，需要用同一份输入动手比较。',
    steps:'写下原型要回答的决定 → 在隔离目录做最小候选 → 用同一入口切换比较 → 交付证据和选择理由',
    avoid:'需要可维护的正式实现时，原型只用来确定方向。',
    prompt:'对比搜索结果原位展开和侧栏详情。用相同的长标题与手机尺寸制作两个可切换原型，比较返回列表时是否保留滚动位置。',
    output:'可比较的原型、观察证据和推荐取舍。',next:'设计定稿后用 Feature 落地，不直接沿用临时实现。',
    env:['隔离目录与对应的实际操作环境'],conditional:['比较多方案时读 principle-exhaust-the-design-space',surface]
  }),
  book('perf-issue','定位并修复性能问题','perf','gauge',0,{
    tags:['debug','test'],keys:'perf 性能问题 响应慢 耗时 性能修复 优化性能',
    summary:'先录下代表性负载的基线，围绕已观测瓶颈修复，再复测同一负载。',
    problem:'凭直觉删几行代码无法证明关键路径变快。前后采样必须发生在同一使用场景。',
    when:'首次加载或某个接口明显变慢，已有可重复的负载和采样入口。',
    steps:'抓取基线并核实测量条件 → 结合代码解释瓶颈 → 委派针对性改动 → 比较前后轨迹并报告差异',
    avoid:'还没有可信基线时先做测量设计。需要多轮追目标时选 Hillclimb。',
    prompt:'订单查询在大客户数据上变慢。按相同数据、缓存状态与并发数保留基线，定位瓶颈后只改一项，复测并说明波动。',
    output:'测量条件、瓶颈依据、修复前后对照与产物位置。',next:'先用 benchmark-checklist 核对数据口径，流程中无需重复跑同一清单。',
    needs:['benchmark-checklist'],env:['可重复负载、跟踪分析工具和子任务'],conditional:[surface,delegate,'跨模块先读 architect，持续追目标才转 hillclimb.md',prStep]
  }),
  book('hillclimb','多轮实验持续优化','perf','chart',1,{
    tags:['test','setup'],keys:'持续优化 迭代调优 hillclimb 爬山 性能目标 单一指标 实验',
    summary:'冻结测量方法，每轮只改一项，根据噪声范围和回归检查决定是否保留。',
    problem:'一次叠加多个改动，既看不出哪项有效，也容易挑中偶然的好成绩。',
    when:'已有可信测量，要持续优化一个明确指标，并有足够的试验与复测预算。',
    steps:'约定负载、方向、阈值和停止条件 → 验证测量灵敏度并冻结基线 → 逐轮验证一个假设，记录保留与放弃理由 → 复查正确性与退步，报告仍未达到的目标',
    avoid:'一次明确的性能修复，或基线噪声比预期收益还大。',
    prompt:'用固定订单数据优化报表首屏耗时。先约定目标和最多可用轮次，每轮仅试一种机制，保持回归通过，记录无效尝试，不推送。',
    output:'冻结的测试方法、逐轮指标和决策表、最终对照及未决方向。',
    next:'先确认性能瓶颈再进入循环。比较两个既定提示词版本选 Eval。',
    env:['稳定的测量与回归环境、隔离改动和子 Agent'],cost:3,human:'确定指标、成本上限和停止条件',
    needs:['benchmark-checklist','show-me-your-work','principle-build-the-lever','principle-prove-it-works','principle-sequence-verifiable-units'],
    conditional:[delegate,'性能假设顺序参考 perf-issue.md，无人值守调度参考 autonomous-run.md',prStep],
    limits:'没有可重复基线不能宣称提升。只处理本轮自己产生且获准撤回的改动。'
  }),
  book('eval','设计 Agent 盲测','setup','flask',0,{
    tags:['test','context'],keys:'eval evals 评测集 测试skill 效果对比 盲测 对照实验 评估技能 消融',
    summary:'把技能版本放在相同任务和模型下对照，先用可复查判据，再做匿名评价。',
    problem:'提前告诉模型在测试哪条规则，或只读它的自述，都会让结果偏离平时表现。',
    when:'准备更新一份 Skill，要知道它对目标任务有无帮助、会不会在无关问题上过度触发。',
    steps:'提前固定样本、基线、排除规则和采纳标准 → 隔离版本，用自然任务盲跑并加入负对照 → 先判可执行结果，再匿名交换顺序复核主观项 → 查实际读取与污染，连同失败和缺失一起报告',
    avoid:'只改错别字时无需整轮评测。缺少独立上下文时只能给设计方案。',
    prompt:'为交付核验 Skill 设计盲测集。包含历史日志误导、局部测试通过、真实全部通过和无关文案四类任务，先列判据与对照方式，不启动付费实验。',
    output:'任务集、对照条件、评分准则，实跑后附逐项证据和采纳建议。',
    next:'改写技能用 writing-skills，若要多轮优化单一指标再用 Hillclimb。',
    conditional:['客观检查不能下结论时读 arena 的交叉评判段，引入有条件的独立盲评',delegate],
    env:['隔离的候选上下文、相同基线及允许读取的本任务记录'],cost:3,human:'预定采纳门槛，复核主观样例',
    limits:'没有真实执行数据时只交付评测设计。不得把模型自述当作已加载证明，不读取无关会话。'
  }),
  book('runtime-forensics','采集运行现场','debug','monitor',1,{
    tags:['perf'],keys:'runtime 卡顿 泄漏 运行时 采样 CPU heap 内存',
    summary:'在问题发生时获取性能信号，再用有针对性的观测验证触发机制。',
    problem:'从静态代码猜哪行慢，容易漏掉运行时调度或对象一直未释放的问题。',
    when:'能操作本地应用复现卡顿或内存上涨，但还没有采集文件。',
    steps:'根据症状选择实时信号 → 缩小到热点或对象保留链 → 通过运行观测验证机制 → 对应到源码位置',
    avoid:'已有完整采样文件时直接分析，不必重新录制。',
    prompt:'只在本地演示环境连续切换列表和详情，采集内存变化，核实是否由未释放的订阅造成，并给出源码位置，先不改代码。',
    output:'现场信号、机制证据、相关源码行和不确定性。',next:'保存好轨迹后可转 trace-forensics 分析，确认后再修复。',
    env:['可控的本地进程及对应性能工具'],conditional:[surface],limits:'仅对获准的运行环境采样，先脱敏。该流程默认止于诊断。'
  }),
  book('trace-forensics','解读已有性能轨迹','perf','chart',1,{
    tags:['debug'],keys:'trace 火焰图 heap dump profile 性能轨迹 堆快照',
    summary:'从已有的性能记录或堆快照还原热点和调用路径。',
    problem:'仅看一个总耗时，无法知道哪个调用真正占据关键路径。需要从原始记录还原来源。',
    when:'手中已有 profiler 文件或前后两份轨迹，不便再次复现。',
    steps:'识别格式和合适的工具 → 将大文件转成可查询数据 → 追踪热点或保留链 → 对应源码，能配对时比较前后',
    avoid:'没有采样产物时先采集现场。',
    prompt:'分析两份已脱敏的页面性能轨迹，对照脚本执行和布局时间，给出变化最大的调用链、源码映射及无法确认的部分。',
    output:'带轨迹位置、查询依据和源文件映射的诊断。',next:'确认瓶颈后再用 Perf issue 做改动与同条件复测。',
    env:['已有采样文件及兼容的分析工具'],conditional:['大文件可在授权范围内分派解析，源码映射需符号或映射文件']
  }),
  book('visual-parity','验证界面迁移一致性','web','eye',1,{
    tags:['test'],keys:'视觉回归 UI一致性 像素对比 迁移界面 截图 diff',
    summary:'在迁移前冻结截图基线，逐个组件检查实际渲染差异。',
    problem:'肉眼看上去差不多，常常漏掉字体、间距和不同状态下的变化。',
    when:'更换 UI 框架或样式实现，用户看到的效果必须保持一致。',
    steps:'锁定基线、数据和视口 → 隔离组件迁移 → 复跑同一套截图和交互 → 逐项解释差异，保留原基线',
    avoid:'主动改版时旧图已不是验收目标，需要先确定新的设计标准。',
    prompt:'把筛选表单迁到现有组件库，保留迁移前的截图，对比手机和桌面下空值、错误、展开状态，报告所有可见差异。',
    output:'组件与状态级截图差异、未检查项及基线位置。',next:'还要核对键盘和读屏时补 accessibility-engineering。',
    env:['可驱动界面、稳定截图条件和图像比较工具'],conditional:[surface,'并行迁移按组件隔离工作树',prStep]
  }),
  book('authoring-a-skill','编写与校验技能文件','setup','file',1,{
    tags:['test'],keys:'authoring 创建skill 编写技能 YAML 引用检查 元数据',
    summary:'按 Cursor 的创建流程起草技能，检查元数据、引用和结构性用例。',
    problem:'写出说明容易，缺失的引用和错误名称却会让真实加载失败。',
    when:'面向 Cursor 维护技能目录，要检查已有文件的结构和跨技能引用。',
    steps:'确认适用范围与创建入口 → 提炼能改变决策的内容 → 检查名称、描述和引用 → 按结构特点补用例',
    avoid:'想在 Codex 直接验证技能行为时，writing-skills 更适合。',
    prompt:'为项目导出验收写一份技能草稿，标明触发条件、所需材料和正常与失败用例。检查元数据及相对链接，不安装或提交。',
    output:'技能草稿、关键设计说明与引用检查记录。',next:'要验证真实行为时加对照测试，复杂版本比较选 Eval。',
    env:['Cursor 内置 create-skill'],conditional:['能写成工程约束的部分参考 principle-encode-lessons-in-structure',prStep],
    limits:'Codex 环境缺少该创建入口时只做草拟与校验，不能声称走完原流程。'
  }),
  book('opening-a-pr','整理并准备 PR','flow','file',1,{
    tags:['review'],keys:'开PR PR描述 提交说明 pull request 变更说明',
    summary:'核对分支范围和提交顺序，用简短说明交代动机、影响和验证。',
    problem:'PR 只列改了什么，审阅人往往找不到改动的原因和如何确认结果。',
    when:'差异已经稳定，准备向审阅人说明为什么值得合入。',
    steps:'核对独立工作树和无关改动 → 按能独立理解的顺序整理变更 → 写清动机、范围、取舍、影响及验收',
    avoid:'仍在探索方向或只需要本地补丁时。',
    prompt:'对照当前提交和实际测试记录，起草一份简短的 PR 标题与说明，保留兼容影响和未验证项，不改历史、不推送。',
    output:'提交整理建议和可审阅的 PR 草稿。',next:'有实际 PR 后再用 Babysit 获取检查状态。',
    env:['Git 工作区，完整原流程还需要 cursor-team-kit 的 deslop 和托管平台工具'],
    limits:'生成草稿不授权重写提交、推送或公开创建 PR。缺少插件时说明未执行相应检查。',cost:1
  }),
  book('babysit','跟进 PR 检查','flow','clock',1,{
    tags:['ops','review'],keys:'CI 失败 PR 状态 babysit 跟踪评审 检查合并',
    summary:'区分单次检查、只跟进讨论和推进至可合并，按顺序处理阻塞。',
    problem:'看到 CI 失败就重跑，可能忽略先要处理的分支冲突和未解决意见。',
    when:'已有 PR，要区分冲突、评审线程和 CI 哪一个在阻塞交付。',
    steps:'声明 check、threads-only 或 drive 模式 → 先看冲突，再核实讨论，最后检查 CI → 给出就绪程度和待决条件',
    avoid:'没有远端 PR，或想直接授权合并时。',
    prompt:'以 check 模式只读查看指定 PR 一次，说明冲突、未决讨论与 CI 结果，不回复、不重跑、不推送也不合并。',
    output:'本次检查状态、真实阻塞项和下一步建议。',next:'已获准合并的一组 PR 再考虑 Shipping。',
    env:['可访问的 PR、gh 或相应的 Origin 工具'],conditional:['GitHub 路线核对 ../scripts/watch-pr/watch-pr、Bun 与 bootstrap.ts，可能安装依赖','机器人意见参见 ../references/bugbot-triage.md'],
    limits:'缺少观察器时只能汇总当前可查状态。跟进本身不授权合并、改基线、解决线程或远端写入。'
  }),
  book('shipping','按依赖核对 PR 合并','ops','layers',1,{
    tags:['flow','review'],keys:'shipping PR栈 连续合并 验证合并 链式PR',
    summary:'从依赖链底部检查连续通过的 PR，只对当前补丁适用的结论负责。',
    problem:'上层 PR 绿灯无法证明它的前置变更可合并。变更内容更新后原核验也可能失效。',
    when:'多个 PR 彼此依赖，需要知道可以安全推进到哪一个。',
    steps:'识别托管平台和依赖链 → 独立复核每个补丁 → 从底部确定连续通过的一段 → 按授权逐项推进并重新核对',
    avoid:'目标是部署服务、灰度发布或设计回滚时，选 shipping-and-launch。',
    prompt:'只读检查这组依赖 PR 的当前提交、核验依据和相互关系，列出从底部开始连续符合条件的范围，不实际合并。',
    output:'每项结论、可推进的连续区间及停止原因。',next:'尚有讨论或 CI 阻塞时先用 Babysit。',
    env:['托管平台、当前补丁与独立核验记录'],human:'明确决定合并对象与权限',
    limits:'合并与生产发布是不同动作。缺少权限时只读报告，不变更远端状态。'
  }),
  book('autonomous-run','持续推进到验收点','flow','repeat',1,{
    tags:['plan'],keys:'自主执行 通宵任务 长时间运行 退出条件 loop',
    summary:'在明确终点和可用执行环境下，持续验证每一轮是否更接近目标。',
    problem:'“一直做下去”没有可判定终点，容易重复同样的尝试却无法验收。',
    when:'确实需要长时间迭代，有明确结果、预算和可持续运行的宿主。',
    steps:'固定可检查的终点 → 根据事件选唤醒方式 → 每轮只做能验证的改变 → 记录检查点，达到条件后停止',
    avoid:'一次回答即可完成，或宿主没有可靠的持续执行能力。',
    prompt:'为长时间导入测试设计一份持续执行清单，写清退出条件、每轮证据和出现异常时如何保留现场，不注册定时任务。',
    output:'明确的终点、逐轮检查点、实际进度和未完成项。',next:'只需在安全位置暂停时用 Pause safely。',
    needs:['show-me-your-work','principle-sequence-verifiable-units'],env:['Cursor 的 /loop 或经确认能持续执行的宿主机制'],conditional:['监控事件可能依赖子任务'],
    limits:'临时读取不会注册调度，不能承诺会话结束后继续运行。',cost:2
  }),
  book('autopilot-full','多 PR 协作到合并','flow','network',1,{
    tags:['ops'],keys:'autopilot full 多PR 自主推进 多人并行 合并',
    summary:'每个 PR 有独立负责人，另行组织验证，按授权推进到合并。',
    problem:'实现者自己认定就绪会漏掉跨分支问题。把各自实施与独立验证拆开。',
    when:'多个可分开的交付项有各自负责人和明确的合并条件。',
    steps:'确认约束与停止条件 → 按 PR 隔离负责人并并行处理 → 由未参与编写的队伍验证 → 核实当前版本，仅在获准后推进',
    avoid:'需要用户保留最后的合并决定时，选 Autopilot-stack。',
    prompt:'为三项互不依赖的修复拟定多 PR 协作方案，列出每项负责人、隔离与独立核验规则，先不创建 PR 或合并。',
    output:'各 PR 责任范围、核验结论和推进记录。',next:'只做本地并行选 dispatching-parallel-agents。',
    needs:['swarm','show-me-your-work'],env:['多 Agent、隔离工作树、持续运行和托管平台工具'],
    conditional:[delegate,'实际 PR 操作按需读 opening-a-pr.md、babysit.md、shipping.md'],cost:3,
    limits:'模式名称不授予远端操作权限。缺少独立核验或授权时只能规划或报告。'
  }),
  book('autopilot-stack','多 PR 验证后交接','flow','layers',1,{
    tags:['review'],keys:'autopilot stack PR依赖 合并前停下 批量交接',
    summary:'按依赖安排并行工作，当前版本验证通过即交给人，保留合并决定。',
    problem:'自动推进的流程不一定适合有人工合并要求的团队。这里明确停在验证通过。',
    when:'需要并行维护多条分支，同时要求所有合并都留给负责人。',
    steps:'采用完整协作流程的职责划分 → 仅在真实依赖时叠放 PR → 下层变化后重核补丁 → 验证当前版本，交接后停止',
    avoid:'单一小 PR 不值得承担多轮协作成本。',
    prompt:'梳理这组三个 PR 的真实依赖，指出哪些可并行、哪些需要重验，整理交接清单，保持远端不变。',
    output:'逐项状态、依赖顺序、当前补丁核验结论及人工接手点。',next:'交接后由负责人决定是否进入 Shipping。',
    needs:['autopilot-full'],env:['多 Agent、托管平台与分支依赖信息'],conditional:['按同目录 opening-a-pr.md 核对依赖分支'],
    limits:'此变体覆盖完整流程的合并步骤，明确不合并。交接后没有新授权不得继续推送。',cost:3,human:'接收核验清单并自行决定合并'
  }),
  book('session-pickup','接手未完成的会话','context','rewind',1,{
    tags:['flow'],keys:'session pickup 续做 恢复会话 交接 承接任务',
    summary:'对照已有交接记录、分支与真实产物，找准继续工作的起点。',
    problem:'只读最后一条消息可能重复已做工作，也可能承接已经过时的结论。',
    when:'有上次执行的记录和代码，想在新会话里接着完成。',
    steps:'只读授权的历史材料 → 重建分支、产物与未决事项 → 比较已完成和计划内容 → 核对关键结论后选择下一步',
    avoid:'只想知道之前发生了什么时，直接用 recall。',
    prompt:'依据这份交接说明和当前导出分支，核实已完成的部分、剩余测试和阻塞点，从第一个未完成项继续，不重复实施。',
    output:'恢复点、可继承成果、需重验的结论和下一步行动。',next:'上个会话还在时可先用 handoff 准备材料。',
    needs:['principle-prove-it-works'],env:['本任务的交接材料与可复核的工作区'],conditional:['历史过长时参考 principle-guard-the-context-window 按需缩减'],cost:1,
    limits:'限于已提供或获准的当前任务资料，禁止跨项目搜索私人会话。'
  }),
  book('pause-safely','安全暂停并留检查点','context','clock',1,{
    tags:['flow'],keys:'暂停 安全停下 检查点 断点续做 pause',
    summary:'只在明确要求暂停时收束当前步骤，留下可在新会话恢复的进度。',
    problem:'直接中断会丢失关键状态。把已落盘的工作、仍在内存的决定和下一步分清。',
    when:'需要暂停长任务，后续会从同一工作区或新会话继续。',
    steps:'收束当前原子步骤 → 分清磁盘与未保存状态 → 依授权保留现场 → 写明恢复点和第一条验证动作',
    avoid:'要求持续执行时不应把它当成提前结束的理由。',
    prompt:'暂停当前重构，列出改过的文件、已跑和未跑的检查、未落盘的决定与恢复第一步，只给交接文字，不代我提交。',
    output:'当前状态、保留路径和恢复说明。',next:'下次接手用 Session pickup。',cost:0,
    conditional:['原流程含本地 WIP 提交和恢复文件，先核对授权'],limits:'默认不替用户提交或丢弃改动。缺少写权限则交付文字检查点。'
  }),
  book('worktree-cleanup','盘点工作树占用','flow','database',1,{
    tags:['ops'],keys:'工作树 磁盘占用 清理 worktree 模拟器 空间',
    summary:'盘点工作树的占用、合并状态、未提交内容和实际使用情况。',
    problem:'分支已合并不代表目录里的本地工作可以丢弃。需要核对活跃使用情况和独有文件。',
    when:'项目积累了多个工作树，想先得到可靠的清理候选清单。',
    steps:'核对空间与分支状态 → 识别活跃、未提交和独有内容 → 分列保留项与待确认项 → 仅对获准对象处理并复核',
    avoid:'无法确认路径、归属或用户改动时不应执行清理。',
    prompt:'只读盘点当前项目的工作树空间和未提交文件，列出建议保留、待确认的目录与理由，不读取无关对话、不删除内容。',
    output:'按用途和风险分类的空间盘点表。',next:'新任务需要隔离时再使用 using-git-worktrees。',cost:1,
    requires:['pstack/skills/poteto-mode/scripts/worktree-audit.sh'],env:['Git、兼容 Shell 和文件系统工具'],
    conditional:['模拟器步骤只适用于具备对应开发工具的宿主'],human:'逐项确认可处理的路径和后果',
    limits:'脚本可能接触会话线索，先检查范围。扫描建议不授予删除任何目录、文件或数据的权限。'
  })
];

export const roles = [
  {
    slug:'poteto-agent',name:'受托执行子 Agent',kind:'agent',category:'flow',tags:['code'],icon:'user',level:1,
    path:'pstack/agents/poteto-agent.md',keys:'agent subagent 主代理 子代理 受托执行 委派 角色',
    summary:'承接工作流里被分派的实现或辅助任务，由主会话负责整体决策与验收。',
    when:'需要了解 poteto-mode 为什么要求独立执行者，以及怎样给出明确边界。',
    problem:'把负责总调度和做一个子任务的角色混在一起，会让主管理者失去复核视角。',
    flow:['接收目标、边界和入口路径','读取 worker.md 与模式约定','按任务查看所用原则并交回证据'],
    avoid:'只是想执行一个普通 Skill，或想让该角色负责启动整个模式。',
    prompt:'只读讲解这份执行角色应接收哪些任务信息，为订单导出测试给出一份分派说明，不实际创建角色。',
    output:'职责范围、可复用的分派说明或已获准子任务的证据。',
    load:'plugin',required:['pstack/skills/poteto-mode/worker.md 与 pstack/skills/poteto-mode/SKILL.md'],
    conditional:['按实际任务读相关 principle-* 文件'],env:['支持并已注册该角色的宿主'],
    limits:'临时阅读角色定义不会注册新 Agent。通用角色代理只能算降级。',cost:2,human:'确认允许的委派范围',next:'需多路处理不同目标时比较 swarm 与独立任务分派。'
  },
  {
    slug:'comment-sicko',name:'注释审阅子 Agent',kind:'agent',category:'simplify',tags:['review','flow'],icon:'user',level:1,
    path:'pstack/agents/comment-sicko.md',keys:'注释角色 comment sicko 删除注释 no-comments',
    summary:'从新读者视角找冗余注释，指出因实现难懂才需要解释的符号。',
    when:'想弄清 no-comments 如何复核注释或定位应该改名和拆分的代码。',
    problem:'作者熟悉背景，容易低估陌生读者遇到的难点。独立审阅先判断注释是否承担不可替代的作用。',
    flow:['阅读限定范围和相邻代码','核对外部约束和保留例外','提出注释变化与应重新设计的符号，交回上层复核'],
    avoid:'无人复核或受保护指令不明确时，不能批量删注释。',
    prompt:'只读解释该角色会如何判断这份差异中的设计原因和重复描述，列出建议保留或复核的位置，不改文件。',
    output:'审阅范围、保留例外和需要上层处理的符号。',load:'plugin',required:[],
    conditional:['需查证历史时参考 why'],env:['支持并已注册该角色的宿主'],
    limits:'原角色可能直接删除注释。临时阅读仅作解释或只读建议，不能声称已启动独立角色。',cost:1,human:'复核例外与建议',next:'需要上层统筹、复核结果时选择 no-comments。'
  }
];
