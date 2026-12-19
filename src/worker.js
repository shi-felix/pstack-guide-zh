'use strict';
// The build supplies a fixed, same-directory allowlist. No queries, external requests or user data are cached.
const release=/*RELEASE*/{files:[],version:''};
const root=self.registration.scope;
const prefix='skill-atlas:'+root+':';
const version=prefix+release.version;
const address=path=>new URL(path,root).href;
const page=address('index.html');
const urls=release.files.map(address);
const resources=new Set(urls);

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    const requests=urls.map(url=>new Request(url,{cache:'reload',credentials:'omit',redirect:'error'}));
    await cache.addAll(requests);
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    url.search='';url.hash='';
    if(url.href!==root&&url.href!==page)return;
    event.respondWith((async()=>{
      // Fresh HTML discovers new content-addressed assets. An offline reload uses a complete installed version.
      try{
        const response=await fetch(req);
        if(response.ok)return response;
        return await caches.match(page,{cacheName:version})||response;
      }catch(err){
        const cached=await caches.match(page,{cacheName:version});
        if(cached)return cached;
        throw err;
      }
    })());
  }else if(resources.has(req.url)){
    event.respondWith(caches.match(req,{cacheName:version}).then(response=>response||fetch(req)));
  }
});
