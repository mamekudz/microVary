import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';
import Vinyl from 'vinyl';
import Vary, { Render, Generate, Expand, FormatNumber } from '../src/index.mjs';
const profile=JSON.parse(await readFile(new URL('../../../spec/conformance/template-v2.json',import.meta.url),'utf8'));
for(const vector of profile.vectors) test(`profile 2: ${vector.id}`,()=>{
  const run=()=>vector.operation==='expand'?Expand(vector.source,vector.options):Render(vector.source,vector.context,vector.options);
  if(vector.error) assert.throws(run,error=>error.code===vector.error);
  else assert.deepEqual(JSON.parse(JSON.stringify(run())),vector.expected);
});
test('native trees have no aliases to context or previous outputs',()=>{
 const context={v:{a:[{n:2}]}};const first=Render('<v json/>',context,{format:'data'});
 first.a[0].n=3;assert.equal(context.v.a[0].n,2);
 assert.equal(Render('<v json/>',context,{format:'data'}).a[0].n,2);
 assert.equal(Object.getPrototypeOf(first),null);
 const outputs=Generate({A:context,B:context},'<v json/>',{format:'data'});
 outputs.A.a.push(4);assert.equal(outputs.B.a.length,1);
});
test('malicious structured data is rejected without invoking accessors',()=>{
 let called=false;const v={get nested(){called=true;return 1}};
 assert.throws(()=>Render('<v json/>',{v}),e=>e.code==='INVALID_PARAMETERS');assert.equal(called,false);
 for(const source of ['{"v":process.exit()}','{"v":NaN}','{"v":Infinity}','{"v":undefined}','{"v":1+2}']) assert.throws(()=>Render(source,{}, {format:'data'}),e=>e.code==='INVALID_JSON');
 assert.throws(()=>Render('<v.toString/>',{v:{}}),e=>e.code==='MISSING_PARAMETER');
 assert.throws(()=>Render('<v.length/>',{v:[1]}),e=>e.code==='MISSING_PARAMETER');
 assert.throws(()=>Render('<v[01]/>',{v:[1]}),e=>e.code==='TAG_SYNTAX');
 assert.throws(()=>Expand('{A:{}}\n//#TEMPLATE:\n{"x":}',{format:'data'}),e=>e.modelId==='A'&&e.code==='INVALID_JSON');
});
test('numeric boundaries and modifiers are explicit',()=>{
 assert.equal(FormatNumber(-0,'hex'),'0');
 assert.equal(FormatNumber(Number.MAX_SAFE_INTEGER,'hex'),'1fffffffffffff');
 assert.equal(FormatNumber(0.125,'fixed',{precision:2}),'0.13');
 for(const n of [NaN,Infinity,-Infinity,1.5,Number.MAX_SAFE_INTEGER+1]) assert.throws(()=>FormatNumber(n,'hex'),e=>e.code==='INVALID_NUMBER');
 for(const opts of [{width:1025},{width:-1},{precision:16},{prefix:1}]) assert.throws(()=>FormatNumber(2,'fixed',opts),e=>e.code==='INVALID_FORMAT');
 assert.throws(()=>FormatNumber(1e21,'fixed'),e=>e.code==='INVALID_NUMBER');
 assert.equal(Render('<n expression="=x+1" format="hex"/>',{n:15}),'10');
});
test('JSON nesting is bounded before constructing deeply nested output',()=>{
 assert.throws(()=>Render('['.repeat(100000)+'0'+']'.repeat(100000),{}, {format:'data',maxDepth:4}),e=>e.code==='DEPTH_LIMIT');
 assert.equal(Render('"[[[\\\"{{{"',{}, {format:'data',maxDepth:1}),'[[["{{{');
});
test('JSON adapters use core output, preserve text alias and reject data files',async()=>{
 const input='{A:{v:{colors:[1,2],enabled:true}}}\n//#TEMPLATE:\n<v json/>';
 const base=await mkdtemp(join(tmpdir(),'mu-vary-json-'));const path=join(base,'colors.modeltemplate.json');
 const files=[];for await(const file of Readable.from([new Vinyl({cwd:base,base,path,contents:Buffer.from(input)})]).pipe(Vary({format:'json'}))) files.push(file);
 assert.equal(files[0].basename,'A.json');assert.deepEqual(JSON.parse(files[0].contents),{colors:[1,2],enabled:true});
 assert.throws(()=>Vary({format:'data'}),e=>e.code==='INVALID_OPTION');
 await writeFile(path,input);const out=join(base,'out');
 const cli=spawnSync(process.execPath,[fileURLToPath(new URL('../src/cli.mjs',import.meta.url)),path,'--out',out,'--format','json'],{encoding:'utf8',windowsHide:true});
 assert.equal(cli.status,0,cli.stderr);assert.deepEqual(JSON.parse(await readFile(join(out,'A.json'),'utf8')),{colors:[1,2],enabled:true});
});

test('Bolo Cube structured example reproduces all eight original model data values',async()=>{
 const {parameters}=await import('../../../examples/bolo-cube/parameters.mjs');
 const {template,LiveColor,stoneLiteral}=await import('../../../examples/bolo-cube/in-memory.mjs');
 const expected=JSON.parse(await readFile(new URL('../../../examples/bolo-cube/expected.json',import.meta.url),'utf8'));
 assert.deepEqual(JSON.parse(JSON.stringify(Generate(parameters,template,{format:'data'}))),expected);
 const live=LiveColor(250,0.8);assert.equal(live.hue,250);assert.equal(live.strength,0.8);assert.equal(live.basis.bg,'#020a04');
 assert.equal(stoneLiteral,'0xeae8e2');assert.equal(Object.keys(expected.Neu.farben.familien).length,26);
});
