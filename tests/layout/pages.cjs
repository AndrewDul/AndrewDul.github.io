const {chromium,firefox}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),errors=[];
 try{
 for(const name of process.argv.slice(2).length?process.argv.slice(2):['chromium']){
  const b=await (name==='firefox'?firefox:chromium).launch(['chrome','msedge'].includes(name)?{channel:name}:{});
  try{
   const p=await b.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
   await p.route('https://**/*',r=>r.abort());p.on('pageerror',e=>errors.push(e.message));
   await p.goto(s.url+'?mode=lite');
   await p.waitForFunction(()=>window.Rove?.state.mode==='lite');
   const codes=await p.locator('#topLocale select option').evaluateAll(items=>items.map(i=>i.value).filter(code=>code.length===2));
   assert.equal(codes.length,13);
   const inspect=async label=>{
    const bad=await p.evaluate(()=>{
     const out=[];
     for(const el of document.querySelectorAll('header button,header a,#topLocale,h1,h2,#cards a,.station p,#prefs,main section article,footer')){
      if(el.closest('[inert]')||getComputedStyle(el).visibility==='hidden'||el.closest('nav')&&innerWidth<896)continue;
      const r=el.getBoundingClientRect();if(r.width&&(r.right>innerWidth+2||r.left< -2))out.push(el.id||el.tagName);
     }
     return out;
    });
    if(bad.length)errors.push([name,label,bad.join(' ')]);
   };
   await p.click('#hamb');await p.locator('#siteNav a[href="#projects"]').click();
   await p.click('#settings');await inspect('menu');await p.keyboard.press('Escape');
   for(const [width,height] of [[320,670],[390,844],[820,1100],[1024,768],[1440,900]]){
    await p.setViewportSize({width,height});
    for(const code of codes){
     await p.selectOption('#topLocale select',code);
     await p.waitForFunction(id=>document.documentElement.lang===id,code==='zh'?'zh-Hans':code);
     assert.equal(await p.locator('html').getAttribute('lang'),code==='zh'?'zh-Hans':code);
     await inspect(width+code);
    }
   }
   await p.selectOption('#topLocale select','en');
   await p.setViewportSize({width:375,height:770});
   for(let i=0;i<8;i++){
    await p.locator('#cards a').nth(i).evaluate(el=>el.click());
    await p.locator('#expedition h1').waitFor({timeout:4000});
    for(const theme of ['night','day']){
     await inspect(i+theme);
     assert.equal(await p.locator('.station:not([inert])').count(),6);
     await p.locator('#theme').evaluate(el=>el.click());
    }
    await p.locator('#expedition .return').evaluate(el=>el.click());
    await p.locator('#cards').waitFor({timeout:4000});
   }
   await p.locator('#liteGuide').click();
   await p.locator('#panel[open]').waitFor({timeout:3000});await p.keyboard.press('Escape');
   await p.locator('#write').click();await p.locator('#letterBox').waitFor();
   await p.locator('#cancel').click();
   console.log(name,b.version(),codes.length,'languages, eight projects, two themes, navigation and contact',errors.length,'issues');
  }finally{await b.close()}
 }
 assert.deepEqual(errors,[]);
 }finally{s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
