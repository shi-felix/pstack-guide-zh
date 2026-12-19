// Optional. The offline build has no dependencies. Point PLAYWRIGHT_CORE at an existing installation.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {catalog,featured,sources,additions,sections} from '../src/guide.mjs';
import {pageSize} from '../src/library.mjs';
import {groups} from '../src/scenes.mjs';
import {makePrompt,commands,sourceLinks} from '../src/invoke.mjs';

const require=createRequire(import.meta.url);
const pw=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const engine=process.argv[2]||'chromium';
const options={headless:true};
if(engine==='chromium'&&process.env.CHROME_CHANNEL)options.channel=process.env.CHROME_CHANNEL;
const browser=await pw[engine].launch(options);
const url=new URL('../index.html',import.meta.url).href;
const byId=new Map(catalog.map(s=>[s.id,s]));
const errors=[],external=[];
async function open(width,height,{storage=true,clipboard='record',touch=false}={}) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,locale:'zh-CN',reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',req=>{if(/^https?:/.test(req.url()))external.push(req.url());});
  await page.addInitScript(({clipboard,storage})=>{
    if(!storage)Object.defineProperty(window,'localStorage',{get(){throw new Error('storage disabled');}});
    if(clipboard==='real')return;
    // Record without touching the user's clipboard. Separately exercise denied clipboard access.
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
      if(clipboard==='deny')throw new Error('denied');
      window.copied=text;
    }}});
    if(clipboard==='deny')document.execCommand=()=>false;
  },{clipboard,storage});
  await page.goto(url);
  await page.locator('#list .open').first().waitFor();
  return page;
}
const count=page=>page.locator('#list article').count();
const first=page=>page.locator('#list article').first().getAttribute('data-id');
const copied=page=>page.evaluate(()=>window.copied);
const key=page=>page.keyboard.press('Escape');
async function noOverflow(page,label){
  const bad=await page.evaluate(()=>{
    const elems=[document.documentElement,...document.querySelectorAll('main,.item,.itemFoot,.tools,.topbar,dialog[open],dialog[open] .actionBar,dialog[open] .promptPanel,dialog[open] .detailBody,dialog[open] .compareControls,dialog[open] #compareCards,dialog[open] aside,dialog[open] .compareName')];
    return elems.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2)
      .map(el=>[el.id||el.className||el.tagName,el.scrollWidth,el.clientWidth]).slice(0,6);
  });
  assert.deepEqual(bad,[],label+' 有横向溢出 '+JSON.stringify(bad));
}
async function desktop() {
  const page=await open(1440,950);
  const el=q=>page.locator(q).first();
  const click=q=>el(q).click();
  const search=text=>el('#query').fill(text);
  assert.equal(await count(page),featured.length);
  assert.equal(await el('#query').getAttribute('placeholder'),'描述你的任务，或搜索技能名称');
  await page.keyboard.press('/');
  assert(await page.evaluate(()=>document.activeElement.id==='query'));
  await search('这个 Bug 很难复现');
  assert.equal(await first(page),'matt:diagnosing-bugs');
  await click('#useQuery');
  await click('#list [data-copy]');
  assert((await copied(page)).endsWith('这个 Bug 很难复现'));
  await search('一个 Bug 修了三次都没好');
  assert.equal(await first(page),'super:systematic-debugging');
  await el('#query').press('Enter');
  const item=byId.get('super:systematic-debugging');
  assert.equal(await el('#preview').inputValue(),makePrompt(item,sources.super,byId));
  const task='订单提交后刷新会重复扣款 <img src=x> 。。。 \n& echo done';
  await el('#task').fill(task);
  await click('#detail [data-mode=full]');
  const text=makePrompt(item,sources.super,byId,task,true);
  assert.equal(await el('#preview').inputValue(),text);
  await el('#preview').fill(text+'\n只读分析。');
  await el('#preview').press('Control+Enter');
  await page.waitForFunction(()=>window.copied?.endsWith('只读分析。'));
  assert.equal(await copied(page),text+'\n只读分析。');
  await click('#detail [data-mode=short]');
  assert.equal(await el('#preview').inputValue(),makePrompt(item,sources.super,byId,task));
  await click('#detail [data-mode=full]');
  assert.equal(await el('#preview').inputValue(),text+'\n只读分析。');
  await click('#restore');
  assert.equal(await el('#preview').inputValue(),text);
  await click('#detail .cmdDrawer>summary');
  for(const part of ['native','temporary']){
    await click('[data-command='+part+']');
    assert.equal(await copied(page),commands(item,sources.super)[part]);
  }
  await click('#detail [data-star]');
  await click('#detail .alternativeList [data-related]');
  assert.notEqual(await el('#dialogTitle').textContent(),item.name);
  await click('[data-back]');
  assert.equal(await el('#preview').inputValue(),text);
  await key(page);
  await click('#list [data-copy]');
  assert.equal(await copied(page),text);
  await search('这个 bug 修好了又报错，先查原因');
  await click('#useQuery');
  await click('#list [data-copy]');
  assert((await copied(page)).endsWith('这个 bug 修好了又报错，先查原因'));
  assert(!(await copied(page)).includes('重复扣款'));
  await click('#useQuery');
  await click('#list [data-copy]');
  assert.equal(await copied(page),text,'取消带入后应保留原有任务草稿');
  await search('一个 Bug 修了三次都没好');
  await click('[data-quick-compare]');
  assert.equal(await page.locator('#compare thead th').count(),4);
  await click('#compare th [data-show]');
  assert.equal(await el('#dialogTitle').textContent(),item.name);
  await key(page);
  await click('#compare [data-group-compare]');
  assert.equal(await page.locator('#compare thead th').count(),groups.find(g=>g.id==='debug').choices.length+1);
  await click('#compare [data-scroll="1"]');
  await page.waitForFunction(()=>document.querySelector('.tableWrap').scrollLeft>0);
  await key(page);
  await click('#saved');
  assert.equal(await count(page),1);
  await click('#recent');
  assert.equal(await first(page),item.id);
  await click('#theme');
  await click('#rows');
  const storage=await page.evaluate(()=>JSON.stringify(localStorage));
  assert(!storage.includes('扣款')&&!storage.includes('只读分析'));
  await page.reload();
  assert.equal(await el('html').getAttribute('data-theme'),'dark');
  assert(await el('#list.rows').isVisible());
  await click('#saved');
  assert.equal(await first(page),item.id);
  await click('#list .open');
  assert.equal(await el('#task').inputValue(),'');
  await key(page);
  await page.evaluate(()=>{
    localStorage.setItem('pstack.zh.v1.saved','["tdd","unknown","tdd","matt:tdd"]');
    localStorage.setItem('pstack.zh.v1.recent','["how","sharpen"]');
  });
  await page.reload();
  await click('#saved');
  assert.equal(await count(page),2);
  await click('#recent');
  assert.equal(await first(page),'pstack:how');
  await click('#home');
  await click('#switchList');
  assert.equal(await count(page),pageSize);
  await click('#nextPage');
  assert.equal(await count(page),pageSize*2);
  await click('#showAll');
  assert.equal(await count(page),catalog.length);
  assert.equal(await page.locator('#sections [data-section]').count(),Object.keys(sections).length+1);
  await click('#openFacets');
  await click('[data-facet="source"][data-value="matt"]');
  await click('[data-facet="source"][data-value="super"]');
  await click('#applyFilters');
  await page.waitForFunction(()=>document.querySelectorAll('[data-remove="source"]').length===2);
  await click('#nextPage');
  assert.equal(await count(page),catalog.filter(x=>['matt','super'].includes(x.source)).length);
  await click('#openFacets');
  await click('[data-facet="category"][data-value="debug"]');
  await click('#applyFilters');
  await page.waitForFunction(()=>document.querySelector('[data-remove="category"]'));
  const filtered=await page.locator('#list article').evaluateAll(els=>els.map(el=>el.dataset.id));
  assert(filtered.includes('matt:diagnosing-bugs')&&filtered.includes('super:systematic-debugging'));
  await click('#openFacets');
  await click('[data-facet="load"][data-value="env"]');
  await click('#applyFilters');
  await page.waitForFunction(()=>document.querySelector('[data-remove="load"]'));
  assert.equal(await first(page),'matt:diagnosing-bugs');
  await click('[data-remove="all"]');
  await click('#openFacets');
  await el('#type').selectOption('playbook');
  await click('#applyFilters');
  await page.waitForFunction(()=>document.querySelector('[data-remove="type"]'));
  assert.equal(await count(page),22);
  await el('#order').selectOption('az');
  assert.equal(await first(page),'pstack:authoring-a-skill');
  await click('#list .open');
  assert.equal(await page.locator('#detail [data-command]').count(),0);
  assert(!(await el('#preview').inputValue()).includes('npx '));
  await key(page);
  await click('#home');
  await search('xxyyqq98765');
  assert(await el('#empty').isVisible());
  await click('#empty [data-home]');
  await click('#showAll');
  assert.equal(await count(page),catalog.length);
  await click('#newTab');
  await click('#nextPage');
  assert.equal(await count(page),additions.length);
  await click('#topics [data-scenes]');
  assert.equal(await page.locator('#sceneList button').count(),groups.length);
  await click('[data-scene="tdd"]');
  assert.equal(await count(page),5);
  for(let i=0;i<5;i++)await page.locator('#list [data-pick]').nth(i).click();
  assert.equal(await el('#compareCount').textContent(),'4');
  assert.match(await el('#toast').textContent(),/最多/);
  await click('#tray [data-compare]');
  assert.equal(await page.locator('#compare thead [data-show]').count(),4);
  await click('#compare thead [data-pick]');
  assert.equal(await page.locator('#compare thead [data-show]').count(),3);
  await el('#addCompare').selectOption('super:test-driven-development');
  assert(await el('#addCompare').isDisabled());
  await click('#compare [data-clear-picks]');
  assert(await el('.cmpEmpty').isVisible());
  await el('#addCompare').selectOption('matt:tdd');
  await el('#addCompare').selectOption('addy:code-simplification');
  assert.equal(await page.locator('#compare thead [data-show]').count(),2);
  await click('#compare thead [data-copy]');
  assert.match(await copied(page),/mattpocock\/skills/);
  await key(page);
  await click('#tray [data-clear-picks]');
  await click('#home');
  await click('#cards');
  await page.evaluate(()=>window.scrollTo(0,720));
  await page.locator('#quick').waitFor({state:'visible'});
  await el('#quick').fill('怎么部署');
  assert.equal(await first(page),'addy:shipping-and-launch');
  await click('#home');
  await click('#help');
  assert.equal(await page.locator('#sourceGuide a').count(),Object.keys(sources).length);
  await key(page);
  await page.context().close();
  console.log(engine,'桌面搜索、复制、草稿、收藏迁移、组合筛选、场景和自由对比通过');
}

async function mobile() {
  const page=await open(390,844,{clipboard:'deny',storage:false,touch:true});
  const el=q=>page.locator(q).first();
  const tap=q=>el(q).tap();
  await tap('#topics [data-topic="修复 Bug"]');
  await tap('#list [data-star]');
  assert.match(await el('#toast').textContent(),/仅本页/);
  await tap('#list .open');
  await tap('#editNow');
  assert(await page.evaluate(()=>document.activeElement.id==='task'));
  await tap('[data-insert-query]');
  assert.equal(await el('#task').inputValue(),'修复 Bug');
  await tap('#detail .promptPanel [data-example]');
  assert.equal(await el('#task').inputValue(),byId.get('super:systematic-debugging').prompt);
  await tap('#detail [data-copy]');
  assert(await el('#fallback').isVisible());
  assert.equal(await el('#manual').inputValue(),await el('#preview').inputValue());
  assert(await el('#manual').evaluate(t=>t.selectionStart===0&&t.selectionEnd===t.value.length));
  await tap('#fallback [data-dismiss]');
  await tap('#detail [data-dismiss]');
  await tap('[data-quick-compare]');
  assert.equal(await page.locator('#compareCards article').count(),3);
  await el('#compareField').selectOption('6');
  assert.match(await el('#compareCards .mobileValue').textContent(),/加载/);
  await tap('#compareCards [data-copy]');
  assert(await el('#fallback').isVisible());
  await tap('#fallback [data-dismiss]');
  await tap('#compare [data-dismiss]');
  await tap('#home');
  await tap('#openFacets');
  await tap('[data-panel="source"]');
  await tap('[data-facet="source"][data-value="pstack"]');
  await tap('[data-panel="category"]');
  await tap('[data-facet="category"][data-value="principle"]');
  await tap('#applyFilters');
  await page.waitForFunction(()=>document.querySelector('[data-remove="category"]'));
  assert.equal(await count(page),24);
  await tap('#rows');
  await noOverflow(page,'手机列表');
  await tap('#recent');
  assert.equal(await count(page),0,'复制失败不能写入最近记录');
  await page.context().close();
  console.log(engine,'触屏、手动复制、禁用存储、切换对比维度和移动筛选通过');
}
async function sizes() {
  const page=await open(1280,800);
  const click=s=>page.locator(s).first().click();
  await click('#switchList');
  await click('#showAll');
  for(const [width,height] of [[320,640],[360,780],[390,844],[430,932],[650,850],[720,920],[768,1024],[844,390],[930,990],[968,690],[1121,750],[1251,825],[1366,768],[1440,1024]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await noOverflow(page,'卡片 '+width);
    await click('#rows');
    await noOverflow(page,'列表 '+width);
    await click('#cards');
    await click('#list .open');
    await noOverflow(page,'详情 '+width);
    await key(page);
    await click('#compareBtn');
    for(const id of ['pstack:tdd','matt:tdd','super:test-driven-development','addy:test-driven-development']){
      if(width<=760){
        if(await page.locator('#compareMore').isVisible())await click('#compareMore');
        await page.locator('#compareQuery').fill(id);
        await click('#candidates [data-pick="'+id+'"]');
      }else await page.locator('#addCompare').selectOption(id);
    }
    assert.equal(await page.locator('#compareCards article').count(),4);
    await noOverflow(page,'对比 '+width);
    const body=page.locator(width<=760?'#compareCards':'.tableWrap');
    assert((await body.boundingBox()).height>130,'对比空间不足 '+width);
    await click('#compare [data-clear-picks]');
    await key(page);
  }
  await page.context().close();
  console.log(engine,'14 种视口的卡片、列表、详情、四项对比无页面横向溢出');
}
async function discovery(){
  const page=await open(1366,820);
  const el=s=>page.locator(s).first();
  const click=s=>el(s).click();
  await page.keyboard.press('Control+k');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'query');
  await el('#query').fill('gill-me');
  await click('#empty [data-topic]');
  assert.equal(await first(page),'matt:grill-me');
  await el('#query').fill('TDD');
  await el('#query').press('ArrowDown');
  await el('#query').press('ArrowDown');
  await page.keyboard.press('Enter');
  assert.equal(await el('#dialogTitle').textContent(),byId.get('matt:tdd').name);
  await key(page);
  await click('#home');
  await click('[data-section=sales]');
  assert.equal(await count(page),catalog.filter(s=>s.section==='sales').length);
  await click('#openFacets');
  await click('[data-facet=category][data-value=writing]');
  await key(page);
  await click('#openFacets');
  assert.equal(await el('[data-facet=category][data-value=writing]').getAttribute('aria-pressed'),'false');
  await key(page);
  await click('#home');
  await click('#openRepos');
  await el('#repoQuery').fill('vercel');
  assert.equal(await page.locator('#repos button:visible').count(),1);
  await click('#repos button:visible');
  await click('#applyFilters');
  await el('[data-remove=source]').waitFor();
  assert.equal(await count(page),catalog.filter(s=>s.source==='vercel').length);
  await click('nav [data-scenes]');
  await el('#sceneSection').selectOption('office');
  await el('#sceneQuery').fill('知识库');
  assert.equal(await page.locator('#sceneList button').count(),1);
  await el('#sceneQuery').press('Enter');
  assert.equal(await first(page),'obsidian:obsidian-markdown');
  await click('#compareBtn');
  for(const q of ['销售复盘','拜访客户']){
    await el('#compareQuery').fill(q);
    await el('#compareQuery').press('Enter');
  }
  const compared=await page.locator('#compare thead [data-show]').evaluateAll(buttons=>buttons.map(b=>b.dataset.show));
  assert.deepEqual(compared,['sales:win-loss-review','sales:call-prep']);
  await page.context().close();
  console.log(engine,'按键浏览、拼写建议、筛选取消、来源检索、场景分类和对比搜索通过');
}
async function favorites(){
  const page=await open(1280,830);
  const el=s=>page.locator(s).first();
  const click=s=>el(s).click();
  const submit=async name=>{await el('#folderName').fill(name);await el('#folderName').press('Enter');};
  await el('#query').fill('客户说太贵了');
  await click('#list .open');
  await el('#task').fill('私密草稿不应导出');
  await click('#detail [data-organize]');
  await el('#shortcut').fill('练习报价');
  await submit('客户沟通');
  await click('#detail [data-copy]');
  await key(page);
  await click('#saved');
  await click('#folders [data-folder="1"]');
  assert.equal(await first(page),'sales:handle-objection');
  await click('#list .fileIn');
  assert(await el('.folderChecks input').isChecked());
  await submit('客户沟通');
  assert.match(await el('#folderError').textContent(),/已经使用/);
  await submit('周会');
  await click('#list [data-star]');
  assert.equal(await count(page),0);
  await click('#toast button');
  assert.equal(await count(page),1);
  await click('#folders [data-folder="2"]');
  assert.equal(await count(page),1);
  await click('#editFolder');
  await submit('<img src=x> 例会');
  assert.equal(await page.locator('#folders img').count(),0);
  await click('#backup');
  const [download]=await Promise.all([page.waitForEvent('download'),click('#download')]);
  const stream=await download.createReadStream();
  const pieces=[];
  for await(const chunk of stream)pieces.push(chunk);
  const buffer=Buffer.concat(pieces);
  const content=buffer.toString('utf8');
  const snapshot=JSON.parse(content);
  assert.deepEqual(snapshot.saved,['sales:handle-objection']);
  assert.equal(snapshot.aliases['sales:handle-objection'],'练习报价');
  assert.equal(snapshot.folders.length,2);
  assert(!content.includes('太贵')&&!content.includes('私密草稿')&&!content.includes('frequency'));
  await key(page);
  await click('#editFolder');await click('#deleteFolder');await click('#organize .danger');
  assert.equal(await first(page),'sales:handle-objection');
  await click('#home');
  await el('#order').selectOption('frequent');
  assert.equal(await first(page),'sales:handle-objection');
  await click('#recent');await click('#clearRecent');await click('#organize .danger');
  assert.equal(await count(page),0);
  await page.reload();await click('#saved');
  assert.equal(await first(page),'sales:handle-objection');
  await page.context().close();
  const target=await open(360,780,{touch:true});
  await target.locator('#saved').tap();await target.locator('#backup').tap();
  const upload=buf=>target.locator('#backupFile').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:buf});
  await upload(Buffer.from('{"bad":true}'));
  await target.waitForFunction(()=>document.querySelector('#importStatus').textContent.includes('无法'));
  assert(await target.locator('#merge').isHidden());
  await upload(buffer);
  await target.locator('#merge').waitFor();
  assert.equal(await count(target),0,'导入预览不能改变已有收藏');
  await target.locator('#merge').tap();
  await key(target);await target.reload();
  await target.locator('#query').fill('练习报价');
  assert.equal(await first(target),'sales:handle-objection');
  assert.match(await target.locator('#list .item').first().textContent(),/快捷词.*练习报价/);
  await target.locator('#saved').tap();
  assert.equal(await first(target),'sales:handle-objection');
  assert.equal(await target.locator('#folders [data-folder]').count(),3);
  assert.equal(await target.locator('#folders img').count(),0);
  await noOverflow(target,'导入收藏');
  await target.context().close();
  console.log(engine,'多收藏夹、撤销、改名、导出、跨浏览器上下文导入、隐私与清除记录通过');
}
async function fullCatalog(){
  const page=await open(1240,824);
  await page.locator('#switchList').click();
  await page.locator('#showAll').click();
  const failures=await page.evaluate(async({entries,scenes})=>{
    const one=s=>document.querySelector(s);
    const problems=[];
    const close=async selector=>{
      const box=one(selector);
      const closed=new Promise(resolve=>box.addEventListener('close',resolve,{once:true}));
      box.querySelector('[data-dismiss]').click();
      await closed;
    };
    for(const {id,name,link,short,full,task,cmd} of entries){
      one('#list [data-show="'+id+'"]').click();
      if(!one('#detail').open||one('#dialogTitle').textContent!==name)problems.push(id+' 标题');
      if(![...document.querySelectorAll('#detail a')].some(a=>a.href===link))problems.push(id+' 来源');
      if(/undefined|\[object Object\]/.test(one('#detail').innerText))problems.push(id+' 详情');
      if(one('#preview').value!==short)problems.push(id+' 精简版');
      one('[data-mode=full]').click();
      if(one('#preview').value!==full)problems.push(id+' 完整版');
      one('#detail .promptPanel [data-example]').click();
      if(one('#task').value!==task||!one('#preview').value.endsWith(task.trim()))problems.push(id+' 示例');
      const commands=[...document.querySelectorAll('#detail .commandRow code')].map(el=>el.textContent);
      if(JSON.stringify(commands)!==JSON.stringify(cmd))problems.push(id+' 命令');
      for(const el of document.querySelectorAll('#detail,#detail .actionBar,#detail .detailBody,#detail .promptPanel,#detail .facts')){
        if(el.scrollWidth>el.clientWidth+2)problems.push(id+' 溢出 '+el.className);
      }
      one('#resetDraft').click();
      if(one('#preview').value!==short||one('#task').value!=='')problems.push(id+' 重置');
      await close('#detail');
    }
    for(const {id,choices} of scenes){
      one('nav [data-scenes]').click();
      one('#sceneList [data-scene="'+id+'"]').click();
      const actual=[...document.querySelectorAll('#list article')].map(node=>node.dataset.id);
      if(actual.join()!==choices.map(c=>c.id).join())problems.push(id+' 排序');
      one('#recommendation [data-group-compare]').click();
      if(document.querySelectorAll('#compare thead th').length!==choices.length+1)problems.push(id+' 列');
      if(document.querySelectorAll('#compare tbody tr').length!==12)problems.push(id+' 对比维度');
      if([...document.querySelectorAll('#compare tbody td')].some(td=>!td.innerText.trim()||td.innerText.includes('undefined')))problems.push(id+' 值');
      await close('#compare');
    }
    return problems;
  },{scenes:groups,entries:catalog.map(s=>({id:s.id,name:s.name,link:sourceLinks(s,sources[s.source]).file,
    short:makePrompt(s,sources[s.source],byId),full:makePrompt(s,sources[s.source],byId,'',true),
    task:s.prompt,cmd:Object.values(commands(s,sources[s.source]))}))});
  assert.deepEqual(failures,[]);
  await page.context().close();
  console.log(engine,catalog.length,'项详情、来源与指令及',groups.length,'个场景的完整对比均通过');
}
try{
  await discovery();
  await favorites();
  if(!process.argv.includes('--new-only')){
    await desktop();
    await mobile();
    await sizes();
  }
  if(process.argv.includes('--catalog'))await fullCatalog();
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[],'离线页面不应主动请求外部资源');
}finally{await browser.close();}
