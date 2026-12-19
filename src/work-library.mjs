// 固定到已查阅的入口。文档工具按各技能目录的 LICENSE.txt 核对，未打包原文或脚本。
export const sources={
  anthro:{
    label:'Anthropic Skills',short:'Anthropic',repo:'anthropics/skills',
    rev:'c82f95bc9d46711013adb11f692bcd915f559ce0',date:'2026-12-19',remote:['internal-comms'],
    focus:'内部沟通与文件交付。所选 5 个目录各自附 Apache-2.0 许可，文件工具需另核本地环境。'
  },
  sales:{
    label:'Anthropic Sales',short:'Sales',repo:'anthropics/knowledge-work-plugins',root:'sales',plugin:'sales',version:'2.1.0',
    rev:'cda82fc853026cda5cfac488ea6d931cf5c89859',date:'2026-12-19',remote:['call-prep'],
    focus:'客户拜访、异议处理、商机盘点与输赢单复盘。上游面向 Claude Cowork，其他宿主可用脱敏材料起草。Apache-2.0。'
  },
  obsidian:{
    label:'Obsidian',repo:'obsidianmd/obsidian-skills',root:'plugins/obsidian',plugin:'obsidian',version:'1.2.4',
    rev:'43d0e1faa2c671b07264cfd5e2406d6f5745eba5',date:'2026-12-19',remote:['obsidian-markdown'],
    focus:'重用本地笔记，组织双链、数据库视图和可编辑画布。MIT。'
  }
};

function entry(source,slug,fields) {
  const root=sources[source].root;
  return {
    slug,path:(root?root+'/':'')+'skills/'+slug+'/SKILL.md',category:source==='sales'?'sales':'office',
    level:1,cost:1,load:'env',required:[],conditional:[],env:[],tags:[],...fields
  };
}

const anthro=[
  entry('anthro','internal-comms',{
    name:'起草团队周报与公告',icon:'message',tags:['writing'],load:'deps',cost:0,
    summary:'按读者整理进展、计划与阻碍，也能把重复问题写成内部 FAQ。',
    when:'周会上要用一分钟说清本周交付和需要主管出面的事。',
    problem:'聊天记录太长，管理者既看不出已完成的结果，也找不到需要决策的问题。',
    flow:['确认团队、周期和收件人','选用对应文体的范例，核对已授权材料','按读者关心的变化整理事实，标出待确认项'],
    avoid:'要发给客户的跟进邮件需另拟外部版本。',
    prompt:'根据下面三条项目记录写一份 180 字以内的内部周报。分开写本周交付、下周计划和需要谁协助的阻碍。只生成草稿。',
    output:'一份可直接审阅的周报、简讯、答疑或内部通知草稿。',
    keys:'周报 内部公告 内部通知 进度汇报 工作简报 FAQ 3P 周会 团队沟通 管理层汇报',
    conditional:['按文体选读 skills/internal-comms/examples/ 下的 3p-updates.md、company-newsletter.md、faq-answers.md 或 general-comms.md。'],
    limits:'只据已授权的材料起草，不自行收集私聊或发送消息。',
    human:'指定读者、报告周期和可公开范围。',next:'核对数字、承诺与收件范围，再决定是否发送。'
  }),
  entry('anthro','docx',{
    name:'编排与修订 Word 文档',icon:'file',tags:['writing'],
    summary:'沿用文档样式，保留修订痕迹和批注，再检查分页与表格。',
    when:'已有一份带批注的方案，需要改两处正文并继续让同事审阅。',
    problem:'纯文本改写容易丢掉批注锚点、编号和分页，审核人也难以判断改了什么。',
    flow:['区分新建、修订和只读提取','在副本中按原样式处理正文、表格和批注','核查文档结构，再渲染检查分页和截断'],
    avoid:'还在讨论论点、无需交付 Word 文件时，先确定正文。',
    prompt:'在所附方案的副本中修订交付周期，保留现有批注和自动编号。列出修改位置，检查跨页表格，不覆盖原件。',
    output:'可继续编辑的 .docx 副本和结构、版面检查结果。',
    keys:'Word docx 文档排版 批注 修订模式 红线稿 合并修订 页眉 页脚 分页',
    env:['按任务核对 Node.js 的 docx 库、Pandoc 或 Python 工具，渲染需 LibreOffice 和 Poppler'],
    conditional:['修改现稿时核对 skills/docx/scripts/ 下的 merge_runs.py、comment.py 和 office/validate.py 等所需文件及依赖。渲染时核对 office/soffice.py。'],
    limits:'先审查辅助脚本。未经许可不接受全部修订、不安装依赖。没有渲染时注明版面未验。',
    human:'确认底稿、修改范围和署名。',next:'在目标 Word 环境复看批注位置和分页。'
  }),
  entry('anthro','xlsx',{
    name:'整理 Excel 与核验公式',icon:'chart',
    summary:'把明细整理成可更新的工作簿，重算公式并追查异常单元格。',
    when:'每周都有新订单，换一批明细后各区域小计和达成率也要自动更新。',
    problem:'把算好的数直接填进汇总表，下次换数据时很难发现小计已经过期。',
    flow:['核对数据口径、现有公式和输入区域','用单元格引用组织计算，注明假设','重算并检查错误、空值和零分母，抽样核对明细'],
    avoid:'只需回答一个数字、不需要工作簿时直接计算即可。',
    prompt:'把脱敏订单 CSV 整理成 Excel，保留原始明细，按区域汇总目标与实际。零目标显示待核实。请重算公式并抽查两行。',
    output:'带明细、可重算公式和异常说明的 .xlsx 文件。',
    keys:'Excel xlsx CSV 电子表格 Excel表格 工作簿 公式 数据清洗 汇总表 重算 销售报表',
    env:['Python 和 openpyxl，批量整理可用 pandas，按原流程重算需要 LibreOffice'],
    conditional:['含公式时核对 skills/xlsx/scripts/recalc.py 和 skills/xlsx/scripts/office/soffice.py，先审查临时配置、宏和文件写入。'],
    limits:'不执行工作簿自带宏，不改用户配置。未能完成重算时，区分已写入公式和已验证的值。',
    human:'确认计量单位、去重规则和异常值口径。',next:'换一组输入，核对汇总是否联动。'
  }),
  entry('anthro','pptx',{
    name:'制作可编辑的演示文稿',icon:'monitor',tags:['writing'],
    summary:'从汇报目标安排每页内容，套用模板或新建幻灯片，逐页检查成稿。',
    when:'要在部门会上讲清试点结果，并把可继续修改的幻灯片交给同事。',
    problem:'大纲转成页面后，文字容易挤压图表，旧模板还可能留下示例内容。',
    flow:['明确听众和希望促成的决定','选择模板版式或新建页面，安排结论与证据','核对文字与结构，逐页渲染并在修改后复查'],
    avoid:'只有一段进度同步时，内部简报更省时。',
    prompt:'用给出的模板和试点数据制作 6 页可编辑 PPT。首屏给出是否扩大试点的建议，标明样本限制。逐页检查图表、占位文字和溢出。',
    output:'可编辑的 .pptx、逐页检查结果和未验证项。',
    keys:'PPT PPTX PowerPoint 幻灯片 演示文稿 演示稿 路演 汇报材料 演示模板',
    required:['skills/pptx/scripts/slide_text.py','skills/pptx/scripts/office/validate.py','skills/pptx/scripts/office/soffice.py'],
    conditional:['保留脚本所需的同目录模块和校验资源。复用模板时按需核对 skills/pptx/scripts/ 中的 thumbnail.py、add_slide.py、clean.py。'],
    env:['新建常用 Node.js 和 pptxgenjs，检查需 Python 及 python-pptx、Pillow、defusedxml、lxml，转图需 LibreOffice 和 Poppler'],
    limits:'先审查脚本，在独立目录生成预览，禁止清理原件。未渲染时不能声称已检查版面。',
    human:'给出时长、受众、模板和可用数字。',next:'在实际播放环境复核字体、图表和讲述节奏。'
  }),
  entry('anthro','pdf',{
    name:'提取与整理 PDF',icon:'scan',
    summary:'区分扫描页和文本页，提取表格、拆并页面或定位表单字段。',
    when:'报价明细跨了好几页，需要逐行提取并保留页码以便复查。',
    problem:'扫描页可能完全没有文本层，跨页表格也容易把重复表头当成数据。',
    flow:['识别文本层、扫描图像及表单结构','按目标选择文本提取、表格解析或本地 OCR','回到原页抽查关键字段，标注缺失和识别疑点'],
    avoid:'交付物必须长期编辑时，应保留可编辑源文件。',
    prompt:'提取这份 PDF 第 3 至 7 页的产品、数量和单价，保留来源页码。对模糊数字标注待核，不猜测，也不上传到外部服务。',
    output:'带页码的提取结果，或按指定页序整理的 PDF 副本。',
    keys:'PDF 合并PDF 拆分PDF 扫描件 OCR 提取表格 PDF表单 提取文字',
    env:['按操作选用 pypdf、pdfplumber 或 Poppler，扫描识别还需本地 OCR 引擎及对应语言数据'],
    conditional:['填写表单时读 skills/pdf/FORMS.md 和相应脚本。高级处理或排错查 skills/pdf/REFERENCE.md。'],
    limits:'未授权不上传、代签或提交表单。OCR 结果须回查原件。',
    human:'指定页码、字段和需人工核对的数字。',next:'要长期更新数据时，把核对过的明细转为工作簿。'
  })
];

const sales=[
  entry('sales','call-prep',{
    name:'准备客户拜访提纲',icon:'target',load:'solo',
    summary:'从历史沟通中提炼参会人、上次承诺和这次最值得问的问题。',
    when:'明天再次拜访客户，需要知道上次卡在哪里，谁能确认下一步。',
    problem:'会议邀请里只有标题，直接套用通用问题容易重复询问客户已回答的内容。',
    flow:['核对客户、会议和参会人','整理已有承诺和商机进度，注明来源','按本次目标安排提问顺序和预期下一步'],
    avoid:'会议已经结束，需要整理实际承诺时改用会后跟进。',
    prompt:'只根据这两次脱敏拜访记录，准备明天 30 分钟的客户复访。列出待兑现承诺、3 个追问和理想的下一步。把推测单独列出。',
    output:'一页会前简报，含参会人、历史依据、提问和议程。',
    keys:'客户拜访 客户复访 售前 客户会议 会前准备 拜访提纲 商机 销售提问',
    conditional:['日历、CRM、邮件和历史转录可选。未连接时只依据用户提供的材料。'],
    limits:'上游面向 Cowork。其他宿主需另核连接器，不能推断有客户数据访问权，不擅自联系客户。',
    human:'明确本次拜访目标和允许查阅的材料。',next:'会后用实际记录更新待办，避免沿用会前猜测。'
  }),
  entry('sales','call-summary',{
    name:'整理客户会议与跟进邮件',icon:'chat',tags:['writing'],load:'solo',
    summary:'把会议记录拆成客户可见的邮件、内部纪要和待核实的 CRM 变更。',
    when:'演示刚结束，需要复述双方承诺，又不能把内部判断写给客户。',
    problem:'同一场会有多个读者，谈判策略、内部风险和外部承诺需要分开。',
    flow:['核对记录来源、时间和参会方','提取客户原话、承诺、负责人和日期','分别起草外部邮件、内部纪要与字段变更建议'],
    avoid:'只有会议标题时先取得实际笔记，不能据此补写会议结论。',
    prompt:'根据这份脱敏演示记录写一封客户跟进邮件，另列内部风险与 CRM 待更新项。未约定的时间标为待确认。不要发送或回写。',
    output:'三份分开审阅的内容，分别供客户、同事和商机维护者使用。',
    keys:'会议纪要 客户会议 会后跟进 跟进邮件 拜访记录 CRM 客户回访 会议转录摘要',
    conditional:['必须有会议笔记或转录文本。无连接器时输出文本和检查清单。'],
    limits:'上游面向 Cowork。仅起草，发送、发布或写入 CRM 另需明确授权和对应工具。',
    human:'核实客户承诺、姓名、截止日期和可外发信息。',next:'经确认后再分别处理对外跟进和内部任务。'
  }),
  entry('sales','pipeline-review',{
    name:'盘点在跟商机',icon:'listcheck',tags:['office'],load:'solo',
    summary:'按阶段看商机金额、停留时间和推进阻碍，找出本周需要跟进的项目。',
    when:'销售例会前需要从几十个项目里挑出最值得讨论的几个。',
    problem:'只报商机总额会把长期没有进展、临近成交和缺少关键人确认的项目混在一起。',
    flow:['确认时间、阶段定义和目标口径','按阶段核对金额与停留时间','标出延期、无后续动作和覆盖不足的项目','给每个优先项配一个核实动作'],
    avoid:'要解释已结束项目为何丢单，改看输赢单复盘。',
    prompt:'对照两期脱敏商机表，列出各阶段金额、久未跟进和预计成交日期后移的项目。只选 3 个需要在周会上决定的事项，注明依据。',
    output:'分阶段商机概览、风险清单和本周跟进建议。',
    keys:'销售漏斗 商机盘点 商机管理 销售管道 在跟商机 pipeline 销售例会 商机周报 销售进展',
    conditional:['有只读授权时可核对 CRM。只有一期导出时说明无法判断日期是否后移。'],
    limits:'只读分析。未提供目标和历史时不估覆盖率或转化率，不更新商机字段。',
    human:'确认阶段定义、目标和已知例外。',next:'带着有证据的卡点向项目负责人核实。'
  }),
  entry('sales','win-loss-review',{
    name:'复盘赢单与丢单原因',icon:'chart',tags:['office'],load:'solo',cost:2,
    summary:'把已结束的商机按阶段、客群和原因拆开，再用客户记录验证推测。',
    when:'最近连续输单，团队想判断折扣、需求匹配还是推进过程更值得改进。',
    problem:'只听一次销售自述容易把价格当成唯一原因。需要对照赢单、输单和未填写原因的样本。',
    flow:['明确统计周期和输赢口径','对照已结项目的数量、金额、阶段与缺失项','从授权记录抽取支持和反驳材料','区分已证实原因与待验证假设'],
    avoid:'还在推进中的单个项目，先看看近期沟通和未解决的问题。',
    prompt:'用本季度的脱敏输赢单表和 6 份访谈记录复盘。按客群比较赢单率，单列原因缺失项。挑出两个能验证的改进点，不把同现关系写成因果。',
    output:'有样本分母、证据与局限说明的销售复盘和改进行动。',
    keys:'输赢单 赢单复盘 丢单复盘 销售复盘 销售总结 输单 败单 成交分析 赢单率 失单原因',
    conditional:['可基于导出表和用户提供的脱敏原话。缺少访谈时只做定量部分。'],
    limits:'仅供内部复盘，不对外引用客户身份和敏感原话，不回填 CRM。小样本不外推。',
    human:'说明统计范围和原因字段是否可靠。',next:'针对反复出现的异议，准备可由事实支撑的回答。'
  }),
  entry('sales','handle-objection',{
    name:'回应客户异议',icon:'chat',load:'solo',
    summary:'从客户原话中拆出担忧，准备一句澄清问题和有依据的回应。',
    when:'客户说“太贵了”，但还不确定对方在比较预算、竞品价格还是上线收益。',
    problem:'没弄清顾虑就降价或堆砌卖点，可能错过客户真正要解决的问题。',
    flow:['还原原话和所处阶段','区分明确异议与推测','找出获准使用的证据和不足','起草澄清问题、简短回应与下一步'],
    avoid:'缺少事实支撑时只提出澄清问题，避免承诺功能、交付期或价格。',
    prompt:'客户说“你们比上一家贵很多”。根据给定的产品说明，准备一条澄清问题和两种可能回应，标出必须向产品经理核实的说法。只出草稿。',
    output:'可练习的对话草稿、证据出处和待确认问题。',
    keys:'客户异议 异议处理 嫌贵 太贵了 价格异议 销售话术 客户拒绝 客户质疑 销售陪练',
    conditional:['案例、对话和产品说明以用户允许引用的范围为限。'],
    limits:'不用虚构案例或未经核实的竞品信息说服客户，不自行发送。',
    human:'给出对方原话、商机阶段和可使用的依据。',next:'与同事试讲，确认回应是否真的回答了问题。'
  }),
  entry('sales','competitive-intelligence',{
    name:'整理竞品对照与证据',icon:'columns',load:'solo',cost:2,
    summary:'针对具体客户或一批成交记录，整理竞争差异、证据和待核实项。',
    when:'售前需要回答客户点名的产品差异，或团队想知道同一竞品反复出现时哪些因素影响选型。',
    problem:'功能清单没有说明当前版本、实际场景和证据来源，内部传闻很容易被写进对外话术。',
    flow:['明确比较对象、版本和受众','核对获准使用的产品材料和输赢单样本','按客户关注点区分可证实差异与未知项','分别整理内部判断与可公开信息'],
    avoid:'对方只提出一个具体异议时，先处理原话，不必展开全量竞品调研。',
    prompt:'对照提供的两份产品说明和脱敏访谈，围绕部署周期、维护和迁移成本做内部竞品表。每条结论标明版本和来源，证据不足保留空白。',
    output:'带版本、证据与核实问题的内部竞品对照卡。',
    keys:'竞品分析 竞品对比 竞争情报 产品对比 竞对分析 售前对比 竞争分析 竞品卡 battlecard',
    conditional:['可只用本地获准材料。联网补充公开资料时记录发布日期和适用版本。'],
    limits:'不索取或发布保密信息，不把内部推测写成对外事实。外部文档更新需另获授权。',
    human:'明确对照维度和对外披露范围。',next:'从已确认的差异中选出与客户目标直接相关的部分。'
  }),
  entry('sales','create-an-asset',{
    name:'制作客户方案一页纸',icon:'file',tags:['writing'],load:'solo',
    summary:'把客户目标、方案和已核准的证据组织成一页纸或提案初稿。',
    when:'拜访结束后，客户要一份能在内部转述给主管的材料。',
    problem:'照搬通用产品介绍会漏掉客户最在意的决策，也可能混入不宜披露的价格策略和内部假设。',
    flow:['确认收件人和希望对方做的决定','对照会议记录与已批准的材料','按问题、方案、证据和下一步写初稿','检查数字出处与对外可见范围'],
    avoid:'正文已经定稿、只需处理幻灯片版面时，直接使用演示文稿工具。',
    prompt:'根据脱敏拜访纪要和已批准的产品说明，写一页给项目负责人的方案初稿。只保留现状、建议、证据和试点下一步。没有来源的收益数字不要写。仅供我审阅。',
    output:'可审阅的一页客户材料或提案结构，附待确认项。',
    keys:'客户提案 销售材料 一页纸 客户方案 销售方案 售前方案 客户汇报 方案摘要 提案PPT',
    conditional:['需要成稿时核实文档或演示工具。无法生成文件时提供结构化文稿。'],
    limits:'不得凭空填入报价、效果或承诺。不上传客户材料、不代发或代为登记。',
    human:'确认受众、可引用资料与外发口径。',next:'复核客户名称和数字，确认后再排版。'
  })
];

const obsidian=[
  entry('obsidian','obsidian-markdown',{
    name:'整理双链笔记',icon:'book',tags:['writing'],
    summary:'把零散记录写成带属性、内部链接和引用的 Obsidian 笔记。',
    when:'课程案例散落在多篇笔记里，希望从一个入口追溯原始材料。',
    problem:'手工复制相同段落会出现多个版本，文件重名还会让链接指错内容。',
    flow:['核对笔记库的命名、链接和附件约定','设置属性，链接到原笔记或嵌入指定段落','检查引用目标与阅读视图'],
    avoid:'只在普通 Markdown 阅读器里使用时，优先采用标准链接。',
    prompt:'根据给出的课程目录和案例片段，生成一份 Obsidian 课程索引。沿用现有标签，重名笔记写完整路径，找不到的目标单列。',
    output:'一份可回溯原文的 Markdown 笔记和待修复引用列表。',
    keys:'Obsidian笔记 双链笔记 知识库 笔记整理 wikilink 内部链接 笔记属性',
    env:['核验阅读效果需要 Obsidian 与相应笔记，只有文件清单时可先写草稿'],
    conditional:['属性、嵌入和提示框分别参考技能目录 references/ 下的 PROPERTIES.md、EMBEDS.md、CALLOUTS.md。'],
    limits:'只在指定范围核对链接和必要的库设置，避免改动配置、移动笔记或启用同步。',
    human:'给出可用笔记范围和命名习惯。',next:'当属性逐渐统一后，可以用 Bases 建动态目录。'
  }),
  entry('obsidian','obsidian-bases',{
    name:'搭建笔记筛选视图',icon:'database',
    summary:'按笔记属性建立表格、卡片或看板，让新增内容自动进入对应视图。',
    when:'几十篇课程笔记都有主题和进度，希望随时找到尚未复习的部分。',
    problem:'靠手动维护多个目录容易漏掉新增笔记，修改状态后还要重复搬运。',
    flow:['确认文件夹、标签和真实属性名','定义过滤范围和需要展示的列','校验 YAML、属性和公式，打开视图核对样本'],
    avoid:'笔记没有稳定属性时，先统一少量字段再做视图。',
    prompt:'为课程笔记设计一个 .base，限定在课程目录，提供未复习列表和按主题分组的卡片。缺进度字段的单独列出，不改笔记正文。',
    output:'可复用的 .base 视图定义与样本核验说明。',
    keys:'Obsidian Bases 笔记看板 笔记数据库 课程索引 笔记筛选 动态目录',
    env:['实际预览需要启用 Bases 的 Obsidian 以及包含样本的笔记库'],
    conditional:['复杂公式按需查看 plugins/obsidian/skills/obsidian-bases/references/FUNCTIONS_REFERENCE.md。'],
    limits:'配置有效不代表结果正确。未打开目标笔记库时注明未验证，不代为开启插件。',
    human:'提供几篇样例和应入选、应排除的笔记。',next:'新增一篇符合条件的笔记，确认视图能收录。'
  }),
  entry('obsidian','json-canvas',{
    name:'绘制可编辑的知识画布',icon:'nodes',tags:['plan'],load:'deps',
    summary:'把笔记和观点放到画布上，用分组和连线表达依赖与先后关系。',
    when:'一门课有多条学习路径，需要看清哪些案例依赖哪些概念。',
    problem:'线性目录只能展示一种顺序，难以说明一个案例为什么同时属于两个主题。',
    flow:['确定节点、分组与连线含义','安排坐标、间距和尺寸，保留原笔记引用','检查 JSON、唯一标识、边的两端和内容重叠'],
    avoid:'要按状态自动筛选上百条记录时，优先选 Bases。',
    prompt:'把这份课程大纲做成可编辑的 .canvas。按基础、实操、进阶分区，标出先修关系，复用给定笔记路径。检查每条边都指向已有节点。',
    output:'符合 JSON Canvas 结构的 .canvas 文件与引用检查结果。',
    keys:'JSON Canvas Obsidian画布 知识画布 知识图谱 思维导图 课程地图 关系图',
    conditional:['复杂画布参考 plugins/obsidian/skills/json-canvas/references/EXAMPLES.md。'],
    limits:'可离线生成文件。无兼容阅读器时只核对结构和几何关系，说明未预览的部分。',
    human:'指定连线方向、分区含义和可引用文件。',next:'在支持 JSON Canvas 的应用里复查路径和布局。'
  })
];

export const libraries={anthro,sales,obsidian};
export const groups=[
  {
    id:'sales-review',title:'商机盘点与销售复盘',goal:'在跟项目看阻碍，已结束项目对照输赢原因。',
    native:'只查一笔订单状态时，直接核对授权记录。',pair:'盘点在跟项目，另取已结样本验证改进方向。',
    avoid:'在跟金额不能当成实际成交额，未结商机也不能直接计入输赢单分母。',
    choices:[
      {id:'sales:pipeline-review',reason:'要找本周最需要跟进的项目，手里有在跟商机记录。'},
      {id:'sales:win-loss-review',reason:'有已结商机，想验证哪些原因影响成败。'},
      {id:'sales:competitive-intelligence',reason:'问题集中在同一竞品，需要对照具体场景与版本。'}
    ]
  },
  {
    id:'sales-response',title:'客户异议与提案材料',goal:'围绕客户原话，选出此刻最有帮助的回应方式。',
    native:'对方只索要一个确认过的参数时，直接给出数值、单位与来源。',
    pair:'先确认顾虑，核实差异后再组织客户可用的材料。',avoid:'内部竞争策略和未确认的承诺不进入客户稿。',
    choices:[
      {id:'sales:handle-objection',reason:'客户已经表达顾虑，需要准备下一句怎么问、怎么答。'},
      {id:'sales:competitive-intelligence',reason:'差异还没查实，先把主张与证据逐项对应。'},
      {id:'sales:create-an-asset',reason:'结论已经确认，需要一份便于客户转述的材料。'},
      {id:'anthro:pptx',reason:'正文已经齐备，需要交付可编辑的幻灯片。'}
    ]
  },
  {
    id:'office-files',title:'办公文件与汇报',goal:'按最终交付物选择工具，先确定接收方还需要怎样修改。',
    native:'只需一小段文字时，直接写出受众、结论和下一步。',
    pair:'先核对来源和数字，再按读者需要制作一种文件。',
    avoid:'不要把整本工作簿塞进幻灯片，也别把仅供预览的 PDF 当成可编辑底稿。',
    choices:[
      {id:'anthro:internal-comms',reason:'团队只需知道变化、计划和阻碍，用简报即可。'},
      {id:'anthro:pptx',reason:'要当场讲解，并让同事继续调整幻灯片。'},
      {id:'anthro:xlsx',reason:'换掉输入数据后，汇总也要重新计算。'},
      {id:'anthro:docx',reason:'需要正式分页、编号、批注或保留修订。'},
      {id:'anthro:pdf',reason:'材料已经定版，要提取数据、拆并页面或填表。'}
    ]
  },
  {
    id:'client-meeting',title:'客户拜访与会后跟进',goal:'分清会前假设和会后承诺，再决定写给谁。',
    native:'只有一条明确待办时，直接记下责任人和约定日期。',
    pair:'会前列问题，会后对照实际记录更新结论。',
    avoid:'不要把内部判断、客户未确认的时间或销售策略放进外发稿。',
    choices:[
      {id:'sales:call-prep',reason:'还没开会，先了解参会人和待追问的问题。'},
      {id:'sales:call-summary',reason:'已有会议笔记，分开整理邮件草稿和内部动作。'},
      {id:'anthro:internal-comms',reason:'多场拜访已经结束，只需跨项目汇总团队进展。'}
    ]
  },
  {
    id:'personal-notes',title:'个人知识库与笔记',goal:'根据下次找资料的方式选择组织形式。',
    native:'只有几条资料时，一页带链接的 Markdown 清单就够了。',
    pair:'先统一笔记属性，再按需增加筛选视图或知识画布。',
    avoid:'不要在三份文件里重复维护同一段正文。',
    choices:[
      {id:'obsidian:obsidian-markdown',reason:'从一篇笔记沿着链接读到另一篇，追溯段落和附件。'},
      {id:'obsidian:obsidian-bases',reason:'按状态、日期或主题反复筛选持续增长的笔记。'},
      {id:'obsidian:json-canvas',reason:'想用空间位置和连线讲清关系，保留手动布局。'}
    ]
  }
];

export const intents=[
  ['sales-review','商机盘点 盘点商机 销售漏斗 销售管道 销售例会 销售进展 商机周报 商机管理 在跟商机 销售pipeline'],
  ['sales-review','销售复盘 复盘销售 销售总结 输赢单 赢单 丢单 输单 失单 败单 成交分析',['sales:win-loss-review']],
  ['sales-response','客户异议 处理异议 异议处理 客户+嫌贵 客户+太贵 价格异议 异议话术 客户质疑 销售陪练 销售话术'],
  ['sales-response','竞品分析 竞对分析 竞争情报 竞品对比 对比竞品 对比产品 竞品卡 竞争分析 竞品+对照',['sales:competitive-intelligence']],
  ['sales-response','销售材料 客户提案 一页纸 客户方案 销售方案 售前方案 方案摘要 提案PPT 销售提案',['sales:create-an-asset']],
  ['client-meeting','跟进客户 客户跟进 会议纪要 客户回访',['sales:call-summary']],
  ['office-files','做课件 培训课件 课件 教学PPT',['anthro:pptx']],
  ['office-files','做报表 做表格 Excel报表 汇总数据 数据透视表 财务报表 统计表 表格整理 做个表',['anthro:xlsx']],
  ['office-files','写文档 Word 方案排版 整理成文档 修改文档',['anthro:docx']],
  ['office-files','团队周报 写周报 工作周报 项目周报 周报 内部公告 内部通知 工作简报 公司简讯 团队简报 内部FAQ'],
  ['office-files','PPT PPTX PowerPoint 做幻灯片 幻灯片 演示稿 演示文稿 汇报PPT',['anthro:pptx']],
  ['office-files','Excel xlsx 电子表格 工作簿 整理表格 清洗表格 销售报表 表格+公式 CSV+汇总 PDF+转+Excel',['anthro:xlsx']],
  ['office-files','docx Word文档 Word排版 Word+批注 修订模式 Word+修订 文档排版 PDF+转+Word 写Word 制作Word',['anthro:docx']],
  ['office-files','PDF 提取表格 扫描件 合并PDF 拆分PDF PDF+提取 PDF+表单 PDF+OCR',['anthro:pdf']],
  ['client-meeting','客户拜访 拜访客户 客户复访 客户+会前 销售+会前 售前+准备 客户+会议+准备'],
  ['client-meeting','客户+纪要 拜访记录 会后跟进 跟进邮件 客户+会议+总结 客户+会后 销售+会议纪要 客户+拜访+总结',['sales:call-summary']],
  ['personal-notes','整理笔记 双链笔记 个人知识库 笔记+双链 Obsidian+笔记 整理+知识库'],
  ['personal-notes','笔记看板 笔记数据库 笔记筛选 Obsidian+Bases Obsidian+看板 笔记+动态目录',['obsidian:obsidian-bases']],
  ['personal-notes','思维导图 知识画布 课程地图 JSONCanvas Obsidian+画布 笔记+关系图',['obsidian:json-canvas']]
];
