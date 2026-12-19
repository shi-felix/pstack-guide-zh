// The mobile layout reuses the directory and its controls. Temporary views stay in this tab.
const phone=matchMedia('(max-width: 760px), (max-width: 980px) and (max-height: 500px) and (pointer: coarse)');
const mobileViews=new Map();
let searchOrigin=null;
const currentTab=()=>personal()?state.scope:'home';
function captureView() {
  return {params:structuredClone(state),y:window.scrollY,limit,searchOrigin};
}
function restoreView(view) {
  const mode=state.view;
  Object.assign(state,view.params,{view:mode});
  if(state.folder&&!folders.some(f=>f.name===state.folder))state.folder='';
  searchOrigin=view.searchOrigin;
  limit=view.limit;
  render(false);
  window.scrollTo(0,view.y);
  floatingSearch();
}
function changeTab(tab) {
  if(!phone.matches){scope(tab!=='home'&&state.scope===tab?'home':tab);return;}
  const old=currentTab();
  if(old===tab){
    if(searchOrigin){endSearch();return;}
    if(window.scrollY>0)window.scrollTo(0,0);
    else scope(tab);
    return;
  }
  mobileViews.set(old,captureView());
  if(mobileViews.has(tab))restoreView(mobileViews.get(tab));
  else scope(tab);
}
function syncPhoneSearch() {
  const active=phone.matches&&!!searchOrigin;
  document.body.classList.toggle('seeking',active);
  $('home').setAttribute('aria-label',active?'返回搜索前的页面':'Skill Atlas 首页');
  $('pinnedSearch').textContent=state.q||$('quick').placeholder;
  $('openFacets').setAttribute('aria-label',phone.matches?'筛选与排序':'筛选技能');
  press($('searchNav'),active);
  if(active)$('pinned').hidden=true;
}
function startSearch(focus=true) {
  if(!phone.matches)return;
  if(!searchOrigin)searchOrigin=captureView();
  syncPhoneSearch();
  window.scrollTo(0,0);
  if(focus){
    const input=$('query');
    input.focus({preventScroll:true});
    if(input.value)input.select();
  }
}
function endSearch() {
  $('query').blur();
  if(searchOrigin)restoreView(searchOrigin);
  else scope('home');
}
function selectPanel(key) {
  for(const el of all('[data-filters]'))el.hidden=phone.matches&&el.dataset.filters!==key;
  for(const b of all('[data-panel]'))press(b,b.dataset.panel===key);
  $('facets').scrollTop=0;
}
function syncFilterLayout() {
  const compact=phone.matches;
  const order=$('order').closest('.selectBox'),type=$('type').closest('.selectBox');
  if(compact){
    document.querySelector('.utilities').append($('toTop'));
    $('orderMount').append(order);
    $('typeMount').append(type);
    $('sectionMount').append($('sections'));
  }else{
    $('tray').after($('toTop'));
    document.querySelector('.tools').insertBefore(order,document.querySelector('.toggle'));
    $('typeHome').append(type);
    $('deskSections').insertBefore($('sections'),$('openRepos'));
  }
  $('filterTitle').textContent=compact?'筛选与排序':'筛选技能';
  $('searchHelp').textContent=compact?'输入后实时筛选。点搜索键收起键盘，点返回恢复之前的浏览位置。':'输入后实时筛选，按上下方向键选择，回车查看详情。';
  selectPanel('section');
}
function syncPhoneFilters(){
  if(!phone.matches)return;
  renderSections();
  const selected={section:state.section,category:state.category.size,source:state.source.size,load:state.load.size+state.level.size};
  for(const button of all('[data-panel]'))button.classList.toggle('marked',!!selected[button.dataset.panel]);
}
function setPhoneViewport(){
  const vp=window.visualViewport;
  const root=document.documentElement;
  const input=document.activeElement?.matches('input[type=search],input[type=text],textarea');
  // Safari can pan its visual viewport over the layout when an editor gains focus.
  const keyboard=phone.matches&&vp&&(input||document.body.classList.contains('softKeyboard'))&&
    Math.abs(vp.scale-1)<.05&&innerHeight-vp.height>90;
  document.body.classList.toggle('softKeyboard',!!keyboard);
  if(keyboard) {
    root.style.setProperty('--keyGap',Math.max(0,innerHeight-vp.height-vp.offsetTop)+'px');
    root.style.setProperty('--visibleHeight',vp.height+'px');
    root.style.setProperty('--visualTop',vp.offsetTop+'px');
  }else{
    for(const name of ['--keyGap','--visibleHeight','--visualTop'])root.style.removeProperty(name);
  }
}
function enableSheetGestures() {
  let drag;
  function finish(e,cancel=false) {
    if(drag?.id!==e.pointerId)return;
    const {box,offset,start}=drag;
    drag=null;
    box.style.removeProperty('--pull');
    box.classList.remove('dragging');
    if(!cancel&&(offset>Math.min(110,box.clientHeight*.26)||(offset>44&&offset/(e.timeStamp-start)>.65)))dismissDialog(box);
  }
  document.addEventListener('pointerdown',e=>{
    if(!phone.matches||!e.isPrimary||e.pointerType!=='touch'||!(e.target instanceof Element))return;
    const bar=e.target.closest('.dialogBar');
    if(!bar||e.target.closest('button,a,select,input'))return;
    const box=bar.closest('dialog');
    if(!box?.open)return;
    drag={box,id:e.pointerId,y:e.clientY,start:e.timeStamp,offset:0};
    bar.setPointerCapture(e.pointerId);
  });
  document.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    drag.offset=Math.max(0,e.clientY-drag.y);
    drag.box.classList.add('dragging');
    drag.box.style.setProperty('--pull',drag.offset+'px');
  });
  document.addEventListener('pointerup',e=>finish(e));
  document.addEventListener('pointercancel',e=>finish(e,true));
  document.addEventListener('lostpointercapture',e=>finish(e,true));
}
function setupPhone() {
  syncFilterLayout();
  $('query').addEventListener('focus',()=>{if(phone.matches&&!searchOrigin)startSearch(false);});
  for(const id of ['searchNav','pinnedSearch'])$(id).onclick=()=>startSearch();
  $('pinnedFilters').onclick=()=>openFacets();
  for(const tab of all('[data-panel]'))tab.onclick=()=>selectPanel(tab.dataset.panel);
  phone.addEventListener('change',()=>{
    if(!phone.matches){searchOrigin=null;mobileViews.clear();}
    syncFilterLayout();syncPhoneSearch();setPhoneViewport();floatingSearch();
    if($('compare').open)drawComparison();
  });
  window.visualViewport?.addEventListener('resize',setPhoneViewport);
  window.visualViewport?.addEventListener('scroll',setPhoneViewport);
  window.addEventListener('resize',setPhoneViewport);
  document.addEventListener('focusin',setPhoneViewport);
  document.addEventListener('focusout',()=>requestAnimationFrame(setPhoneViewport));
  enableSheetGestures();
}
