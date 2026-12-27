const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch();
 try{
  const p=await b.newPage({serviceWorkers:'block',viewport:{width:360,height:740}});
  await p.route('https://**/*',r=>r.abort());
  await p.goto(s.url+'?mode=lite#blog');
  await p.waitForFunction(()=>window.Rove);
  const codes=await p.locator('#topLocale select option').evaluateAll(items=>items.map(i=>i.value).filter(v=>v.length===2));
  const titles=new Set(),requests=[],errors=[];
  p.on('request',req=>requests.push(req.url()));
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(9000);
  const change=async code=>{
    await p.selectOption('#topLocale select',code);
    await p.waitForFunction(id=>document.documentElement.lang===id,code==='zh'?'zh-Hans':code);
  };
  assert.equal(codes.length,13);
  for(const code of codes){
   await change(code);
   const top=p.locator('.speedPost');
   assert(!/· English/.test(await top.textContent()));
   if(code!=='en')assert(!(await top.textContent()).includes('How I improved'));
   assert.equal(await p.locator('#timeline .moduleBody li').count(),9);
   if(code!=='en')assert(!(await p.locator('#timeline').textContent()).includes('Neural Systems'));
   const post=p.locator('#notes [data-symbol=code]');
   titles.add(await post.textContent());
   await post.evaluate(b=>{if(b.ariaExpanded!=='true')b.click()});
   const copy=p.locator('#fold-code');
   assert(await copy.isVisible());assert((await copy.textContent()).includes('WebGL'));
   assert(await copy.locator('p').count()>=4);
  }
  assert.equal(titles.size,13);
  await p.locator('#notes .speedPost').click();
  assert.equal(await p.locator('#notes button.reveal').count(),4);
  assert.equal(await p.locator('#notes [aria-expanded=true]').count(),1);
  assert(!requests.some(url=>url.includes('/assets/reading/')));
  await p.locator('[data-read]').click();
  await p.waitForURL(/performance\.html/);
  await p.waitForSelector('#paper .chapter');
  const headlines=new Set(),copies=new Set();
  for(const code of codes){
   await change(code);
   const lang=code==='zh'?'zh-Hans':code;
   await p.waitForFunction(id=>document.querySelector('#paper').lang===id&&!document.querySelector('#paper').hasAttribute('aria-busy'),lang);
   const title=await p.locator('#paper h1').innerText();
   headlines.add(title);copies.add(await p.locator('#paper .chapter').nth(2).innerText());
   assert((await p.title()).includes(title));
   assert.equal(await p.locator('#paper img').count(),6);
   assert.equal(await p.locator('#paper table').count(),2);
   assert.equal(await p.locator('#paper .chapter').count(),6);
   assert(await p.locator('#paper img').evaluateAll(images=>images.every(img=>img.alt&&img.closest('a').ariaLabel)));
   await p.locator('#paper img').evaluateAll(images=>{for(const i of images)i.loading='eager'});
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('#paper img')).every(i=>i.complete&&i.naturalWidth>0));
   assert((await p.locator('#paper').innerText()).includes('902 ms'));
   assert(await p.evaluate(()=>document.querySelector('#pageScroll').scrollWidth<=innerWidth),code);
   assert.equal(await p.locator('#paper img[src*="-'+code+'.svg"]').count(),2);
  }
  assert.equal(headlines.size,13);assert.equal(copies.size,13);
  await p.locator('#theme').click();
  assert(await p.locator('body').evaluate(el=>el.classList.contains('dawn')));
  await p.locator('#notesBack').click();
  await p.waitForURL(/#blog$/);
  await p.waitForSelector('body:not(.inBook)');
  assert.equal(await p.locator('.speedPost').getAttribute('aria-expanded'),'true');
  assert.deepEqual(errors,[]);
  const plain=await b.newPage({javaScriptEnabled:false});
  await plain.goto(s.url);assert((await plain.locator('#read-blog').textContent()).includes('low-end devices'));
  assert.equal(await plain.locator('#read-blog [href="performance.html"]').count(),1);
  await plain.goto(s.url+'performance.html');assert.equal(await plain.locator('#reader .chapter').count(),6);
  console.log('All article languages, charts, previews, themes and basic HTML passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
