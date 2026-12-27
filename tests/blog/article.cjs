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
   const post=p.locator('#notes .reveal').first();
   titles.add(await post.textContent());
   await post.evaluate(b=>b.click());
   const copy=p.locator('#fold-code');
   assert(await copy.isVisible());assert((await copy.textContent()).includes('WebGL'));
   assert(await copy.locator('p').count()>=4);
  }
  assert.equal(titles.size,13);
  const plain=await b.newPage({javaScriptEnabled:false});
  await plain.goto(s.url);assert((await plain.locator('#read-blog').textContent()).includes('low-end devices'));
  console.log('All article languages and basic HTML passed');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
