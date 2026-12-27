const {chromium}=require('playwright'), assert=require('node:assert/strict'),serve=require('../serve.cjs');
(async()=>{
 const s=await serve(),b=await chromium.launch();
 try{
  const p=await b.newPage({javaScriptEnabled:false,viewport:{width:360,height:760}});
  await p.goto(s.url);
  const pages=await p.locator('#reader a[hreflang]').evaluateAll(nodes=>nodes.map(a=>[a.hreflang,a.href]));
  assert.equal(pages.length,13);
  const articles=new Set();
  for(const [lang,url] of pages){
    await p.goto(url);
    assert.equal(await p.locator('html').getAttribute('lang'),lang);
    assert.equal(await p.locator('#projects a').count(),8);
    assert.equal(await p.locator('#blog details').count(),4);
    assert.equal(await p.locator('#performance .chapter').count(),6);
    assert.equal(await p.locator('#performance table').count(),2);
    assert.equal(await p.locator('script').count(),0);
    assert(!/undefined|NaN/.test(await p.locator('#reader').textContent()));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang);
    articles.add(await p.locator('#performance .chapter p').first().textContent());
    assert(await p.locator('#reader a[href^="#"]').evaluateAll(nodes=>nodes.every(n=>document.getElementById(n.hash.slice(1)))));
  }
  assert.equal(articles.size,13);
  console.log('All thirteen plain HTML versions include projects, notes, article and contact');
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
