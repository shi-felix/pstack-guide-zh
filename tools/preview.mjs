// Loopback-only. The size switcher is a development tool and stays out of the deployed build.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',
  webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png',txt:'text/plain; charset=utf-8'};
const released=/^(?:(?:app|catalog|style|day|night|icon-192|icon-512)-[a-f0-9]{12}\.(?:js|css|webp|png)|index\.html|sw\.js|manifest\.webmanifest|NOTICE-pstack\.txt)$/;
export function previewServer(prefix='/'){
  return createServer(async(req,res)=>{
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return;}
    const path=req.url.split('?')[0];
    const name=path.slice(prefix.length)||'index.html';
    const phone=path===prefix+'phone';
    if(!path.startsWith(prefix)||(!phone&&!released.test(name))){res.writeHead(404).end();return;}
    try{
      const content=await readFile(new URL(phone?'phone-preview.html':'../_site/'+name,import.meta.url));
      const immutable=name.includes('-')&&!name.endsWith('.txt');
      res.writeHead(200,{'Content-Type':phone?types.html:types[name.split('.').pop()],'X-Content-Type-Options':'nosniff',
        'Cache-Control':immutable?'public, max-age=31536000, immutable':'no-cache','Content-Length':content.length});
      res.end(req.method==='HEAD'?undefined:content);
    }catch(err){res.writeHead(err.code==='ENOENT'?404:500).end();}
  });
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  await readFile(new URL('../_site/index.html',import.meta.url));
  const port=Number(process.argv[2]||4178);
  previewServer().listen(port,'127.0.0.1',()=>console.log('Skill Atlas · http://127.0.0.1:'+port+'/'));
}
