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
    s.fileOnly?'<p>Skills CLI '+cliVersion+' 会省略 '+html(s.fileOnly)+'。为保留完整资料，缺少本地能力时请按固定提交读取官方文件。</p>':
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
    <div class="fit"><h3>适合</h3><p>${html(s.when)}</p><h3>不适合</h3><p>${html(s.avoid)}</p></div>
    <h3>实际案例</h3><div class="example"><p>${html(s.prompt)}</p><button data-example>用这个案例 ${icon('arrow')}</button></div>
    <h3>能得到什么</h3><p>${html(s.output)}</p>
    <h4>需要你参与的地方</h4><p>${html(s.human)}</p>
    ${s.problem===s.when?'':`<h3>解决什么问题</h3><p>${html(s.problem)}</p>`}
    <h3>怎么做</h3>
    <ol class="steps">${s.flow.map(step=>`<li>${html(step)}</li>`).join('')}</ol>
    ${extra}
    ${s.astra?`<h4>Astra 调用建议</h4><p>${html(s.astra)}</p>`:''}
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
    <p class="sourceFile">${html(s.path)}</p><p>${src.version?'v'+html(src.version)+' · ':''}${external(links.repo+'/commit/'+src.rev,src.rev.slice(0,10))} · 核实于 ${src.date}</p>
  </section>`;
}
function promptEditor(s) {
  return `<section class="promptPanel" aria-label="智能调用编辑器">
    <div class="promptTitle"><h3><span class="editorDesktop">编辑指令</span><span class="phoneOnly">${html(s.name)}</span></h3><div class="modeSwitch">
      <button data-mode="short" aria-pressed="true">精简版</button><button data-mode="full" aria-pressed="false">完整版</button></div></div>
    <p class="fine">复制到 Codex，由当前会话核对来源和所需条件。</p>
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
      <span>${sourceMark(s.source)}${external(sourceLinks(s,sources[s.source]).file,sourceLabel(s))}<span class="detailKind">　/　${kindLabels[s.kind]}</span></span>
      ${location.protocol.startsWith('http')?`<button data-link="${id}" title="复制技能链接" aria-label="复制技能链接">${icon('link')}</button>`:''}
      <button data-organize="${id}" title="加入收藏夹" aria-label="加入收藏夹">${icon('folderPlus')}</button>
      ${star(s)}<button data-dismiss aria-label="关闭技能详情" autofocus>${icon('close')}</button>
    </div>
    <div class="detailGrid">${articleBody(s,g)}${promptEditor(s)}</div>
    <div class="actionBar">${compareButton(s)}
      <button class="jump" id="editNow">编辑任务</button>
      <span class="copyHint">只复制文字 · 不执行命令</span>${copyButton(s,true)}
    </div>`;
  if(!box.open)box.showModal();
  trackDetail(id);
  action(box,'[data-dismiss]').focus({preventScroll:true});
  let form=formFor(id);
  const task=$('task'),preview=$('preview'),copy=action(box,'[data-copy]'),panel=box.querySelector('.promptPanel');
  const save=()=>{
    editedCards.add(id);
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
    editedCards.add(id);
    drafts.delete(id);form=formFor(id);
    task.value=form.task;refresh();task.focus();
  };
  function jump(focusTask=true) {
    box.querySelector('.detailGrid').classList.add('editing');
    $('editNow').textContent='使用说明';
    panel.scrollTop=0;
    if(focusTask||!phone.matches)task.focus({preventScroll:true});
    else copy.focus({preventScroll:true});
  }
  $('editNow').onclick=()=>{
    const grid=box.querySelector('.detailGrid');
    if(!grid.classList.contains('editing')){jump();return;}
    grid.classList.remove('editing');
    $('editNow').textContent='编辑任务';
    action(box,'.detailBody').focus({preventScroll:true});
  };
  all('#detail [data-mode]').forEach(btn=>btn.onclick=()=>{form.mode=btn.dataset.mode;save();refresh();preview.scrollTop=0;});
  all('#detail [data-example],#detail [data-insert-query]').forEach(btn=>btn.onclick=()=>{
    task.value='example' in btn.dataset?s.prompt:state.q;
    updateTask();jump(false);
  });
  refresh();
}
$('detail').onclose=()=>{
  if($('detail').open)return;
  if($('detail').contains($('toast'))) { $('toast').hidden=true;document.body.append($('toast')); }
  if($('compare').open){
    if(origin?.isConnected&&$('compare').contains(origin))origin.focus({preventScroll:true});
    return;
  }
  const trigger=origin?.closest('[data-show]')?.dataset.show;
  refreshAfterDialog();
  const target=origin?.isConnected?origin:document.querySelector(`#list [data-show="${trigger}"]`);
  (target||$('home')).focus({preventScroll:true});
};
$('compare').onclose=()=>{
  if($('compare').contains($('toast')))document.body.append($('toast'));
  refreshAfterDialog();
};
