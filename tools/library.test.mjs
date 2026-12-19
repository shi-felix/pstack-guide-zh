import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,sources,categories,featured,sections,additions} from '../src/guide.mjs';
import {intents} from '../src/intents.mjs';
import {groups} from '../src/scenes.mjs';
import {icons} from '../src/icons.mjs';
import {combinePacks,latestEntries,packs} from '../src/packs.mjs';
import {createFinder,oneEditAway} from '../src/search.mjs';
import {knownIds,mergeFavorites,folderName,backupFormat,selectItems,facetCounts,shortcutName,withShortcuts} from '../src/library.mjs';
import {sourceLinks,commands,makePrompt} from '../src/invoke.mjs';
import {validate} from './validate.mjs';
import {bundle} from './bundle.mjs';

const guide={catalog,sources,categories,featured,sections,additions,intents,groups,icons};
const find=createFinder(guide);
const byId=new Map(catalog.map(s=>[s.id,s]));
const queries={
  'impeccable:impeccable':'美化网页',
  'vercel:web-design-guidelines':'检查网页界面规范',
  'vercel:vercel-composition-patterns':'React 组件参数太多',
  'vercel:vercel-react-best-practices':'Next.js 首屏很慢',
  'vercel:vercel-react-view-transitions':'React 页面转场',
  'vercel:vercel-react-native-skills':'React Native 长列表掉帧',
  'quality:web-quality-audit':'做网站体检',
  'quality:core-web-vitals':'降低 LCP',
  'quality:seo':'网站搜不到',
  'anthro:internal-comms':'帮我写周报',
  'anthro:docx':'修改 Word 文档',
  'anthro:xlsx':'整理 Excel 表格',
  'anthro:pptx':'帮我做个汇报 PPT',
  'anthro:pdf':'我要合并 PDF',
  'sales:call-prep':'准备客户拜访',
  'sales:call-summary':'起草跟进邮件',
  'sales:pipeline-review':'周一做商机盘点',
  'sales:win-loss-review':'我想做一份销售复盘',
  'sales:handle-objection':'客户说太贵了',
  'sales:competitive-intelligence':'帮我做竞品分析',
  'sales:create-an-asset':'给客户准备一页纸',
  'obsidian:obsidian-markdown':'帮我整理个人知识库',
  'obsidian:obsidian-bases':'创建笔记看板',
  'obsidian:json-canvas':'做一份思维导图',
  'oai:visualization-strategy-and-critique':'优化图表',
  'oai:dashboards-and-real-time-visualization':'做一个销售看板',
  'oai:gantt-chart-visualization':'怎么画甘特图',
  'oai:uml-and-software-architecture-visualization':'帮我画架构图',
  'oai:statistical-and-uncertainty-visualization':'画箱线图',
  'oai:testing-data-visualizations':'验收数据看板'
};
test('新增技能的口语查询命中相应首选，同时给出可解释的场景',()=>{
  for(const [id,q] of Object.entries(queries)){
    const {items,group,choices}=find(q);
    assert.equal(items[0]?.id,id,q);
    assert(group&&choices[0]?.reason,q);
    assert.equal(choices[0].id,id,q);
  }
  assert.equal(find('理清需求').items[0].id,'matt:grill-me');
  assert.equal(find('帮我做课件').items[0].id,'anthro:pptx');
});
test('跨仓库作者、固定文件链接、英文拼写建议和大类搜索',()=>{
  for(const owner of ['anthropics','addyosmani','openai']){
    const expected=catalog.filter(s=>sources[s.source].repo.startsWith(owner+'/'));
    assert.deepEqual(find(owner).items.map(s=>s.id).sort(),expected.map(s=>s.id).sort());
  }
  for(const item of catalog){
    const link=sourceLinks(item,sources[item.source]);
    assert.equal(find(link.file).items[0]?.id,item.id,item.id);
    if(item.kind==='skill')assert.equal(find(link.dir).items[0]?.id,item.id,item.id);
  }
  for(const [k,[label]] of Object.entries(sections)){
    assert.deepEqual(find(label).items.map(s=>s.id).sort(),catalog.filter(s=>s.section===k).map(s=>s.id).sort());
  }
  assert.equal(find('gill-me').suggestion,'grill-me');
  assert.equal(find('grill-mr').items.length,0);
  assert.equal(oneEditAway('excel','excle'),true);
  assert.equal(oneEditAway('excel','excel'),false);
  assert.equal(oneEditAway('excel','exl'),false);
});
test('新增来源的完整性与分类唯一性在构建时验证',()=>{
  validate(guide);
  assert.throws(()=>combinePacks(packs[0],[packs[0]]),/重复/);
  assert.deepEqual(latestEntries({},[...packs,{added:'2099-01-01',libraries:{demo:[{slug:'new'}]}}]),['demo:new']);
  assert.deepEqual(latestEntries({old:[{slug:'first'},{slug:'last',added:'2099-02-01'}]}),['old:last']);
  assert.throws(()=>latestEntries({old:[{slug:'bad',added:'2026.1.1'}]}),/收录日期/);
  assert.throws(()=>combinePacks(packs[0],[{sources:{},libraries:{miss:[]}}]),/缺少来源/);
  assert.throws(()=>validate({...guide,additions:[...additions,'missing']}),/无效的能力/);
  assert.throws(()=>validate({...guide,sections:{...sections,other:['其他','file',['office']]}}),/大类/);
  assert.throws(()=>validate({...guide,catalog:[{...catalog[0],directory:'a/..'},...catalog.slice(1)]}));
});
test('缺元数据的四项只能按来源读取，旧的获取记录也不能放出命令',()=>{
  const direct=catalog.filter(s=>s.source==='vercel'&&s.directory);
  assert.equal(direct.length,4);
  for(const item of direct){
    const stale={...item,cli:{extras:1}};
    assert.equal(item.fileOnly,'metadata.json');
    const cmd=commands(stale,sources.vercel);
    assert(!cmd.temporary&&!cmd.install);
    const prompt=makePrompt(stale,sources.vercel,byId);
    assert(!prompt.includes('npx '));
    assert(prompt.includes('metadata.json')&&prompt.includes(sourceLinks(item,sources.vercel).file));
  }
});
test('收藏备份只按明确 ID 和规范化名称合并，重复导入无副作用，兼容旧记录',()=>{
  assert.deepEqual(knownIds(['missing',null,'tdd','pstack:tdd','matt:tdd'],byId),['pstack:tdd','matt:tdd']);
  const saved=['matt:grill-me'],folders=[{name:'常用',ids:[...saved]}];
  const original=structuredClone({saved,folders});
  const backup={format:backupFormat,saved:['anthro:xlsx','unknown','anthro:xlsx'],
    folders:[{name:' 常用 ',ids:['anthro:xlsx','unknown','pstack:how']},{name:'__proto__',ids:[]}]};
  const result=mergeFavorites(original,backup,byId);
  assert.deepEqual(original,{saved,folders});
  assert.equal(result.added,1);assert.equal(result.skipped,1);
  assert.deepEqual(result.folders,[{name:'常用',ids:['matt:grill-me','anthro:xlsx']},{name:'__proto__',ids:[]}]);
  const next=mergeFavorites(result,backup,byId);
  assert.equal(next.added,0);
  assert.deepEqual(next.folders,result.folders);
  for(const bad of [null,{},[],{...backup,saved:[{}]},{...backup,folders:[null]},{...backup,folders:[{name:'全部收藏',ids:[]}]}]){
    assert.throws(()=>mergeFavorites(original,bad,byId),/收藏备份/);
  }
  assert.equal(folderName('   '),'');
  assert.equal(folderName('A\u202eB'),'');
  assert.equal(folderName('太长'.repeat(20)),'');
});
test('分组筛选、常用排序与最近复制互不混淆，全部目录无缺漏',()=>{
  const state={scope:'home',q:'',scene:'',section:'',order:'smart',type:'all',folder:'',
    category:new Set(),level:new Set(),source:new Set(),load:new Set()};
  const recent=['anthro:docx','pstack:tdd'];
  const personal={featured,additions,saved:new Set(recent),recent,folders:[{name:'项目',ids:['pstack:tdd']}],
    frequency:new Map([[recent[1],4],[recent[0],1]])};
  const get=()=>selectItems(find('').items,state,personal);
  const list=()=>get().visible.map(s=>s.id);
  assert.deepEqual(list(),featured);
  state.scope='new';assert.deepEqual(list(),additions);
  state.scope='all';assert.equal(list().length,catalog.length);
  state.order='frequent';assert.deepEqual(list().slice(0,2),[...recent].reverse());
  state.order='smart';state.scope='recent';assert.deepEqual(list(),recent);
  state.scope='saved';state.folder='项目';assert.deepEqual(list(),['pstack:tdd']);
  state.scope='all';state.folder='';state.section='sales';
  state.category.add('writing');
  assert(list().includes('sales:call-summary'));
  assert(list().every(id=>id.startsWith('sales:')));
  assert.equal(facetCounts(get().pool,state,'category').get(''),catalog.filter(s=>s.source==='sales').length);
  state.source.add('matt');
  assert.equal(list().length,0);
  assert(facetCounts(get().pool,state,'source').get('sales')>0);
});
test('快捷词可关联多项，备份保留本机修改，不会拦截显式技能调用或精确标题',()=>{
  const saved=['sales:call-prep','anthro:internal-comms'];
  const aliases=new Map(saved.map(id=>[id,'周一']));
  assert.deepEqual(withShortcuts(find('周一'),'周一',aliases,byId).items.map(s=>s.id).slice(0,2),saved);
  for(const q of ['grill-me','分轮追问需求','matt:grill-me','$pstack:tdd']){
    const base=find(q);
    assert.equal(withShortcuts(base,q,new Map([[saved[0],q]]),byId).items[0].id,base.items[0].id);
  }
  const result=mergeFavorites({saved,folders:[],aliases:{[saved[0]]:'周一'}},
    {format:backupFormat,saved,folders:[],aliases:{[saved[0]]:'周二',[saved[1]]:'周三'}},byId);
  assert.deepEqual(result.aliases,{[saved[0]]:'周一',[saved[1]]:'周三'});
  assert.equal(shortcutName(' $pstack:tdd '),'');
});
test('单页无需外链，网站的静态资源可独立缓存，编辑目录只替换数据资源',()=>{
  const {page,site,version}=bundle(guide);
  const hosted=site.get('index.html');
  assert(!site.get('NOTICE-pstack.txt').includes('\r'),'许可文本的换行差异不应改变离线缓存版本');
  assert(!page.includes('serviceWorker.register'));
  assert(!/<(?:link|script|img)[^>]+(?:src|href)="https?:/.test(page));
  assert(!hosted.includes('base64,')&&!hosted.includes('const guideData'));
  for(const [,path] of hosted.matchAll(/(?:src|href)="([a-z0-9.-]+\.(?:js|css|png|webmanifest))"/g))assert(site.has(path),path);
  const manifest=JSON.parse(site.get('manifest.webmanifest'));
  assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
  for(const f of manifest.icons)assert(site.has(f.src));
  const updated=bundle({...guide,catalog:[{...catalog[0],summary:'改动一条说明'},...catalog.slice(1)]});
  const changed=[...site.keys()].filter(path=>!updated.site.has(path));
  assert.equal(changed.length,1);assert.match(changed[0],/^catalog-/);
  assert.notEqual(updated.version,version);
  assert.equal(bundle(guide).version,version);
});
