const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1024,height:720},serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('https://**/*',r=>r.abort());
  await p.goto(s.url+'?mode=balanced');await p.waitForFunction(()=>window.Rove?.state.frames>=2);
  assert.equal(await p.evaluate(()=>Rove.state.calls),1);
  const clips=await p.locator('#motions option').evaluateAll(items=>items.map(i=>i.value));
  assert.equal(new Set(clips).size,16);
  await p.evaluate(()=>Rove.studio());
  for(const name of clips){
   const sample=await p.evaluate(id=>{
    const ok=Rove.play(id);
    return {ok,clip:Rove.state.clip,frame:Rove.state.frames};
   },name);
   assert(sample.ok);assert.equal(sample.clip,name);
   await p.waitForFunction(frame=>Rove.state.frames>frame,sample.frame);
  }
  await p.keyboard.press('Escape');
  await p.locator('#touch').evaluate(el=>el.click());assert.equal(await p.locator('#touch').getAttribute('aria-expanded'),'true');
  await p.keyboard.press('Escape');
  await p.evaluate(()=>window.scrollTo(0,document.querySelector('#projects').offsetTop));
  await p.waitForFunction(()=>window.Rove.state.section===1&&!!window.Rove.state.dist);
  await p.locator('#visit').evaluate(el=>el.click());
  await p.waitForFunction(()=>document.body.classList.contains('exploring')&&!window.Rove.state.transition);
  await p.evaluate(()=>scrollTo(0,document.querySelectorAll('.station')[2].offsetTop));
  await p.waitForFunction(()=>window.Rove.state.worldStop>=1.9);
  const title=await p.locator('#expedition h1').textContent();
  await p.evaluate(()=>window.Rove.configure({mode:'lite'}));
  assert.equal(await p.locator('#expedition h1').textContent(),title);
  assert(await p.locator('.station').nth(2).evaluate(el=>Math.abs(el.getBoundingClientRect().top)<5));
  assert.deepEqual(errors,[]);
  console.log('Rover menu, wheels, project transition and position passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
