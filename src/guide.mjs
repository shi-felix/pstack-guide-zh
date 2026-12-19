import {pstack} from './pstack.mjs';
import {playbooks,roles} from './workflows.mjs';
import {matt} from './matt.mjs';
import {superpowers} from './superpowers.mjs';
import {addy} from './addy.mjs';
import {ponytail,karpathy} from './guidelines.mjs';
import {version} from './catalog.mjs';
import {cliVersion} from './invoke.mjs';
import checks from './cli-checks.json' with {type:'json'};
import {combinePacks,latestEntries} from './packs.mjs';

// Freeze source paths, verification dates and CLI samples together. "remote" refers to retrieval only.
const originalSources={
  pstack:{label:'pstack',repo:'cursor/plugins',root:'pstack',plugin:'pstack',version,rev:'6ddd43568b1b1629fa4a51a7e834324e8fae88eb',date:'2026-12-19',remote:['tdd'],
    focus:'任务技能、可点名的工程原则，以及按需查阅的工作流与角色。'},
  matt:{label:'Matt Pocock',repo:'mattpocock/skills',plugin:'mattpocock-skills',version:'1.3.2',rev:'349eb107553f051004ac8fb48323ba4e0e804193',date:'2026-12-19',remote:['grill-me','diagnosing-bugs'],
    focus:'从访谈、规格到工单，重视项目语言、反馈循环与交接。'},
  super:{label:'Superpowers',repo:'obra/superpowers',plugin:'superpowers',version:'7.1.0',rev:'522986dabe61efd8bee711a6ffe30df679cf6195',date:'2026-12-19',remote:['systematic-debugging'],
    focus:'用可观察的测试、独立评审和检查记录约束开发过程。'},
  addy:{label:'Agent Skills',repo:'addyosmani/agent-skills',plugin:'agent-skills',version:'0.6.19',rev:'57d90c8b288b6d87787e6451f24af6e095ef4488',date:'2026-12-19',remote:['frontend-ui-engineering'],
    focus:'覆盖前后端工程、真实浏览器、性能、运维和交付。'},
  pony:{label:'Ponytail',repo:'DietrichGebert/ponytail',plugin:'ponytail',version:'5.4.0',rev:'c01848810e995f356b91dfcf5d1d24fa8c5dda67',date:'2026-12-19',remote:['ponytail'],
    focus:'控制修改范围，优先复用实现，区分单次审查与生命周期 Hooks。'},
  karpathy:{label:'Karpathy Guidelines',short:'Karpathy',repo:'multica-ai/andrej-karpathy-skills',version:'1.0.0',rev:'2c606141936f1eeef17fa3043a72095b4765b9c2',date:'2026-12-19',remote:['karpathy-guidelines'],
    focus:'一套独立的四条编程约束，适合在当前任务明确范围。'}
};

export const categories={
  all:['全部能力','grid'],words:['需求与产品','chat'],learn:['调研与读代码','book'],writing:['提示词与文档','file'],
  plan:['规划与拆解','listcheck'],design:['架构与建模','blocks'],code:['开发与重构','code'],
  debug:['排查与修复','bug'],test:['测试与验收','flask'],review:['代码审查','scan'],
  simplify:['精简与技术债','minimize'],web:['前端与体验','monitor'],api:['接口与后端','database'],
  perf:['性能优化','gauge'],ops:['上线与运维','layers'],flow:['Git 与多 Agent','network'],
  context:['上下文与交接','history'],setup:['技能与评测','settings'],principle:['工程原则','compass'],
  office:['办公与协作','book'],charts:['数据可视化','chart'],sales:['销售与客户','target']
};

// Each item has one primary section. Fine-grained filters also include secondary tags.
/** @type {Record<string,[string,string,string[]]>} */
export const sections={
  product:['产品与规划','bulb',['words','plan']],
  web:['设计与前端','palette',['web']],
  build:['编程与架构','code',['learn','design','api','code','simplify']],
  quality:['调试与测试','bug',['debug','test','review','perf']],
  delivery:['部署与协作','layers',['ops','flow']],
  office:['文档与办公','file',['writing','office']],
  sales:['销售与客户','target',['sales']],
  data:['数据可视化','chart',['charts']],
  ai:['AI 与工作流','wand',['setup','context']],
  principles:['工程准则','compass',['principle']]
};
const sectionOf=Object.fromEntries(Object.entries(sections).flatMap(([key,[,,keys]])=>keys.map(k=>[k,key])));

// Only unconditional references form load edges. Optional links and workflow handoffs may point back.
const dependencies={
  'super:executing-plans':['using-git-worktrees','test-driven-development','verification-before-completion','finishing-a-development-branch'],
  'super:subagent-driven-development':['using-git-worktrees','finishing-a-development-branch']
};
const daily={
  'matt:grill-me':'需求还没想清楚',
  'super:systematic-debugging':'反复修不好',
  'impeccable:impeccable':'打磨界面',
  'pstack:how':'接手陌生项目',
  'anthro:pptx':'演示汇报',
  'pony:ponytail-review':'提交前自查',
  'addy:code-simplification':'逻辑太绕',
  'pstack:sharpen':'改写提示词',
  'anthro:xlsx':'核对数据',
  'super:verification-before-completion':'复核完成声明',
  'addy:planning-and-task-breakdown':'大任务拆小步',
  'matt:handoff':'换会话继续'
};
export const featured=Object.keys(daily);
// A repository move, changed path, new commit or CLI upgrade invalidates the old check.
function cliCheck(key,item) {
  const evidence=checks.repositories[key],src=sources[key];
  if(item.fileOnly||checks.version!==cliVersion||evidence?.repo!==src.repo||evidence.rev!==src.rev||
    !Object.hasOwn(evidence.files,item.path))return undefined;
  return {remote:evidence.remote.includes(item.slug),extras:evidence.files[item.path],date:evidence.date};
}
const core={pstack:[...pstack,...playbooks,...roles],matt,super:superpowers,addy,pony:ponytail,karpathy};
export const {sources,libraries}=combinePacks({sources:originalSources,libraries:core});
export const additions=latestEntries(core);
export const catalog=Object.entries(libraries).flatMap(([source,items])=>items.map(item=>{
  const id=source+':'+item.slug;
  const needs=new Set([...(item.needs||[]),...(dependencies[id]||[])]);
  // Explicitly referenced sibling SKILL.md paths also link to their article, if curated.
  for(const req of item.required) for(const other of items) {
    if(other!==item && other.path.endsWith('/SKILL.md') && req.includes(other.path)) needs.add(other.slug);
  }
  const section=item.kind==='principle'?'principles':sectionOf[item.category];
  return {kind:'skill',...item,id,source,section,scenario:daily[id],cli:cliCheck(source,item),needs:[...needs].map(slug=>source+':'+slug)};
}));
