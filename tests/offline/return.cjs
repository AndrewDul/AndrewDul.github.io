const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch();
 try{
  const page=await b.newPage();
  await page.route('https://**/*',r=>r.abort());
  await page.goto(s.url+'?mode=lite');
  await page.waitForFunction(()=>navigator.serviceWorker.controller);
  await page.selectOption('#topLocale select','pl');
  await page.waitForFunction(()=>document.documentElement.lang==='pl');
  await page.goto(s.url+'performance.html?mode=lite');
  await page.locator('#paper[lang=pl] .chapter').first().waitFor();
  await page.locator('#paper img').evaluateAll(images=>{for(const img of images)img.loading='eager'});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#paper img')).every(i=>i.complete&&i.naturalWidth));
  await page.context().setOffline(true);
  for(const path of ['','projects/nexa.html','projects/kernel.html']){
   await page.goto(s.url+path);
   await page.waitForFunction(()=>window.Rove?.state.mode==='lite');
   assert(await page.locator('h1:visible').count());
   assert.equal(await page.locator('#view canvas').count(),0);
  }
  await page.goto(s.url+'performance.html');
  assert.equal(await page.locator('body').getAttribute('data-post'),'performance');
  await page.locator('#paper .chapter').first().waitFor({timeout:5000});
  await page.locator('#paper[lang=pl] .chapter').first().waitFor({timeout:6000});
  assert((await page.title()).includes('Jak przyspieszyłem'));
  await page.locator('#paper img').evaluateAll(images=>{for(const img of images)img.loading='eager'});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('#paper img')).every(i=>i.complete&&i.naturalWidth),null,{timeout:6000});
  await page.selectOption('#topLocale select','en');
  await page.locator('#paper[lang=en] .chapter').first().waitFor();
  assert((await page.title()).includes('3D portfolio'));
  console.log('Offline return to home and direct links passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
