// Rebuild the public gallery from a clean English browser profile.
const {chromium}=require('playwright'),serve=require('../serve.cjs'),fs=require('node:fs'),path=require('node:path');
const dest=path.resolve(__dirname,'../../docs/screens');
(async()=>{
 fs.mkdirSync(dest,{recursive:true});
 const s=await serve(),b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
 for(const [mode,name,route,width,height,theme] of [
 ['ultra','home','',1440,920],
 ['balanced','projects','',1380,890,'day'],
 ['lite','neural','projects/nexa.html',1380,890],
 ['lite','gallery','',390,844],
 ['lite','settings','',390,844,'day'],
 ['lite','taskify','projects/taskify.html',390,844]
 ]){
 const page=await b.newPage({locale:'en-GB',viewport:{width,height},serviceWorkers:'block'});
 await page.route('https://**/*',r=>r.abort());
 await page.addInitScript(theme=>{localStorage.setItem('rove.language.v1','en');localStorage.setItem('rove.theme',theme||'night')},theme||'night');
 await page.goto(s.url+route+'?mode='+mode);
 await page.waitForFunction(expected=>window.Rove?.state.mode===expected&&(expected==='lite'||window.Rove.state.frames>4),mode);
 if(name==='settings')await page.click('#settings');
 if(name==='projects'||name==='gallery'){
   await page.evaluate(()=>{if(document.querySelector('#auto').ariaChecked==='true')document.querySelector('#auto').click();scrollTo(0,document.querySelector('#projects').offsetTop)});
   if(name==='projects')await page.waitForFunction(()=>window.Rove.state.section===1);
 }
 await page.waitForTimeout(mode==='lite'?600:2600);
 if(await page.evaluate(()=>window.Rove.state.mode)!==mode)throw Error('Unexpected mode');
 await page.screenshot({path:path.join(dest,name+'.jpg'),type:'jpeg',quality:92,timeout:30000});
 await page.close();console.log(mode,name);
 }
 }finally{await b.close();s.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
