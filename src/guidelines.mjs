// A ruleset can be read once. The lifecycle that injects it is a different capability.
function ponyEntry(slug, name, category, icon, level, details) {
  return {slug, name, category, icon, level, path:'skills/' + slug + '/SKILL.md',
    load:'solo', required:[], conditional:[], env:[], ...details};
}

export const ponytail = [
  ponyEntry('ponytail','最小完整改动','simplify','minimize',0,{
    tags:['code','principle'],keys:'反过度设计 代码太多 太复杂 过度工程 减少代码量 少写代码 复用 简化 YAGNI 精简 lite full ultra',
    summary:'先查已有实现和平台能力，用尽量小的修改把调用方和测试一起做完。',
    when:'一个简单开关引出了新框架，或修一个错误却准备重写整层代码。',
    problem:'模型可能把扩展性当成默认需求。先列必须覆盖的调用方和风险，才能判断少写哪些代码仍然完整。',
    flow:['核实需求、调用方、测试和可能受影响的数据','依次检查能否省略、复用项目、用标准库或已有依赖','选择最易读的最小实现，保留必要校验并验证边界','说明刻意省略的工作及限制，必要时写下升级条件'],
    avoid:'需要先探索重大的架构选择时，过早追求短改动容易固化错误边界。',
    prompt:'这次只给导出增加一个日期格式。用 full 强度先查已有格式化器，复用现有组件，补时区边界测试，不扩展配置体系。',
    output:'覆盖所需调用方的最小改动、验证证据以及仍存在的限制。',
    limits:'只在本任务采用规则。临时读取不能实现跨会话自动激活、模式跟踪或子 Agent 注入。',
    cost:0,human:'lite 由你选更小方案，ultra 需要讨论范围',next:'改完用 ponytail-review 查漏。目标已明确时无需再叠加整套 Karpathy 约束。',
    notes:[
      ['lite','按原需求做，并提出一个更小的选项供你决定。'],
      ['full · 默认','主动选择最小但完整的方案。保留数据保护、可访问性和必要测试。'],
      ['ultra','动手前先反问每项需求是否值得实现，适合范围一直扩大的项目。'],
      ['off 与常驻','off 用于停用模式。正文默认持续到用户要求停止，智能调用会把范围明确限定为这次任务。常驻行为另看生命周期 Hooks。']
    ]
  }),
  ponyEntry('ponytail-review','审查当前改动','review','scan',0,{
    tags:['simplify'],keys:'代码审查 当前修改 改动 diff 合并前 PR review 精简 审核',
    summary:'只读检查这次改动，按影响列出必须修、建议修和可选简化。',
    when:'提交前需要一份针对当前差异、能直接决定先改哪几处的评审。',
    problem:'没有规模和调用方背景，审查容易沦为风格意见。先弄清这次改动的目的和实际负载。',
    flow:['确认差异范围和目标，阅读相关调用方','对照业务结果、并发、测试、性能和冗余复核','按优先级编号，逐项写位置、后果和最小修正'],
    avoid:'需要判断整个仓库的风险分布，或需要另一名独立审查者实际参与。',
    prompt:'只读审查当前分支的订单关闭逻辑。按真实时区和负载检查边界与遗漏测试，列阻塞项、位置和最小建议，说明未覆盖部分。',
    output:'当前差异的分级评审、建议先修项和未核验范围。',
    conditional:['读取工作区差异时需要 Git，提供完整 diff 和周边代码也能评审'],
    limits:'只生成审查意见。没有实际运行的路径必须标明，不能当作验证通过。',
    cost:1,human:'必要时补充真实业务量级',next:'确认要改的编号后逐项修复。若缺少全局视角，可改选 ponytail-audit。'
  }),
  ponyEntry('ponytail-audit','按风险审查全仓','review','radar',1,{
    tags:['simplify','design'],keys:'全仓审查 全仓库 检查整个代码仓库 全量体检 仓库质量 项目审查 audit',
    summary:'先画出项目的关键路径，再聚焦出错代价最大的模块，注明未检查范围。',
    when:'接手一个长期维护的服务，需要排定可靠性、性能和精简工作的优先级。',
    problem:'逐个文件平均用力会稀释重要问题。先结合使用规模确定数据写入和关键业务路径。',
    flow:['读项目说明、依赖、部署和测试，梳理关键路径','优先阅读高影响流程，核对边界行为和覆盖缺口','按影响排列有依据的问题，列出跳过的模块'],
    avoid:'只想判断一次提交能否合并时，范围过大且耗时。',
    prompt:'只读评估订单仓库，重点梳理结算、取消与重试的状态一致性。指出最值得先处理的三处维护问题，列出没读的目录。',
    output:'仓库级优先级清单、可简化项、证据与覆盖范围。',
    load:'env',env:['仓库只读访问和跨文件检索'],limits:'大仓库按风险抽样，不能宣称已逐行覆盖，也不自动改代码。',
    cost:2,human:'明确重要路径和预期规模',next:'选出一项后用 blast-radius 确认影响，或用架构改进技能讨论边界。'
  }),
  ponyEntry('ponytail-debt','盘点已标记技术债','simplify','listcheck',1,{
    tags:['review','plan'],keys:'技术债 shortcut TODO 临时方案 债务清单 还债 标记 升级条件',
    summary:'提取代码里的临时取舍标记，整理现有上限和何时值得升级。',
    when:'团队留有 shortcut:、旧 ponytail: 或约定的 TODO 注释，想做一次清点。',
    problem:'简单搜索会混进键盘快捷键等无关内容。它核对注释语境并标出没有升级条件的项。',
    flow:['按忽略规则搜索默认或指定标记','排除非债务语境，提取位置、限制与升级触发条件','汇总缺少触发条件的记录，保持只读'],
    avoid:'项目从未做过标记时，查不到记录不代表没有技术债。',
    prompt:'在项目内查 shortcut: 和旧 ponytail: 标记，列出位置、当前上限和升级触发条件，缺失的单列，不修改文件。',
    output:'按位置整理的债务台账和没有触发条件的条目数。',
    load:'env',env:['本地仓库与可遵循忽略规则的检索工具'],conditional:['需要追溯时用 git blame，改用团队标记时明确给出词'],
    limits:'只识别已有标记。未授权时不写出台账文件。',
    cost:0,human:'确认团队使用的自定义标记',next:'没有标记时改做 ponytail-audit，再对明确的热点用 code-simplification。'
  }),
  ponyEntry('ponytail-task-to-pr','从任务推进到待合并 PR','flow','repeat',1,{
    tags:['review','ops'],keys:'任务到PR 工单到PR 开PR task to pr GitHub 多轮评审',
    summary:'在隔离分支实现任务，发起或接续 PR，多轮核实反馈并保留人工合并。',
    when:'有明确工单且已批准远端写入，希望独立审查者反复复核修正。',
    problem:'仅完成代码还会留下未回复的评审和缺少依据的取舍。每轮汇总全部未决意见并跟踪处置。',
    flow:['确认工单或已有 PR，明确允许的外部操作','隔离实现、测试并在获准后提交到 PR','由独立审查者复核，逐条判断、修正、回应，最多十轮','列出未决项和拒绝理由，保留 PR 待用户合并'],
    avoid:'本地开发、只读评审、没有远端写入授权或没有独立审查条件时。',
    prompt:'仅为当前任务准备一份走到 PR 的执行清单，检查所需条件与本地测试。尚未授权推送、发评论、解决线程或合并，请停在本地准备阶段。',
    output:'获完整授权时得到待合并的 PR、评审记录与未决项，否则给出本地准备结果。',
    load:'env',required:['skills/ponytail-review/SKILL.md'],conditional:['外部工单需要对应的连接器或已提供的材料'],
    env:['Git、GitHub 仓库、已登录的 gh、独立审查子 Agent 及明确操作授权'],
    limits:'仅在用户明确点名时使用。禁止启动新编程客户端兜底，禁止擅自推送、评论、解决线程或合并。',
    cost:3,human:'确认远端操作和最终合并',next:'只要审查结论时直接用 ponytail-review，避免触发整套 PR 流程。'
  }),
  {
    slug:'lifecycle',name:'Ponytail 常驻模式',category:'context',tags:['flow','principle'],icon:'refresh',level:1,
    kind:'hook',path:'hooks/claude-codex-hooks.json',keys:'生命周期 常驻 插件 Hooks 模式跟踪 自动激活 子代理注入',
    summary:'了解插件怎样在会话启动、输入和子任务开始时传递模式。',
    when:'希望区分一次性使用规则与每个会话自动沿用相同偏好。',
    problem:'一次读取技能文件无法监听宿主事件，也不能让新的上下文继承规则。',
    flow:['SessionStart 根据配置激活规则','UserPromptSubmit 识别模式变动并跟踪状态','支持 SubagentStart 的宿主可为子任务注入规则'],
    avoid:'只想本次少写代码，或不希望后续会话受到影响。',
    prompt:'只读说明当前宿主中 Ponytail 的会话启动和输入跟踪能否生效，列出临时使用的差别，不注册 Hook、不改设置。',
    output:'已启用与缺失的事件能力，以及一次性规则的适用边界。',
    load:'plugin',required:['.codex-plugin/plugin.json 与 hooks/ 中的脚本及其模块'],conditional:['子任务注入取决于宿主是否支持并启用 SubagentStart'],
    env:['已安装并获得信任的插件、Node 和相应宿主事件'],
    limits:'共享清单列了三个事件，Codex 安装说明只提到两个生命周期钩子。以当前宿主实际展示为准，临时读取仅能解释，不能激活。',
    cost:1,human:'只有用户能决定是否信任常驻行为',next:'希望仅对当前任务生效，选 ponytail 并说明强度。'
  }
];

export const karpathy = [{
  slug:'karpathy-guidelines',name:'Karpathy 编程四原则',category:'principle',tags:['simplify','code','test'],icon:'compass',level:0,
  path:'skills/karpathy-guidelines/SKILL.md',keys:'karpathy 指导原则 修改范围 克制改动 避免过度设计 代码太多 简单优先 外科手术式 目标驱动',
  summary:'动手前挑明假设，选择简单方案，只改相关位置，用可验证目标收尾。',
  when:'AI 总在小需求上扩展设计、顺手重排无关代码，或没有定义做完的标准。',
  problem:'没有写明取舍和成功条件时，几百行实现也可能偏离目标。四个判断点把范围和验收绑定在一起。',
  flow:['说清假设与关键分歧','删掉假想的扩展点','让每处修改对应需求','把目标变成可复验的检查'],
  notes:[
    ['Think Before Coding · 先想清楚','把不同解释和代价摆出来。比如“删除账号”可能表示停用或彻底删除，两者后果不同，要先厘清。'],
    ['Simplicity First · 简单优先','为一种导出格式写清楚一个函数，等有第二种真实需求再决定是否抽象。与 pstack 的懒惰协议相近，Ponytail 进一步给出复用顺序。'],
    ['Surgical Changes · 精准修改','每行差异都能追溯到目标。清理本次产生的孤立引用，已有的无关问题只提示，保留周边风格。'],
    ['Goal-Driven Execution · 围绕验收执行','把“修好了”改成旧实现复现失败、修后同例通过、相邻行为不变。需要真实入口的细致证据时再看 pstack 的 prove-it-works。'],
    ['如何长期使用','它本身是独立 Skill，默认适合一次性点名。反复出现的具体约束可以由团队审议后写入项目规范，无须把整套内容常驻。']
  ],
  avoid:'一行明确的文字修正通常直接完成即可。复杂排障需要更具体的诊断步骤。',
  prompt:'给账户页面加只读的注册日期。先明确时区假设，复用原日期组件，不改相邻样式，验证旧账户缺少日期时仍正常显示。',
  output:'范围明确的实现、关键假设、可核验的成功条件与结果。',
  load:'solo',required:[],conditional:[],env:[],limits:'这是 Multica 整理的独立指导原则，不会注册规则、改变全局配置或自动执行测试。',
  cost:0,human:'只有影响结果的歧义才需澄清',next:'优先复用现有组件时可改选 Ponytail。要专项验证结果时再用 verification-before-completion。'
}];
