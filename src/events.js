for(const el of all('dialog')) el.addEventListener('click',e=>{
  if(e.target!==el) return;
  const r=el.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dismissDialog(el);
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

async function copyOrSelect(text) {
  if(await writeClipboard(text))return true;
  $('manual').value=text;$('fallback').showModal();$('manual').select();return false;
}
async function copyText(btn,id,part) {
  const s=byId.get(id);
  const text=part?commands(s,sources[s.source])[part]:
    $('detail').open&&selected===id?$('preview').value:promptText(s);
  if(!text?.trim()){detail(id);$('preview').focus();return;}
  if(!await copyOrSelect(text))return;
  recent=[id,...recent.filter(r=>r!==id)];
  write('recent',recent);
  frequency.set(id,(frequency.get(id)||0)+1);
  write('frequency',Object.fromEntries(frequency));
  if((state.scope==='recent'||state.order==='frequent')&&!document.querySelector('dialog[open]'))render(false);
  const label={native:'原生调用',temporary:'临时命令',install:'安装命令'}[part]||'指令';
  toast('已复制'+label+(text.includes(taskPlaceholder)?'，粘贴到 Codex 后填写任务':' · '+s.name)+storageNotice());
  if(!btn.isConnected||!btn.classList.contains('copy'))return;
  clearTimeout(btn.restoreTimer);
  btn.classList.add('done');btn.innerHTML=icon('ok')+'<span>已复制</span>';
  btn.restoreTimer=setTimeout(()=>{
    btn.classList.remove('done');btn.innerHTML=icon('copy')+'<span>复制指令</span>';
  },1600);
}

// A shareable address records one public catalogue ID only. Inputs and private folders never enter the URL.
function routeId() {
  const id=location.hash.slice('#skill/'.length);
  return location.hash.startsWith('#skill/')&&byId.has(id)?id:'';
}
function trackDetail(id) {
  if(location.protocol==='file:'||id===routeId())return;
  if(routeId())history.replaceState(history.state,'','#skill/'+id);
  else history.pushState({atlas:true},'','#skill/'+id);
}
function exitDetailRoute() {
  if(!routeId())return;
  if(history.state?.atlas)history.back();
  else history.replaceState(null,'',location.href.split('#')[0]);
}
// A native 'close' event may fire after a fast Back → Forward. Pop history only on a user dismissal.
function dismissDialog(box) {
  if(box===$('detail'))exitDetailRoute();
  box.close();
}
$('detail').addEventListener('cancel',exitDetailRoute);
function followRoute() {
  const id=routeId();
  if(!id){if($('detail').open)$('detail').close();return;}
  if(!$('detail').open||id!==selected)detail(id);
}
window.addEventListener('hashchange',followRoute);
function showScenes() {
  $('sceneQuery').value='';$('sceneSection').value='';sceneList();
  $('scenes').showModal();
  if(matchMedia('(pointer:fine)').matches)$('sceneQuery').focus();
}
$('sceneQuery').oninput=()=>sceneList($('sceneQuery').value);
$('sceneSection').onchange=()=>sceneList($('sceneQuery').value);
$('sceneQuery').onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing)action($('sceneList'),'button')?.click();
};
$('useQuery').onchange=()=>{state.carry=$('useQuery').checked;};
$('featuredTab').onclick=()=>scope('home',false);
$('switchList').onclick=()=>scope('all',false);
$('newTab').onclick=()=>scope('new',false);
$('moreAll').onclick=()=>{scope('all',false);$('switchList').focus({preventScroll:true});};
$('nextPage').onclick=()=>expandList(limit+pageSize);
$('showAll').onclick=()=>expandList(visible.length);
$('searchAll').onclick=broaden;
$('openFacets').onclick=()=>openFacets();
$('openRepos').onclick=()=>openFacets(true);
$('repoQuery').oninput=filterSources;
$('filters').onclose=()=>{
  if(previousFilters){
    Object.assign(state,previousFilters);previousFilters=null;collect();
    $('order').value=state.order;renderSidebar();return;
  }
  render();bringResults();
};
$('applyFilters').onclick=()=>{
  previousFilters=null;
  if(state.scope==='home')state.scope='all';
  $('filters').close();
};
$('type').onchange=()=>{state.type=$('type').value;collect();updateFacetButtons();};
$('resetFacets').onclick=()=>{
  resetFilters();
  if(phone.matches){state.section='';state.order='smart';}
  $('repoQuery').value='';filterSources();collect();updateFacetButtons();
};
$('order').onchange=()=>{
  state.order=$('order').value;
  if($('filters').open){collect();updateFacetButtons();return;}
  if(state.order==='frequent'&&selection.home)state.scope='all';
  render();bringResults();
};
$('toTop').onclick=()=>window.scrollTo(0,0);
$('home').onclick=e=>{e.preventDefault();if(phone.matches&&searchOrigin)endSearch();else scope('home');};
$('explore').onclick=()=>changeTab('home');
for(const key of ['saved','recent'])$(key).onclick=()=>changeTab(key);
for(const key of ['cards','rows'])$(key).onclick=()=>{
  state.view=key;write('view',key);resultMode();
};
for(const id of ['help','explain','learnMore'])$(id).onclick=showGuide;
window.addEventListener('scroll',floatingSearch,{passive:true});
window.addEventListener('resize',floatingSearch);

function moveToResult(index) {
  if(!visible.length)return;
  if(highlight>=0)$('list').children[highlight]?.classList.remove('highlight');
  highlight=Math.max(0,Math.min(visible.length-1,index));
  if(highlight>=limit)expandList(limit+pageSize,false);
  const el=$('list').children[highlight];
  el.classList.add('highlight');
  el.scrollIntoView({block:'nearest'});
  $('matchInfo').textContent=(highlight+1)+' / '+visible.length+'，'+visible[highlight].name;
}
for(const input of [$('query'),$('quick')]) {
  input.oninput=e=>{
    if(!e.isComposing){inputSearch(input.value);if(input.id==='quick')bringResults();}
  };
  input.addEventListener('compositionend',()=>{if(input.value!==state.q)inputSearch(input.value);});
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'){
      e.preventDefault();
      if(phone.matches&&matchMedia('(pointer:coarse)').matches&&highlight<0){input.blur();window.scrollTo(0,0);}
      else if(visible[0])detail(visible[Math.max(0,highlight)].id);
    }
    if(e.key==='Escape'){
      e.preventDefault();
      if(phone.matches&&searchOrigin)endSearch();
      else{inputSearch('');input.blur();bringResults();}
    }
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();moveToResult(highlight+(e.key==='ArrowDown'?1:-1));}
  };
}
all('[data-clear]').forEach(b=>b.onclick=()=>{
  inputSearch('');bringResults();
  $($('pinned').hidden?'query':'quick').focus({preventScroll:true});
});
document.addEventListener('click',async e=>{
  if(!(e.target instanceof Element))return;
  const btn=e.target.closest('button');
  if(!btn)return;
  const a=btn.dataset;
  if('dismiss' in a)dismissDialog(btn.closest('dialog'));
  else if(a.show)detail(a.show);
  else if(a.star)favorite(a.star);
  else if(a.organize)organize(a.organize);
  else if('newFolder' in a)organize();
  else if('folder' in a)selectFolder(Number(a.folder));
  else if(a.copy||a.command)await copyText(btn,a.copy||a.id,a.command);
  else if(a.link){
    const url=new URL(location.href);
    url.search='';url.hash='skill/'+a.link;
    if(await copyOrSelect(url.href))toast('技能链接已复制');
  }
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
  else if('broaden' in a)broaden();
  else if('scenes' in a)showScenes();
  else if(a.scene)chooseScene(a.scene);
  else if(a.topic){
    if(phone.matches&&!searchOrigin)startSearch(false);
    const query=state.q===a.topic?'':a.topic;
    resetFilters();Object.assign(state,{scope:'home',section:'',folder:''});inputSearch(query);bringResults();
  }else if('section' in a){
    state.section=a.section;
    if($('filters').open){collect();updateFacetButtons();return;}
    if(state.scope==='home')state.scope='all';
    render();bringResults();
  }else if(a.facet)toggleFacet(a.facet,a.value);
  else if(a.remove){
    if(a.remove==='all'){resetFilters();state.scene='';state.section='';}
    else if(a.remove==='type')state.type='all';
    else if(a.remove==='scene'||a.remove==='section')state[a.remove]='';
    else state[a.remove].delete(a.value);
    render();bringResults();
  }
});
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented||!(e.target instanceof Element))return;
  if($('detail').open&&e.target.matches('#preview,#task')&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){
    e.preventDefault();action($('detail'),'[data-copy]').click();return;
  }
  if(document.querySelector('dialog[open]')||e.altKey)return;
  const shortcut=(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k';
  if(!shortcut&&(e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]')))return;
  if(e.key==='/'||shortcut){
    e.preventDefault();
    if(phone.matches){startSearch();return;}
    const el=$($('pinned').hidden?'query':'quick');
    el.focus({preventScroll:true});el.select();
  }else if(e.key==='Escape'&&(state.q||searchOrigin)){
    if(phone.matches&&searchOrigin)endSearch();else{inputSearch('');bringResults();}
  }
});
setupDirectory();
setupPhone();
render();
followRoute();
