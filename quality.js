// This small policy runs before the renderer is requested.
(function(root){
 const modes=['auto','ultra','balanced','lite'];
 function decide({mode,reduce,save,slow,cores,ram,compact}){
  if(reduce||save)return 'lite';
  if(modes.slice(1).includes(mode))return mode;
  if(slow||cores<=2||ram<=2)return 'lite';
  return compact||cores<=6||ram<=4?'balanced':'ultra';
 }
 function monitor(){
  let since=0,count=0,last=0;
  return (time,mode,scrolling)=>{
   if(!scrolling||time-last>1100){since=time;count=0}
   last=time;
   if(!scrolling||mode==='lite')return;
   count++;
   if(time-since<2200)return;
   const rate=1000*count/(time-since);
   count=0;since=time;
   if(rate<(mode==='ultra'?39:19))return mode==='ultra'?'balanced':'lite';
  };
 }
 const policy={modes,decide,monitor};
 if(typeof module!=='undefined')module.exports=policy;
 else root.RoveQuality=policy;
})(globalThis);
