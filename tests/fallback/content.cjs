const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await b.newPage({javaScriptEnabled:false,viewport:{width:360,height:760}});
 await page.goto(s.url);
 const urls=await page.locator('#read-projects a').evaluateAll(a=>a.map(x=>x.href));
 assert.equal(urls.length,8);
 await page.locator('#reader a[href^="mailto:"]').waitFor();
 for(const url of urls){
  await page.goto(url);await page.locator('#reader h1').waitFor();assert(await page.locator('#read-tech details').count());
  assert(await page.locator('#reader a[href*="github.com/AndrewDul/"]').count());
 }
 const p=await b.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('https://**/*',r=>r.abort());
 await p.goto(s.url+'?mode=ultra');await p.waitForFunction(()=>window.Rove?.state.frames>=1,null,{timeout:40000});
 await p.goto(s.url+'projects/taskify.html?mode=lite');await p.locator('#expedition h1').waitFor();
 assert.deepEqual(errors,[]);console.log('All eight pages with scripts disabled, interactive home and Taskify passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
