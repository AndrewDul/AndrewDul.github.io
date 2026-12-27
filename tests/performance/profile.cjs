// Run with Chrome installed. Pass a local preview URL and an optional trace output path.
const {chromium}=require('playwright'),fs=require('node:fs'),serve=require('../serve.cjs');
(async()=>{
 const local=process.argv[2]?null:await serve();
 const url=new URL(process.argv[2]||local.url);
 const b=await chromium.launch({channel:'chrome',args:['--disable-gpu']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,serviceWorkers:'block',locale:'en-GB'});
  const c=await p.context().newCDPSession(p),events=[],responses=new Map();
  await c.send('Network.enable');
  await c.send('Network.setCacheDisabled',{cacheDisabled:true});
  await c.send('Network.setBlockedURLs',{urls:['https://get.geojs.io/*']});
  c.on('Network.responseReceived',({response})=>responses.set(response.url,response.status));
  await p.addInitScript(()=>{
   window.timings=[];
   for(const type of ['resource','longtask','paint','mark']){
    if(!PerformanceObserver.supportedEntryTypes.includes(type))continue;
    new PerformanceObserver(list=>{
     for(const e of list.getEntries())window.timings.push({type,name:e.name,start:Math.round(e.startTime),duration:Math.round(e.duration),bytes:e.encodedBodySize});
    }).observe({type,buffered:true});
   }
  });
  c.on('Tracing.dataCollected',({value})=>events.push(...value));
  await c.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing,loading,v8,toplevel,disabled-by-default-devtools.timeline,disabled-by-default-v8.cpu_profiler',transferMode:'ReportEvents'});
  await p.goto(url.href,{waitUntil:'commit'});
  await p.waitForTimeout(3500);
  const ready=new Promise(ok=>c.once('Tracing.tracingComplete',ok));
  await c.send('Tracing.end');await ready;
  if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({traceEvents:events}));
  const metrics=await p.evaluate(()=>window.timings);
  const paint=events.find(e=>e.name==='firstContentfulPaint');
  const zero=paint.ts/1000-metrics.find(e=>e.name==='first-contentful-paint').start;
  const tasks=events.filter(e=>e.ph==='X'&&e.pid===paint.pid&&e.tid===paint.tid&&e.name==='RunTask'&&e.dur>=1000&&e.ts>=zero*1000)
   .map(e=>[Math.round(e.ts/1000-zero),Math.round(e.dur/1000)]).sort((a,b)=>a[0]-b[0]);
  const network=metrics.filter(e=>e.type==='resource'&&e.name.startsWith(url.origin+'/')).map(e=>[new URL(e.name).pathname,e.start,e.duration,e.bytes,responses.get(e.name)]);
  console.log(JSON.stringify({network,tasks,marks:metrics.filter(e=>e.type!=='resource')}));
 }finally{await b.close();local?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
