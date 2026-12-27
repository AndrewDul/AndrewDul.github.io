// Only files belonging to this portfolio can be served offline.
const prefix='rove-pages-',cacheName=prefix+'2f89a385e99f';
const scope=new URL(self.registration.scope);
const resources=["index.html","performance.html","projects/nexa.html","projects/taskify.html","projects/warehouse-barcode-studio.html","projects/kernel.html","projects/koffeecraft.html","projects/beyond-earth.html","projects/color-clash.html","projects/save-the-man.html","assets/reading/mode.js?v=661a02294616","assets/reading/mode.css?v=661a02294616","library.js?v=58d45a82d64f","assets/rove.js?v=344b93574c79"];
const optional=["assets/i18n/pl.json?v=456989f0a97b","assets/i18n/fr.json?v=a71cbec1b8c5","assets/i18n/es.json?v=8bbd83bdbbe1","assets/i18n/ro.json?v=07c56aeb4f1d","assets/i18n/uk.json?v=5b0d359e1c5d","assets/i18n/ru.json?v=fb2b680f5f69","assets/i18n/lt.json?v=b0645894a0db","assets/i18n/lv.json?v=9cd863a16ede","assets/i18n/bg.json?v=42e1a8da8333","assets/i18n/zh.json?v=11a9628733b6","assets/i18n/ja.json?v=c66c3885f0bb","assets/i18n/ko.json?v=450a0a123d73","assets/reading/performance/network-en.svg?v=6ab03b2a74f2","assets/reading/performance/tasks-en.svg?v=67a34d9d4c16","assets/reading/performance/en.html?v=661a02294616","assets/reading/performance/network-pl.svg?v=7566adcc5895","assets/reading/performance/tasks-pl.svg?v=db282c2e575d","assets/reading/performance/pl.html?v=661a02294616","assets/reading/performance/network-fr.svg?v=8cfaa1c9638e","assets/reading/performance/tasks-fr.svg?v=61b24a53875a","assets/reading/performance/fr.html?v=661a02294616","assets/reading/performance/network-es.svg?v=51bc60669153","assets/reading/performance/tasks-es.svg?v=49faf0f81aed","assets/reading/performance/es.html?v=661a02294616","assets/reading/performance/network-ro.svg?v=78241c3df7cf","assets/reading/performance/tasks-ro.svg?v=7491575b15ad","assets/reading/performance/ro.html?v=661a02294616","assets/reading/performance/network-uk.svg?v=02c0c9c7fff5","assets/reading/performance/tasks-uk.svg?v=0876d4bb4b8b","assets/reading/performance/uk.html?v=661a02294616","assets/reading/performance/network-ru.svg?v=a20b2eff5584","assets/reading/performance/tasks-ru.svg?v=0d137c230041","assets/reading/performance/ru.html?v=661a02294616","assets/reading/performance/network-lt.svg?v=a3228cc01f95","assets/reading/performance/tasks-lt.svg?v=1ec0a726cdec","assets/reading/performance/lt.html?v=661a02294616","assets/reading/performance/network-lv.svg?v=6d9796e27868","assets/reading/performance/tasks-lv.svg?v=0b4478f62e62","assets/reading/performance/lv.html?v=661a02294616","assets/reading/performance/network-bg.svg?v=9c4b9e0f2766","assets/reading/performance/tasks-bg.svg?v=4e2a2e5b963d","assets/reading/performance/bg.html?v=661a02294616","assets/reading/performance/network-zh.svg?v=1aa5de5353a4","assets/reading/performance/tasks-zh.svg?v=82bf12f0e47d","assets/reading/performance/zh.html?v=661a02294616","assets/reading/performance/network-ja.svg?v=2768b5f00afb","assets/reading/performance/tasks-ja.svg?v=39e31d1570d9","assets/reading/performance/ja.html?v=661a02294616","assets/reading/performance/network-ko.svg?v=3073f296ac46","assets/reading/performance/tasks-ko.svg?v=0f839c4c07ed","assets/reading/performance/ko.html?v=661a02294616","assets/reading/plain/en.html","assets/reading/plain/pl.html","assets/reading/plain/fr.html","assets/reading/plain/es.html","assets/reading/plain/ro.html","assets/reading/plain/uk.html","assets/reading/plain/ru.html","assets/reading/plain/lt.html","assets/reading/plain/lv.html","assets/reading/plain/bg.html","assets/reading/plain/zh.html","assets/reading/plain/ja.html","assets/reading/plain/ko.html","assets/performance/after.png","assets/performance/before.png","assets/performance/rover-after.png","assets/performance/rover-before.png","assets/drive.js?v=93e99c3d2f1e","assets/terrain.js?v=4c7d01cee0ec"];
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
