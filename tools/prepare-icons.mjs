// Optional when the vector brand changes. Building the app uses the tracked PNGs.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core');
const svg=readFileSync(new URL('../src/art.svg',import.meta.url),'utf8');
const browser=await chromium.launch({headless:true,channel:process.env.CHROME_CHANNEL});
try{
  for(const size of [192,512]){
    const page=await browser.newPage({viewport:{width:size,height:size}});
    await page.setContent('<style>body{margin:0;height:100vh;display:grid;place-items:center;color:#0b745b;background:#e7f5ea}svg{width:82%}</style>'+svg);
    await page.screenshot({path:fileURLToPath(new URL('../src/assets/icon-'+size+'.png',import.meta.url))});
    await page.close();
  }
}finally{await browser.close();}
