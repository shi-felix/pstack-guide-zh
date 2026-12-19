// Saved items keep the old storage keys. A backup contains only explicit favorites and their groups.
export const backupFormat='skill-atlas/favorites/v1';
export const pageSize=24;
export const facetKeys=['source','category','load','level'];

export function knownIds(values,byId) {
  if(!Array.isArray(values))return [];
  return [...new Set(values.filter(id=>typeof id==='string').map(id=>id.includes(':')?id:'pstack:'+id).filter(id=>byId.has(id)))];
}

export function folderName(input) {
  if(typeof input!=='string')return '';
  const name=input.normalize('NFC').trim().replace(/\s+/g,' ');
  return name!=='全部收藏'&&name.length<=36&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(name)?name:'';
}

export function shortcutName(input) {
  if(typeof input!=='string')return '';
  const name=input.normalize('NFKC').trim().replace(/\s+/g,' ');
  return name.length<=24&&!/[:/@$\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(name)?name:'';
}

// Personal words only affect a full match. Exact public titles, slugs, repository links and commands still win.
export function withShortcuts(result,query,aliases,byId) {
  const word=shortcutName(query).toLowerCase();
  if(!word||!aliases.size)return result;
  const first=result.items[0];
  if(first&&[first.name,first.slug].some(text=>text.toLowerCase()===word))return result;
  const pinned=new Set();
  for(const [id,value] of aliases)if(value.toLowerCase()===word&&byId.has(id))pinned.add(id);
  if(!pinned.size)return result;
  const items=[...pinned].map(id=>byId.get(id)).concat(result.items.filter(s=>!pinned.has(s.id)));
  return {items,choices:[],personal:true};
}

export function mergeFavorites(current,incoming,byId) {
  const validIds=ids=>Array.isArray(ids)&&ids.every(id=>typeof id==='string');
  if(incoming?.format!==backupFormat||!validIds(incoming.saved)||!Array.isArray(incoming.folders)||
    !incoming.folders.every(f=>folderName(f?.name)&&validIds(f.ids)))throw new Error('请选择由 Skill Atlas 导出的收藏备份。');
  const saved=new Set(current.saved),folders=new Map();
  const aliases={...current.aliases};
  if(incoming.aliases!==undefined&&(!incoming.aliases||typeof incoming.aliases!=='object'||Array.isArray(incoming.aliases)||
    Object.values(incoming.aliases).some(x=>!shortcutName(x))))throw new Error('收藏备份中的快捷词无效。');
  const before=saved.size;
  let skipped=0;
  for(const id of new Set(incoming.saved)){
    if(byId.has(id)){
      saved.add(id);
      const name=shortcutName(incoming.aliases?.[id]);
      if(name&&!aliases[id])aliases[id]=name;
    }
    else skipped++;
  }
  for(const f of [...current.folders,...incoming.folders]){
    const name=folderName(f.name);
    const ids=folders.get(name)||new Set();
    for(const id of f.ids)if(saved.has(id))ids.add(id);
    folders.set(name,ids);
  }
  return {saved:[...saved],aliases,folders:[...folders].map(([name,ids])=>({name,ids:[...ids]})),
    added:saved.size-before,skipped};
}

export function matchFacets(item,state,except='') {
  if(state.type!=='all'&&item.kind!==state.type)return false;
  for(const k of facetKeys) {
    if(k===except||!state[k].size||state[k].has(String(item[k])))continue;
    if(k==='category'&&item.tags.some(t=>state.category.has(t)))continue;
    return false;
  }
  return true;
}

// Facet counts ignore only their own filter. This keeps secondary categories and multi-select consistent.
export function facetCounts(pool,state,key) {
  const counts=new Map([['',0]]);
  const add=k=>counts.set(k,(counts.get(k)||0)+1);
  for(const item of pool) {
    if(!matchFacets(item,state,key))continue;
    add('');
    add(String(item[key]));
    if(key==='category')for(const tag of new Set(item.tags))if(tag!==item.category)add(tag);
  }
  return counts;
}

export function selectItems(items,state,{featured,additions,saved,recent,folders,frequency}) {
  const {scope,q,scene,section,order}=state;
  let allowed,sequence;
  const folder=folders.find(f=>f.name===state.folder);
  if(scope==='saved'){
    allowed=folder?new Set(folder.ids):saved;
    sequence=[...allowed].reverse();
  }else if(scope==='recent'){
    allowed=new Set(recent);
    sequence=recent;
  }else if(scope==='new'){
    allowed=new Set(additions);
    sequence=additions;
  }
  const scopeItems=allowed?items.filter(s=>allowed.has(s.id)):items;
  const sections=new Map([['',0]]);
  const pool=[];
  const home=scope==='home'&&!q.trim()&&!scene&&!section&&state.type==='all'&&facetKeys.every(k=>!state[k].size);
  const visible=[];
  for(const item of scopeItems){
    const include=!section||item.section===section;
    if(include)pool.push(item);
    if(!matchFacets(item,state))continue;
    sections.set('',sections.get('')+1);
    sections.set(item.section,(sections.get(item.section)||0)+1);
    if(include&&(!home||featured.includes(item.id)))visible.push(item);
  }
  if(order==='az')visible.sort((a,b)=>a.slug.localeCompare(b.slug,'en'));
  if(order==='zh')visible.sort((a,b)=>a.name.localeCompare(b.name,'zh-CN'));
  if(order==='level')visible.sort((a,b)=>a.level-b.level);
  if(order==='frequent')visible.sort((a,b)=>(frequency.get(b.id)||0)-(frequency.get(a.id)||0));
  if(order==='smart'&&sequence&&!q.trim()&&!scene){
    const rank=new Map(sequence.map((id,i)=>[id,i]));
    visible.sort((a,b)=>rank.get(a.id)-rank.get(b.id));
  }
  return {pool,visible,sections,home};
}
