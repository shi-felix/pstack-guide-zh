const {catalog,icons,categories,sources,groups,featured,sections,additions}=guideData;
const byId=new Map(catalog.map(s=>[s.id,s]));
const find=createFinder(guideData);
/** @typedef {Record<'query'|'quick'|'useQuery'|'sceneQuery'|'repoQuery'|'folderName'|'shortcut'|'backupFile'|'compareQuery',HTMLInputElement> &
 * Record<'type'|'order'|'compareField'|'addCompare'|'sceneSection'|'folderChoice',HTMLSelectElement> &
 * Record<'detail'|'guide'|'filters'|'compare'|'scenes'|'fallback'|'organize'|'backupDialog',HTMLDialogElement> &
 * Record<'loadReference'|'versionReference',HTMLDetailsElement> & Record<'saveOffline',HTMLButtonElement> & Record<'progress',HTMLProgressElement> &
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
const colors={words:'violet',learn:'sky',design:'blue',code:'green',review:'violet',test:'teal',flow:'sky',setup:'violet',
  plan:'blue',debug:'coral',simplify:'green',web:'teal',api:'blue',perf:'gold',ops:'sky',context:'blue',principle:'gold',writing:'violet',office:'coral',charts:'sky',sales:'gold'};
const badge=s=>`<span class="badge ${colors[s.category]}">${icon(s.icon)}</span>`;
const advice=n=>`<span class="advice l${n}" title="${explanations[n]}"><span class="dot"></span>${levels[n]}</span>`;
const sourceMark=key=>`<span class="repoMark r-${key}" aria-hidden="true"></span>`;
const loadTag=(key,short=false)=>`<span class="load load-${key}" title="${loadHelp[key]}"><span class="dot"></span>${short?loadNames[key].replace('临时','').replace('完整',''):loadNames[key]}</span>`;
const sourceLabel=s=>sources[s.source].short||sources[s.source].label;
const external=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${html(url)}">${html(label)} ${icon('external')}</a>`;
const press=(node,value)=>node.setAttribute('aria-pressed',String(value));
const whichDialog=()=>document.querySelector('#fallback[open], #organize[open], #backupDialog[open]')||
  document.querySelector('#detail[open], #guide[open]')||document.querySelector('dialog[open]')||document.body;

let storageOK=true;
const storagePrefix='pstack.zh.v1.';
function read(key,fallback) {
  try {return JSON.parse(localStorage.getItem(storagePrefix+key))??fallback;}
  catch {storageOK=false;return fallback;}
}
function write(key,value) {
  try {localStorage.setItem(storagePrefix+key,JSON.stringify(value));}
  catch {storageOK=false;}
}
const drafts=new Map(),picked=new Set(),editedCards=new Set();
let saved,aliases,recent,folders,frequency;
function loadFavorites(){
  saved=new Set(knownIds(read('saved',[]),byId));
  aliases=new Map(Object.entries(read('aliases',{})).filter(([id,name])=>saved.has(id)&&shortcutName(name)));
  const values=read('folders',[]);
  folders=Array.isArray(values)?values.filter(f=>folderName(f?.name)&&Array.isArray(f.ids)).map(f=>({
    name:folderName(f.name),ids:knownIds(f.ids,byId).filter(id=>saved.has(id))
  })):[];
}
function loadRecent(){
  recent=knownIds(read('recent',[]),byId);
  frequency=new Map(Object.entries(read('frequency',{})).filter(([id,n])=>byId.has(id)&&Number.isSafeInteger(n)&&n>0));
}
loadFavorites();loadRecent();
let selected,visible=[],result,trail=[],origin,toastTimer,limit=pageSize,highlight=-1;
const state={q:'',scope:'home',scene:'',section:'',folder:'',type:'all',order:'smart',carry:false,
  view:read('view','cards')==='rows'?'rows':'cards',
  source:new Set(),category:new Set(),load:new Set(),level:new Set()};
function theme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('meta[name="theme-color"]').setAttribute('content',dark?'#101a19':'#f8f9f7');
  $('theme').innerHTML=icon(dark?'sun':'moon');
  $('theme').title=dark?'切换到浅色':'切换到深色';
  $('theme').setAttribute('aria-label',$('theme').title);
}
theme(read('theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')==='dark');
$('theme').onclick=()=>{
  theme(document.documentElement.dataset.theme!=='dark');
  write('theme',document.documentElement.dataset.theme);
};
function toast(message,onAction=null,label='撤销') {
  const el=$('toast');
  clearTimeout(toastTimer);
  whichDialog().appendChild(el);
  el.textContent=message;el.hidden=false;
  if(onAction){
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{el.hidden=true;onAction();};
    el.append(button);
  }
  toastTimer=setTimeout(()=>{el.hidden=true;el.replaceChildren();},onAction?4600:2300);
}
function star(s) {
  const label=(saved.has(s.id)?'取消收藏':'收藏')+'「'+s.name+'」';
  return `<button class="star" aria-pressed="${saved.has(s.id)}" data-star="${s.id}" title="${html(label)}" aria-label="${html(label)}">${icon('star')}</button>`;
}
function copyButton(s,primary=false) {
  const edited=drafts.has(s.id);
  return `<button class="copy${primary?' primary':''}" data-copy="${s.id}" aria-label="复制指令 · ${html(s.name)}" title="${edited?'复制本页编辑的版本':'复制到 Codex 使用'}">${icon('copy')}<span>复制指令</span></button>`;
}
function compareButton(s) {
  const on=picked.has(s.id);
  return `<button class="pick" data-pick="${s.id}" aria-pressed="${on}" aria-label="${on?'已选，取消对比':'加入对比'} · ${html(s.name)}">${icon(on?'ok':'plus')}<span>${on?'已选':'对比'}</span></button>`;
}
