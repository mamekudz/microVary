import {readFile,writeFile,mkdtemp} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {ComposeModels} from '../../implementations/javascript/src/core.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {LoadOriginalModels} from './oxyd.mjs';
if(!process.env.OXYD_ROOT) throw new Error('Set OXYD_ROOT to the trusted original source tree.');
const original=await readFile(join(process.env.OXYD_ROOT,'libs/OxydLibs.js'),'utf8');
const start=original.indexOf('// check inherits and usings (whether all models exists)...');
const end=original.indexOf('// add standard dynamic properties...',start);
const propertyStart=original.indexOf('if (mi.hasOwnProperty("properties"))',end);
const propertyEnd=original.indexOf('// static methodes...',propertyStart);
const configStart=original.indexOf('var ls = {};',propertyEnd);
const configEnd=original.indexOf('for (p in ls)',configStart);
if([start,end,propertyStart,propertyEnd,configStart,configEnd].some(offset=>offset<0)) throw new Error('Original oracle anchors changed. Review the reference source.');
const module=`// Temporary read-only oracle: unchanged original validation, ordering and collection loops.\nexport function Reference(_models,_variants){\nvar m,l,p,r,n=Object.keys(_models).length,i,k,j,mi,OxModelOrder,OxObjProps={};\nfunction _VariantsCheck(value){return !Object.hasOwn(value,'variants')||value.variants.some(v=>_variants.includes(v));}\n${original.slice(start,end)}\nfor(const modelName of OxModelOrder){m=modelName;mi=_models[m].modelInfo;${original.slice(propertyStart,propertyEnd)}}\n${original.slice(configStart,configEnd)}\nreturn {order:OxModelOrder,properties:OxObjProps,configs:ls};}\n`;
const temporary=await mkdtemp(join(tmpdir(),'mu-vary-original-oracle-'));
const oracle=join(temporary,'oracle.mjs');await writeFile(oracle,module);
const {Reference}=await import(pathToFileURL(oracle));
const loaded=await LoadOriginalModels(process.env.OXYD_ROOT);
const models=JSON.parse(JSON.stringify(loaded.models));
for(const variants of [['WJS','W2D'],['UCS','U3D']]){
 const expected=Reference(models,variants);const actual=ComposeModels(models,{variants});
 assert.deepEqual(actual.order,expected.order);
 const selected={};for(const [name,value] of Object.entries(actual.properties))if(value.kind!=='callback')selected[name]={type:value.type,default:value.default,static:value.static,...(value.static?{model:actual.propertyOwners[name]}:{})};
 assert.deepEqual(JSON.parse(JSON.stringify(selected)),JSON.parse(JSON.stringify(expected.properties)));
 assert.deepEqual(JSON.parse(JSON.stringify(actual.configs)),expected.configs);
 for(const id of actual.order){
  for(const [name,body] of Object.entries(models[id].modelInfo.methodes??{}))if(name!=='ConstructorStr')assert.equal(actual.methods[id+'_'+name].body.source,body.source);
  for(const [name,body] of Object.entries(models[id].modelInfo.staticMethodes??{}))if(!Object.hasOwn(models[id].modelInfo.methodes??{},name))assert.equal(actual.methods[id+'_'+name].body.source,body.source);
 }
 console.log(JSON.stringify({variants,models:actual.order.length,virtual:actual.virtualModels.length,concrete:actual.concreteModels.length,methods:Object.keys(actual.methods).length,declaredProperties:Object.keys(selected).length,configs:Object.keys(actual.configs).length,oracle:'original loops match'}));
}
