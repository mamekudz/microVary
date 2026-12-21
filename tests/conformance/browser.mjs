import { createServer } from 'node:http';
import { readFile, mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
const browser=process.env.MUVARY_BROWSER;
if(!browser) throw new Error('Set MUVARY_BROWSER to an installed Chromium/Edge executable.');
const root=new URL('../../',import.meta.url);
const html=`<!doctype html><meta charset="utf-8"><body>RUNNING<script type="importmap">{"imports":{"acorn":"/node_modules/acorn/dist/acorn.mjs"}}</script><script type="module">
import {Render,Expand,ComposeModels} from '/implementations/javascript/src/core.mjs';
import {GenerateClass} from '/implementations/javascript/src/class-generator.mjs';
import {ParseModelSource} from '/implementations/javascript/src/model-source.mjs';
try {
 let count=0;
 for(const name of ['template-v1','template-v2','inheritance-v1','class-v1']) {
  const profile=await (await fetch('/spec/conformance/'+name+'.json')).json();
  for(const vector of profile.vectors) {
   let result,error;
   try {if(name==='inheritance-v1'||name==='class-v1'){result=(name==='class-v1'?GenerateClass:ComposeModels)(vector.models,vector.options);for(const key of vector.path)result=result[key];}else result=vector.operation==='expand'?Expand(vector.source,vector.options):Render(vector.source,vector.context,vector.options);} catch(e) {error=e.code;}
   if(vector.error ? error!==vector.error : error || JSON.stringify(result)!==JSON.stringify(vector.expected)) throw new Error(vector.id+': '+error);
   count++;
  }
 }
 const parsed=ParseModelSource('{modelInfo:{methodes:{Run:function(){throw 1;}}}}');
 if(parsed.modelInfo.methodes.Run.kind!=='function') throw new Error('Source adapter failed');
 count++;
 const artifact=GenerateClass({A:{modelInfo:{id:1,properties:{count:{type:'int',default:7}},methodes:{Read:{kind:'function',source:'function(){return this.count;}'}}}}});
 const url=URL.createObjectURL(new Blob([artifact.source],{type:'text/javascript'}));
 try{const {default:Create}=await import(url);if(new (Create())().A_Read()!==7)throw new Error('Browser class execution failed');count++;}finally{URL.revokeObjectURL(url);}
 document.body.textContent=JSON.stringify({status:'passed',vectors:count,browser:navigator.userAgent});
} catch(e) {document.body.textContent=JSON.stringify({status:'failed',error:e.message});}
</script>`;
const server=createServer(async(req,res)=>{
 try {
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
  if(!/^\/(implementations\/javascript\/src\/(core|data|structured|inheritance|model-source|class-generator|class-source)\.mjs|spec\/conformance\/(template-v[12]|inheritance-v1|class-v1)\.json|node_modules\/acorn\/dist\/acorn\.mjs)$/.test(path)){res.statusCode=404;res.end();return;}
  res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':'application/json');res.end(await readFile(new URL(path.slice(1),root)));
 }catch{res.statusCode=500;res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
 const profile=await mkdtemp(join(tmpdir(),'mu-vary-browser-'));
 const args=['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--disable-extensions','--user-data-dir='+profile,'--dump-dom','--virtual-time-budget=10000','http://127.0.0.1:'+server.address().port+'/'];
 const result=await new Promise((resolve,reject)=>{
  const child=spawn(browser,args,{windowsHide:true});let out='',err='';
  const timer=setTimeout(()=>{child.kill();reject(new Error('Browser test timed out.'));},45000);
  child.stdout.on('data',data=>out+=data);child.stderr.on('data',data=>err+=data);
  child.on('error',error=>{clearTimeout(timer);reject(error);});child.on('close',code=>{clearTimeout(timer);resolve({code,out,err});});
 });
 if(result.code!==0||!result.out.includes('"status":"passed"')) throw new Error(result.out+'\n'+result.err.slice(-1500));
 console.log(result.out.match(/<body>([\s\S]*?)<\/body>/)?.[1]??result.out);
}finally{await new Promise(resolve=>server.close(resolve));}
