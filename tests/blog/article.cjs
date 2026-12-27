const {chromium}=require('playwright'),assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch();
 try{
  const p=await b.newPage({serviceWorkers:'block',viewport:{width:360,height:740}});
  await p.route('https://**/*',r=>r.abort());
  await p.goto(s.url+'?mode=lite#blog');
  await p.waitForFunction(()=>window.Rove);
  const codes=await p.locator('#topLocale select option').evaluateAll(items=>items.map(i=>i.value).filter(v=>v.length===2));
  const titles=new Set();
  for(const code of codes){
   await p.selectOption('#topLocale select',code);
     await p.waitForFunction(id=>document.documentElement.lang===id,code==='zh'?'zh-Hans':code);
   const top=p.locator('.speedPost');
   assert(!/· English/.test(await top.textContent()));
   if(code!=='en')assert(!(await top.textContent()).includes('How I improved'));
   assert.equal(await p.locator('#timeline .moduleBody li').count(),9);
   if(code!=='en')assert(!(await p.locator('#timeline').textContent()).includes('Neural Systems'));
   const post=p.locator('#notes button.reveal').first();
   titles.add(await post.textContent());
   await post.evaluate(b=>b.click());
   const copy=p.locator('#fold-code');
   assert(await copy.isVisible());assert((await copy.textContent()).includes('WebGL'));
   assert(await copy.locator('p').count()>=4);
  }
  assert.equal(titles.size,13);
  await p.locator('#notes .speedPost').evaluate(a=>a.click());
  await p.waitForURL('**/performance.html');
  assert((await p.title()).includes('3D portfolio'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await p.locator('img').count(),6);
  await p.locator('img').evaluateAll(images=>{for(const i of images)i.loading='eager'});
  await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth>0),null,{timeout:8000});
  await p.locator('#theme').click();
  assert(await p.locator('html').evaluate(el=>el.classList.contains('dawn')));
  await p.getByText('Back to notes',{exact:false}).first().click();
  await p.waitForURL('**/#blog');
  const plain=await b.newPage({javaScriptEnabled:false});
  await plain.goto(s.url);assert((await plain.locator('#read-blog').textContent()).includes('low-end devices'));
  assert.equal(await plain.locator('#read-blog [href="performance.html"]').count(),1);
  console.log('All article languages and basic HTML passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
