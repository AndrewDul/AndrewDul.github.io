const {chromium,firefox}=require('playwright');
const assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(), errors=[];
 try{
 for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium']){
 const options=name==='chromium'?{args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']}:name==='firefox'?{}:{channel:name};
 const b=await (name==='firefox'?firefox:chromium).launch(options);
 try{
 const animated=name==='chromium',mode=animated?'balanced':'lite';
 const p=await b.newPage({viewport:{width:1280,height:800},serviceWorkers:'block'});
 p.setDefaultTimeout(20000);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 const requests=[];
 p.on('request',r=>requests.push(r.url()));
 await p.route('https://**/*',r=>r.abort());
 await p.addInitScript(()=>localStorage.setItem('rove.language.v1','pl'));
 const ready=()=>p.waitForSelector('#paper[lang=pl] .chapter');
 await p.goto(s.url+'?mode='+mode+'#blog');
 await p.waitForFunction(()=>document.documentElement.lang==='pl');
 if(animated)await p.waitForFunction(()=>window.Rove?.state.frames>=2);
 await p.locator('.speedPost').click();
 await p.waitForTimeout(670);
 const link=p.locator('[data-read]');
 await link.scrollIntoViewIfNeeded();
 const y=await p.evaluate(()=>window.scrollY);
 assert(!requests.some(n=>/assets\/(reading|performance)\//.test(n)));
 await p.evaluate(()=>{window.initialUnit=document.querySelector('#view canvas');window.initialRove=window.Rove});
 await link.click();
 await ready();
 await p.waitForTimeout(790);
 assert(await p.evaluate(()=>window.initialUnit===document.querySelector('#view canvas')&&window.initialRove===window.Rove));
 const go=async icon=>{
   await p.locator('[data-chapter='+icon+']').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
   if(animated)await p.waitForFunction(icon=>Rove.state.projection===icon,icon);
 };
 for(const id of ['book','trend','neural','cube','bars','done'])await go(id);
 await p.locator('#pageScroll').evaluate(el=>el.scrollTop=el.scrollHeight);
 await p.waitForFunction(()=>document.querySelector('#readMeter').ariaValueNow==='100');
 await go('cube');
 await p.locator('#paper [data-chapter=cube] a').click();
 await p.locator('#zoomPhoto[open] img').click();
 assert(await p.locator('#zoomPhoto.actual').count());
 await p.keyboard.press('Escape');
 await p.waitForSelector('#zoomPhoto[open]',{state:'hidden'});
 await p.selectOption('#topLocale select','ja');
 await p.locator('#paper[lang=ja] .chapter').first().waitFor();
 assert(await p.locator('#paper [data-chapter=cube]').evaluate(el=>el.getBoundingClientRect().top<innerHeight*.45&&el.getBoundingClientRect().bottom>0));
 await p.selectOption('#topLocale select','pl');
 await ready();
 await p.waitForTimeout(400);
 await p.goBack();
 await p.waitForSelector('body:not(.inBook)');
 assert.equal(await p.locator('.speedPost').getAttribute('aria-expanded'),'true');
 assert(Math.abs((await p.evaluate(()=>window.scrollY))-y)<12,'Restore notes position');
 await p.goForward();
 await ready();
 await p.waitForTimeout(800);
 assert(await p.locator('#pageScroll').evaluate(el=>el.scrollTop>500),'Restore article position');
 for(const [width,height] of [[320,650],[390,844],[820,1000],[932,430],[1440,900]]){
   await p.setViewportSize({width,height});
   await p.waitForFunction(()=>{
    const area=document.querySelector('#pageScroll'),r=document.querySelector('#unit').getBoundingClientRect(),text=document.querySelector('#paper h1').getBoundingClientRect();
    return document.documentElement.scrollWidth<=innerWidth&&area.scrollWidth<=innerWidth&&(!r.width||(innerWidth<760?area.getBoundingClientRect().bottom<r.top+r.height*.16:text.right<=r.left));
   },null,{timeout:6000});
 }
 await p.goto(s.url+'performance.html?mode=lite');
 await ready();
 await p.locator('#notesBack').click();await p.waitForSelector('body:not(.inBook)');
 await p.waitForURL(/#blog$/);
 await p.waitForTimeout(650);
 assert(await p.locator('.speedPost').evaluate(e=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}));
 await p.route('**/performance/fr.html*',r=>r.abort());
 await p.locator('[data-read]').click();await ready();
 await p.selectOption('#topLocale select','fr');
 await p.locator('#paper [role=alert]').waitFor();
 await p.unroute('**/performance/fr.html*');
 await p.locator('#paper button').click();
 await p.locator('#paper[lang=fr] .chapter').first().waitFor();
 assert.deepEqual(errors,[]);
 console.log(name,'passed reading, history, zoom, language changes, network recovery and layout');
 }finally{await b.close()}
 }
 }finally{s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
