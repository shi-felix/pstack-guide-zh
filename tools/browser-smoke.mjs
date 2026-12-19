// Optional. The offline build has no dependencies. Point PLAYWRIGHT_CORE at an existing installation.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {catalog,featured,sources} from '../src/guide.mjs';
import {groups} from '../src/scenes.mjs';
import {makePrompt,commands} from '../src/invoke.mjs';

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
  assert.equal(await el('#query').getAttribute('placeholder'),'你现在想做什么？');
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
  assert.equal(await count(page),catalog.length);
  await click('[data-facet="source"][data-value="matt"]');
  await click('[data-facet="source"][data-value="super"]');
  assert.equal(await count(page),catalog.filter(x=>['matt','super'].includes(x.source)).length);
  await el('#category').selectOption('debug');
  const filtered=await page.locator('#list article').evaluateAll(els=>els.map(el=>el.dataset.id));
  assert(filtered.includes('matt:diagnosing-bugs')&&filtered.includes('super:systematic-debugging'));
  await click('[data-facet="load"][data-value="env"]');
  assert.equal(await first(page),'matt:diagnosing-bugs');
  await click('[data-remove="all"]');
  await el('#type').selectOption('playbook');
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
  assert.equal(await count(page),catalog.length);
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
  assert.equal(await page.locator('#sourceGuide a').count(),6);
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
  await tap('[data-facet="source"][data-value="pstack"]');
  await tap('[data-facet="category"][data-value="principle"]');
  await tap('#applyFilters');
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
      await page.locator('#addCompare').selectOption(id);
    }
    await noOverflow(page,'对比 '+width);
    const body=page.locator(width<=760?'#compareCards':'.tableWrap');
    assert((await body.boundingBox()).height>130,'对比空间不足 '+width);
    await click('#compare [data-clear-picks]');
    await key(page);
  }
  await page.context().close();
  console.log(engine,'14 种视口的卡片、列表、详情、四项对比无页面横向溢出');
}
try{
  await desktop();
  await mobile();
  await sizes();
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[],'离线页面不应主动请求外部资源');
}finally{await browser.close();}
