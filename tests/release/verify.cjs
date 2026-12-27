// Compare the deployed documents and their dependencies with this checkout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const base=process.argv[2]?new URL(process.argv[2]):null;
const read=f=>fs.readFileSync(path.join(root,f));
const html=['index.html',...fs.readdirSync(path.join(root,'projects')).filter(f=>f.endsWith('.html')).map(x=>'projects/'+x)];
const entry=read('index.html').toString(),worker=read('sw.js').toString();
const linked=[...entry.matchAll(/(?:href|src)="([\w./-]+\.(?:css|js)\?v=\w+)"/g)].map(m=>m[1]);
for(const name of ['library.js','assets/rove.js'])assert(linked.some(x=>x.startsWith(name+'?v=')));
assert(entry.includes('<style>')&&entry.includes('RoveQuality'));
const dependencies=new Set([...html,...linked,'sw.js','assets/motion.js','assets/drive.js','assets/terrain.js','assets/rover.glb','assets/lite/welcome.webp']);
dependencies.add('performance.html');
const reading=[...worker.matchAll(/"(assets\/reading\/[\w./-]+\?v=\w+)"/g)].map(m=>m[1]);
assert.equal(reading.filter(n=>n.includes('.html?')).length,13);
assert.equal(reading.filter(n=>n.includes('.svg?')).length,26);
for(const name of reading)dependencies.add(name);
for(const file of fs.readdirSync(path.join(root,'assets/reading/plain')))dependencies.add('assets/reading/plain/'+file);
for(const file of fs.readdirSync(path.join(root,'assets/performance')))dependencies.add('assets/performance/'+file);
for(const f of [...html,...linked,'performance.html'])assert(worker.includes('"'+f+'"'),f);
for(const f of html){
 const doc=read(f).toString();
 for(const name of linked)assert(doc.includes(name),f+' '+name);
 assert(doc.includes('id="reader"')&&doc.includes('id="settings"'));
 for(const x of doc.matchAll(/href="(assets\/gallery\/[\w.-]+)"/g))assert(read(x[1]).length>0);
}
const packs=[...worker.matchAll(/"(assets\/i18n\/[a-z]{2}\.json\?v=\w+)"/g)].map(m=>m[1]);
assert.equal(packs.length,12);
for(const name of packs)dependencies.add(name);
async function check(name){
 const local=read(name.split('?')[0]);
 if(!base)return;
 const url=new URL(name==='index.html'?'./':name,base);
 url.searchParams.set('verify',Date.now());
 const response=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'error'});
 assert.equal(response.status,200,name);
 const data=Buffer.from(await response.arrayBuffer());
 if(!local.equals(data)){
  const clean=x=>x.toString().replaceAll('\r','').trimEnd();
  assert(/\.(html|css|js|json|svg)$/.test(name.split("?")[0])&&clean(data)===clean(local),'Different content for '+name);
 }
}
(async()=>{
 const files=[...dependencies];
 for(let i=0;i<files.length;i+=4)await Promise.all(files.slice(i,i+4).map(check));
 console.log(files.length,'files checked',base?.origin||'locally');
})().catch(e=>{console.error(e);process.exitCode=1});
