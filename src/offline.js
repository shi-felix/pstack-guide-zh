// Only installed on request from the hosted edition. The downloaded index.html needs no worker.
async function setupOffline() {
  const button=$('saveOffline'),status=$('offlineStatus');
  const scopeUrl=new URL('./',location.href);
  const workerUrl=new URL('sw.js',scopeUrl);
  const help='此浏览器无法保存网站副本。仍可使用单文件离线版。';
  const ready='已保存离线副本。在这个浏览器打开同一网址即可使用，清理站点数据后需重新保存。';
  if(!window.isSecureContext||!('serviceWorker' in navigator)){status.textContent=help;return;}
  const own=reg=>reg?.scope===scopeUrl.href&&[reg.active,reg.waiting,reg.installing].filter(Boolean).every(sw=>sw.scriptURL===workerUrl.href);
  function showStatus(reg) {
    if(!own(reg)){status.textContent=help;return;}
    const worker=reg.installing||reg.waiting||reg.active;
    const update=()=>{
      if(worker.state==='redundant'){
        status.textContent='本版未保存，请在网络恢复后重试。';
        button.hidden=false;button.disabled=false;
      }else if(worker.state==='activated'){
        status.textContent=ready;button.hidden=true;
      }else if(worker.state==='installed'&&reg.active){
        status.textContent='新版已下载，关闭本站的所有标签后重新打开即可更新。';
        button.hidden=true;
      }else{
        status.textContent='正在保存技能目录、页面和插画…';
        button.hidden=true;
      }
    };
    update();
    worker.addEventListener('statechange',update);
  }
  try{
    const existing=await navigator.serviceWorker.getRegistration(scopeUrl.href);
    if(existing?.scope===scopeUrl.href){showStatus(existing);return;}
    button.hidden=false;
    button.onclick=async()=>{
      button.disabled=true;
      try{
        const reg=await navigator.serviceWorker.register(workerUrl.href,{scope:scopeUrl.href,updateViaCache:'none'});
        showStatus(reg);
      }catch{
        status.textContent='保存失败，请检查网络及浏览器站点权限后重试。';
        button.disabled=false;
      }
    };
  }catch{status.textContent=help;}
}
setupOffline();
