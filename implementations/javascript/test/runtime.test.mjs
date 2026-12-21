import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, writeFile, readdir, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { Readable } from 'node:stream';
import Vinyl from 'vinyl';
import Vary, { Expand, Parse, Generate, Render, ToModule, VaryError } from '../src/index.mjs';
const example = name => readFile(new URL(`../../../examples/generation/${name}`, import.meta.url), 'utf8');
const ErrorCode = code => error => error instanceof VaryError && error.code === code;

test('original marble header produces all eight method variants and keeps annotations', async () => {
  const header = await example('marbles-header.js.txt'); const method = await example('marble-OnConfig.js.txt');
  const source = `${header}\n//#TEMPLATE:\n${method}`;
  const result = Expand(source);
  assert.equal(Object.keys(result).length, 8);
  assert.equal(result.NGPlayerMarbleRedActor, method.replace(/<colorName\/>/g, 'Red'));
  assert.ok(result.NGPlayerMarbleBlueActor.includes('ngPlayerMarbleBlueMass+this.GetTotalInventoryMass()'));
  assert.equal(Render('<idName/>/<IDNAME/>/<colorName ucase/>', { idName: 'Red', IDNAME: 'RED', colorName: 'Red' }), 'Red/RED/RED');
});
test('original plate conditions generate runtime random or fixed tile selection', async () => {
  const result = Expand((await example('floors-header.js.txt')) + '\n//#TEMPLATE:\n' + await example('floor-OnIntoLife.js.txt'));
  assert.equal(Object.keys(result).length, 9);
  assert.ok(result.NGMetalPlatesRandomFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+this.RandomInt(0,7)'));
  assert.ok(result.NGMetalPlatesQuarterFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+1'));
  assert.ok(result.NGMetalPlatesHalfHorizonalFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+7'));
  assert.ok(result.NGMetalPlatesRandomFloor.includes('function()/*#bool*/'));
});
test('MoveRoll retains the entire method and source-filter markers', async () => {
  const method = await example('marble-MoveRoll.js.txt');
  assert.equal(Render(method), method.replace(/<gt\/>/g, '>'));
  assert.equal(Render('//---- @<BUILD_NEVER_ON_BUILDS:Release ----\nx="<color/>";\n//---- @>BUILD_NEVER_ON_BUILDS ----', {color:'Red'}), '//---- @<BUILD_NEVER_ON_BUILDS:Release ----\nx="Red";\n//---- @>BUILD_NEVER_ON_BUILDS ----');
});
test('operator escapes, uppercase, nested conditions and second-pass context', () => {
  assert.equal(Render('if(x<gt/>=2) y<lt/><lt/>1; x<gt/><gt/>3;'), 'if(x>=2) y<<1; x>>3;');
  const context = {color:'Red',active:true};
  assert.equal(Render('<active if="true"><color ifin="Re"><color ucase/></color></active>',context), 'RED');
  assert.equal(Render('<active if="false"><notDefined/></active>',context), '');
  const phrase = Render('NG <color/> Player Marble<lt/>context="model name"/<gt/>',context);
  assert.equal(phrase, 'NG Red Player Marble<context="model name"/>');
  assert.equal(Render('NG <color/> Player Marble<context="model name"/>',context),phrase);
  assert.equal(Render('<info context="model name"/>'),'<info context="model name"/>');
});
test('original substring lists, negation and numeric conditions', () => {
  assert.equal(Render('<idName ifin="North|South">Y</idName><idName ifnotin="West|East">N</idName>',{idName:'NorthStone'}),'YN');
  assert.equal(Render('<n if="0|1+">Y</n><n ifnot="2">N</n>',{n:2}),'Y');
  assert.equal(Render('<n if="0-">negative</n>',{n:-1}),'negative');
});
test('original expression profile includes replace and arithmetic without eval', () => {
  assert.equal(Render('<idName expression="=replace(x,\'North\',\'East\');" ucase/>',{idName:'NGNorthStone'}),'NGEASTSTONE');
  assert.equal(Render('<n expression="=x/60*16"/>',{n:30}),'8');
  assert.equal(Render('<n expression="=x+1"/>',{n:2}),'3');
  assert.throws(()=>Render('<n expression="=globalThis.process.exit()"/>',{n:2}),ErrorCode('SYNTAX'));
  assert.throws(()=>Render('<n expression="=x/0"/>',{n:2}),ErrorCode('SYNTAX'));
});
test('header parses original object notation, literals, comments and bounded arithmetic', () => {
  const source = '\uFEFF/* models */ { One:{ n:0b111, s:\'a,foo:b\', x:(30/64).frac(5), hex:0x10, a:[true,null,-2,], }, }\n//#TEMPLATE:\n<n/>:<x/>';
  const parsed = Parse(source);
  assert.equal(parsed.models.One.n,7);assert.equal(parsed.models.One.s,'a,foo:b');assert.equal(parsed.models.One.x,.46875);
  assert.equal(Expand(source).One,'7:0.46875');
  assert.equal(Expand('{ One:{s:"//#TEMPLATE:"} }\n//#TEMPLATE:\n<s/>').One,'//#TEMPLATE:');
});
test('duplicate header keys, executable headers, traversal and malformed tags fail', () => {
  for(const header of ['{ A:{x:1,x:2} }','{ A:{},A:{} }']) assert.throws(()=>Expand(header+'\n//#TEMPLATE:\nx'),ErrorCode('DUPLICATE_KEY'));
  for(const header of ['{A:{x:process.exit()}}','{A:{get x(){return 1}}}','{A:{x:(()=>1)()}}']) assert.throws(()=>Expand(header+'\n//#TEMPLATE:\nx'),ErrorCode('SYNTAX'));
  assert.throws(()=>Expand('{"../outside":{}}\n//#TEMPLATE:\nx'),ErrorCode('INVALID_MODEL_ID'));
  assert.throws(()=>Expand('{A:{__proto__:{x:1}}}\n//#TEMPLATE:\nx'),ErrorCode('UNSAFE_KEY'));
  assert.throws(()=>Render('<x if="a">oops</y>',{x:'a'}),ErrorCode('TAG_NESTING'));
  assert.throws(()=>Render('<x format="unknown"/>',{x:1}),ErrorCode('UNSUPPORTED_ATTRIBUTE'));
});
test('parameter data is immutable and never invokes an accessor', () => {
  const models=Object.freeze({Red:Object.freeze({color:'Red'})});
  assert.equal(Generate(models,'<idName/>:<IDNAME/>:<color/>').Red,'Red:RED:Red');
  let called=false;const context={get x(){called=true;return 'bad'}};
  assert.throws(()=>Render('<x/>',context),ErrorCode('INVALID_PARAMETERS'));assert.equal(called,false);
  const cycle={};cycle.x=cycle;assert.throws(()=>Render('',cycle),ErrorCode('INVALID_PARAMETERS'));
  assert.throws(()=>Generate({A:{idName:'B'}},'x'),ErrorCode('RESERVED_PARAMETER'));
});
test('missing values and resource limits fail explicitly', () => {
  assert.throws(()=>Expand('{A:{}}\n//#TEMPLATE:\n<x/>'),error=>error.code==='MISSING_PARAMETER'&&error.modelId==='A'&&error.parameter==='x');
  assert.equal(Render('<x/>',{}, {missing:'empty'}),'');
  assert.equal(Render('<x default="fallback"/>',{}),'fallback');
  assert.throws(()=>Render('<space repeat="100"/>',{}, {maxOutput:10}),ErrorCode('OUTPUT_LIMIT'));
  assert.throws(()=>Generate({A:{},B:{}},'123456', {maxTotalOutput:10}),ErrorCode('OUTPUT_LIMIT'));
  assert.throws(()=>Generate({A:{},B:{}},'x',{maxModels:1}),ErrorCode('MODEL_LIMIT'));
  assert.throws(()=>Render('<x><x><x/></x></x>',{x:1},{maxDepth:1}),ErrorCode('DEPTH_LIMIT'));
  assert.throws(()=>Render('abc',{}, {maxInput:2}),ErrorCode('INPUT_LIMIT'));
});
test('substituted values are not interpreted a second time', () => {
  assert.equal(Render('<x/>',{x:'<missing/>'}),'<missing/>');
  assert.equal(Render('<whitespaceclear>a \t b</whitespaceclear><singlewhitespace> c   d </singlewhitespace>'),'abc d');
});
test('ESM wrapping exposes actual specialized methods without invoking them', async () => {
  const source=Generate({Red:{color:'Red'}},'{name:"<color/>", OnConfig:function(){ return "<color/>"; }}').Red;
  const model=(await import('data:text/javascript,'+encodeURIComponent(ToModule(source)))).default;
  assert.equal(model.name,'Red');assert.equal(model.OnConfig(),'Red');
});
test('Gulp adapter produces one Vinyl per original model and keeps base metadata', async () => {
  const text=(await example('marbles-header.js.txt'))+'\n//#TEMPLATE:\n'+await example('marble-OnConfig.js.txt');
  const file=new Vinyl({cwd:process.cwd(),base:resolve('fixtures'),path:resolve('fixtures/marbles.modeltemplate.json'),contents:Buffer.from(text)});
  const output=[];for await(const generated of Readable.from([file]).pipe(Vary())) output.push(generated);
  assert.equal(output.length,8);assert.equal(output[2].relative,'NGPlayerMarbleRedActor.model.js.txt');assert.equal(output[2].base,file.base);
  assert.ok(output[2].contents.toString().includes('ngPlayerMarbleRedMass'));assert.equal(file.contents.toString(),text);
});
test('Gulp adapter rejects duplicate output paths and stream inputs', async () => {
  const file=new Vinyl({path:resolve('fixtures/a.modeltemplate.json'),contents:Buffer.from('{A:{}}\n//#TEMPLATE:\nx')});
  await assert.rejects(async()=>{for await(const item of Readable.from([file,file.clone()]).pipe(Vary())){}},ErrorCode('DUPLICATE_OUTPUT'));
  const stream=new Vinyl({path:resolve('fixtures/a.modeltemplate.json'),contents:Readable.from(['x'])});
  await assert.rejects(async()=>{for await(const item of Readable.from([stream]).pipe(Vary())){}},ErrorCode('UNSUPPORTED_FILE'));
});
test('CLI generates original model files and rejects invalid input before writing', async () => {
  const temp=await mkdtemp(join(tmpdir(),'mu-vary-'));const input=join(temp,'marbles.txt');const output=join(temp,'out');
  await writeFile(input,(await example('marbles-header.js.txt'))+'\n//#TEMPLATE:\n'+await example('marble-OnConfig.js.txt'));
  const cli=fileURLToPath(new URL('../src/cli.mjs',import.meta.url));
  const result=spawnSync(process.execPath,[cli,input,'--out',output],{encoding:'utf8',windowsHide:true});
  assert.equal(result.status,0,result.stderr);assert.equal((await readdir(output)).length,8);
  assert.ok((await readFile(join(output,'NGPlayerMarbleRedActor.model.js.txt'),'utf8')).includes('ngPlayerMarbleRedMass'));
  await writeFile(input,'{A:{}}\n//#TEMPLATE:\n<missing/>');const failed=join(temp,'failed');
  const bad=spawnSync(process.execPath,[cli,input,'--out',failed],{encoding:'utf8',windowsHide:true});
  assert.notEqual(bad.status,0);assert.match(bad.stderr,/MISSING_PARAMETER/);await assert.rejects(readdir(failed),{code:'ENOENT'});
});

test('shared template profile vectors', async () => {
  const profile=JSON.parse(await readFile(new URL('../../../spec/conformance/template-v1.json',import.meta.url),'utf8'));
  for(const vector of profile.vectors){
    const run=()=>vector.operation==='expand'?Expand(vector.source):Render(vector.source,vector.context);
    if(vector.error) assert.throws(run,ErrorCode(vector.error),vector.id);
    else assert.equal(JSON.stringify(run()),JSON.stringify(vector.expected),vector.id);
  }
});
