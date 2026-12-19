const {catalog,icons,categories,sources,groups,featured}=guideData;
const byId=new Map(catalog.map(s=>[s.id,s]));
const find=createFinder(guideData);
/** @typedef {Record<'query'|'quick'|'useQuery',HTMLInputElement> &
 * Record<'type'|'category'|'order'|'compareField'|'addCompare',HTMLSelectElement> &
 * Record<'detail'|'guide'|'filters'|'compare'|'scenes'|'fallback',HTMLDialogElement> &
 * Record<'task'|'preview'|'manual',HTMLTextAreaElement>} Controls */
/** @template {string} K @param {K} id */
function $(id) {
  return /** @type {K extends keyof Controls ? Controls[K] : HTMLElement} */ (document.getElementById(id));
}
/** @returns {HTMLButtonElement} */
const action=(root,selector)=>root.querySelector(selector);
const all=selector=>Array.from(document.querySelectorAll(selector));
const html=value=>String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
all('[data-i]').forEach(node=>{node.outerHTML=icon(node.dataset.i);});
const levels=['优先推荐','按需选用','原生优先'];
const explanations=['流程或检查方法能为这类工作补充关键证据。','遇到匹配的场景，且工具和时间允许时再用。','简单任务通常交给模型直接做就够了。'];
const loadHelp={
  solo:'可单独读取该技能与随附材料，必要时仍需项目数据。',
  deps:'进入实际步骤后，还要按需读取指定技能或参考文件。',
  env:'可以读取指令，完整执行需要工具、环境或子 Agent。',
  plugin:'依赖宿主注册或事件机制，临时阅读只能理解职责。'
};
const colors={words:0,learn:3,design:2,code:5,review:1,test:6,flow:2,setup:0,plan:2,debug:1,simplify:3,web:4,api:5,perf:6,ops:7,context:0,principle:6};
const badge=s=>`<span class="badge c${colors[s.category]}">${icon(s.icon)}</span>`;
const advice=n=>`<span class="advice l${n}" title="${explanations[n]}"><span class="dot"></span>${levels[n]}</span>`;
const sourceMark=key=>`<span class="repoMark r-${key}" aria-hidden="true"></span>`;
const loadTag=(key,short=false)=>`<span class="load load-${key}" title="${loadHelp[key]}"><span class="dot"></span>${short?loadNames[key].replace('临时','').replace('完整',''):loadNames[key]}</span>`;
const sourceLabel=s=>sources[s.source].short||sources[s.source].label;
const external=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${html(url)}">${html(label)} ${icon('external')}</a>`;
const whichDialog=()=>document.querySelector('#fallback[open], #detail[open]')||document.querySelector('dialog[open]')||document.body;
let storageOK=true;
function read(key,fallback) {
  try {return JSON.parse(localStorage.getItem('pstack.zh.v1.'+key))??fallback;}
  catch {storageOK=false;return fallback;}
}
function write(key,value) {
  try {localStorage.setItem('pstack.zh.v1.'+key,JSON.stringify(value));}
  catch {storageOK=false;}
}
function ids(key) {
  const values=read(key,[]);
  if(!Array.isArray(values))return [];
  // Import pre-selector favorites and recent copies without discarding the old pstack IDs.
  return [...new Set(values.filter(id=>typeof id==='string').map(id=>id.includes(':')?id:'pstack:'+id).filter(id=>byId.has(id)))];
}
const saved=new Set(ids('saved')),drafts=new Map(),picked=new Set();
let recent=ids('recent'),selected,visible=[],result,trail=[],origin,toastTimer;
const state={q:'',scope:'home',scene:'',type:'all',order:'smart',carry:false,
  view:read('view','cards')==='rows'?'rows':'cards',
  source:new Set(),category:new Set(),load:new Set(),level:new Set()};
const small=matchMedia('(max-width: 930px)');
const press=(button,value)=>button.setAttribute('aria-pressed',String(value));
function theme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('theme').innerHTML=icon(dark?'sun':'moon');
  $('theme').title=dark?'切换到浅色':'切换到深色';
  $('theme').setAttribute('aria-label',$('theme').title);
}
theme(read('theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')==='dark');
$('theme').onclick=()=>{
  theme(document.documentElement.dataset.theme!=='dark');
  write('theme',document.documentElement.dataset.theme);
};
function toast(message) {
  const el=$('toast');
  clearTimeout(toastTimer);
  whichDialog().appendChild(el);
  el.textContent=message;el.hidden=false;
  toastTimer=setTimeout(()=>{el.hidden=true;},2100);
}


const facets={
  source:{box:'repos',title:'全部来源',options:Object.entries(sources).map(([id,r])=>[id,r.label,sourceMark(id)])},
  load:{box:'loads',title:'全部方式',options:Object.entries(loadNames).map(([id,label])=>[id,label,`<span class="load-${id} dot"></span>`])},
  level:{box:'levels',title:'全部建议',options:levels.map((label,i)=>[String(i),label,`<span class="l${i} dot"></span>`])},
  category:{box:'categories',title:'全部分类',options:Object.entries(categories).slice(1).map(([id,[label,glyph]])=>[id,label,icon(glyph)])}
};
const facetKeys=Object.keys(facets);
const hasFilters=()=>state.type!=='all'||facetKeys.some(key=>state[key].size);
const isHome=()=>state.scope==='home'&&!state.q.trim()&&!state.scene&&!hasFilters();
const hasValue=(s,k,value)=>String(s[k])===value||(k==='category'&&s.tags.includes(value));
function matches(s,except) {
  return (state.type==='all'||s.kind===state.type)&&facetKeys.every(k=>
    k===except||!state[k].size||[...state[k]].some(id=>hasValue(s,k,id)));
}
function collect() {
  result=find(state.q,state.scene);
  const pool=result.items.filter(s=>{
    if(state.scope==='saved')return saved.has(s.id);
    if(state.scope==='recent')return recent.includes(s.id);
    return true;
  });
  visible=pool.filter(s=>matches(s)&&(!isHome()||featured.includes(s.id)));
  if(state.order==='az')visible.sort((a,b)=>a.slug.localeCompare(b.slug,'en'));
  if(state.order==='zh')visible.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
  if(state.order==='level')visible.sort((a,b)=>a.level-b.level);
  if(state.order==='smart'&&state.scope==='recent'&&!state.q.trim())visible.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id));
  for(const [key,{box}] of Object.entries(facets)){
    const candidates=pool.filter(s=>matches(s,key));
    for(const btn of $(box).querySelectorAll('button')) {
      const id=btn.dataset.value,active=id?state[key].has(id):!state[key].size;
      const n=id?candidates.filter(s=>hasValue(s,key,id)).length:candidates.length;
      press(btn,active);
      btn.querySelector('small').textContent=String(n);
      btn.disabled=!!id&&!active&&!n;
    }
  }
}
function star(s) {
  const label=(saved.has(s.id)?'取消收藏':'收藏')+'「'+s.name+'」';
  return `<button class="star" aria-pressed="${saved.has(s.id)}" data-star="${s.id}" title="${html(label)}" aria-label="${html(label)}">${icon('star')}</button>`;
}
function copyButton(s,primary=false) {
  const customized=drafts.has(s.id);
  return `<button class="copy${primary?' primary':''}" data-copy="${s.id}" aria-label="复制智能调用 · ${html(s.name)}" title="${customized?'复制本页已编辑的版本':'复制智能调用'}">${icon('copy')}<span>复制智能调用</span></button>`;
}
function compareButton(s) {
  const on=picked.has(s.id);
  return `<button class="pick" data-pick="${s.id}" aria-pressed="${on}" aria-label="${on?'取消对比':'加入对比'} · ${html(s.name)}">${icon(on?'ok':'plus')}<span>${on?'已选':'对比'}</span></button>`;
}
function card(s) {
  const choice=result.group&&result.choices.find(c=>c.id===s.id);
  const i=choice?result.choices.indexOf(choice):-1;
  const rank=i===0?'首选':i===1?'备选':i>=2?'特定场景':'';
  return `<article class="item${i===0?' lead':''}" data-id="${s.id}">
    <div class="itemHead">${badge(s)}
      <div class="names"><h3><button class="open" data-show="${s.id}" aria-label="查看${html(s.name)}详情">${html(s.name)}</button></h3>
      <span class="id" lang="en">${s.slug}</span></div>${star(s)}
    </div>
    <div class="itemBody">
      <div class="itemMeta"><span>${sourceMark(s.source)}${sourceLabel(s)}</span>${s.kind==='skill'?'':`<span>${kindLabels[s.kind]}</span>`}${loadTag(s.load,true)}
        ${rank?`<b class="rank r${i}">${rank}</b>`:''}</div>
      <p>${html(s.summary)}</p>
      ${choice?`<div class="reason">${html(choice.reason)}</div>`:''}
    </div>
    ${!rank||drafts.has(s.id)?`<div class="useLine">${advice(s.level)}
      <span>${s.scenario||categories[s.category][0]}</span>${drafts.has(s.id)?'<b>已编辑</b>':''}</div>`:''}
    <div class="itemFoot"><button class="more" data-show="${s.id}" aria-label="详情 · ${html(s.name)}">详情${icon('right')}</button>
      ${compareButton(s)}${copyButton(s,i===0)}</div>
  </article>`;
}
function resultMode() {
  $('list').className=state.view;
  for (const key of ['cards','rows']) press($(key),state.view===key);
}
function syncSearch() {
  for (const el of [$('query'),$('quick')]) if(el.value!==state.q) el.value=state.q;
  all('[data-clear]').forEach(b=>b.hidden=!state.q);
  all('[data-topic]').forEach(b=>press(b,norm(b.dataset.topic)===norm(state.q)));
}
function savedCount() {
  $('savedCount').textContent=String(saved.size);
  $('savedCount').hidden=!saved.size;
}


function renderRecommendation() {
  const area=$('recommendation'),g=result.group;
  area.hidden=!g||!visible.length;
  if(area.hidden){area.replaceChildren();return;}
  const items=result.choices.filter(c=>visible.some(v=>v.id===c.id));
  const simple=result.plain;
  area.innerHTML=`<div class="recTitle">
    <h3>${icon(simple?'bulb':'compass')}${simple?'简单改动，原生模型优先':g.title}</h3>
    <span>编辑建议</span>${simple?'':`<span class="recGoal">${html(g.goal)}</span>`}
    </div><div class="recMain"><p>${simple?html(g.native):'<strong>原生即可</strong> '+html(g.native)}</p>
    <div class="recActions">
      ${items.length>1?`<button data-quick-compare>${icon('columns')}${items.length>3?'对比前三项':'快速对比'}</button>`:''}
      <button data-group-compare="${g.id}">全组对比 ${g.choices.length}${icon('right')}</button>
    </div></div>`;
}
function renderFilters() {
  const controls=[];
  for(const [key,config] of Object.entries(facets)){
    for(const value of state[key])controls.push([key,value,config.options.find(a=>a[0]===value)[1]]);
  }
  $('type').value=state.type;
  $('category').value=state.category.size===1?[...state.category][0]:state.category.size?'multi':'all';
  $('category').options[1].hidden=state.category.size<2;
  $('activeCount').textContent=String(controls.length||'');
  $('activeCount').hidden=!controls.length;
  if(state.type!=='all')controls.push(['type','',kinds[state.type]]);
  $('resetFacets').hidden=!controls.length;
  if(state.scene)controls.unshift(['scene','',result.group.title]);
  $('crumbs').hidden=!controls.length;
  $('crumbs').innerHTML=controls.map(([key,value,label])=>`<button data-remove="${key}" data-value="${value}" aria-label="移除筛选${label}">${label}${icon('close')}</button>`).join('')+'<button data-remove="all">全部清除</button>';
}
function render() {
  syncSearch();collect();savedCount();renderFilters();
  for(const key of ['saved','recent']) press($(key),state.scope===key);
  const q=state.q.trim();
  const title=state.scope==='saved'?'我的收藏':state.scope==='recent'?'最近复制':state.scene?'场景推荐':q?'搜索结果':hasFilters()?'筛选结果':isHome()?'精选技能':'全部能力';
  $('listingTitle').textContent=title;
  $('count').textContent=String(visible.length);
  $('count').setAttribute('aria-label',visible.length+' 项');
  $('switchList').innerHTML=(isHome()?'全部能力':'返回精选')+icon('right');
  $('moreAll').hidden=!isHome();
  $('searchActions').hidden=!q;
  $('useQuery').checked=state.carry;
  $('order').value=state.order;
  $('order').options[0].text=q?'相关排序':state.scope==='recent'?'最近优先':'推荐排序';
  $('applyFilters').textContent='查看 '+visible.length+' 项结果';
  renderRecommendation();
  $('list').innerHTML=visible.map(card).join('');
  resultMode();
  $('empty').hidden=!!visible.length;
  if(!visible.length){
    const noFav=state.scope==='saved'&&!saved.size,noRec=state.scope==='recent'&&!recent.length;
    $('empty').innerHTML=icon(noFav?'star':noRec?'clock':'search')+`<h3>${noFav?'还没有收藏':noRec?'还没有复制记录':'没有匹配的能力'}</h3>
      <p>${noFav?'点卡片上的星标保存常用条目。':noRec?'成功复制后会在这里保留入口。':'可以清除筛选，或试试「复现」「需求不清」「优化接口」等更短的描述。'}</p>
      <button class="primary" data-home>查看全部能力</button> <button class="choice" data-scenes>按场景选择</button>`;
  }
}
function bringResults() {
  if ($('results').getBoundingClientRect().top<document.querySelector('header').offsetHeight)
    $('results').scrollIntoView({block:'start'});
}
function resetFilters() {
  for(const key of facetKeys)state[key].clear();
  state.type='all';
}
function scope(which,top=true) {
  resetFilters();
  Object.assign(state,{scope:which,q:'',scene:'',carry:false,order:'smart'});
  render();
  if(top)window.scrollTo(0,0);else bringResults();
}
function inputSearch(value) {
  state.q=value;state.scene='';state.carry=false;state.order='smart';render();
}
function chooseScene(id) {
  resetFilters();
  Object.assign(state,{scope:'all',scene:id,q:'',carry:false,order:'smart'});
  $('scenes').close();
  render();$('results').scrollIntoView({block:'start'});$('results').focus({preventScroll:true});
}
function toggleFacet(key,id) {
  const set=state[key];
  if(!id&&isHome())state.scope='all';
  if(!id)set.clear();
  else if(set.has(id))set.delete(id);
  else set.add(id);
  render();if(!$('filters').open)bringResults();
}
function setupDirectory() {
  const topics=['需求不清','修复 Bug','精简代码','代码审查'];
  $('topics').innerHTML=topics.map(t=>`<button data-topic="${t}">${t}</button>`).join('')+
    `<button data-scenes>全部场景 ${icon('right')}</button>`;
  for(const [key,{box,title,options}] of Object.entries(facets)){
    $(box).innerHTML=[['',title,icon('layers')],...options].map(([id,label,mark])=>
      `<button data-facet="${key}" data-value="${id}">${mark}${label}<small></small></button>`).join('');
  }
  $('category').innerHTML='<option value="all">全部分类</option><option value="multi" disabled hidden>多个分类</option>'+
    facets.category.options.map(([id,label])=>`<option value="${id}">${label}</option>`).join('');
  $('sceneList').innerHTML=groups.map(g=>`<button data-scene="${g.id}">${badge(byId.get(g.choices[0].id))}<span>${g.title}<small>${html(g.goal)}</small></span>${icon('right')}</button>`).join('');
  $('guideLevels').innerHTML=levels.map((_,i)=>`<div class="guideLevel">${advice(i)}<span>${explanations[i]}</span></div>`).join('');
  $('loadGuide').innerHTML=Object.keys(loadNames).map(k=>`<div class="guideLevel">${loadTag(k)}<span>${loadHelp[k]}</span></div>`).join('');
  $('sourceGuide').innerHTML=Object.entries(sources).map(([k,src])=>{
    const links=sourceLinks(catalog.find(s=>s.source===k),src);
    return `<p>${external(links.home,src.label+' v'+src.version)} <small>${src.rev.slice(0,8)} · ${src.date}</small><br>${src.focus}</p>`;
  }).join('');
  $('meta').textContent=Object.keys(sources).length+' 个来源 · '+catalog.length+' 项能力 · 本地检索';
}
setupDirectory();
$('useQuery').onchange=()=>{state.carry=$('useQuery').checked;};
$('category').onchange=()=>{
  state.category.clear();toggleFacet('category',$('category').value==='all'?'':$('category').value);
};
$('switchList').onclick=()=>scope(isHome()?'all':'home',false);
$('moreAll').onclick=()=>scope('all',false);
for (const input of [$('query'),$('quick')]) {
  input.oninput=()=>{inputSearch(input.value);if(input.id==='quick') bringResults();};
  input.onkeydown=e=>{
    if(e.isComposing) return;
    if(e.key==='Enter'&&visible[0]) {e.preventDefault();detail(visible[0].id);}
    if(e.key==='Escape') {e.preventDefault();inputSearch('');input.blur();bringResults();}
  };
}
all('[data-clear]').forEach(b=>b.onclick=()=>{
  const el=b.parentElement.querySelector('input');
  inputSearch('');el.focus({preventScroll:true});bringResults();
});
$('home').onclick=e=>{e.preventDefault();scope('home');};
for(const key of ['saved','recent']) $(key).onclick=()=>scope(state.scope===key?'home':key);
for(const key of ['cards','rows']) $(key).onclick=()=>{
  state.view=key;write('view',key);resultMode();
};
for(const key of /** @type {const} */ (['order','type'])) $(key).onchange=()=>{
  state[key]=$(key).value;render();bringResults();
};
function showGuide() {
  $('storageInfo').textContent=storageOK?'收藏、最近复制的条目标识、视图和主题只保存在当前浏览器。任务和编辑后的提示词仅在本页内存，刷新即清除。':'浏览器限制了本地存储，偏好与历史仅在本页有效。';
  $('guide').showModal();$('guide').querySelector('.guideBody').scrollTop=0;
}
for(const id of ['help','explain','learnMore']) $(id).onclick=showGuide;

function syncLayout() {
  if(small.matches) $('filters').append($('facets'));
  else {
    if($('filters').open) $('filters').close();
    $('results').prepend($('facets'));
  }
  floatingSearch();
}
$('openFacets').onclick=()=>$('filters').showModal();
$('closeFacets').onclick=()=>$('filters').close();
$('applyFilters').onclick=()=>{$('filters').close();bringResults();};
for(const id of ['resetFacets','resetSmall']) $(id).onclick=()=>{resetFilters();render();if(!small.matches) bringResults();};
function floatingSearch() {
  const header=document.querySelector('header');
  const pinned=$('pinned');
  const hidden=$('query').getBoundingClientRect().bottom>header.offsetHeight+3;
  if(hidden!==pinned.hidden) {
    const transfer=document.activeElement===$(hidden?'quick':'query');
    pinned.hidden=hidden;
    if(transfer) $(hidden?'query':'quick').focus({preventScroll:true});
  }
  $('toTop').hidden=window.scrollY<650;
}
$('toTop').onclick=()=>window.scrollTo(0,0);
small.addEventListener('change',syncLayout);
window.addEventListener('scroll',floatingSearch,{passive:true});


function favorite(id) {
  if(saved.has(id)) saved.delete(id);else saved.add(id);
  write('saved',[...saved]);savedCount();
  for(const btn of all(`[data-star="${id}"]`)){
    const label=(saved.has(id)?'取消收藏':'收藏')+'「'+byId.get(id).name+'」';
    press(btn,saved.has(id));btn.title=label;btn.setAttribute('aria-label',label);
  }
  if(state.scope==='saved'&&!$('detail').open) {render();$('saved').focus({preventScroll:true});}
  toast((saved.has(id)?'已加入收藏':'已取消收藏')+(storageOK?'':' · 仅本页有效'));
}

function recommendationFor(s) {
  const g=result.group;
  if(g&&g.choices.some(c=>c.id===s.id))return g;
  // Use the scenario where this item is most central, not merely the first cross-reference.
  return groups.filter(g=>g.choices.some(c=>c.id===s.id)).sort((a,b)=>
    a.choices.findIndex(c=>c.id===s.id)-b.choices.findIndex(c=>c.id===s.id))[0];
}
function scenarioChoices(g) {
  return result.group===g?orderChoices(g,result.choices.map(c=>c.id)):g.choices;
}
function updateTray() {
  const count=picked.size;
  $('compareCount').textContent=String(count);
  $('compareCount').hidden=!count;
  $('tray').hidden=!count;
  $('tray').innerHTML=`<div class="trayInner"><strong>已选 ${count} / 4</strong>
    <div class="pickedList">${[...picked].map(id=>`<button data-pick="${id}" aria-label="移除${byId.get(id).name}">${byId.get(id).name}${icon('close')}</button>`).join('')}</div>
    <button class="clearPicked" data-clear-picks>清空</button>
    <button class="primary" data-compare>${icon('columns')}${count<2?'再选一项':'开始对比'}</button></div>`;
  for(const b of all('.pick')){
    const active=picked.has(b.dataset.pick);
    press(b,active);
    b.setAttribute('aria-label',(active?'取消对比':'加入对比')+' · '+byId.get(b.dataset.pick).name);
    b.innerHTML=icon(active?'ok':'plus')+'<span>'+(active?'已选':'对比')+'</span>';
  }
}
function togglePick(id) {
  if(picked.has(id))picked.delete(id);
  else if(picked.size===4){toast('最多对比 4 项，请先移除一项');return;}
  else picked.add(id);
  updateTray();
  if($('compare').open&&comparison.manual)drawComparison();
  if($('detail').open)toast((picked.has(id)?'已加入对比':'已取消对比')+' · '+picked.size+' / 4');
}

let comparison={manual:true,field:0};
function compareOpen(group=null,quick=false) {
  if($('detail').open)$('detail').close();
  comparison={manual:!group,group,quick,field:0};
  drawComparison();
  if(!$('compare').open)$('compare').showModal();
  action($('compare'),'[data-dismiss]').focus({preventScroll:true});
}
function comparisonContent() {
  if(!comparison.manual) {
    const group=comparison.group;
    const choices=scenarioChoices(group);
    const ids=comparison.quick?choices.filter(c=>visible.includes(byId.get(c.id))).slice(0,3):choices;
    return {group,items:ids.map(c=>byId.get(c.id))};
  }
  const items=[...picked].map(id=>byId.get(id));
  const matches=g=>g&&items.every(s=>g.choices.some(c=>c.id===s.id));
  const group=items.length>=2&&(matches(result.group)?result.group:groups.find(matches));
  if(group){
    const order=scenarioChoices(group).map(c=>c.id);
    items.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  }
  return {group,items};
}
/** @returns {Array<[string, (s: typeof catalog[number]) => string]>} */
function compareFields(group) {
  const reasons=new Map(group?group.choices.map(c=>[c.id,c.reason]):[]);
  return [
    ['选择理由',s=>html(reasons.get(s.id)||s.when)],
    ['核心作用',s=>html(s.summary)],
    ['做法与优势',s=>html(s.flow.join(' → '))],
    ['适合场景',s=>html(s.when)],
    ['局限与改选',s=>html(s.avoid)],
    ['交付物',s=>html(s.output)],
    ['加载方式',s=>loadTag(s.load)+'<br>'+html(s.limits)],
    ['所需条件',s=>html([...prerequisites(s,byId),...s.env].join('、')||'可读取该技能及任务材料')],
    ['执行复杂度',s=>html(['单项指引','多步核对','多阶段验证','多角色协作'][s.cost])],
    ['人工参与',s=>html(s.human)],
    ['相对开销',s=>costs[s.cost]],
    ['搭配顺序',s=>html(s.next)]
  ];
}
function comparisonHeading(s,i,ordered) {
  return `<div class="compareName">
    <small>${ordered?(i===0?'首选':i===1?'备选':'第 '+(i+1)+' 项'):(i+1)} · ${sourceLabel(s)}</small>
    <button data-show="${s.id}">${html(s.name)} ${icon('right')}</button>
    <span class="id">${s.slug}</span>
    ${comparison.manual?`<button class="removePick" data-pick="${s.id}" aria-label="移除${html(s.name)}">${icon('close')}</button>`:''}
  </div>`;
}
function renderCompactCompare(items,group,fields) {
  const value=fields[comparison.field][1];
  $('compareCards').innerHTML=items.map((s,i)=>`<article>
    ${comparisonHeading(s,i,!!group)}
    <div class="mobileValue">${value(s)}</div>
    <div class="cmpFoot">${loadTag(s.load,true)}${copyButton(s)}</div>
  </article>`).join('');
  $('compareCards').scrollTop=0;
}
function drawComparison() {
  const box=$('compare'),{group,items}=comparisonContent(),n=items.length;
  const fields=compareFields(group);
  const title=comparison.manual?'自由对比':group.title;
  const options=Object.entries(sources).map(([id,src])=>
    `<optgroup label="${src.label}">${catalog.filter(s=>s.source===id&&!picked.has(s.id)).sort((a,b)=>a.slug.localeCompare(b.slug)).map(s=>
      `<option value="${s.id}">${s.name} · ${s.slug}</option>`).join('')}</optgroup>`).join('');
  const copyRow=(s,i)=>`<th scope="col">${comparisonHeading(s,i,!!group)}${copyButton(s)}</th>`;
  const info=group?`<details class="howChoose"><summary>${comparison.manual?group.title+' · ':''}怎么搭配与取舍</summary>
      <p><strong>搭配</strong> ${group.pair}</p><p><strong>避免重复</strong> ${group.avoid}</p><p><strong>原生即可</strong> ${group.native}</p></details>`:'';
  if(box.contains($('toast')))document.body.append($('toast'));
  box.innerHTML=`<div class="dialogBar"><h2 id="compareTitle">${title}</h2><span>${n} 项</span><button data-dismiss aria-label="关闭对比">${icon('close')}</button></div>
    <div class="compareControls">
      ${comparison.manual?`<label class="selectBox"><select id="addCompare" aria-label="添加对比项" ${n>=4?'disabled':''}>
        <option value="">${n>=4?'已选满 4 项':'添加对比项（'+n+'/4）'}</option>${options}</select>${icon('down')}</label>
        ${n?'<button data-clear-picks>清空</button>':''}`:''}
      ${n>=2?`<label class="selectBox fieldSelect"><select id="compareField" aria-label="对比维度">${fields.map(([name],i)=>`<option value="${i}" ${comparison.field===i?'selected':''}>${name}</option>`).join('')}</select>${icon('down')}</label>`:''}
      ${comparison.quick&&group.choices.length>n?`<button data-group-compare="${group.id}">展开全组 ${group.choices.length} 项${icon('right')}</button>`:''}
      <small>${group?'按场景推荐排序':'按选择顺序展示'} · 编辑判断，开销为定性估计</small>
    </div>
    ${info}
    ${n<2?`<div class="cmpEmpty">${icon('columns')}<h3>${n?html(items[0].name)+' 已加入':'选择 2～4 项自由对比'}</h3><p>从上方添加，或在卡片上点「对比」。</p>
       <button class="primary" data-dismiss>继续浏览</button></div>`:
    `<div class="tableWrap" tabindex="0" role="region" aria-label="横向对比表">
      <table><thead><tr><th scope="col">对比维度</th>${items.map(copyRow).join('')}</tr></thead>
      <tbody>${fields.map(([name,value])=>`<tr><th scope="row">${name}</th>${items.map(s=>`<td>${value(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div><div id="compareCards"></div>`}
    ${n>=2&&n>=4?`<div class="tableScroll"><button data-scroll="-1" aria-label="上一列">${icon('left')}</button><span>横向滚动查看更多</span><button data-scroll="1" aria-label="下一列">${icon('right')}</button></div>`:''}`;
  const add=$('addCompare');
  if(add)add.onchange=()=>{
    if(add.value)togglePick(add.value);
    ($('addCompare').disabled?action(box,'[data-dismiss]'):$('addCompare')).focus({preventScroll:true});
  };
  if(n>=2){
    renderCompactCompare(items,group,fields);
    $('compareField').onchange=()=>{comparison.field=Number($('compareField').value);renderCompactCompare(items,group,fields);};
  }
}
$('compareBtn').onclick=()=>compareOpen();

function formFor(id) {
  const draft=drafts.get(id);
  if(draft&&(!state.carry||draft.query===state.q))return draft;
  return {task:state.carry?state.q:'',query:state.carry?state.q:'',mode:'short',changes:{}};
}
function generated(s,form) {
  return makePrompt(s,sources[s.source],byId,form.task,form.mode==='full');
}
function promptText(s,form=formFor(s.id)) {
  return form.changes[form.mode]??generated(s,form);
}
function conditionalList(title,values) {
  return values.length?`<h4>${title}</h4><ul>${values.map(v=>`<li>${html(v)}</li>`).join('')}</ul>`:'';
}
function otherCommands(s) {
  const src=sources[s.source],cmd=commands(s,src);
  if(!cmd.native)return '<p class="fine">这是'+kindLabels[s.kind]+' 资料，没有独立的技能命令。智能调用会写明它的使用边界。</p>';
  const row=(key,label)=>`<div class="commandRow"><code>${html(cmd[key])}</code>
    <button data-command="${key}" data-id="${s.id}">${icon('copy')}复制${label}</button></div>`;
  return `<details class="cmdDrawer"><summary>原生与临时命令</summary>
    <p>仅当本地已经有来源匹配的${src.plugin?'插件':'独立技能'}时才用原生写法。请以当前 Codex 的技能列表为准。</p>
    ${row('native','原生调用')}
    ${cmd.temporary?`<p>临时命令仅取回资料，需 Node.js 22.20+ 和 Git。请先检查脚本、网络和遥测设置。</p>
    ${row('temporary','临时命令')}
    <p>CLI ${cliVersion} · ${s.cli.remote?'联网抽查和本地镜像核对':'本地镜像核对'} · ${s.cli.date}。核对了入口${s.cli.extras?'和 '+s.cli.extras+' 个随附文件':''}，未实跑完整技能。</p>`:
    '<p>当前版本尚未核对临时命令。缺少本地能力时仅给出官方文件。</p>'}
    ${cmd.install?`<details><summary>需要长期安装时</summary>
      <p>单独安装可能写入技能目录和锁文件。请核对作用范围、同名冲突和权限，智能调用不会执行此操作。</p>
      ${row('install','安装命令')}</details>`:''}
  </details>`;
}
function articleBody(s,g) {
  const src=sources[s.source],links=sourceLinks(s,src);
  const options=scenarioChoices(g).filter(c=>c.id!==s.id).slice(0,3);
  const required=prerequisites(s,byId);
  const extra=s.notes?s.notes.map(([title,value])=>`<h4>${html(title)}</h4><p>${html(value)}</p>`).join(''):'';
  return `<section class="detailBody" tabindex="0" aria-label="使用说明">
    <div class="detailName">${badge(s)}
      <div class="names"><h2 id="dialogTitle">${html(s.name)}</h2><span class="id">${s.slug}</span></div></div>
    <p class="full">${html(s.summary)}</p>
    <div class="facts">${advice(s.level)}${loadTag(s.load)}<span>${costs[s.cost]} · 估计</span></div>
    ${s.problem===s.when?'':`<h3>解决什么问题</h3><p>${html(s.problem)}</p>`}
    <h3>怎么做</h3>
    <ol class="steps">${s.flow.map(step=>`<li>${html(step)}</li>`).join('')}</ol>
    ${extra}
    <h3>${s.problem===s.when?'适用场景与问题':'什么时候用'}</h3><p>${html(s.when)}</p>
    ${s.astra?`<h4>Astra 调用建议</h4><p>${html(s.astra)}</p>`:''}
    <h4>不建议用</h4><p>${html(s.avoid)}</p>
    <h3>实际案例</h3><div class="example"><p>${html(s.prompt)}</p><button data-example>用这个案例 ${icon('arrow')}</button></div>
    <h3>能得到什么</h3><p>${html(s.output)}</p>
    <h4>需要你参与的地方</h4><p>${html(s.human)}</p>
    <h3>加载条件</h3>
    <p>${html(loadHelp[s.load])}</p>
    ${conditionalList('必要材料',required)}
    ${conditionalList('执行环境',s.env)}
    ${conditionalList('按条件补充',s.conditional)}
    <h4>使用边界</h4><p>${html(s.limits)}</p>
    ${s.needs.length?`<div class="depLinks">${s.needs.map(id=>`<button data-related="${id}">${byId.get(id).name}${icon('right')}</button>`).join('')}</div>`:''}
    <h3>同类怎么选</h3>
    <p>${html(g.title)} · 按场景推荐顺序列出其他选择</p>
    <div class="alternativeList">${options.map(({id,reason})=>{
      const other=byId.get(id);
      return `<button data-related="${id}"><span>${other.name} <small>${sourceLabel(other)}</small><br><span>${html(reason)}</span></span>${icon('right')}</button>`;
    }).join('')}</div>
    <button class="choice" data-group-compare="${g.id}">${icon('columns')}查看全组对比</button>
    ${s.difference?`<h4>在 pstack 中选择</h4><p>${html(s.difference)}</p><button class="choice" data-related="${s.related}">查看${byId.get(s.related).name}${icon('right')}</button>`:''}
    <h3>怎样搭配</h3><p>${html(s.next)}</p>
    <h3>官方来源</h3>
    <div class="sourceLinks">${external(links.home,src.repo)}${external(links.file,'查看官方源码')}</div>
    <p class="sourceFile">${html(s.path)}</p><p>v${src.version} · ${external(links.repo+'/commit/'+src.rev,src.rev.slice(0,10))} · 核实于 ${src.date}</p>
  </section>`;
}
function promptEditor(s) {
  return `<section class="promptPanel" aria-label="智能调用编辑器">
    <div class="promptTitle"><h3>智能调用</h3><div class="modeSwitch">
      <button data-mode="short" aria-pressed="true">精简版</button><button data-mode="full" aria-pressed="false">完整版</button></div></div>
    <p class="fine">粘贴到 Codex，由当前会话检查本地能力并按需获取。</p>
    <div class="promptHead"><label for="task">我的任务 <small>选填</small></label>
      <div>${state.q.trim()?'<button data-insert-query>用搜索内容</button>':''}<button data-example>填入案例</button></div>
    </div>
    <div class="editor taskEditor"><textarea id="task" rows="3" placeholder="写下你要完成的任务，留空保留占位符" spellcheck="false"></textarea></div>
    <div class="promptHead"><label for="preview">提示词预览 <small>可编辑</small></label><button id="restore" hidden>恢复生成版</button></div>
    <div class="editor"><textarea id="preview" rows="10" spellcheck="false" aria-label="编辑智能调用提示词"></textarea></div>
    <div class="promptHead sub"><span id="editInfo"></span><button id="resetDraft">清空本项草稿</button></div>
    ${otherCommands(s)}
  </section>`;
}
function detail(id,route='open') {
  if(route==='open') {trail=[];origin=document.activeElement;}
  if(route==='follow')trail.push(selected);
  selected=id;
  const s=byId.get(id),box=$('detail'),g=recommendationFor(s);
  $('toast').hidden=true;
  if(box.contains($('toast')))document.body.append($('toast'));
  box.innerHTML=`
    <div class="dialogBar">
      ${trail.length?`<button data-back aria-label="返回上一项">${icon('left')}</button>`:''}
      <span>${sourceMark(s.source)}${sources[s.source].label}　/　${kindLabels[s.kind]}</span>
      ${star(s)}<button data-dismiss aria-label="关闭技能详情" autofocus>${icon('close')}</button>
    </div>
    <div class="detailGrid">${articleBody(s,g)}${promptEditor(s)}</div>
    <div class="actionBar">${compareButton(s)}
      <button class="jump" id="editNow">编辑任务</button>
      <span class="copyHint">只复制文字 · 不执行命令</span>${copyButton(s,true)}
    </div>`;
  if(!box.open)box.showModal();
  action(box,'[data-dismiss]').focus({preventScroll:true});
  let form=formFor(id);
  const task=$('task'),preview=$('preview'),copy=action(box,'[data-copy]'),panel=box.querySelector('.promptPanel');
  const save=()=>{
    if(form.task||form.mode==='full'||Object.keys(form.changes).length)drafts.set(id,form);
    else drafts.delete(id);
  };
  const refresh=()=>{
    if(preview.value!==promptText(s,form))preview.value=promptText(s,form);
    $('restore').hidden=form.changes[form.mode]===undefined;
    $('resetDraft').hidden=!drafts.has(id)&&!form.task;
    $('editInfo').textContent=Object.keys(form.changes).length?'更改任务会重新生成两版提示词':'草稿仅留在本页';
    copy.disabled=!preview.value.trim();
    all('#detail [data-mode]').forEach(btn=>press(btn,btn.dataset.mode===form.mode));
  };
  task.value=form.task;
  const updateTask=()=>{form.task=task.value;form.changes={};save();refresh();preview.scrollTop=0;};
  task.oninput=updateTask;
  preview.oninput=()=>{
    if(preview.value===generated(s,form))delete form.changes[form.mode];
    else form.changes[form.mode]=preview.value;
    save();refresh();
  };
  $('restore').onclick=()=>{delete form.changes[form.mode];save();refresh();preview.focus();};
  $('resetDraft').onclick=()=>{
    drafts.delete(id);form=formFor(id);
    task.value=form.task;refresh();task.focus();
  };
  function jump() {
    if(panel.getBoundingClientRect().top>box.getBoundingClientRect().top+120)panel.scrollIntoView({block:'start'});
    panel.scrollTop=0;task.focus({preventScroll:true});
  }
  $('editNow').onclick=jump;
  all('#detail [data-mode]').forEach(btn=>btn.onclick=()=>{form.mode=btn.dataset.mode;save();refresh();preview.scrollTop=0;});
  all('#detail [data-example],#detail [data-insert-query]').forEach(btn=>btn.onclick=()=>{
    task.value='example' in btn.dataset?s.prompt:state.q;
    updateTask();jump();
  });
  refresh();
}
$('detail').onclose=()=>{
  if($('detail').contains($('toast'))) { $('toast').hidden=true;document.body.append($('toast')); }
  if($('compare').open){
    if(origin?.isConnected&&$('compare').contains(origin))origin.focus({preventScroll:true});
    return;
  }
  const trigger=origin?.closest('[data-show]')?.dataset.show;
  render();
  const target=origin?.isConnected?origin:document.querySelector(`#list [data-show="${trigger}"]`);
  (target||$('home')).focus({preventScroll:true});
};
$('compare').onclose=()=>{
  if($('compare').contains($('toast')))document.body.append($('toast'));
  render();
};
for(const el of all('dialog')) el.addEventListener('click',e=>{
  if(e.target!==el) return;
  const r=el.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) el.close();
});

async function writeClipboard(text) {
  try {
    if(navigator.clipboard?.writeText) {await navigator.clipboard.writeText(text);return true;}
  } catch { /* Some local viewers only support copying a selection. */ }
  const selection=document.createElement('textarea'),focus=document.activeElement;
  selection.value=text;
  selection.readOnly=true;
  selection.style.cssText='position:fixed;top:0;left:0;width:2px;height:2px;opacity:0;font-size:16px';
  whichDialog().append(selection);
  let ok=false;
  try {selection.select();selection.setSelectionRange(0,text.length);ok=document.execCommand('copy');}
  catch { /* Fall through to the visible manual-copy dialog. */ }
  finally {selection.remove();if(focus instanceof HTMLElement)focus.focus({preventScroll:true});}
  return ok;
}

async function copyText(btn,id,part) {
  const s=byId.get(id);
  const text=part?commands(s,sources[s.source])[part]:
    $('detail').open&&selected===id?$('preview').value:promptText(s);
  if(!text?.trim()){detail(id);$('preview').focus();return;}
  if(!await writeClipboard(text)){
    $('manual').value=text;$('fallback').showModal();$('manual').select();return;
  }
  recent=[id,...recent.filter(r=>r!==id)];
  write('recent',recent);
  if(state.scope==='recent'&&!document.querySelector('dialog[open]'))render();
  const label={native:'原生调用',temporary:'临时命令',install:'安装命令'}[part]||'智能调用';
  toast('已复制'+label+' · '+s.name);
  if(!btn.isConnected||!btn.classList.contains('copy'))return;
  clearTimeout(btn.restoreTimer);
  btn.classList.add('done');btn.innerHTML=icon('ok')+'<span>已复制</span>';
  btn.restoreTimer=setTimeout(()=>{
    btn.classList.remove('done');btn.innerHTML=icon('copy')+'<span>复制智能调用</span>';
  },1600);
}

document.addEventListener('click',e=>{
  if(!(e.target instanceof Element))return;
  const btn=e.target.closest('button');
  if(!btn)return;
  const a=btn.dataset;
  if('dismiss' in a)btn.closest('dialog').close();
  else if(a.show)detail(a.show);
  else if(a.star)favorite(a.star);
  else if(a.copy||a.command)copyText(btn,a.copy||a.id,a.command);
  else if(a.pick)togglePick(a.pick);
  else if('clearPicks' in a){picked.clear();updateTray();if($('compare').open)drawComparison();}
  else if('compare' in a)compareOpen();
  else if('quickCompare' in a)compareOpen(result.group,true);
  else if(a.groupCompare)compareOpen(groups.find(g=>g.id===a.groupCompare));
  else if(a.scroll){
    const container=$('compare').querySelector('.tableWrap');
    container.scrollBy({left:Number(a.scroll)*container.querySelector('td').offsetWidth});
  }
  else if(a.related)detail(a.related,'follow');
  else if('back' in a)detail(trail.pop(),'back');
  else if('home' in a)scope('all');
  else if('scenes' in a){$('scenes').showModal();$('sceneList').scrollTop=0;}
  else if(a.scene)chooseScene(a.scene);
  else if(a.topic){
    const query=state.q===a.topic?'':a.topic;
    resetFilters();state.scope='home';inputSearch(query);bringResults();
  }else if(a.facet)toggleFacet(a.facet,a.value);
  else if(a.remove) {
    if(a.remove==='all'){resetFilters();state.scene='';}
    else if(a.remove==='type')state.type='all';
    else if(a.remove==='scene')state.scene='';
    else state[a.remove].delete(a.value);
    render();bringResults();
  }
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented||!(e.target instanceof Element))return;
  if($('detail').open&&e.target.matches('#preview,#task')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){
    e.preventDefault();action($('detail'),'[data-copy]').click();return;
  }
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]'))return;
  if(e.key==='/'){
    e.preventDefault();
    const el=$($('pinned').hidden?'query':'quick');
    el.focus({preventScroll:true});el.select();
  }
});
render();syncLayout();
