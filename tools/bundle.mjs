import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';

const bytes=file=>readFileSync(new URL('../'+file,import.meta.url));
const read=file=>bytes(file).toString('utf8').replace(/\r\n/g,'\n');
const digest=content=>createHash('sha256').update(content).digest('hex').slice(0,12);
const json=v=>JSON.stringify(v).replace(/</g,'\\u003c');

export function bundle(guide) {
  const data='const guideData='+json(guide)+';';
  const scripts=['search.mjs','invoke.mjs','library.mjs','app.js','directory.js','personal.js','compare.js','detail.js','mobile.js','events.js'];
  const logic=scripts.map(path=>read('src/'+path).replace(/^export /gm,'').trimEnd()).join('\n\n');
  const art=read('src/art.svg').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
  const styles=['style.css','dialogs.css','responsive.css','mobile.css'].map(path=>read('src/'+path)).join('\n');
  const template=read('src/template.html')
    .replace('<!--ART-->',()=>art)
    .replace('<!--ICON-->',()=>encodeURIComponent(art.replace('currentColor','#0b745b')));
  const images=['day','night'].map(mode=>bytes('src/assets/'+mode+'.webp'));
  const style=(day,night)=>styles.replace('/*DAY*/',day).replace('/*NIGHT*/',night);
  const page=template.replace('<!--INSTALL-->\n','').replace('    <!--OFFLINE-->\n','')
    .replace('/*STYLE*/',()=>style(...images.map(img=>'data:image/webp;base64,'+img.toString('base64'))))
    .replace('/*DATA*/',()=>data)
    .replace('/*LOGIC*/',()=>logic);
  for(const [,code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(code);

  // Cache the catalogue independently, so a text edit leaves the UI and both illustrations untouched.
  const site=new Map();
  function asset(name,ext,content) {
    const filename=name+'-'+digest(content)+'.'+ext;
    site.set(filename,content);
    return filename;
  }
  const css=asset('style','css',style(asset('day','webp',images[0]),asset('night','webp',images[1])));
  const catalogue=asset('catalog','js',data);
  const app="'use strict';\n"+logic+'\n\n'+read('src/offline.js');
  new Script(data+'\n'+app);
  const js=asset('app','js',app);
  const icons=[192,512].map(n=>({src:asset('icon-'+n,'png',bytes('src/assets/icon-'+n+'.png')),
    sizes:n+'x'+n,type:'image/png',purpose:'any maskable'}));
  const manifest={name:'Skill Atlas · 中文技能库',short_name:'Skill Atlas',lang:'zh-CN',id:'./',scope:'./',start_url:'./',
    display:'standalone',background_color:'#f8f9f7',theme_color:'#0b745b',icons};
  site.set('manifest.webmanifest',JSON.stringify(manifest,null,2)+'\n');
  site.set('NOTICE-pstack.txt',read('NOTICE-pstack.txt'));
  const hosted=template
    .replace('<!--INSTALL-->',`<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="${icons[0].src}">`)
    .replace('<!--OFFLINE-->','<p class="fine" id="offlineStatus" role="status">将本站的技能、插画和页面保存在当前浏览器，断网时也能使用。</p><button id="saveOffline" class="choice" hidden>保存离线副本</button>')
    .replace('<style>/*STYLE*/</style>',`<link rel="stylesheet" href="${css}">`)
    .replace(/<script>\s*'use strict';\s*\/\*DATA\*\/\s*\/\*LOGIC\*\/\s*<\/script>/,
      `<script defer src="${catalogue}"></script>\n<script defer src="${js}"></script>`);
  assert(hosted.includes(catalogue)&&hosted.includes(js)&&!hosted.includes('/*STYLE*/'),'站点模板缺少脚本或样式');
  site.set('index.html',hosted);
  const workerTemplate=read('src/worker.js');
  const version=digest(workerTemplate+[...site].map(([name,file])=>name+digest(file)).join(''));
  const release={version,files:[...site.keys()]};
  const worker=workerTemplate.replace("/*RELEASE*/{files:[],version:''}",()=>json(release));
  assert(worker.includes(version),'离线缓存缺少版本号');
  new Script(worker);
  site.set('sw.js',worker);
  return {page,site,version};
}
