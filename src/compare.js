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
    if(b.getAttribute('aria-pressed')===String(active))continue;
    press(b,active);
    b.setAttribute('aria-label',(active?'已选，取消对比':'加入对比')+' · '+byId.get(b.dataset.pick).name);
    b.innerHTML=icon(active?'ok':'plus')+'<span>'+(active?'已选':'对比')+'</span>';
  }
}
function togglePick(id) {
  if(picked.has(id))picked.delete(id);
  else if(picked.size===4){toast('最多对比 4 项，请先移除一项');return;}
  else picked.add(id);
  updateTray();
  if($('compare').open&&comparison.manual){comparison.choosing=false;drawComparison();}
  if($('detail').open)toast((picked.has(id)?'已加入对比':'已取消对比')+' · '+picked.size+' / 4');
}

let comparison={manual:true,field:0,choosing:false};
function compareOpen(group=null,quick=false) {
  if($('detail').open)dismissDialog($('detail'));
  comparison={manual:!group,group,quick,field:0,choosing:false};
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
    <div class="mobileCompareHead">
      <button data-show="${s.id}">${html(s.name)} ${icon('right')}</button>
      ${copyButton(s)}
      ${comparison.manual?`<button class="removePick" data-pick="${s.id}" aria-label="移除${html(s.name)}">${icon('close')}</button>`:''}
    </div>
    <div class="mobileMeta">
      ${group&&i<2?`<b>${i?'备选':'首选'}</b>`:''}
      <span>${sourceMark(s.source)}${html(sourceLabel(s))}</span>
      ${comparison.field===6?'':loadTag(s.load,true)}
    </div>
    <div class="mobileValue">${value(s)}</div>
  </article>`).join('');
  $('compareCards').scrollTop=0;
  $('fieldIndex').textContent=(comparison.field+1)+' / '+fields.length;
}

function renderCandidates(query='',size=pageSize){
  const matches=withShortcuts(find(query),query,aliases,byId);
  const ordered=query.trim()?matches.items:
    [...new Set([...visible.slice(0,4),...[...saved,...recent].map(id=>byId.get(id)),...matches.items])];
  const options=ordered.filter(s=>!picked.has(s.id));
  const container=$('candidates');
  const more=options.length>size;
  const rows=options.slice(0,size).map(s=>`<button data-pick="${s.id}">
    ${badge(s)}<span>${html(s.name)}<small>${html(sourceLabel(s))} · ${s.slug}</small><span class="visuallyHidden">，加入对比</span></span>${icon('plus')}</button>`);
  container.innerHTML=rows.join('')||(options.length?'':'<p class="fine">没有更多匹配项，换个关键词试试。</p>');
  if(size===pageSize)container.scrollTop=0;
  if(more){
    const next=document.createElement('button');
    next.className='moreCandidates';
    next.textContent='再看 '+Math.min(pageSize,options.length-size)+' 项';
    next.onclick=()=>{
      renderCandidates(query,size+pageSize);
      action(container,'button:nth-child('+(size+1)+')')?.focus({preventScroll:true});
    };
    container.append(next);
  }
}
function compareOptions(matches=catalog) {
  const grouped=new Map();
  for(const item of matches){
    if(picked.has(item.id))continue;
    if(!grouped.has(item.source))grouped.set(item.source,[]);
    grouped.get(item.source).push(item);
  }
  const title=picked.size>=4?'已选满 4 项':!grouped.size?'没有匹配项':'添加对比项（'+picked.size+'/4）';
  return `<option value="">${title}</option>`+[...grouped].map(([key,items])=>
    `<optgroup label="${html(sources[key].label)}">${items.map(s=>`<option value="${s.id}">${html(s.name)} · ${s.slug}</option>`).join('')}</optgroup>`).join('');
}
function drawComparison() {
  const box=$('compare'),{group,items}=comparisonContent(),n=items.length;
  const fields=compareFields(group);
  const title=comparison.manual?'自由对比':group.title;
  const choosing=comparison.manual&&n<4&&(n<2||comparison.choosing);
  box.classList.toggle('choosing',choosing);
  const copyRow=(s,i)=>`<th scope="col">${comparisonHeading(s,i,!!group)}${copyButton(s)}</th>`;
  const info=group?`<details class="howChoose"><summary>${comparison.manual?group.title+' · ':''}怎么搭配与取舍</summary>
      <p><strong>搭配</strong> ${group.pair}</p><p><strong>避免重复</strong> ${group.avoid}</p><p><strong>原生即可</strong> ${group.native}</p></details>`:'';
  if(box.contains($('toast')))document.body.append($('toast'));
  box.innerHTML=`<div class="dialogBar"><h2 id="compareTitle">${title}</h2><span>${n} 项</span><button data-dismiss aria-label="关闭对比">${icon('close')}</button></div>
    <div class="compareIntro">
    <div class="compareControls">
      ${comparison.manual?`<div class="comparePicker">${n<4?`<label class="miniSearch">${icon('search')}<input id="compareQuery" type="search" placeholder="搜索候选技能" aria-label="搜索对比候选" autocomplete="off"></label>`:''}
        <label class="selectBox"><select id="addCompare" aria-label="添加对比项" ${n>=4?'disabled':''}>${phone.matches?'':compareOptions()}</select>${icon('down')}</label></div>
        ${n>=2&&n<4?`<button id="compareMore" class="phoneOnly">${icon(choosing?'left':'plus')}${choosing?'返回对比':'添加技能'}</button>`:''}
        ${n?'<button data-clear-picks>清空</button>':''}`:''}
      ${comparison.quick&&group.choices.length>n?`<button data-group-compare="${group.id}">展开全组 ${group.choices.length} 项${icon('right')}</button>`:''}
      <small>${group?'按场景推荐排序':'按选择顺序展示'} · 编辑判断，开销为定性估计</small>
    </div>
    ${info}</div>
    ${choosing?`<div class="phoneOnly" id="candidateTop">${n?items.map(s=>`<button data-pick="${s.id}" aria-label="移除${html(s.name)}">${html(s.name)}${icon('close')}</button>`).join(''):'点选 2 至 4 项，比较它们的用法'}</div>
      <div class="phoneOnly" id="candidates"></div>`:''}
    ${n<2?`<div class="cmpEmpty">${icon('columns')}<h3>${n?html(items[0].name)+' 已加入':'选择 2～4 项自由对比'}</h3><p>从上方添加，或在卡片上点「对比」。</p>
       <button class="primary" data-dismiss>继续浏览</button></div>`:
    `<div class="tableWrap" tabindex="0" role="region" aria-label="横向对比表">
      <table><thead><tr><th scope="col">对比维度</th>${items.map(copyRow).join('')}</tr></thead>
      <tbody>${fields.map(([name,value])=>`<tr><th scope="row">${name}</th>${items.map(s=>`<td>${value(s)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div><div id="compareCards"></div>
      <div id="fieldNav" class="phoneOnly" role="group" aria-label="切换对比维度">
        <button data-step="-1" aria-label="上一维度">${icon('left')}</button>
        <label class="selectBox fieldSelect"><select id="compareField" aria-label="对比维度">${fields.map(([name],i)=>`<option value="${i}" ${comparison.field===i?'selected':''}>${name}</option>`).join('')}</select>${icon('down')}</label>
        <span id="fieldIndex" aria-live="polite"></span>
        <button data-step="1" aria-label="下一维度">${icon('right')}</button>
      </div>`}
    ${n>=2&&n>=4?`<div class="tableScroll"><button data-scroll="-1" aria-label="上一列">${icon('left')}</button><span>横向滚动查看更多</span><button data-scroll="1" aria-label="下一列">${icon('right')}</button></div>`:''}`;
  const add=$('addCompare');
  const query=$('compareQuery');
  if(choosing&&phone.matches)renderCandidates();
  if($('compareMore'))$('compareMore').onclick=()=>{
    comparison.choosing=!choosing;
    drawComparison();
    const target=comparison.choosing?$('compareQuery'):$('compareMore');
    target?.focus({preventScroll:true});
  };
  if(query){
    query.oninput=()=>{
      if(phone.matches){renderCandidates(query.value);return;}
      add.innerHTML=compareOptions(find(query.value).items);
      if(query.value.trim()&&add.options.length>1)add.options[0].text='回车添加 '+add.options[1].text.split(' · ')[0];
    };
    query.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing||!query.value.trim())return;
      if(phone.matches){e.preventDefault();query.blur();return;}
      if(!add.options[1])return;
      e.preventDefault();togglePick(add.options[1].value);
      ($('compareQuery')||action(box,'[data-dismiss]')).focus({preventScroll:true});
    };
  }
  if(add)add.onchange=()=>{
    if(add.value)togglePick(add.value);
    ($('addCompare').disabled?action(box,'[data-dismiss]'):$('addCompare')).focus({preventScroll:true});
  };
  if(n>=2){
    renderCompactCompare(items,group,fields);
    $('compareField').onchange=()=>{comparison.field=Number($('compareField').value);renderCompactCompare(items,group,fields);};
    for(const step of all('#fieldNav [data-step]'))step.onclick=()=>{
      comparison.field=(comparison.field+Number(step.dataset.step)+fields.length)%fields.length;
      $('compareField').value=String(comparison.field);
      renderCompactCompare(items,group,fields);
    };
  }
}
$('compareBtn').onclick=()=>compareOpen();
