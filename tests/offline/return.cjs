const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch();
 try{
  const page=await b.newPage();
  await page.route('https://**/*',r=>r.abort());
  await page.goto(s.url+'?mode=lite');
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  for(const path of ['','projects/nexa.html','projects/kernel.html']){
   await page.goto(s.url+path);
   await page.waitForFunction(()=>window.Rove?.state.mode==='lite');
   assert(await page.locator('h1:visible').count());
   assert.equal(await page.locator('#view canvas').count(),0);
  }
  await page.goto(s.url+'performance.html');
  await page.locator('#paper .chapter').first().waitFor({timeout:5000});
  assert((await page.title()).includes('3D portfolio'));
  console.log('Offline return to home and direct links passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
