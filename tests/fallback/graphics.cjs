const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const test of ['images','classic','engine','model','gl','lost','workerLost','blockedWorker','bundle']){
  const page=await b.newPage({serviceWorkers:'block',viewport:{width:385,height:785}});
  let models=0;
  await page.route('**/*',r=>{
   const url=r.request().url();
   if(url.includes('rover.glb'))models++;
   if(url.startsWith('https:')||test==='images'&&r.request().resourceType()==='image'||['engine','model','classic'].includes(test)&&url.includes('drive.js')||test==='engine'&&url.includes('motion.js')||test==='model'&&url.includes('rover.glb')||test==='bundle'&&url.includes('rove.js'))return r.abort();
   return r.continue();
  });
  if(test==='lost')await page.addInitScript(()=>{window.OffscreenCanvas=undefined});
  if(test==='blockedWorker')await page.addInitScript(()=>{window.Worker=undefined});
  if(test==='gl')await page.addInitScript(()=>{window.WebGL2RenderingContext=undefined;HTMLCanvasElement.prototype.getContext=()=>null});
  await page.goto(s.url+'?mode='+(test==='images'?'lite':'balanced'));
  if(test==='bundle'){await page.waitForFunction(()=>!document.documentElement.matches('.opening,.ready'));await page.locator('#reader').waitFor();assert.equal(await page.locator('#read-projects a').count(),8);await page.close();continue}
  if(test==='classic'){await page.waitForFunction(()=>window.Rove?.state.frames>0);assert.equal(await page.evaluate(()=>Rove.state.engine),'three');await page.close();continue}
  if(test==='blockedWorker'||test==='workerLost'){
    await page.waitForFunction(()=>window.Rove?.state.frames>1);
    const engine=await page.evaluate(()=>Rove.state.engine);
    if(test==='blockedWorker'){assert.equal(engine,'webgl');await page.close();continue}
    assert.equal(engine,'worker');
    await page.evaluate(()=>document.querySelector('#view canvas').dispatchEvent(new Event('webglcontextlost')));
  }
  if(test==='lost'){
    await page.waitForFunction(()=>window.Rove?.state.frames>0);
    await page.evaluate(()=>document.querySelector('#view canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  }
  await page.waitForFunction(()=>window.Rove?.state.mode==='lite');
  if(test==='model')assert.equal(models,2);
  if(test==='gl'||test==='images')assert.equal(models,0);
  await page.locator('#showGrid').evaluate(el=>el.click());
  await page.locator('#cards a').first().evaluate(el=>el.click());
  await page.locator('#expedition h1').waitFor();
  assert.equal(await page.locator('.station:not([inert])').count(),6);
  console.log(test,'passed');await page.close();
 }
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
