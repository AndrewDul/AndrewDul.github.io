// Only files belonging to this portfolio can be served offline.
const prefix='rove-pages-',cacheName=prefix+'e96dc885e977';
const scope=new URL(self.registration.scope);
const resources=["index.html","performance.html","projects/nexa.html","projects/taskify.html","projects/warehouse-barcode-studio.html","projects/kernel.html","projects/koffeecraft.html","projects/beyond-earth.html","projects/color-clash.html","projects/save-the-man.html","library.js?v=58d45a82d64f","assets/rove.js?v=ecc627925601"];
const optional=["assets/i18n/pl.json?v=8550cabb9ee3","assets/i18n/fr.json?v=d31bf609d7ce","assets/i18n/es.json?v=8a1dbeb612d9","assets/i18n/ro.json?v=8c3b9af82587","assets/i18n/uk.json?v=22892d3b8e57","assets/i18n/ru.json?v=192555195601","assets/i18n/lt.json?v=621ad1913ba9","assets/i18n/lv.json?v=769e095b54aa","assets/i18n/bg.json?v=35594fcbf578","assets/i18n/zh.json?v=9c4cbec27fdd","assets/i18n/ja.json?v=5dd52c1adb07","assets/i18n/ko.json?v=f3b29f5bbcdf","assets/drive.js?v=93e99c3d2f1e","assets/terrain.js?v=4c7d01cee0ec"];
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
