const {createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const root=path.resolve(__dirname,'..');
const types={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webp:'image/webp',avif:'image/avif',glb:'model/gltf-binary',svg:'image/svg+xml',woff2:'font/woff2',json:'application/json'};
function serve(port=0) {
 const s=createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  const ext=path.extname(name).slice(1),file=path.join(root,name);
  if(!types[ext]||name.includes('..')||!(/^((?:index|performance)\.html|[\w-]+\.(css|js)|projects\/[\w-]+\.html|(?:assets|model)\/[\w./-]+)$/.test(name))||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return}
  let data=fs.readFileSync(file);
  if(/^(js|css|html|json|svg)$/.test(ext)&&req.headers['accept-encoding']?.includes('gzip')){data=z.gzipSync(data,{level:6});res.setHeader('Content-Encoding','gzip')}
  res.writeHead(200,{'Content-Type':types[ext],'Content-Length':data.length,'Cache-Control':'no-cache'}).end(data);
 });
 return new Promise((ok,fail)=>s.once('error',fail).listen(port,'127.0.0.1',()=>ok({url:'http://127.0.0.1:'+s.address().port+'/',close:()=>s.close()})));
}
module.exports=serve;
if(require.main===module)serve(Number(process.argv[2])||41739).then(s=>console.log(s.url));
