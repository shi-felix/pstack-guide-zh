// 固定仓库入口。Vercel 的目录名与技能声明有时不同，调用名始终来自 name。
export const sources={
  impeccable:{
    label:'Impeccable',repo:'pbakaus/impeccable',version:'4.13.16',
    rev:'28f5b646621cecfd9b632d0064ca1f1bd9cb5076',date:'2026-12-19',remote:['impeccable'],
    focus:'从使用情境判断界面层级、视觉语言和交互细节。设计评审与打磨共用一个入口。'
  },
  vercel:{
    label:'Vercel',repo:'vercel-labs/agent-skills',
    rev:'18e8440f8e9eebe072fe1617bf19af957e942a97',date:'2026-12-19',remote:['web-design-guidelines'],
    focus:'按界面规范审查代码，并针对 React、Next.js 和 React Native 解决具体实现问题。'
  },
  quality:{
    label:'Web Quality Skills',short:'Web Quality',repo:'addyosmani/web-quality-skills',plugin:'web-quality-skills',version:'2.0.0',
    rev:'afa8da942115f2961fdbfa80807ea0b232ff6c00',date:'2026-12-19',remote:['core-web-vitals'],
    focus:'用页面实测和源代码解释网站质量、核心网页指标及搜索引擎收录问题。'
  }
};

function entry(slug,fields) {
  return {
    slug,path:'skills/'+(fields.directory||slug)+'/SKILL.md',category:'web',level:1,cost:1,
    load:'env',required:[],conditional:[],env:[],...fields
  };
}

const impeccable=[
  entry('impeccable',{
    path:'.agents/skills/impeccable/SKILL.md',name:'诊断并打磨界面设计',icon:'wand',tags:['words','review'],cost:2,
    summary:'从用户要完成的动作出发，调整信息层级、排版、色彩和反馈。',
    when:'一屏塞满功能，主操作不突出，或新页面看起来和原产品脱节。',
    problem:'同一套大标题和装饰用在介绍页和工作台上，容易挤走用户每天要点的按钮。先决定这一屏是给人阅读、操作，还是了解产品。',
    flow:['确定目标用户、首要动作和需要保留的设计约束','区分只评审、局部打磨和整体重做，按范围选择对应指引','沿实际操作检查视觉顺序、文案和异常状态','在目标尺寸对照渲染结果，标出尚未验证的状态'],
    avoid:'只想列出代码中不符合规范的行时，选网页界面规范审查。',
    prompt:'只评审技能库首页。新用户要找对方法，老用户要快速复用收藏。分别走一次这两条路径，指出最费力的三处，并解释哪些元素可以删减。先不改文件。',
    output:'按任务路径排列的设计问题、改进方案和对应界面证据。获准修改时附前后对照。',
    keys:'设计评审 界面打磨 视觉层级 视觉改版 字体排版 配色 设计系统 设计走查 界面太乱 空状态 UI UX critique polish impeccable',
    env:['项目设计上下文、当前任务对应的参考文件，实测需要可查看的渲染页面'],
    conditional:['先审查启动器。它可能下载引擎，未经授权不运行。不可用时按入口的回退方式直接阅读现有 PRODUCT.md 和 DESIGN.md。','评审时读 .agents/skills/impeccable/reference/critique.md 和 .agents/skills/impeccable/reference/critique-rubric.md。打磨时读 .agents/skills/impeccable/reference/polish.md。修改界面前读 .agents/skills/impeccable/reference/craft-floor.md。'],
    limits:'评审、打磨等是同一技能的子命令。未获授权不改设计文档、不委派、不上传截图。没有实测时标明依据。',
    human:'确认品牌约束，以及哪些区域允许重做。',next:'方向确定后检查键盘、缩放和窄屏状态。'
  })
];

const vercel=[
  entry('web-design-guidelines',{
    name:'逐行审查网页界面规范',icon:'scan',tags:['review','test'],load:'deps',level:0,cost:0,
    summary:'按随附规则核对表单、焦点、动效等细节，直接给出问题行号。',
    when:'提交前只想查这次改动的页面和组件，方便按文件逐条处理。',
    problem:'鼠标点击正常时，图标没有名称、键盘焦点不可见等缺陷很容易漏过截图评审。',
    flow:['圈定文件或路径范围','先读技能随附的规则快照','逐条检查适用规则，按文件和行号给出问题与建议'],
    avoid:'需要判断视觉方向或验证真实读屏行为时，单看代码不够。',
    prompt:'只查本次修改的搜索框和筛选弹窗，按文件与行号列出违反界面规范之处。每处说明影响和最小修法，不改文件。',
    output:'可定位到文件和行号的界面问题清单。',
    keys:'界面规范 UI规范 网页规范 设计规范 表单检查 焦点样式 组件审查 Web Interface Guidelines',
    required:['skills/web-design-guidelines/references/command.md'],
    limits:'只用该提交随附的规则，不另取在线最新版。静态检查不能证明实际交互可用。',
    human:'指定文件或组件范围。',next:'修改后用键盘走一次真实流程。'
  }),
  entry('vercel-composition-patterns',{
    directory:'composition-patterns',fileOnly:'metadata.json',name:'拆解 React 组件变体',icon:'blocks',tags:['design','code'],load:'deps',
    summary:'把互斥的布尔开关改成明确的组件组合，理清状态由谁管理。',
    when:'多个页面共用一个组件，每加一种用法都要再传一串开关。',
    problem:'调用者不知道哪些参数能一起用。把固定变体和共享状态分别表达，能让错误组合更难出现。',
    flow:['列出真实调用方和有效组合','区分固定变体、可替换内容和共享状态','选择组合组件或独立变体，保留必要的兼容入口','逐一回归旧用法'],
    avoid:'只有一个开关、两种清晰状态时，保留现有写法通常更简单。',
    prompt:'订单编辑器用 isNew、isReadOnly、isClone 控制三种模式。根据实际调用举出无效组合，设计更清楚的 React 接口，并演示两个调用方如何迁移。',
    output:'变体对照、组件接口和兼容迁移示例。',
    keys:'组件组合 组件设计 组件变体 布尔参数 太多props 布尔开关 复合组件 状态提升 provider context React composition',
    conditional:['按场景读 skills/composition-patterns/rules/ 下的对应规则，如 skills/composition-patterns/rules/architecture-avoid-boolean-props.md。完整汇编为 skills/composition-patterns/REFERENCE.md。'],
    limits:'先核对项目 React 版本，再选取涉及 React 19 的写法。',
    human:'确认对外公开的接口能否变更。',next:'用现有组件示例和测试验证各变体。'
  }),
  entry('vercel-react-best-practices',{
    directory:'react-best-practices',fileOnly:'metadata.json',name:'定位 React 渲染与请求瓶颈',icon:'gauge',tags:['perf','code'],
    summary:'先找串行请求和多余下载，再查服务端取数与组件重复渲染。',
    when:'Next.js 首屏等待多个接口，或输入一个字就让整个列表重新渲染。',
    problem:'把所有组件加上缓存可能增加复杂度，真正耗时的却是无关请求互相等待。',
    flow:['记录慢路径及当前耗时','画出数据依赖，检查请求时序和首屏加载的模块','结合渲染记录定位多余更新','只改有证据的环节，在相同条件下复测'],
    avoid:'尚不清楚慢在浏览器还是服务端时，先测完整请求链路。',
    prompt:'Next.js 商品详情页的库存、推荐和评价依次出现。请标出哪些请求必须等待商品 ID，哪些可以提前，记录改动前后同一条件下的请求时序。',
    output:'有证据的性能瓶颈、调整建议及复测结果。',
    keys:'React性能 Next.js优化 React重渲染 组件重复渲染 请求瀑布 打包体积 bundle rerender waterfall RSC',
    env:['React 或 Next.js 项目，复测需要可运行页面及网络或渲染记录'],
    conditional:['按症状查 skills/react-best-practices/rules/，如 skills/react-best-practices/rules/async-parallel.md。完整汇编为 skills/react-best-practices/REFERENCE.md。'],
    limits:'只有互不依赖的请求才考虑并行。不得跨用户共享私有缓存。仅读源码时只能给出假设。',
    human:'提供可复现的页面和典型数据量。',next:'再测关键页面指标，确认用户能感受到变化。'
  }),
  entry('vercel-react-view-transitions',{
    directory:'react-view-transitions',fileOnly:'metadata.json',name:'设计 React 页面转场',icon:'swap',tags:['code','test'],
    summary:'用共享元素和方向提示衔接列表与详情，兼顾返回和减少动态效果。',
    when:'从缩略图进入详情后，用户返回列表时难以找回原来的位置。',
    problem:'所有页面一律淡入淡出无法说明前后关系。先标出哪个元素应该保持连续，再决定动什么。',
    flow:['核实框架版本和浏览器支持','整理路由、固定区域和共享元素','为前进、返回和异步内容选合适的过渡','验证快速切换、减少动态效果和不支持时的普通导航'],
    avoid:'用户只需要更快看到内容或动画会遮挡输入时，先处理延迟。',
    prompt:'为 React 相册的列表和详情设计共享缩略图转场。保留固定导航和返回位置，验证连续点击和系统减少动态效果。若版本不支持，保持普通导航。',
    output:'转场对应关系、实现方案与无动效回退检查。',
    keys:'React动效 React转场 路由过渡 页面转场 共享元素 列表重排 动画 ViewTransition Next.js',
    required:['skills/react-view-transitions/references/implementation.md','skills/react-view-transitions/references/css-recipes.md'],
    conditional:['Next.js 项目另读 skills/react-view-transitions/references/nextjs.md。出现闪烁等异常时查 skills/react-view-transitions/references/troubleshooting.md。'],
    env:['支持相应 API 的 React 项目与可测试的浏览器'],
    limits:'核对项目所用版本的 API 状态，未经同意不升级框架或切换实验版本。',
    human:'指出哪些页面之间需要视觉连续性。',next:'检查返回焦点和滚动位置是否保留。'
  }),
  entry('vercel-react-native-skills',{
    directory:'react-native-skills',fileOnly:'metadata.json',name:'优化 React Native 移动体验',icon:'cursor',tags:['perf','code'],
    summary:'排查原生长列表掉帧、手势冲突、导航和安全区问题。',
    when:'React Native 或 Expo 应用里，图文长列表滑动时卡顿，切换页面后位置丢失。',
    problem:'同样的组件在开发机和目标手机上表现可能不同。图片解码、单行计算和状态订阅都会影响滚动。',
    flow:['锁定设备、构建类型和复现场景','查看列表复用、图片和单行更新范围','按问题核对手势、动画或原生导航配置','在同一设备和数据规模下复测'],
    avoid:'浏览器里的移动网页用网页性能与响应式检查。',
    prompt:'Expo 消息列表有一千条混合图文消息。请定位滚动时掉帧的原因，先检查行复用和图片处理，保留点击与返回行为，不新增依赖。',
    output:'与设备和构建对应的诊断、修改建议及复测记录。',
    keys:'React Native Expo RN 原生列表 手机掉帧 安全区 FlatList FlashList 手势 滚动卡顿',
    conditional:['按需查 skills/react-native-skills/rules/，如 skills/react-native-skills/rules/list-performance-virtualize.md。完整汇编为 skills/react-native-skills/REFERENCE.md。'],
    env:['React Native 或 Expo 项目，运行验证需兼容的模拟器或真机'],
    limits:'区分开发版与发布版、模拟器与真机。候选依赖先核对版本和接入成本。',
    human:'提供目标系统、设备型号和复现动作。',next:'在实际目标机型上确认手势和流畅度。'
  })
];

const measurement='页面可运行时先读 skills/performance/references/MEASUREMENT.md，记录设备、网络和缓存条件。';
const quality=[
  entry('web-quality-audit',{
    name:'做一次网站质量体检',icon:'radar',tags:['test','perf','review'],cost:2,
    summary:'检查典型页面的速度、可访问性、搜索可见性和自动化工具可用性。',
    when:'网站准备改版，需要知道哪些问题最妨碍访客完成任务。',
    problem:'不同模板、登录状态和设备的表现不一样，首页的一次总分容易掩盖其他关键路径上的失败。',
    flow:['挑出代表性页面和关键状态','先记录实际表现，再查对应实现','按用户影响和证据可信度排列问题','复查相同页面和关键操作，注明仍需人工验证的部分'],
    avoid:'已确定是某个指标或收录异常时，直接做专项检查。',
    prompt:'检查本地文档站的首页、搜索结果和文章页。各挑一个手机上的关键任务，列出影响阅读或操作的前三个问题，区分实际观察和代码推断。',
    output:'带页面、复现条件和优先级的质量报告及复测清单。',
    keys:'网站体检 网站质量 网页质量 页面体检 整站检查 Lighthouse 网页审计 Agentic Browsing',
    conditional:[measurement,'如需静态检查，先审查 skills/web-quality-audit/scripts/analyze.sh 或直接读源码。'],
    env:['可访问的页面和浏览器，按目标使用性能轨迹、Lighthouse 或现有报告'],
    limits:'不要把私有网址或页面数据提交外部服务。刷新可能丢失输入，优先保留当前状态。工具缺失时明确检查范围。',
    human:'指定允许访问的页面、测试身份和关键动作。',next:'挑最影响任务的一项，带着证据做专项修复。'
  }),
  entry('core-web-vitals',{
    name:'诊断核心网页指标',category:'perf',icon:'chart',tags:['web','test'],
    summary:'区分首屏内容出现慢、交互响应迟和布局跳动，分别追查 LCP、INP、CLS。',
    when:'访问数据里有一项指标变差，或用户报告图片加载后按钮突然移位。',
    problem:'实验室一次加载很快，真实用户仍可能在输入或滚动时遇到延迟。先分清指标和样本，再查相关资源与代码。',
    flow:['查看可用的页面级真实用户数据，区分整站样本','记录同一条件下的加载与交互轨迹','针对异常指标定位元素、资源或主线程任务','同条件复测，后续再核对真实用户分布'],
    avoid:'只知道接口响应慢时，先做服务端计时。',
    prompt:'商品列表的图片出现时会把购买按钮挤到下一行。找出造成 CLS 的具体元素，对比修复前后三次相同条件的加载结果。没有真实用户数据就单独说明。',
    output:'指标来源、异常元素或任务、复测数据与仍待观察的结果。',
    keys:'Core Web Vitals CWV LCP INP CLS 布局偏移 布局抖动 布局跳动 交互延迟 最大内容绘制 核心网页指标',
    conditional:[measurement,'按指标选读同目录 references 下的 LCP.md、INP.md 或 CLS.md。审查真实用户监测时另读 skills/performance/references/RUM.md。'],
    env:['页面性能轨迹或可重测的浏览器环境，判断线上表现需真实用户样本'],
    limits:'不擅自添加埋点或对外传输数据。实验室复测不能代表真实用户指标已恢复。',
    human:'提供页面、目标设备和已授权的性能数据。',next:'等新样本积累后核对变化是否持续。'
  }),
  entry('seo',{
    name:'排查网页抓取与收录',icon:'compass',tags:['ops','writing'],
    summary:'核对爬虫能否访问正确的页面，以及标题、规范网址和结构化数据是否一致。',
    when:'文档站迁移后，搜索结果仍显示旧地址，或新文章一直搜不到。',
    problem:'浏览器能打开页面，搜索引擎仍可能遇到错误重定向、禁止索引标记或指向旧站的规范链接。',
    flow:['确定允许公开收录的页面','查响应头、重定向、抓取规则和站点地图','比对渲染后的标题、规范链接与结构化数据','复测技术修复，单列需要等搜索引擎重新抓取的结果'],
    avoid:'只需要改进应用内搜索时，应检查本地索引和排序。',
    prompt:'公开帮助中心改过域名。抽查旧地址、栏目页和一篇文章，核对重定向、canonical、robots.txt 与 sitemap 是否一致。只给建议，不提交收录请求。',
    output:'按页面列出的抓取或索引冲突、修复建议和待验证结果。',
    keys:'SEO 搜索引擎优化 网页收录 搜索排名 站点地图 网站抓取 sitemap robots.txt canonical meta标签 结构化数据',
    conditional:['涉及结构化数据时读 skills/seo/references/STRUCTURED-DATA.md。'],
    env:['页面源码和响应信息，线上收录状态需获准访问的站点报告'],
    limits:'不承诺排名或收录时间。不擅自开放私有页面、修改线上抓取策略或向外部平台提交地址。',
    human:'说明哪些页面应被搜索引擎收录。',next:'发布后再用站点报告核实新地址的索引状态。'
  })
];

export const libraries={impeccable,vercel,quality};

export const groups=[
  {
    id:'visual-review',title:'界面评审与视觉打磨',goal:'分清看起来费力、代码不合规范和实际操作受阻。',
    native:'统一几个控件的间距时，沿用附近组件的样式即可。',
    pair:'先确定主要动作和层级，再针对改过的组件做规范检查。',
    avoid:'不要把主观审美打分当成任务完成率，也不要根据截图推断键盘操作正常。',
    choices:[
      {id:'impeccable:impeccable',reason:'已有界面需要取舍信息、重排层级或打磨视觉细节。'},
      {id:'vercel:web-design-guidelines',reason:'已知改动文件，需要按规范指出代码中的具体问题行。'},
      {id:'addy:frontend-ui-engineering',reason:'目标已明确，需要动手实现页面和交互状态。'},
      {id:'addy:accessibility-engineering',reason:'要验证键盘、读屏或放大后的实际操作。'}
    ]
  },
  {
    id:'react-ui',title:'React 组件与交互',goal:'根据运行平台和症状，选择组件结构、性能或转场方案。',
    native:'只改一个文案或样式时，按项目现有组件习惯修改即可。',
    pair:'结构调整后回归现有交互。若仍然慢，再测请求时序与渲染次数。',
    avoid:'React Native 和移动网页的渲染环境不同。不要为了解决卡顿先添加转场。',
    choices:[
      {id:'vercel:vercel-react-best-practices',reason:'React 或 Next.js 页面首屏慢、重复请求或频繁重渲染。'},
      {id:'vercel:vercel-composition-patterns',reason:'组件有太多互斥参数，调用方难以正确组合。'},
      {id:'vercel:vercel-react-view-transitions',reason:'列表和详情间的切换需要保留方向感和元素连续性。'},
      {id:'vercel:vercel-react-native-skills',reason:'目标是 React Native 或 Expo 应用，涉及原生滚动、手势或导航。'}
    ]
  },
  {
    id:'web-health',title:'网站质量与搜索可见性',goal:'先判断是整站体验、特定性能指标还是搜索引擎抓取问题。',
    native:'只核对一个页面标题时，查看渲染结果和响应即可。',
    pair:'体检后只跟进有证据的异常，再以同样的页面和设备条件复测。',
    avoid:'不要用单次工具分数代替用户体验或预测搜索排名。',
    choices:[
      {id:'quality:web-quality-audit',reason:'需要先找出网站最影响使用的几项问题。'},
      {id:'quality:core-web-vitals',reason:'已看到首屏内容慢、交互延迟或布局跳动，需要定位原因。'},
      {id:'quality:seo',reason:'公开页面搜不到、地址迁移或搜索结果展示不正确。'},
      {id:'addy:performance-optimization',reason:'瓶颈可能在服务端或数据库，需要测整条链路。'}
    ]
  }
];

export const intents=[
  ['visual-review','美化网页 美化页面 美化界面 好看的网页 好看的页面 优化整个应用 设计师+优化 UI美化 视觉优化 优化界面风格 界面+好看 界面+舒服 网页+好看 改善网页设计 调整字体 设计评审 设计系统 页面太丑'],
  ['visual-review','界面打磨 打磨界面 界面+改版 视觉改版 视觉层级 设计走查 界面评审 UI评审 评审UI 评审界面 页面+改版 UI+改版 视觉打磨 页面+太乱 界面+太乱 界面+太丑 界面+配色 页面+排版 UI+质感 UI+风格 页面+设计感 网页+设计感 界面+高级感 界面+设计师 界面+设计系统'],
  ['visual-review','网页界面规范 网页规范 界面规范 UI规范 组件+界面规范 React+UI规范 表单+规范 设计规范+审查 WebInterfaceGuidelines',['vercel:web-design-guidelines']],
  ['react-ui','React Next.js React+性能 React+渲染 React+请求 Next.js+首屏 Next.js+性能 Next.js+慢 React+卡顿 React+重渲染'],
  ['react-ui','组件组合 React+组件设计 React+组件拆分 React+组件变体 React+组件参数 React+布尔 React+props React+组合 复合组件 布尔参数 props+太多',['vercel:vercel-composition-patterns']],
  ['react-ui','React+转场 React+动效 Next.js+过渡 React+共享元素 ViewTransition React+动画 页面转场 路由过渡',['vercel:vercel-react-view-transitions']],
  ['react-ui','ReactNative ReactNative+性能 ReactNative+卡顿 Expo+列表 Expo+掉帧 Expo+滚动 FlatList FlashList RN+掉帧',['vercel:vercel-react-native-skills']],
  ['web-health','网站体检 网站质量 网页质量 页面体检 站点体检 整站检查 Lighthouse 网页审计'],
  ['web-health','CoreWebVitals CWV 核心网页指标 布局偏移 布局抖动 布局跳动 图片+跳动 CLS INP LCP LCP+优化 LCP+慢 降低LCP',['quality:core-web-vitals']],
  ['web-health','SEO 搜索引擎优化 站点地图 sitemap robots.txt canonical 网页收录 搜索引擎+收录 结构化数据+网页 网站+收录 网站+搜不到',['quality:seo']]
];
