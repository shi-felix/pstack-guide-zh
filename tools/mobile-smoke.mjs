// Touch interactions on the built app. Serve a simulated visual viewport separately from resizing the window.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {once} from 'node:events';
import {previewServer} from './preview.mjs';
import {catalog,sections} from '../src/guide.mjs';
import {pageSize} from '../src/library.mjs';

const engine=process.argv[2]||'chromium';
const pw=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core');
const browser=await pw[engine].launch({headless:true,channel:engine==='chromium'?process.env.CHROME_CHANNEL:undefined});
const server=previewServer('/atlas/');
server.listen(0,'127.0.0.1');
await once(server,'listening');
const url='http://127.0.0.1:'+server.address().port+'/atlas/';
const issues=[];
const visibleId=async p=>p.locator('#list .item').first().getAttribute('data-id');
const settle=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
async function phonePage(width=390,height=844){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:engine!=='firefox',hasTouch:true,
    locale:'zh-CN',reducedMotion:'reduce',colorScheme:'light'});
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>issues.push('runtime '+e));
  p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url))issues.push('external '+r.url());});
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.lastCopy=t;}}});
  });
  await p.goto(url);
  await p.locator('#list .open').first().waitFor();
  return p;
}
async function layout(p,step){
  const bad=await p.evaluate(()=>{
    const roots=[document.documentElement,...document.querySelectorAll('main,.topbar,.tools,.item,.itemFoot,.bar,.hero,#folders,#folderRail,#tray,.trayInner,dialog[open],dialog[open] .dialogBar,dialog[open] .actionBar,dialog[open] .compareControls,#compareCards,#candidates,#fieldNav,#facets,#mobileSelects,#facetTabs,#sectionMount,#folderForm,.sceneSearch')];
    return roots.map(el=>[el.id||el.className||el.tagName,el.clientWidth,el.scrollWidth])
      .filter(([,width,content])=>width&&content>width+2).slice(0,5);
  });
  assert.deepEqual(bad,[],step+' 应无横向溢出 '+JSON.stringify(bad));
}
async function hitTargets(p,step){
  // The title's extended hit region is checked by tapping the summary in the navigation test.
  const small=await p.evaluate(()=>{
    const surface=document.querySelector('dialog[open]')||document;
    const elements=surface.querySelectorAll('button:not(:disabled):not(.open),input[type=search],select');
    return [...elements].map(el=>{
      const box=el.getBoundingClientRect();
      return [el.id||el.getAttribute('aria-label')||el.textContent.slice(0,12),box.width,box.height,box.top];
    }).filter(([,w,h,y])=>w>0&&h>0&&y<innerHeight&&y>=0&&(w<43.9||h<43.9)).slice(0,5);
  });
  assert.deepEqual(small,[],step+' 触控目标过小 '+JSON.stringify(small));
}
async function navigation(){
  const p=await phonePage(),get=s=>p.locator(s).first(),tap=s=>get(s).tap();
  const scroll=async y=>{await p.evaluate(v=>window.scrollTo(0,v),y);await settle(p);};
  const y=()=>p.evaluate(()=>window.scrollY);
  await tap('#switchList');
  await tap('#nextPage');
  await scroll(1240);
  await get('#pinnedFilters').waitFor();
  const anchor=await y();
  await tap('#saved');
  await tap('#explore');
  await settle(p);
  assert(Math.abs(await y()-anchor)<4,'切回发现应恢复位置');
  assert.equal(await p.locator('#list .item').count(),2*pageSize);
  await tap('#searchNav');
  assert(await p.evaluate(()=>document.activeElement.id==='query'));
  await get('#query').fill('处理异议');
  assert.equal(await visibleId(p),'sales:handle-objection');
  await get('#query').press('Enter');
  assert(await get('#detail').isHidden(),'触屏搜索键应收起键盘并显示结果');
  await tap('#saved');await tap('#explore');
  assert.equal(await get('#query').inputValue(),'处理异议');
  await tap('#home');
  assert(Math.abs(await y()-anchor)<4,'退出搜索应恢复进入前的位置');
  await p.keyboard.press('Control+k');
  assert(await p.evaluate(()=>document.activeElement.id==='query'));
  await p.keyboard.press('Escape');await settle(p);
  assert(Math.abs(await y()-anchor)<4,'外接键盘退出搜索应恢复位置');
  await tap('#pinnedFilters');
  await tap('[data-section=sales]');
  await get('#order').selectOption('az');
  await tap('#filters [data-dismiss]');await settle(p);
  assert.equal(await get('#order').inputValue(),'smart');
  assert.equal(await p.locator('#list .item').count(),2*pageSize);
  await tap('#pinnedFilters');await tap('[data-section=sales]');
  await get('#order').selectOption('az');
  await tap('#applyFilters');
  await get('[data-remove=section]').waitFor();
  const expected=catalog.filter(s=>s.section==='sales').sort((a,b)=>a.slug.localeCompare(b.slug,'en'));
  assert.equal(await visibleId(p),expected[0].id);
  assert.equal(await p.locator('#list .item').count(),expected.length);
  await tap('#list [data-star]');await tap('#toast button');
  await get('#folderName').fill('出门拜访');
  await get('#shortcut').fill('会前看看');
  await tap('#organize .primary');
  await tap('#saved');
  await get('#folderChoice').selectOption('1');
  assert.equal(await get('#listingTitle').textContent(),'出门拜访');
  await tap('#list [data-copy]');
  assert((await p.evaluate(()=>window.lastCopy)).includes(expected[0].slug));
  await tap('#recent');
  assert.equal(await visibleId(p),expected[0].id);
  await tap('#saved');
  assert.equal(await get('#folderChoice').inputValue(),'1');
  await tap('#explore');
  assert.equal(await visibleId(p),expected[0].id);
  const paragraph=get('#list article p');
  await paragraph.scrollIntoViewIfNeeded();
  const area=await paragraph.boundingBox();
  await p.touchscreen.tap(area.x+area.width/2,area.y+area.height/2);
  assert.equal(await get('#dialogTitle').textContent(),expected[0].name);
  await tap('#detail [data-dismiss]');await settle(p);
  await tap('#explore');await scroll(0);await tap('#home');
  await tap('#searchNav');
  await get('#query').fill('会前看看');
  assert.equal(await visibleId(p),expected[0].id);
  await p.reload();
  assert.equal(await get('#query').inputValue(),'');
  assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('处理异议'));
  await p.context().close();
  console.log(engine,'底部搜索、标签与搜索返回、筛选暂存、收藏分组、复制与刷新通过');
}
async function keyboardAndSheet(){
  const p=await phonePage(),get=s=>p.locator(s).first(),tap=s=>get(s).tap();
  // Emulate the dimensions a software keyboard reports. No physical keyboard is launched.
  async function keyboard(height,top=0) {
    await p.evaluate(([h,t])=>{
      const vp=window.visualViewport;
      Object.defineProperty(vp,'height',{get:()=>h,configurable:true});
      Object.defineProperty(vp,'offsetTop',{get:()=>t,configurable:true});
      vp.dispatchEvent(new Event('resize'));
    },[height,top]);
    await settle(p);
  }
  const inside=async(s,low,high)=>{
    const box=await get(s).boundingBox();
    assert(box&&box.y>=low-2&&box.y+box.height<=high+2,s+' 超出可视区域 '+JSON.stringify(box));
  };
  await tap('#searchNav');await get('#query').fill('美化网页');
  await keyboard(456);
  await inside('#query',0,456);
  await inside('#list .open',0,456);
  assert(await get('nav').isHidden());
  await keyboard(844);await get('#query').blur();
  await tap('#list .open');await tap('#editNow');
  await keyboard(411,45);
  await inside('#task',45,456);
  await inside('#detail [data-copy]',45,456);
  await get('#task').fill('检查试点客户项目的菜单层级。');
  await tap('#detail [data-copy]');
  assert((await p.evaluate(()=>window.lastCopy)).endsWith('检查试点客户项目的菜单层级。'));
  await keyboard(844);
  await tap('#editNow');await tap('#editNow');
  assert.equal(await get('#task').inputValue(),'检查试点客户项目的菜单层级。');
  await tap('#detail [data-dismiss]');
  await settle(p);
  await tap('#home');
  if(engine==='chromium'){
    // Drag only the sheet header. Scrolling the content must never close it.
    const cdp=await p.context().newCDPSession(p);
    const drag=async(sel,dy)=>{
      const b=await get(sel).boundingBox();
      const x=Math.round(b.x+b.width*.48),y=Math.round(b.y+13);
      const send=(type,offset)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+offset}]});
      await send('touchStart',0);
      for(let i=1;i<=7;i++)await send('touchMove',Math.round(i*dy/7));
      await send('touchEnd',dy);await settle(p);
    };
    await tap('#openFacets');
    await drag('#filters .dialogBar',22);
    assert(await get('#filters').isVisible());
    await drag('#facets',150);
    assert(await get('#filters').isVisible());
    await drag('#filters .dialogBar',150);
    await get('#filters').waitFor({state:'hidden'});
    await cdp.detach();
  }
  await p.context().close();
  console.log(engine,'键盘可视区域模拟与草稿保持通过'+(engine==='chromium'?'，已复验触摸拖动和取消':''));
}
async function comparisonTest(){
  const p=await phonePage(375,667),get=s=>p.locator(s).first(),tap=s=>get(s).tap();
  await tap('#compareBtn');
  await hitTargets(p,'选择对比项');
  await get('#compareQuery').fill('nothing-matches-zz');
  assert.equal(await p.locator('#candidates [data-pick]').count(),0);
  for(const [index,id] of ['matt:tdd','pstack:tdd','addy:test-driven-development'].entries()){
    if(index===2)await tap('#compareMore');
    await get('#compareQuery').fill(id);
    await tap('#candidates [data-pick="'+id+'"]');
  }
  assert.equal(await p.locator('#compareCards article').count(),3);
  await hitTargets(p,'对比维度');
  const first=await get('.mobileValue').textContent();
  await tap('#fieldNav [data-step="-1"]');
  assert.equal(await get('#compareField').inputValue(),'11');
  await tap('#fieldNav [data-step="1"]');
  assert.equal(await get('.mobileValue').textContent(),first);
  for(let n=1;n<12;n++){
    await tap('#fieldNav [data-step="1"]');
    assert.equal(await get('#compareField').inputValue(),String(n));
    await layout(p,'维度'+n);
  }
  await tap('#compareCards .removePick');
  assert.equal(await p.locator('#compareCards article').count(),2);
  await tap('#compareCards [data-copy]');
  assert((await p.evaluate(()=>window.lastCopy)).includes('【我的任务】'));
  await p.context().close();
  console.log(engine,'点选候选、增减对比项、12 个维度双向切换和直接复制通过');
}
async function widths(){
  const p=await phonePage(),get=s=>p.locator(s).first(),tap=s=>get(s).tap();
  const sizes=[[320,568],[360,740],[375,667],[390,844],[393,852],[414,896],[430,932],[480,860],[568,320],[600,960],[720,920],[760,960],[667,375],[812,375],[844,390],[932,430]];
  for(const [w,h] of sizes){
    await p.setViewportSize({width:w,height:h});await settle(p);
    await layout(p,'首页 '+w);await hitTargets(p,'首页 '+w);
    const initial=await get('.item').boundingBox();
    assert(initial.y<=333,'首项位置 '+w+' '+initial.y);
    if(w>h){
      const firstCopy=await get('.item .copy').boundingBox();
      assert(firstCopy.y+firstCopy.height<=h,'横屏首项应可复制 '+w);
      const rail=await get('nav').boundingBox();
      assert(rail.height>rail.width&&rail.width>=44,'横屏单手导航 '+w);
    }
    await tap('#rows');
    await layout(p,'紧凑 '+w);await hitTargets(p,'紧凑 '+w);
    const compact=await get('.item').boundingBox();
    assert(compact.height<initial.height*.6,'紧凑列表应节省空间');
    await tap('#cards');
    if([320,390,430,568,760,844].includes(w)){
      await tap('#openFacets');
      assert.equal(await p.locator('#sectionMount button').count(),Object.keys(sections).length+1);
      for(const panel of ['section','category','source','load']){
        await tap('[data-panel="'+panel+'"]');
        await layout(p,'筛选 '+w+' '+panel);
        await hitTargets(p,'筛选 '+w+' '+panel);
      }
      await tap('#filters [data-dismiss]');await settle(p);
      await tap('#list .open');
      await layout(p,'详情 '+w);await hitTargets(p,'详情 '+w);
      await tap('#editNow');await layout(p,'编辑 '+w);await hitTargets(p,'编辑 '+w);
      await tap('#detail [data-dismiss]');await settle(p);
      await tap('nav [data-scenes]');
      await layout(p,'场景 '+w);await hitTargets(p,'场景 '+w);
      await tap('#scenes [data-dismiss]');
      await tap('#saved');await layout(p,'收藏 '+w);await hitTargets(p,'收藏 '+w);
      await tap('#explore');
    }
    await p.evaluate(()=>window.scrollTo(0,0));await settle(p);
  }
  await p.context().close();
  console.log(engine,sizes.length,'种触屏尺寸的首屏高度、紧凑密度、重点控件尺寸和布局通过');
}
async function phonePreview(){
  const p=await browser.newPage({viewport:{width:1200,height:820},reducedMotion:'reduce'});
  p.setDefaultTimeout(4000);
  await p.goto(url+'phone');
  const frame=p.frameLocator('iframe');
  await frame.locator('#rows').click();
  for(const [w,h] of [[320,568],[390,844],[430,932],[667,375]]){
    await p.locator('[data-size="'+w+','+h+'"]').click();
    await settle(p);
    const actual=await frame.locator('#list.rows').evaluate(el=>[el.ownerDocument.defaultView.innerWidth,el.ownerDocument.defaultView.innerHeight]);
    assert.deepEqual(actual,[w,h]);
    assert(await frame.locator('#searchNav').isVisible());
  }
  await frame.locator('#searchNav').click();
  await frame.locator('#query').fill('销售复盘');
  assert.equal(await frame.locator('#list article').first().getAttribute('data-id'),'sales:win-loss-review');
  await p.context().close();
  console.log(engine,'本机手机预览的 4 种尺寸、交互与状态保持通过');
}
const checks={navigation,keyboardAndSheet,comparisonTest,widths,phonePreview};
try{
  for(const [name,check] of Object.entries(checks))if(!process.argv[3]||process.argv[3]===name)await check();
  assert.deepEqual(issues,[]);
}finally{
  await browser.close();
  server.closeAllConnections();
  server.close();
}
