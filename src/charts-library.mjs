// Keep the plugin root in all paths so a conditional reference is independently verifiable.
const root='plugins/build-web-data-visualization';
export const sources={
  oai:{
    label:'OpenAI · 图表',short:'OpenAI',repo:'openai/plugins',root,plugin:'build-web-data-visualization',
    version:'0.1.21',rev:'9eb71b6f05d57134d5f7ec35875f9e6bf0338eb4',date:'2026-12-19',remote:['gantt-chart-visualization'],
    focus:'从图表选型到真实交互验收。收录 Web 数据可视化插件的六个专项入口，另有跨目录参考资料。'
  }
};

function chart(slug,fields) {
  const folder=root+'/skills/'+slug;
  const {references,...item}=fields;
  return {
    slug,path:folder+'/SKILL.md',category:'charts',level:1,cost:1,load:'deps',env:[],required:[],
    conditional:references.map(([purpose,file])=>purpose+'时查阅 '+(file.startsWith('foundations/')?root:folder)+'/references/'+file+'.md。'),
    ...item
  };
}

const strategy='visualization-strategy-and-critique',live='dashboards-and-real-time-visualization',
  schedule='gantt-chart-visualization',diagram='uml-and-software-architecture-visualization',
  statistics='statistical-and-uncertainty-visualization',verify='testing-data-visualizations';
const charts=[
  chart(strategy,{
    name:'选图表与改进表达',icon:'chart',tags:['office','web'],level:0,
    summary:'先问读者要比较什么，再选图形、标注和布局，检查容易误读的地方。',
    when:'周报里有十张图，会上仍然说不清哪条业务线拖慢了增长。',
    problem:'颜色突出的是规模最大的区域，负责人真正想找的是增速变化最大的区域。',
    flow:['写出读者看完图要做的决定','检查比较对象、单位、基线和缺失值','比较两种候选画法，从标题和第一眼看到的差异验证取舍'],
    avoid:'已经确定要画时序图或项目排期时，直接看对应的专项方法。',
    prompt:'我有四个区域的年度目标和月度实际值。周会上要找出累计进度落后的区域。给两种画法，说明哪种更容易读，避免把规模和进度混淆。',
    output:'一套有依据的图表选择、版面草图和误读检查清单。',
    keys:'图表选择 图表怎么画 数据可视化 选图 图表评审 图表优化 画图表 数据图 信息图 数据呈现',
    references:[['取舍图形','chart-selection-patterns'],['评审成稿','critique-lenses'],['设计复杂页面','foundations/meaning-preserving-visual-design-workflow']],
    limits:'高级版面需核实大屏与移动概念图所需的图像工具及授权。不能生成时只提供文字建议，避免将示意数据当成业务结论。',
    human:'说明读者、核心问题和需要保留的指标口径。',next:'确认比较方式，再选择制图工具。涉及实时刷新时单独设计数据状态。'
  }),
  chart(live,{
    name:'设计实时数据看板',icon:'gauge',tags:['web','ops'],level:0,cost:2,
    summary:'按值班人员的处理顺序安排指标，设计刷新、断连、过期与恢复状态。',
    when:'监控页看起来一直在线，网络中断时数字却静止不动，值班人员没有察觉。',
    problem:'图表更新时间、数据时间和告警时间容易混淆。首先要能分辨业务平稳、数据延迟和采集失败。',
    flow:['确定刷新间隔、可接受延迟与首要动作','规划总览、下钻和跨图联动','定义停更、降采样和断线恢复规则','按设备检查长时间运行和触屏操作'],
    avoid:'仅需固定日期的截图时，用一组静态对照图即可。',
    prompt:'设计订单监控看板，值班人员先看积压量，再按区域查异常。明确每分钟刷新时断网、恢复和历史筛选的行为，并给出手机首屏。',
    output:'带状态说明、刷新规则和性能预算的看板方案。',
    keys:'数据看板 实时监控 大屏 数据大屏 dashboard 仪表盘 可视化大屏 实时图表 BI看板',
    references:[['规划移动视图','foundations/mobile-first-responsive-visualization'],['处理数据流','streaming-data-pipelines'],['选择降级方案','performance-and-degradation']],
    limits:'先用受控样本测试，接入实时数据要有读取授权。静态画面不能证明刷新延迟或告警可用。',
    human:'确认时间窗口、告警阈值和响应动作。',next:'用固定时钟模拟中断和恢复，检查是否显示过期数据。'
  }),
  chart(schedule,{
    name:'绘制项目甘特图',icon:'listcheck',tags:['plan','office'],
    summary:'把任务跨度、前后依赖和里程碑画在同一条时间轴上，找出延期影响。',
    when:'交付日期变了，需要看清哪些任务能并行，哪些必须等待前置工作完成。',
    problem:'普通任务清单只列截止日期，看不出工期相互挤占和跨团队等待。',
    flow:['列出可核实的任务、依赖和工作日历','区分计划、实际和里程碑','按周或月选择时间尺度，给出窄屏摘要','核对节假日、延期和导出后的日期'],
    avoid:'只有责任人和当前状态，没有可靠工期时，先用看板。',
    prompt:'请把下面两周的试点计划画成甘特图，标出必须等验收才能开始的工作。缺少日期的任务单列，不补造工期。',
    output:'可追溯到任务清单的甘特图、依赖说明和缺失项。',
    keys:'甘特图 gantt 项目排期 项目时间轴 里程碑图 排期图 项目进度图 关键路径',
    references:[['确定工期与依赖','gantt-data-contracts-and-integrations'],['导入项目文件','gantt-api-and-export-format-ingestion'],['处理窄屏','foundations/mobile-first-responsive-visualization']],
    limits:'缺少工作日历、工时或依赖时不能声称算出了关键路径。未经授权不回写项目管理系统。',
    human:'确认时区、工作日和不可变更的日期。',next:'以一个延期案例检查后续任务和里程碑是否按约定变化。'
  }),
  chart(diagram,{
    name:'画架构图与时序图',icon:'network',tags:['design','writing'],
    summary:'按问题选用时序图、C4、流程图或实体关系图，保留可编辑的图源。',
    when:'评审中几个人对订单服务和消息队列的职责理解不同，或者不知道失败后由谁重试。',
    problem:'把模块、运行时步骤和数据实体全塞在一张图里，箭头很难有统一含义。',
    flow:['限定系统边界与本图要回答的问题','选择表示法和图源格式，统一节点与箭头语义','对照真实调用和异常路径检查','渲染后核对连线、可读性和导出结果'],
    avoid:'需求是调整模块职责时先做架构设计。现状图本身不能证明设计合理。',
    prompt:'根据提供的订单处理代码，用 Mermaid 画支付回调的时序图。区分首次成功、重复通知和超时，附对应函数位置，不确定的步骤用注释标出。',
    output:'可编辑图源、图例和与实现核对后的差异说明。',
    keys:'画架构图 系统架构图 时序图 顺序图 流程图 状态图 ER图 实体关系图 UML Mermaid PlantUML C4 BPMN 泳道图',
    references:[['选择表示法','uml-diagram-types-and-selection'],['交换可编辑图源','formats-and-interchange'],['密集交互界面','foundations/operational-visualization-workspaces']],
    limits:'没有渲染器时注明只检查了图源。内部拓扑和名称不得直接发送给公开在线渲染服务。',
    human:'指出要解释的流程和可披露的边界。',next:'让实际维护者沿着一个正常请求和一个失败请求复查。'
  }),
  chart(statistics,{
    name:'展示分布与不确定性',icon:'sigma',tags:['perf','office'],
    summary:'把样本量、波动、区间和缺测放回图里，检查均值掩盖的差异。',
    when:'两个版本的平均耗时接近，少数用户却要等很久。',
    problem:'单一均值容易掩盖长尾，在样本量差距很大时尤其容易误判。',
    flow:['区分观测值、统计量和模型估计','检查缺测、极端值和分组样本量','选择分布图或区间图并明确区间含义','核对图形是否支持原始判断'],
    avoid:'只核对一个精确数值或账目时优先用表格。',
    prompt:'请对照两个版本的测试耗时，展示分布、中位数、P95 和样本量。指出缺失记录对结论的影响，不从相关性推断原因。',
    output:'带统计口径与样本限制的分布或区间图设计。',
    keys:'分布图 置信区间 箱线图 误差条 不确定性 统计图 样本量 直方图 长尾 分位数',
    references:[['比较分布','distribution-and-summary-choices'],['绘制区间','uncertainty-encodings'],['解释缺失值','missingness-and-confidence']],
    limits:'区间含义和计算依据需要核实。汇总数不能还原原始样本分布。',
    human:'说明采样方式、分组和排除规则。',next:'用一小组可手算样本复核分位数和图上标注。'
  }),
  chart(verify,{
    name:'验证图表数据与交互',icon:'test',tags:['test','web'],load:'env',
    summary:'用固定数据核对数值、筛选联动和导出结果，再检查必要的视觉差异。',
    when:'看板改版后曲线看起来相同，但筛选地区再导出时仍可能包含全部数据。',
    problem:'截图很难发现总数计算错误，逐像素比对又容易被无关的字体变化干扰。',
    flow:['列出错数、状态不同步和导出遗漏的风险','固定数据、时间和动画状态','分别校验数值转换、控件行为和关键视觉区域','覆盖空数据、延迟与中断'],
    avoid:'尚未决定图表要表达什么时，先确定比较对象和验收口径。',
    prompt:'用三条已知订单验证区域筛选后的合计值、折线图和导出 CSV 一致。再模拟空结果、数据过期和恢复，注明哪些路径在浏览器实际跑过。',
    output:'包含固定样本、可复核断言与实测范围的图表验收结果。',
    keys:'图表测试 图表验收 看板测试 可视化测试 图表回归 图表导出 看板筛选 验证图表',
    env:['确认项目测试工具、可复现的数据样本，页面和导出验收还需可用浏览器'],
    references:[['设计样本','data-mocking-and-fixtures'],['验收导出','e2e-dashboard-and-export-strategies'],['设置图像基线','visual-regression-and-image-testing']],
    limits:'实际运行需要项目环境。缺少浏览器时只提交测试方案和能执行的检查，不能声称视觉回归通过。',
    human:'确认数值口径与必须支持的交互路径。',next:'修复后重跑同一组数据和操作，保留能够复现问题的最小用例。'
  })
];

export const libraries={oai:charts};
const option=(slug,reason)=>({id:'oai:'+slug,reason});
export const groups=[
  {id:'charts',title:'图表选型与数据看板',goal:'按要回答的问题区分图形表达、实时交互和结果验收。',
    native:'只有几个精确数字时，用带单位的短表格更易核对。',
    pair:'先指定比较对象，再做图或看板，最后用固定样本验收。',avoid:'只需要静态图时，不必同时引入实时刷新和一整套浏览器回归。',
    choices:[option(strategy,'先决定读者应该比较什么，或一张图总是被人读错。'),option(live,'指标持续刷新，需要下钻、告警和异常恢复。'),
      option(statistics,'均值遮住了波动，需要解释分布、缺测或区间。'),option(verify,'图已经做完，需验证数据、筛选和导出。')]},
  {id:'diagrams',title:'项目排期与系统图解',goal:'分清时间跨度、调用顺序和工作拆分。',
    native:'只有两个步骤时，带编号的短清单即可。',pair:'先确定任务或系统边界，再把已核实的关系画出来。',
    avoid:'时间先后不一定意味着调用或依赖。不要把排期和系统结构混在同一张图里。',
    choices:[option(diagram,'解释系统结构、数据关系或一次调用如何流转。'),option(schedule,'比较工期、并行区间、前置任务和里程碑。'),
      {id:'addy:planning-and-task-breakdown',reason:'尚未拆出可验收任务，暂时没有足够的排期依据。'}]}
];
export const intents=[
  ['charts','图表选型 选图表 图表+怎么画 数据可视化 图表设计 画图表 图表+优化 图表评审 图表+怎么选 图表+比较 信息图'],
  ['charts','实时看板 数据看板 监控看板 Dashboard 数据大屏 可视化大屏 实时图表 业务看板 销售看板 仪表盘 运营看板',['oai:'+live]],
  ['charts','分布图 箱线图 直方图 置信区间 误差条 区间图 不确定性+显示 展示+分布 分位数+图',['oai:'+statistics]],
  ['charts','测试图表 图表+验收 图表+回归 看板+测试 验证图表 监控看板+测试 数据看板+验收 看板+验收 图表+测试 图表+导出+检查',['oai:'+verify]],
  ['diagrams','架构图 时序图 流程图 ER图 UML C4图 泳道图 Mermaid PlantUML 实体关系图 状态图 顺序图'],
  ['diagrams','甘特图 排期图 Gantt 项目排期 项目时间轴 进度甘特 里程碑图',['oai:'+schedule]]
];
