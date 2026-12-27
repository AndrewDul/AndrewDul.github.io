// Only files belonging to this portfolio can be served offline.
const prefix='rove-pages-',cacheName=prefix+'6069f92cd627';
const scope=new URL(self.registration.scope);
const resources=["index.html","projects/nexa.html","projects/taskify.html","projects/warehouse-barcode-studio.html","projects/kernel.html","projects/koffeecraft.html","projects/beyond-earth.html","projects/color-clash.html","projects/save-the-man.html","style.css?v=ee4230249616","journey.css?v=84ab6114a202","languages.css?v=f4560be81156","worlds.css?v=689bc6bfd3fe","glass.css?v=44163fe3d45c","studio.css?v=5828d3e9a8a8","display.css?v=c75c29e8bf20","reader.css?v=10945d4e2490","quality.js?v=cb68aaef73fe","library.js?v=58d45a82d64f","assets/rove.js?v=c13d55e181d5"];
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
