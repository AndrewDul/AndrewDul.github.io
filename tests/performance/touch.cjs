// Usage: node tests/performance/touch.cjs [base URL] [number of cold loads]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const local=process.argv[2]?null:await serve(),url=local?.url||process.argv[2];
 const browser=await chromium.launch(process.env.NATIVE?{channel:'chrome'}:{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const results=[];
  for(let i=0;i<Number(process.argv[3]||3);i++){
   const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'en-GB',serviceWorkers:'block'});
   const c=await p.context().newCDPSession(p);
   await c.send('Network.enable');
   await c.send('Network.setBlockedURLs',{urls:['https://get.geojs.io/*']});
   await c.send('Network.setCacheDisabled',{cacheDisabled:true});
   if(!process.env.FAST){
    await c.send('Emulation.setCPUThrottlingRate',{rate:4});
    await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:95000});
   }
   await p.addInitScript(()=>{
    new MutationObserver(()=>{
     const target=document.querySelector('#touch[aria-expanded=true]');
     if(target&&!document.querySelector('#ring').hidden&&!window.openedAt)window.openedAt=performance.now();
    }).observe(document,{subtree:true,attributes:true,attributeFilter:['aria-expanded','hidden']});
   });
   await p.goto(url,{waitUntil:'commit'});
   const first=await p.evaluate(()=>new Promise((resolve,reject)=>{
    const tick=()=>{
     const r=document.querySelector('#touch')?.getBoundingClientRect();
     if(r?.width&&(performance.getEntriesByName('rove-ready').length||window.Rove?.state.frames)){
      const x=r.x+r.width/2,y=r.y+r.height/2;
      if(document.elementFromPoint(x,y)?.id==='touch'){
       resolve({x,y,interactive:Math.round(performance.now()),fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime});
       return;
      }
     }
     if(performance.now()>15000)reject(Error('No tappable rover'));else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
   }));
   await p.touchscreen.tap(first.x,first.y);
   await p.waitForFunction(()=>window.openedAt&&window.Rove?.state.frames>1,null,{timeout:9000});
   const check=await p.evaluate(()=>({request:Math.round(performance.getEntriesByType('navigation')[0].requestStart),open:Math.round(window.openedAt),response:Math.round(performance.getEntriesByType('navigation')[0].responseStart),drive:Math.round(performance.getEntriesByType('resource').find(r=>r.name.includes('drive.js'))?.responseEnd||0),menu:window.Rove.state.menu,mode:window.Rove.state.mode,engine:window.Rove.state.engine,triangles:window.Rove.state.triangles,firstDraw:Math.round(performance.getEntriesByName('rove-drawn')[0]?.startTime||0)}));
   assert.equal(check.menu,true);assert.notEqual(check.mode,'lite');
   const row={fcp:first.fcp,interactive:first.interactive,...check};
   results.push(row);console.log(JSON.stringify(row));
   await p.close();
  }
  const readings=results.map(x=>x.interactive).sort((a,b)=>a-b);
  console.log('Median',readings[Math.floor(readings.length/2)],'ms. Maximum',readings.at(-1),'ms.');
  if(process.env.BUDGET_MS)assert(results.every(row=>row.interactive<=Number(process.env.BUDGET_MS)&&row.open<=Number(process.env.BUDGET_MS)),'Over budget');
 }finally{await browser.close();local?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
