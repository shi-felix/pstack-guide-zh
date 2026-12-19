// Optional repeatable DOM measurement. Both pages get the same task data, input and viewport.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const current=new URL('../index.html',import.meta.url);
const baseline=process.argv[2]?pathToFileURL(resolve(process.argv[2])):current;
const read=file=>readFileSync(file,'utf8');
const data=file=>JSON.parse(read(file).match(/const guideData=(.+?);\r?\n/)[1]);
const earlier=data(baseline),latest=data(current);
const byId=new Map(latest.catalog.map(row=>[row.id,row]));
const rows=earlier.catalog.map(s=>({...s,section:byId.get(s.id)?.section}));
const shared={...latest,...earlier,catalog:rows,additions:[]};
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL});
try{
  console.log('Chromium',browser.version(),'1440×900, 3 warm-ups + 15 samples, milliseconds');
  for(const scale of [1,10]){
    const catalog=Array.from({length:scale},(_,i)=>i?rows.map(s=>({...s,id:s.id+'-'+i,slug:s.slug+'-'+i})):rows).flat();
    const json=JSON.stringify({...shared,catalog}).replace(/</g,'\\u003c');
    for(const [label,file] of baseline.href===current.href?[['current',current]]:[['before',baseline],['after',current]]){
      const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN',reducedMotion:'reduce'});
      await page.route(file.href,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:read(file).replace(/const guideData=.+?;\r?\n/,()=>`const guideData=${json};\n`)}));
      await page.goto(file.href);
      await page.locator('#list .open').first().waitFor({timeout:4000});
      const mark=await page.evaluate(()=>{
        const el=s=>document.querySelector(s);
        const layout=()=>el('#list').getBoundingClientRect().height;
        const timings=[];
        for(let i=0;i<18;i++){
          el('#home').click();
          layout();
          const start=performance.now();
          el('#switchList').click();
          layout();
          if(i>=3)timings.push(performance.now()-start);
        }
        timings.sort((a,b)=>a-b);
        return {total:visible.length,rendered:el('#list').childElementCount,median:timings[7],p90:timings[13]};
      });
      assert.equal(mark.total,catalog.length);
      console.log(label,catalog.length,'items, rendered',mark.rendered,'median',mark.median.toFixed(1),'p90',mark.p90.toFixed(1));
      await page.close();
    }
  }
} finally{await browser.close();}
