function savedCount() {
  $('savedCount').textContent=String(saved.size);
  $('savedCount').hidden=!saved.size;
}
function persistFavorites() {
  write('saved',[...saved]);write('folders',folders);write('aliases',Object.fromEntries(aliases));
  syncStars();
}
function syncStars(){
  savedCount();
  for(const btn of all('[data-star]')){
    const id=btn.dataset.star;
    if(btn.getAttribute('aria-pressed')===String(saved.has(id)))continue;
    const label=(saved.has(id)?'取消收藏':'收藏')+'「'+byId.get(id).name+'」';
    press(btn,saved.has(id));btn.title=label;btn.setAttribute('aria-label',label);
  }
}
const storageNotice=()=>storageOK?'':' · 仅本页有效';
function favorite(id) {
  const removing=saved.has(id);
  const alias=aliases.get(id);
  const memberships=folders.filter(f=>f.ids.includes(id)).map(f=>({name:f.name,position:f.ids.indexOf(id)}));
  if(removing){
    saved.delete(id);
    if(alias){aliases.delete(id);editedCards.add(id);}
    for(const f of folders)f.ids=f.ids.filter(x=>x!==id);
  }else saved.add(id);
  persistFavorites();
  if((state.scope==='saved'||alias)&&!$('detail').open){
    render(false);$('saved').focus({preventScroll:true});
  }
  if(!removing){toast('已加入收藏'+storageNotice(),phone.matches?()=>organize(id):null,'分组');return;}
  toast('已取消收藏'+storageNotice(),()=>{
    saved.add(id);
    if(alias){aliases.set(id,alias);editedCards.add(id);}
    for(const {name,position} of memberships){
      const folder=folders.find(f=>f.name===name);
      if(folder&&!folder.ids.includes(id))folder.ids.splice(position,0,id);
    }
    persistFavorites();
    if((state.scope==='saved'||alias)&&!$('detail').open)render(false);
    toast('已恢复收藏'+storageNotice());
  });
}
function renderFolders() {
  const choices=[{name:'',ids:[...saved]},...folders];
  $('folderRail').classList.toggle('grouped',!!folders.length);
  $('folderChoice').innerHTML=choices.map((f,i)=>`<option value="${i}" ${state.folder===f.name?'selected':''}>${html(f.name||'全部收藏')} (${f.ids.length})</option>`).join('');
  $('folders').innerHTML=choices.map((f,i)=>
    `<button data-folder="${i}" aria-pressed="${f.name===state.folder}">${icon(i?'folder':'star')}<span>${html(f.name||'全部收藏')}</span><small>${f.ids.length}</small></button>`
  ).join('')+`<button data-new-folder>${icon('folderPlus')}新建收藏夹</button>`;
}
$('folderChoice').onchange=()=>selectFolder(Number($('folderChoice').value));
function selectFolder(i) {
  resetFilters();state.q='';state.scene='';state.carry=false;
  state.folder=i?folders[i-1].name:'';
  render();bringResults();
}
function folderModal(title,contents) {
  const dialog=$('organize');
  dialog.innerHTML=`<div class="dialogBar"><h2 id="folderTitle">${title}</h2><span></span><button data-dismiss aria-label="关闭窗口">${icon('close')}</button></div>
    <form id="folderForm">${contents}<p id="folderError" role="alert"></p></form>`;
  dialog.showModal();
  return $('folderForm');
}
function confirmAction(title,text,label,done) {
  const form=folderModal(title,`<p>${html(text)}</p><div class="formActions"><button type="button" data-dismiss>取消</button><button class="danger" type="submit">${label}</button></div>`);
  form.onsubmit=e=>{e.preventDefault();$('organize').close();done();};
}
function organize(id='',rename=false) {
  const original=rename?folders.find(f=>f.name===state.folder):null;
  const item=id&&byId.get(id);
  const title=item?'整理收藏':rename?'管理收藏夹':'新建收藏夹';
  const checks=item?folders.map(f=>`<label><input type="checkbox" value="${html(f.name)}" ${f.ids.includes(id)?'checked':''}><span>${html(f.name)}</span></label>`).join(''):'';
  const form=folderModal(title,`
    ${item?`<p>${html(item.name)}</p><p class="fine">可加入多个收藏夹。未勾选时仅保存在全部收藏里。</p><div class="folderChecks">${checks}</div>`:''}
    <label for="folderName">${item?'同时新建收藏夹（选填）':'收藏夹名称'}</label>
    <input id="folderName" type="text" autocomplete="off" maxlength="36" value="${html(original?.name||'')}" placeholder="例如发布前检查">
    ${item?`<label for="shortcut">快捷词（选填）</label>
      <input id="shortcut" type="text" maxlength="24" autocomplete="off" value="${html(aliases.get(id)||'')}" placeholder="例如周会">
      <p class="fine">搜索这个词时优先显示这项收藏。可给多项设同一个词。</p>`:''}
    <div class="formActions">${rename?'<button id="deleteFolder" type="button">删除收藏夹</button>':''}<button data-dismiss type="button">取消</button>
      <button type="submit" class="primary">${item||rename?'保存':'创建'}</button></div>`);
  const input=$('folderName');
  if(!item||!folders.length){input.focus();input.select();}
  if(rename)$('deleteFolder').onclick=()=>{
    $('organize').close();
    confirmAction('删除收藏夹','删除「'+original.name+'」后，里面的技能仍在全部收藏中。','确认删除',()=>{
      folders=folders.filter(f=>f.name!==original.name);state.folder='';persistFavorites();render();
      toast('收藏夹已删除'+storageNotice());
    });
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const name=folderName(input.value);
    const invalid=(!item||input.value.trim())&&!name;
    const current=original&&folders.find(f=>f.name===original.name);
    if(rename&&!current){$('folderError').textContent='这个收藏夹已在其他标签页改名或移除。';return;}
    if(invalid||folders.some(f=>f!==current&&f.name===name)){
      $('folderError').textContent=invalid?'请输入有效的收藏夹名称。':'这个名称已经使用，请换一个。';
      input.focus();return;
    }
    if(item){
      const word=shortcutName($('shortcut').value);
      if($('shortcut').value.trim()&&!word){
        $('folderError').textContent='快捷词最多 24 字，请避开 /、:、@ 和 $ 等命令符号。';
        $('shortcut').focus();return;
      }
      if(word)aliases.set(id,word);else aliases.delete(id);
      editedCards.add(id);
      saved.add(id);
      for(const check of all('.folderChecks input')){
        const f=folders.find(folder=>folder.name===check.value);
        if(!f)continue;
        const includes=f.ids.includes(id);
        if(check.checked&&!includes)f.ids.push(id);
        else if(!check.checked&&includes)f.ids=f.ids.filter(k=>k!==id);
      }
    }
    if(rename)current.name=name;
    else if(name)folders.push({name,ids:item?[id]:[]});
    if(!item){
      state.folder=name;
      if(!rename){resetFilters();state.q='';state.carry=false;}
    }
    $('organize').close();persistFavorites();
    if(state.scope==='saved'&&!$('detail').open)render(false);
    toast((item?'收藏已整理':rename?'名称已更新':'收藏夹已创建')+storageNotice());
  };
}
const favoritesData=()=>({format:backupFormat,saved:[...saved],folders,aliases:Object.fromEntries(aliases)});
let pendingBackup;
function updateBackupSummary() {
  $('backupSummary').textContent='当前有 '+saved.size+' 个收藏和 '+folders.length+' 个收藏夹。'+storageNotice();
}
$('backup').onclick=()=>{
  updateBackupSummary();pendingBackup=null;
  $('merge').hidden=true;$('importStatus').textContent='';
  $('backupDialog').showModal();
};
$('download').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(favoritesData(),null,2)],{type:'application/json'}));
  a.download='skill-atlas-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('import').onclick=()=>{$('backupFile').value='';$('backupFile').click();};
$('backupFile').onchange=async()=>{
  const file=$('backupFile').files[0];
  if(!file)return;
  $('merge').hidden=true;pendingBackup=null;
  if(file.size>2*1024*1024){$('importStatus').textContent='文件超过 2 MB，请检查是否选择了收藏备份。';return;}
  try{
    const incoming=JSON.parse(await file.text());
    const preview=mergeFavorites(favoritesData(),incoming,byId);
    pendingBackup=incoming;
    $('importStatus').textContent='将新增 '+preview.added+' 个收藏和 '+(preview.folders.length-folders.length)+' 个收藏夹。'+
      (preview.skipped?'已忽略 '+preview.skipped+' 个当前目录没有的条目。':'');
    $('merge').hidden=false;
  }catch{
    $('importStatus').textContent='无法读取这个文件。请选择 Skill Atlas 导出的 JSON 备份。';
  }
};
$('merge').onclick=()=>{
  if(!pendingBackup)return;
  const combined=mergeFavorites(favoritesData(),pendingBackup,byId);
  combined.saved.forEach(id=>saved.add(id));folders=combined.folders;
  for(const [id,value] of Object.entries(combined.aliases))aliases.set(id,value);
  pendingBackup=null;persistFavorites();
  $('merge').hidden=true;
  updateBackupSummary();$('importStatus').textContent='已合并收藏'+storageNotice();
  selectFolder(0);
};
$('editFolder').onclick=()=>organize('',true);
$('clearRecent').onclick=()=>confirmAction('清空最近复制','将清空此浏览器的复制记录和常用排序次数。收藏与本页的任务草稿会保留。','确认清空',()=>{
  recent=[];frequency.clear();write('recent',recent);write('frequency',{});
  render();toast('复制记录已清空'+storageNotice());
});

// Another tab may have saved an item while this one still has an unsent task in its editor.
let refreshTimer;
window.addEventListener('storage',e=>{
  if(!storageOK||(e.key&&!e.key.startsWith(storagePrefix)))return;
  const key=e.key?.slice(storagePrefix.length);
  if(!key||['saved','folders','aliases'].includes(key)){
    loadFavorites();
    if(!folders.some(f=>f.name===state.folder))state.folder='';
    syncStars();
    if($('backupDialog').open)updateBackupSummary();
  }else if(!['recent','frequency'].includes(key))return;
  if(!key||['recent','frequency'].includes(key))loadRecent();
  clearTimeout(refreshTimer);
  refreshTimer=setTimeout(()=>{if(!$('filters').open)render(false);},30);
});
