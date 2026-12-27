// Warm browser, cold page cache. Local gzip, no third-party calls.
const {chromium}=require('playwright'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch(process.env.NATIVE?{channel:'chrome'}:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const mode of process.argv.slice(2).length?process.argv.slice(2):['auto','lite','balanced','ultra']){
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await p.route('https://**/*',r=>r.abort());
 await p.addInitScript(()=>{
  localStorage.setItem('rove.language.v1','en');
  window.finished=0;
  const WorkerBase=window.Worker;
  window.Worker=class extends WorkerBase{
   constructor(...args){super(...args);this.addEventListener('message',e=>{if(e.data==='drawn')window.finished++})}
  };
 });
 const c=await p.context().newCDPSession(p);await c.send('Performance.enable');
 if(process.env.SLOW){await c.send('Emulation.setCPUThrottlingRate',{rate:4});await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:95000})}
 await p.goto(s.url+'?mode='+mode,{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(process.env.SLOW?12000:4500);
 if(process.env.NATIVE)console.log(await p.evaluate(()=>{
  const gl=document.createElement('canvas').getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info');
  return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'no renderer information';
 }));
 const stats=await p.evaluate(()=>({mode:document.documentElement.dataset.quality||'original',paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0),bytes:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((n,r)=>n+r.encodedBodySize,0),frames:window.Rove?.state.frames||0,images:performance.getEntriesByType('resource').filter(r=>/webp|avif|png|glb/.test(r.name)).map(r=>r.name.split('/').pop())}));
 stats.heapMB=Math.round((await c.send('Performance.getMetrics')).metrics.find(m=>m.name==='JSHeapUsedSize').value/1048576*10)/10;
 const drive=await p.evaluate(()=>new Promise(done=>{
  const start=performance.now(),completed=window.finished,frames=window.Rove?.state.frames||0;let callbacks=0;
  function step(time){
   callbacks++;const t=(time-start)/3000;scrollTo(0,Math.min(1,t)*innerHeight);
   if(t<1)requestAnimationFrame(step);else done({callbacks,seconds:+(t*3).toFixed(2),updates:(window.Rove?.state.frames||0)-frames,workerFrames:window.finished-completed,engine:window.Rove?.state.engine,quality:document.documentElement.dataset.quality||'original'});
  }requestAnimationFrame(step);
 }));
 console.log(JSON.stringify({requested:mode,...stats,drive}));await p.close();
 }
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
