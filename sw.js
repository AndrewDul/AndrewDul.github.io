// Only files belonging to this portfolio can be served offline.
const prefix='rove-pages-',cacheName=prefix+'2a8e015c4e08';
const scope=new URL(self.registration.scope);
const resources=["index.html","performance.html","projects/nexa.html","projects/taskify.html","projects/warehouse-barcode-studio.html","projects/kernel.html","projects/koffeecraft.html","projects/beyond-earth.html","projects/color-clash.html","projects/save-the-man.html","library.js?v=58d45a82d64f","assets/rove.js?v=2c274058524e"];
const optional=["assets/i18n/pl.json?v=456989f0a97b","assets/i18n/fr.json?v=a71cbec1b8c5","assets/i18n/es.json?v=8bbd83bdbbe1","assets/i18n/ro.json?v=07c56aeb4f1d","assets/i18n/uk.json?v=5b0d359e1c5d","assets/i18n/ru.json?v=fb2b680f5f69","assets/i18n/lt.json?v=b0645894a0db","assets/i18n/lv.json?v=9cd863a16ede","assets/i18n/bg.json?v=42e1a8da8333","assets/i18n/zh.json?v=11a9628733b6","assets/i18n/ja.json?v=c66c3885f0bb","assets/i18n/ko.json?v=450a0a123d73","assets/drive.js?v=93e99c3d2f1e","assets/terrain.js?v=4c7d01cee0ec"];
const key=path=>new URL(path,scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(resources.map(path=>new Request(key(path),{cache:path.endsWith('.html')?'no-cache':'force-cache'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const {request}=event;
 if(request.method!=='GET'||!request.url.startsWith(scope.href))return;
 const url=new URL(request.url),path=url.pathname.slice(scope.pathname.length)||'index.html';
 const extra=optional.find(file=>key(file)===url.href);
 if(extra){
  event.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   const saved=await cache.match(request);
   if(saved)return saved;
   const result=await fetch(request);
   if(result.ok&&result.type==='basic')await cache.put(request,result.clone()).catch(()=>{});
   return result;
  })());
  return;
 }
 const file=resources.find(r=>r.split('?')[0]===path);
 if(!file)return;
 if(!path.endsWith('.html')&&url.href!==key(file))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  if(request.mode==='navigate'){
   try{
    const result=await fetch(request);
    if(result.ok||result.status<500)return result;
   }catch{}
  }
  return await cache.match(key(file))||fetch(request);
 })());
});
