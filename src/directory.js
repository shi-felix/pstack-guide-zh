const facets={
  source:{box:'repos',title:'全部来源',options:Object.entries(sources).map(([id,r])=>[id,r.label,sourceMark(id)])},
  load:{box:'loads',title:'全部方式',options:Object.entries(loadNames).map(([id,label])=>[id,label,`<span class="load-${id} dot"></span>`])},
  level:{box:'levels',title:'全部建议',options:levels.map((label,i)=>[String(i),label,`<span class="l${i} dot"></span>`])},
  category:{box:'categories',title:'全部分类',options:Object.entries(categories).slice(1).map(([id,[label,glyph]])=>[id,label,icon(glyph)])}
};
const hasFilters=()=>state.type!=='all'||facetKeys.some(key=>state[key].size);
const personal=()=>['saved','recent'].includes(state.scope);
let selection;
let matchesKey,baseResult;
function collect() {
  const key=JSON.stringify([state.q,state.scene]);
  if(matchesKey!==key){baseResult=find(state.q,state.scene);matchesKey=key;}
  result=state.scene?baseResult:withShortcuts(baseResult,state.q,aliases,byId);
  selection=selectItems(result.items,state,{featured,additions,saved,recent,folders,frequency});
  visible=selection.visible;
}
function renderSidebar() {
  const showFolders=state.scope==='saved';
  $('deskSections').hidden=showFolders;
  $('folderRail').hidden=!showFolders;
  if(showFolders){renderFolders();return;}
  if(!phone.matches)renderSections();
}
function renderSections(){
  for(const button of all('[data-section]')){
    const id=button.dataset.section;
    const n=selection.sections.get(id)||0;
    press(button,id===state.section);
    button.querySelector('small').textContent=String(n);
    button.disabled=!!id&&!n&&id!==state.section;
  }
}
function card(s) {
  const choice=result.group&&result.choices.find(c=>c.id===s.id);
  const i=choice?result.choices.indexOf(choice):-1;
  const rank=i===0?'首选':i===1?'备选':i>=2?'可选':'';
  const info=[s.kind==='skill'?'':kinds[s.kind],drafts.has(s.id)?'已编辑':'',
    aliases.has(s.id)?'快捷词  '+aliases.get(s.id):''].filter(Boolean).join(' · ');
  const editable=state.scope==='saved';
  return `<article class="item${i===0?' lead':''}" data-id="${s.id}">
    <div class="itemHead">${badge(s)}
      <div class="names"><h3><button class="open" data-show="${s.id}" aria-label="查看${html(s.name)}详情">${html(s.name)}</button></h3>
        <span class="id" lang="en" title="${s.slug}"><span class="rowSource">${html(sourceLabel(s))} · </span>${s.slug}</span></div>${star(s)}
    </div>
    <div class="itemBody">
      <p>${html(s.summary)}</p>
      ${choice?`<div class="reason"><b>${rank}</b>${html(choice.reason)}</div>`:''}
      ${info?`<small class="kind">${html(info)}</small>`:''}
    </div>
    <div class="itemFoot">
      <span class="origin">${sourceMark(s.source)}${html(sourceLabel(s))}</span>
      ${editable?`<button class="fileIn" data-organize="${s.id}" title="整理收藏" aria-label="整理收藏 · ${html(s.name)}">${icon('folder')}</button>`:''}
      ${compareButton(s)}${copyButton(s,i===0)}
    </div>
  </article>`;
}
function resultMode() {
  $('list').className=state.view;
  for(const key of ['cards','rows'])press($(key),state.view===key);
}
function syncSearch() {
  for(const el of [$('query'),$('quick')])if(el.value!==state.q)el.value=state.q;
  all('[data-clear]').forEach(b=>b.hidden=!state.q);
  all('[data-topic]').forEach(b=>press(b,norm(b.dataset.topic)===norm(state.q)));
  $('query').placeholder=state.scope==='saved'?'搜索我的收藏':state.scope==='recent'?'搜索最近复制的技能':'描述你的任务，或搜索技能名称';
  $('quick').placeholder=personal()?$('query').placeholder:'搜索技能或需求';
  syncPhoneSearch();
}
function renderRecommendation() {
  const area=$('recommendation'),g=result.group;
  const ids=new Set(visible.map(v=>v.id));
  const items=result.choices.filter(c=>ids.has(c.id));
  area.hidden=!g||!items.length;
  if(area.hidden){area.replaceChildren();return;}
  const simple=result.plain;
  area.innerHTML=`<div class="recTitle">${icon(simple?'bulb':'compass')}<h3>${simple?'简单改动，直接处理即可':html(g.title)}</h3></div>
    <p>${html(simple?g.native:g.goal)}</p>
    <div class="recActions">
      ${items.length>1?`<button data-quick-compare>${icon('columns')}${items.length>3?'对比前三项':'快速对比'}</button>`:''}
      <button data-group-compare="${g.id}">全组对比 ${g.choices.length}${icon('right')}</button>
    </div>`;
}
function updateFacetButtons() {
  for(const [key,{box}] of Object.entries(facets)) {
    const counts=facetCounts(selection.pool,state,key);
    for(const btn of $(box).querySelectorAll('button')){
      const id=btn.dataset.value,n=counts.get(id)||0,active=id?state[key].has(id):!state[key].size;
      press(btn,active);btn.disabled=!!id&&!active&&!n;
      btn.querySelector('small').textContent=String(n);
    }
  }
  $('applyFilters').textContent=selection.home?'查看全部 '+catalog.length+' 项':'查看 '+visible.length+' 项结果';
  $('type').value=state.type;
  $('order').value=state.order;
  syncPhoneFilters();
}
function renderFilters() {
  const controls=[];
  for(const [key,config] of Object.entries(facets)){
    for(const value of state[key])controls.push([key,value,config.options.find(a=>a[0]===value)[1]]);
  }
  if(state.type!=='all')controls.push(['type','',kinds[state.type]]);
  if(state.section)controls.unshift(['section','',sections[state.section][0]]);
  $('activeCount').textContent=String(controls.length||'');
  $('activeCount').hidden=!controls.length;
  if(state.scene)controls.unshift(['scene','',result.group.title]);
  $('crumbs').hidden=!controls.length;
  $('crumbs').innerHTML=controls.map(([key,value,label])=>`<button data-remove="${key}" data-value="${value}" aria-label="移除筛选${html(label)}">${html(label)}${icon('close')}</button>`).join('')+
    (controls.length>1?'<button data-remove="all">全部清除</button>':'');
  if($('filters').open)updateFacetButtons();
}
function renderEmpty() {
  const empty=$('empty');
  empty.hidden=!!visible.length;
  if(visible.length){empty.replaceChildren();return;}
  const noFav=state.scope==='saved'&&!saved.size,noRec=state.scope==='recent'&&!recent.length;
  const inFolder=state.folder&&!state.q&&!hasFilters();
  const outside=state.q.trim()&&result.items.length;
  const suggestion=result.suggestion;
  const message=noFav?'点技能卡片的星标收藏。常用技能还可以分组整理。':noRec?'成功复制指令后，可以在这里找回用过的技能。':
    inFolder?'打开技能详情，点文件夹图标就能加入这里。':outside?'其他范围里有 '+result.items.length+' 项结果。':
    suggestion?'可能是名称拼写有误。':'试试更短的关键词，例如「原型」「调试」「图表」。';
  empty.innerHTML=icon(noFav?'star':noRec?'clock':inFolder?'folder':'search')+`<h3>${noFav?'还没有收藏':noRec?'还没有复制记录':inFolder?'收藏夹还是空的':'没有匹配的技能'}</h3>
    <p>${message}</p>${suggestion?`<button class="primary" data-topic="${html(suggestion)}">试试 ${html(suggestion)}</button>`:''}
    ${outside?'<button class="primary" data-broaden>在全部技能中查找</button>':'<button class="outline" data-home>浏览全部技能</button>'}
    <button class="choice" data-scenes>按场景选择</button>`;
}
function renderCards(appendFrom=0) {
  const items=visible.slice(appendFrom,limit).map(card).join('');
  if(appendFrom)$('list').insertAdjacentHTML('beforeend',items);
  else $('list').innerHTML=items;
  const remaining=visible.length-limit;
  $('pagination').hidden=remaining<=0;
  if(remaining>0){
    $('pageCount').textContent='已显示 '+limit+' / '+visible.length+' 项';
    $('progress').max=visible.length;$('progress').value=limit;
    $('nextPage').textContent='再看 '+Math.min(pageSize,remaining)+' 项';
    $('showAll').hidden=remaining<=pageSize;
  }
}
function expandList(size,focus=true) {
  const previous=limit;
  limit=Math.min(visible.length,size);
  renderCards(previous);
  if(focus)all('#list .open')[previous]?.focus({preventScroll:true});
}
function render(reset=true) {
  editedCards.clear();
  if(reset)limit=pageSize;
  highlight=-1;
  syncSearch();collect();savedCount();renderSidebar();renderFilters();
  for(const key of ['saved','recent'])press($(key),state.scope===key);
  press($('explore'),!personal());
  document.body.classList.toggle('personal',personal());
  const q=state.q.trim();
  document.body.classList.toggle('querying',!!q||!!state.scene);
  const browsing=!q&&!state.scene&&!personal()&&!hasFilters()&&!state.section;
  $('catalogTabs').hidden=!browsing;
  $('listing').hidden=browsing;
  press($('featuredTab'),selection.home);
  press($('switchList'),state.scope==='all');
  press($('newTab'),state.scope==='new');
  const title=state.scope==='saved'?state.folder||'我的收藏':state.scope==='recent'?'最近复制':
    state.scene?'场景推荐':q?'搜索结果':state.scope==='new'?'新收录':hasFilters()||state.section?'筛选结果':selection.home?'精选技能':'全部技能';
  $('listingTitle').textContent=title;
  $('count').textContent=String(visible.length);
  $('matchInfo').textContent=title+'，共 '+visible.length+' 项';
  $('editFolder').hidden=!state.folder;
  $('clearRecent').hidden=state.scope!=='recent'||!recent.length;
  $('moreAll').hidden=!selection.home;
  $('moreAll').innerHTML='查看全部 '+catalog.length+' 项能力 '+icon('arrow');
  $('searchActions').hidden=!q;
  $('searchAll').hidden=!(personal()||state.section||hasFilters()||state.scope==='new');
  $('useQuery').checked=state.carry;
  $('order').value=state.order;
  $('order').options[0].text=q?'相关排序':state.scope==='recent'?'最近优先':state.scope==='saved'?'最近收藏':state.scope==='new'?'收录顺序':'推荐排序';
  renderRecommendation();renderCards();resultMode();renderEmpty();
  floatingSearch();
}
function refreshAfterDialog(){
  if(personal()||state.order==='frequent'||result.personal){
    render(false);
    return;
  }
  for(const id of editedCards){
    const el=document.querySelector('#list [data-id="'+id+'"]');
    if(el)el.outerHTML=card(byId.get(id));
  }
  editedCards.clear();
}
function bringResults() {
  if($('results').getBoundingClientRect().top<document.querySelector('header').offsetHeight)
    $('results').scrollIntoView({block:'start'});
}
function resetFilters() {
  for(const key of facetKeys)state[key].clear();
  state.type='all';
}
function scope(which,top=true) {
  resetFilters();
  searchOrigin=null;
  Object.assign(state,{scope:which,q:'',section:'',scene:'',folder:'',carry:false,order:'smart'});
  render();
  if(top)window.scrollTo(0,0);else bringResults();
}
function inputSearch(value) {
  state.q=value;state.scene='';state.carry=false;state.order='smart';render();
}
function broaden() {
  resetFilters();
  Object.assign(state,{scope:'all',section:'',scene:'',folder:'',order:'smart'});
  render();bringResults();
}
function chooseScene(id) {
  if(phone.matches&&!searchOrigin)searchOrigin=captureView();
  resetFilters();
  Object.assign(state,{scope:'all',scene:id,section:'',folder:'',q:'',carry:false,order:'smart'});
  $('scenes').close();
  render();$('results').scrollIntoView({block:'start'});$('results').focus({preventScroll:true});
}
function toggleFacet(key,id) {
  const set=state[key];
  if(!id)set.clear();
  else if(set.has(id))set.delete(id);
  else set.add(id);
  collect();updateFacetButtons();
}
function filterSources() {
  const q=norm($('repoQuery').value);
  let found=false;
  for(const button of all('#repos button')){
    const src=sources[button.dataset.value];
    button.hidden=!!q&&(!src||!norm(src.label+src.repo).includes(q));
    if(!button.hidden)found=true;
  }
  $('noSource').hidden=found;
}
let previousFilters;
function openFacets(bySource=false) {
  previousFilters={type:state.type,section:state.section,order:state.order};
  for(const key of facetKeys)previousFilters[key]=new Set(state[key]);
  $('repoQuery').value='';
  selectPanel(bySource?'source':'section');
  filterSources();updateFacetButtons();
  $('filters').showModal();$('facets').scrollTop=0;
  if(bySource)$('repoQuery').focus({preventScroll:true});
}
function floatingSearch() {
  const pinned=$('pinned');
  document.body.classList.toggle('scrolled',phone.matches&&window.scrollY>12);
  const hidden=(phone.matches&&!!searchOrigin)||$('query').getBoundingClientRect().bottom>document.querySelector('header').offsetHeight+3;
  if(hidden!==pinned.hidden) {
    const transfer=document.activeElement===$(hidden?'quick':'query');
    pinned.hidden=hidden;
    if(transfer)$(hidden?'query':'quick').focus({preventScroll:true});
  }
  $('toTop').hidden=phone.matches?pinned.hidden:window.scrollY<630;
}
function showGuide(event) {
  const advice=event?.currentTarget===$('explain');
  $('loadReference').open=advice||!phone.matches;
  $('versionReference').open=!phone.matches;
  $('storageInfo').textContent=storageOK?'仅在当前浏览器中保留收藏、收藏夹、快捷词、最近复制的条目标识、复制次数、视图和主题。搜索和指令草稿只留在本页，刷新即清除。':'浏览器限制了本地存储，本次更改可能只在本页有效。请及时导出收藏。';
  $('guide').showModal();
  const pane=$('guide').querySelector('.guideBody');
  pane.scrollTop=0;
  if(advice)pane.scrollTop=$('adviceTitle').getBoundingClientRect().top-pane.getBoundingClientRect().top-12;
}
function sceneList(q='') {
  const key=norm(q);
  const section=$('sceneSection').value;
  const ids=new Set(key?find(q).items.map(s=>s.id):[]);
  const candidates=groups.filter(g=>(!section||byId.get(g.choices[0].id).section===section)&&
    (!key||norm(g.title+g.goal).includes(key)||g.choices.some(c=>ids.has(c.id))));
  if(key)candidates.sort((a,b)=>Number(norm(b.title).includes(key))-Number(norm(a.title).includes(key)));
  $('sceneCount').textContent=candidates.length+' 个场景';
  $('sceneList').innerHTML=candidates.map(g=>`<button data-scene="${g.id}">${badge(byId.get(g.choices[0].id))}<span>${html(g.title)}<small>${html(g.goal)}</small></span>${icon('right')}</button>`).join('')||
    '<p class="fine">没有匹配的场景，试试更短的关键词。</p>';
  $('sceneList').scrollTop=0;
}
function setupDirectory() {
  const topics=['理清需求','修复 Bug','美化网页','做 PPT'];
  $('topics').innerHTML=topics.map(t=>`<button data-topic="${t}">${t}</button>`).join('')+`<button data-scenes>全部场景 ${icon('right')}</button>`;
  $('sections').innerHTML=[['',['全部分类','grid']],...Object.entries(sections)].map(([id,[label,glyph]])=>
    `<button data-section="${id}">${icon(glyph)}${html(label)}<small></small></button>`).join('');
  $('total').textContent=String(catalog.length);
  $('sourceTotal').textContent=String(Object.keys(sources).length);
  $('sceneSection').innerHTML='<option value="">全部分类</option>'+Object.entries(sections).map(([key,[label]])=>
    `<option value="${key}">${label}</option>`).join('');
  for(const [key,{box,title,options}] of Object.entries(facets)){
    $(box).innerHTML=[['',title,''],...options].map(([id,label,mark])=>
      `<button data-facet="${key}" data-value="${id}">${mark}${html(label)}<small></small></button>`).join('');
  }
  $('guideLevels').innerHTML=levels.map((_,i)=>`<div class="guideLevel">${advice(i)}<span>${explanations[i]}</span></div>`).join('');
  $('loadGuide').innerHTML=Object.keys(loadNames).map(k=>`<div class="guideLevel">${loadTag(k)}<span>${loadHelp[k]}</span></div>`).join('');
  $('sourceGuide').innerHTML=Object.entries(sources).map(([k,src])=>{
    const links=sourceLinks(catalog.find(s=>s.source===k),src);
    return `<p>${external(links.home,src.label+(src.version?' v'+src.version:''))} <small>${src.rev.slice(0,8)} · ${src.date}</small><br>${html(src.focus)}</p>`;
  }).join('');
  $('meta').textContent=Object.keys(sources).length+' 个来源 · '+catalog.length+' 项能力 · '+groups.length+' 个场景';
}
