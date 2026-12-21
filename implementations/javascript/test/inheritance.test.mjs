import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ComposeModels,ResolveModelGraph} from '../src/core.mjs';
import {ParseModelSource,ComposeModelSources} from '../src/model-source.mjs';
const profile=JSON.parse(await readFile(new URL('../../../spec/conformance/inheritance-v1.json',import.meta.url),'utf8'));
for(const vector of profile.vectors)test('inheritance: '+vector.id,()=>{
 const run=()=>{let value=ComposeModels(vector.models,vector.options);for(const key of vector.path)value=value[key];return value;};
 if(vector.error)assert.throws(run,e=>e.code===vector.error);
 else assert.deepEqual(JSON.parse(JSON.stringify(run())),vector.expected);
});
test('cycle diagnostics include the actual cycle, not downstream dependents',()=>{
 assert.throws(()=>ResolveModelGraph({D:{modelInfo:{inherits:['A']}},A:{modelInfo:{inherits:['B']}},B:{modelInfo:{inherits:['A']}}}),e=>e.code==='INHERITANCE_CYCLE'&&e.chain.join('>')==='A>B>A');
});
test('source expressions and exact original OnConfig stay inert',async()=>{
 const method=await readFile(new URL('../../../examples/generation/marble-OnConfig.js.txt',import.meta.url),'utf8');
 const expanded=method.replace(/<colorName\/>/g,'Red');
 const source='{modelInfo:{inherits:[],layer:OxydObject.OXYDLAYER_ACTORS,methodes:{'+expanded+'}},editInfo:{displayName:"NG Red Player Marble"}}';
 const model=ParseModelSource(source);
 assert.equal(model.modelInfo.layer.kind,'expression');
 assert.equal(model.modelInfo.layer.source,'OxydObject.OXYDLAYER_ACTORS');
 assert.equal(model.modelInfo.methodes.OnConfig.source,expanded.slice(expanded.indexOf('function'),expanded.lastIndexOf('}')+1));
 assert.equal(ComposeModels({NGPlayerMarbleRedActor:model}).methods.NGPlayerMarbleRedActor_OnConfig.body.source,model.modelInfo.methodes.OnConfig.source);
 const malicious=ParseModelSource('{modelInfo:{inherits:[],value:(globalThis.__varyCalled=true),methodes:{Run:function(){throw new Error("must not run")}}}}');
 assert.equal(globalThis.__varyCalled,undefined);assert.equal(malicious.modelInfo.value.kind,'expression');
});
test('source parser handles regex, templates, comments and typed methods without slicing at braces',()=>{
 const source='{modelInfo:{methodes:{Run:function(/*#int*/x)/*#bool*/{const r=/[{}]/g; const s=`a${x}`; /* } */ return r.test(s);}}}}';
 const value=ParseModelSource(source);assert.ok(value.modelInfo.methodes.Run.source.includes('const s=`a${x}`'));
 assert.equal(value.modelInfo.methodes.Run.kind,'function');
});
test('original duplicate-key behavior is explicit, never applied to strict JSON',()=>{
 assert.throws(()=>ParseModelSource('{modelInfo:{units:1,units:2}}'),e=>e.code==='DUPLICATE_KEY');
 assert.equal(ParseModelSource('{modelInfo:{units:1,units:2}}',{duplicateKeys:'last'}).modelInfo.units,2);
});
test('malformed or unsafe metadata and source cannot invoke code',()=>{
 for(const source of ['{get modelInfo(){throw 1}}','{modelInfo:{__proto__:{}}}','{...evil}','{[evil()]:1}','({modelInfo:{}}),evil()'])assert.throws(()=>ParseModelSource(source));
 assert.throws(()=>ParseModelSource('{modelInfo:{value:1e400}}'),e=>e.code==='INVALID_VALUE');
 assert.throws(()=>ParseModelSource('{modelInfo:{value:-1e400}}'),e=>e.code==='INVALID_VALUE');
 let invoked=false;assert.throws(()=>ComposeModels({get A(){invoked=true;return {modelInfo:{}};}}));assert.equal(invoked,false);
 assert.throws(()=>ComposeModelSources({get A(){invoked=true;return '{}';}}));assert.equal(invoked,false);
});
test('composition never mutates the original model table',()=>{
 const models={A:{modelInfo:{inherits:[],properties:{x:{default:null}},resources:{tiles:['one']}}}};
 const before=JSON.stringify(models);const first=ComposeModels(models);first.models.A.modelInfo.properties.x.default=3;
 assert.equal(JSON.stringify(models),before);assert.equal(ComposeModels(models).properties.x.default,null);
});
test('source composition integrates virtual bases and keeps dispatch policy',()=>{
 const plan=ComposeModelSources({Child:'{modelInfo:{inherits:["Base"],methodes:{OnIntoMorph:function(){return true;}}}}',Base:'{modelInfo:{isVirtual:true,staticMethodes:{Init:function(){base();}}}}'});
 assert.deepEqual(plan.concreteModels,['Child']);assert.deepEqual(plan.lifecycle.Init,['Base_Init']);
 assert.ok(plan.methods.Child_StaticOnIntoMorphMeth.body.source.includes('if(_oxydObject.Child_OnIntoMorph())'));
 assert.ok(plan.methods.Child_StaticOnIntoMorphMeth.body.source.includes('_oxydObject.modelId=_toModelId'));
 assert.equal(plan.dispatch.Child.OnIntoMorph.bindOnSuccess,true);
});
import {mkdtemp,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

test('original dispatch wrappers bind life immediately and morph only after success',async()=>{
 const plan=ComposeModels({Base:{modelInfo:{isVirtual:true}},Child:{modelInfo:{inherits:['Base']}}});
 const directory=await mkdtemp(join(tmpdir(),'mu-vary-dispatch-'));
 const path=join(directory,'wrappers.mjs');
 // Only library-generated wrapper bodies are executed; model source stays inert.
 await writeFile(path,['Child_StaticOnIntoLifeMeth','Child_StaticOnIntoMorphMeth'].map(name=>'export '+plan.methods[name].body.source).join('\n'));
 const wrappers=await import(pathToFileURL(path));
 let baseCalls=0,childCalls=0;
 const object={modelId:1,Base_OnIntoLife(){baseCalls++;},Child_OnIntoLife(){childCalls++;return false;},Child_OnIntoMorph(){return false;},OnIntoMorph:null};
 assert.equal(wrappers.Child_StaticOnIntoLifeMeth(object),false);
 assert.equal(object.OnIntoLife,object.Child_OnIntoLife);assert.equal(baseCalls,0);assert.equal(childCalls,1);
 assert.equal(wrappers.Child_StaticOnIntoMorphMeth(object,2),false);assert.equal(object.OnIntoMorph,null);assert.equal(object.modelId,1);
 object.Child_OnIntoMorph=function(){assert.equal(this,object);return true;};
 assert.equal(wrappers.Child_StaticOnIntoMorphMeth(object,2),true);assert.equal(object.OnIntoMorph,object.Child_OnIntoMorph);assert.equal(object.modelId,2);
});

test('graph and source boundaries reject explicit null metadata and exhausted budgets',()=>{
 assert.throws(()=>ComposeModels({A:{modelInfo:{inherits:null}}}),e=>e.code==='INVALID_MODEL');
 assert.throws(()=>ComposeModels({A:{modelInfo:{usings:null}}}),e=>e.code==='INVALID_MODEL');
 assert.throws(()=>ComposeModelSources({A:'{modelInfo:{}}',B:'{modelInfo:{}}'},{maxModels:1}),e=>e.code==='MODEL_LIMIT');
 assert.throws(()=>ComposeModels({A:{modelInfo:{}}},{maxTotalOutput:20}),e=>e.code==='OUTPUT_LIMIT');
 assert.throws(()=>ResolveModelGraph({A:{modelInfo:{}}},{roots:['Missing']}),e=>e.code==='UNKNOWN_MODEL');
});
