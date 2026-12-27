const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 const page=await b.newPage({serviceWorkers:'block',viewport:{width:360,height:740}});
 await page.route('https://**/*',r=>r.abort());
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(s.url+'?mode=lite');
 await page.click('#settings',{timeout:3500});
 await page.check('#saver');
 await page.selectOption('#quality','balanced');
 await page.reload();await page.waitForFunction(()=>window.Rove?.state.mode==='lite');
 assert(await page.isChecked('#saver'));
 await page.click('#settings');await page.uncheck('#saver');
 await page.waitForFunction(()=>window.Rove?.state.frames>0);
 await page.evaluate(()=>document.querySelector('#write').click());
 await page.fill('#sendForm textarea','Keep this draft');
 await page.evaluate(()=>window.Rove.configure({mode:'lite'}));
 assert.equal(await page.inputValue('#sendForm textarea'),'Keep this draft');
 assert.equal(await page.locator('#view canvas').count(),0);
 await page.evaluate(()=>document.querySelector('#cancel').click());
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(s.url+'projects/nexa.html?mode=ultra');await page.waitForFunction(()=>window.Rove?.state.mode==='lite');
 assert(await page.isDisabled('#reduced'));assert.deepEqual(errors,[]);
 console.log('Quality preferences, motion, data and contact draft passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
