
const $=id=>document.getElementById(id);
const all=selector=>Array.from(document.querySelectorAll(selector));
const html=value=>String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
all('[data-i]').forEach(node=>{node.outerHTML=icon(node.dataset.i);});
const levels=['优先调用','按需调用','原生足够'];
const explanations=['细化步骤或核对证据能明显帮助这类任务。','当任务有对应的限制或工具条件时更有用。','通常直接向 Astra 说明需求即可，仍可手动选用。'];
const topics=['修复 Bug','代码审查','优化提示词','去 AI 味','性能优化'];
const byId=new Map(skills.map(s=>[s.id,s]));
const command=s=>'$pstack:'+s.id;
const colors={words:0,learn:3,design:2,code:5,review:1,test:6,flow:2,setup:0};
const accents={interrogate:2,unslop:4,'blast-radius':5,architect:0,tdd:7};
const badge=s=>`<span class="badge c${accents[s.id]??colors[s.category]}">${icon(s.icon)}</span>`;
const advice=n=>`<span class="advice l${n}" title="${html(explanations[n])}"><span class="dot"></span>${levels[n]}</span>`;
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
  const a=read(key,[]);
  return Array.isArray(a)?[...new Set(a.filter(id=>byId.has(id)))]:[];
}
const saved=new Set(ids('saved')), drafts=new Map();
let recent=ids('recent'), visible=[], selected, trail=[], origin, toastTimer;
const state={q:'',category:'all',level:-1,type:'all',scope:'all',order:'smart',view:read('view','cards')==='rows'?'rows':'cards'};
const small=matchMedia('(max-width: 930px)'),mobile=matchMedia('(max-width: 650px)');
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
  ($('detail').open?$('detail'):document.body).appendChild(el);
  el.textContent=message;el.hidden=false;
  toastTimer=setTimeout(()=>{el.hidden=true;},2100);
}

const lookup=buildLookup(skills,categories);
function matches(s,except='') {
  return (except==='category'||state.category==='all'||state.category===s.category)&&
    (except==='level'||state.level===-1||state.level===s.level)&&
    (state.type==='all'||typeOf(s)===state.type);
}
function rank(a,b) {
  if (state.order==='az') return a.s.id.localeCompare(b.s.id,'en');
  if (state.order==='zh') return a.s.name.localeCompare(b.s.name,'zh-CN');
  if (state.order==='level') return a.s.level-b.s.level||b.score-a.score;
  if (state.q&&a.score!==b.score) return b.score-a.score;
  if (state.scope==='recent') return recent.indexOf(a.s.id)-recent.indexOf(b.s.id);
  return 0;
}
function collect() {
  const plan=searchPlan(state.q);
  const pool=skills.flatMap((s,i)=>{
    if (state.scope==='saved'&&!saved.has(s.id)) return [];
    if (state.scope==='recent'&&!recent.includes(s.id)) return [];
    const score=relevance(lookup[i],plan);
    return score?[{s,score}]:[];
  });
  visible=pool.filter(({s})=>matches(s)).sort(rank).map(({s})=>s);
  const count=(key,value)=>pool.filter(({s})=>matches(s,key)&&(value==='all'||value===-1||s[key]===value)).length;
  for (const btn of all('[data-category]')) {
    const id=btn.dataset.category;
    press(btn,state.category===id);
    btn.querySelector('small').textContent=count('category',id);
  }
  for (const btn of all('[data-level]')) {
    const n=Number(btn.dataset.level);
    press(btn,state.level===n);
    btn.querySelector('small').textContent=count('level',n);
  }
}
function star(s) {
  const label=(saved.has(s.id)?'取消收藏':'收藏')+'「'+s.name+'」';
  return `<button class="star" aria-pressed="${saved.has(s.id)}" data-star="${s.id}" title="${html(label)}" aria-label="${html(label)}">${icon('star')}</button>`;
}
function card(s) {
  return `<article class="item" data-id="${s.id}">
  <div class="itemHead">${badge(s)}
    <div class="names"><h3><button class="open" data-show="${s.id}" aria-label="查看${html(s.name)}详情">${html(s.name)}</button></h3>
    <span class="id" lang="en">${s.id}</span></div>${star(s)}
  </div>
  <p>${html(s.summary)}</p>
  <div class="itemFoot">${advice(s.level)}
    <button class="copy" data-copy="${s.id}" aria-label="复制${html(s.name)}指令" title="${command(s)}">${icon('copy')}<span>${drafts.has(s.id)?'复制修改版':'复制指令'}</span></button>
  </div></article>`;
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
  $('savedCount').textContent=saved.size;
  $('savedCount').hidden=!saved.size;
}

function render() {
  syncSearch();collect();savedCount();
  for(const key of ['saved','recent']) press($(key),state.scope===key);
  $('listingTitle').textContent=state.scope==='saved'?'我的收藏':state.scope==='recent'?'最近复制':state.q.trim()?'搜索结果':categories[state.category][0];
  $('count').textContent=visible.length;
  $('count').setAttribute('aria-label',visible.length+' 个技能');
  $('order').value=state.order;
  $('order').options[0].text=state.q.trim()?'相关排序':state.scope==='recent'?'最近优先':'推荐排序';
  $('type').value=state.type;
  const filters=[
    ['category',state.category!=='all'?categories[state.category][0]:''],
    ['level',levels[state.level]],['type',state.type!=='all'?$('type').selectedOptions[0].text:'']
  ].filter(item=>item[1]);
  $('activeCount').textContent=filters.filter(([k])=>k!=='type').length||'';
  $('activeCount').hidden=!$('activeCount').textContent;
  $('applyFilters').textContent='查看 '+visible.length+' 项结果';
  $('resetFacets').hidden=!filters.length;
  $('crumbs').hidden=!filters.length;
  $('crumbs').innerHTML=filters.map(([id,label])=>`<button data-remove="${id}" aria-label="移除筛选${label}">${label}${icon('close')}</button>`).join('')+'<button data-remove="all">清除筛选</button>';
  $('list').innerHTML=visible.map(card).join('');
  resultMode();
  $('empty').hidden=!!visible.length;
  if (!visible.length) {
    const noFav=state.scope==='saved'&&!saved.size,noRec=state.scope==='recent'&&!recent.length;
    const title=noFav?'还没有收藏':noRec?'还没有复制记录':'没有匹配的技能';
    const message=noFav?'点卡片右上角的星标，常用技能就会出现在这里。':noRec?'复制过指令的技能会显示在这里，方便下次接着用。':'试试更短的关键词，例如「提示词」「审查」或「性能」。';
    $('empty').innerHTML=icon(noFav?'star':noRec?'clock':'search')+`<h3>${title}</h3><p>${message}</p><button class="primary" data-home>查看全部技能</button>`;
  }
}
function bringResults() {
  if ($('results').getBoundingClientRect().top<document.querySelector('header').offsetHeight)
    $('results').scrollIntoView({block:'start'});
}
function resetFilters() {Object.assign(state,{category:'all',level:-1,type:'all'});}
function scope(which) {
  resetFilters();
  Object.assign(state,{scope:which,q:'',order:'smart'});
  render();window.scrollTo(0,0);
}
function inputSearch(value) {state.q=value;render();}
$('topics').innerHTML=topics.map(t=>`<button data-topic="${t}">${t}</button>`).join('');
$('categories').innerHTML=Object.entries(categories).map(([id,[label,glyph]])=>
  `<button data-category="${id}">${icon(glyph)}${label}<small></small></button>`).join('');
$('levels').innerHTML=['全部建议',...levels].map((title,i)=>
  `<button data-level="${i-1}" class="l${i-1}">${i?'<span class="dot"></span>':icon('layers')}${title}<small></small></button>`).join('');
$('guideLevels').innerHTML=levels.map((_,i)=>`<div class="guideLevel">${advice(i)}<span>${explanations[i]}</span></div>`).join('');
$('meta').textContent='pstack v'+version+' · '+skills.filter(s=>typeOf(s)==='task').length+' 个任务技能 · '+skills.filter(s=>typeOf(s)==='principle').length+' 条工程原则';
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
$('home').onclick=e=>{e.preventDefault();scope('all');};
for(const key of ['saved','recent']) $(key).onclick=()=>scope(state.scope===key?'all':key);
for(const key of ['cards','rows']) $(key).onclick=()=>{
  state.view=key;write('view',key);resultMode();
};
for(const key of ['order','type']) $(key).onchange=()=>{
  state[key]=$(key).value;render();bringResults();
};
function showGuide() {
  $('storageInfo').textContent=storageOK?'收藏、最近复制的技能名、视图和主题保存在当前浏览器。修改的指令只留在本页内存，刷新即清除。':'浏览器限制了本地存储，本页的偏好、收藏和最近复制仅在当前页面有效。';
  $('guide').showModal();$('guide').querySelector('.guideBody').scrollTop=0;
}
for(const id of ['help','explain','learnMore']) $(id).onclick=showGuide;

function syncLayout() {
  if(small.matches) $('filters').append($('facets'));
  else {
    if($('filters').open) $('filters').close();
    $('results').prepend($('facets'));
  }
  $('query').placeholder=mobile.matches?'搜索需求、关键词或技能名':'输入需求、关键词或技能名，例如「帮我检查代码」';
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
mobile.addEventListener('change',syncLayout);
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
function detail(id,route='open') {
  if(route==='open') {trail=[];origin=document.activeElement;}
  if(route==='follow') trail.push(selected);
  selected=id;
  const s=byId.get(id),other=byId.get(s.related),box=$('detail');
  const text=drafts.get(s.id)??s.prompt;
  $('toast').hidden=true;
  if(box.contains($('toast'))) document.body.append($('toast'));
  box.innerHTML=`
    <div class="dialogBar">
      ${trail.length?`<button data-back aria-label="返回上一项">${icon('left')}</button>`:''}
      <span>${categories[s.category][0]}　/　${typeName(s)}</span>${star(s)}
      <button data-dismiss aria-label="关闭技能详情" autofocus>${icon('close')}</button>
    </div>
    <div class="detailBody">
      <div class="detailName">${badge(s)}<div class="names">
        <h2 id="dialogTitle">${html(s.name)}</h2>
        <span class="id">${s.id}</span>
      </div></div>
      <p class="full">${html(s.summary)}</p>
      <div class="promptHead"><label for="edit">调用指令 <small>· 可编辑</small></label><button data-restore ${drafts.has(id)?'':'hidden'}>恢复示例</button></div>
      <div class="editor"><code>${command(s)}</code><textarea id="edit" rows="4" spellcheck="false" aria-label="编辑指令内容">${html(text)}</textarea></div>
      <h3>什么时候用</h3><p>${html(s.when)}</p>
      <h3>相似技能怎么选</h3><p>${html(s.difference)}</p>
      <button class="choice" data-related="${s.related}">查看「${html(other.name)}」${icon('arrow')}</button>
      <h3>Astra 调用建议 ${advice(s.level)}</h3><p>${html(s.astra)}</p>
    </div>
    <div class="actionBar">
      <button class="textBtn" data-name="${id}">${icon('copy')}只复制技能名</button>
      <button class="primary copy" data-copy="${id}">${icon('copy')}<span>复制指令</span></button>
    </div>`;
  if(!box.open) box.showModal();
  box.querySelector('[data-dismiss]').focus({preventScroll:true});
  box.querySelector('.detailBody').scrollTop=0;
  const edit=$('edit'),reset=box.querySelector('[data-restore]'),copy=box.querySelector('[data-copy]');
  edit.oninput=()=>{
    edit.style.height='auto';
    edit.style.height=Math.min(edit.scrollHeight,180)+'px';
    if(edit.value===s.prompt) drafts.delete(id);else drafts.set(id,edit.value);
    reset.hidden=!drafts.has(id);
    copy.disabled=!edit.value.trim();
    const cardButton=document.querySelector(`#list [data-copy="${id}"]`);
    if(cardButton) cardButton.querySelector('span').textContent=drafts.has(id)?'复制修改版':'复制指令';
  };
  edit.oninput();
  reset.onclick=()=>{edit.value=s.prompt;edit.oninput();edit.focus();};
}
$('detail').onclose=()=>{
  if($('detail').contains($('toast'))) { $('toast').hidden=true;document.body.append($('toast')); }
  if(state.scope!=='all') render();
  if(origin?.isConnected) origin.focus({preventScroll:true});
  else ($('list').querySelector('button')||$('home')).focus({preventScroll:true});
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
  ($('detail').open?$('detail'):document.body).append(selection);
  let ok=false;
  try {selection.select();selection.setSelectionRange(0,text.length);ok=document.execCommand('copy');}
  catch { /* Fall through to the visible manual-copy dialog. */ }
  finally {selection.remove();focus?.focus({preventScroll:true});}
  return ok;
}
async function copyText(btn,id,nameOnly) {
  const s=byId.get(id),body=(drafts.get(id)??s.prompt).trim();
  if(!nameOnly&&!body) {detail(id);$('edit').focus();return;}
  const text=command(s)+(nameOnly?'':' '+body);
  if(!await writeClipboard(text)){
    $('manual').value=text;$('fallback').showModal();$('manual').select();return;
  }
  recent=[id,...recent.filter(r=>r!==id)];
  write('recent',recent);
  if(state.scope==='recent'&&!$('detail').open) render();
  toast((nameOnly?'已复制技能名':'已复制完整指令')+' · '+s.name);
  if(!btn.isConnected||!btn.classList.contains('copy')) return;
  clearTimeout(btn.restoreTimer);
  btn.classList.add('done');btn.innerHTML=icon('ok')+'<span>已复制</span>';
  btn.restoreTimer=setTimeout(()=>{
    btn.classList.remove('done');
    btn.innerHTML=icon('copy')+'<span>'+(btn.closest('#list')&&drafts.has(id)?'复制修改版':'复制指令')+'</span>';
  },1700);
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn) return;
  const a=btn.dataset;
  if('dismiss' in a) btn.closest('dialog').close();
  else if(a.show) detail(a.show);
  else if(a.star) favorite(a.star);
  else if(a.copy||a.name) copyText(btn,a.copy||a.name,!!a.name);
  else if(a.related) detail(a.related,'follow');
  else if('back' in a) detail(trail.pop(),'back');
  else if('home' in a) scope('all');
  else if(a.topic){
    const query=state.q===a.topic?'':a.topic;
    resetFilters();state.scope='all';state.order='smart';inputSearch(query);bringResults();
  } else if(a.category||'level' in a||a.remove) {
    if(a.category) state.category=a.category===state.category?'all':a.category;
    if('level' in a) state.level=state.level===Number(a.level)?-1:Number(a.level);
    if(a.remove==='all') resetFilters();
    else if(a.remove) state[a.remove]=a.remove==='level'?-1:'all';
    render();
    if(!$('filters').open) bringResults();
  }
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented) return;
  if($('detail').open&&e.target.id==='edit'&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){
    e.preventDefault();$('detail').querySelector('[data-copy]').click();return;
  }
  if(document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')) return;
  if(e.key==='/'){
    e.preventDefault();
    const el=$($('pinned').hidden?'query':'quick');
    el.focus({preventScroll:true});el.select();
  }
});
render();syncLayout();
