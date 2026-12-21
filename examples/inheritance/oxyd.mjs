// Repository reference loader: reads complete originals; never edits them or executes model code.
// Legacy compatibility is explicit: missing dsp -> empty, duplicate fields -> last value.
import {Reader} from '../../implementations/javascript/src/data.mjs';
import {readFile,readdir} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Expand,Generate,ComposeModels} from '../../implementations/javascript/src/core.mjs';
import {ParseModelSource} from '../../implementations/javascript/src/model-source.mjs';
function HeaderData(value){if(value&&value.kind==='expression'){const reader=new Reader(value.source);const result=reader.Value();reader.End();return result;}if(Array.isArray(value))return value.map(HeaderData);if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,HeaderData(v)]));return value;}
export async function LoadOriginalModels(_oxydRoot) {
const base=join(_oxydRoot,'dev/models')+'/';const sources={};
for(const [id,path] of [
 ['OXBaseModel','oxydbase/OXBaseModels/OXBaseModel.VIR.model.json'],
 ['NGBaseModel','nextgeneration/NGBaseModels/NGBaseModel.VIR.model.json'],
 ['NGPlayerMarbleModel','nextgeneration/NGPlayerMarbleActors/NGPlayerMarbleModel.VIR.model.json'],
 ['OXPlayerColorControlModel','oxydbase/OXPlayerColorControlModels/OXPlayerColorControlModel.VIR.model.json']])sources[id]=await readFile(base+path,'utf8');
for(const path of ['oxydbase/OXPlayerColorControlModels/OXPlayerColorControlModels.VIR.modeltemplate.json','nextgeneration/NGPlayerMarbleActors/NGPlayerMarbleActors.ACT.modeltemplate.json'])Object.assign(sources,Expand(await readFile(base+path,'utf8'), {missing:'empty'}));
const models={};for(const [id,source] of Object.entries(sources)) models[id]=ParseModelSource(source,{duplicateKeys:'last'});
const paths=(await readdir(base,{recursive:true})).filter(path=>/\.model(?:template)?\.json$/.test(path)).map(path=>join(base,path));
const index=new Map();
for(const path of paths.filter(path=>path.endsWith('.model.json')))index.set(path.replace(/\\/g,'/').split('/').at(-1).split('.')[0],{path});
for(const path of paths.filter(path=>path.endsWith('.modeltemplate.json'))){
 try{const text=await readFile(path,'utf8');const split=text.indexOf('//#TEMPLATE:');const header=ParseModelSource(text.slice(0,split),{duplicateKeys:'last'});for(const id of Object.keys(header))index.set(id,{path,template:text.slice(split+12),header:header[id]});}catch{}
}
for(;;){
 const missing=[...new Set(Object.values(models).flatMap(model=>[...(model.modelInfo.inherits??[]),...(model.modelInfo.usings??[])])).values()].filter(id=>!models[id]);
 if(!missing.length)break;
 for(const id of missing){const found=index.get(id);if(!found)throw new Error('Unlocated original model '+id);
  const source=found.template?Generate({[id]:HeaderData(found.header)},found.template,{missing:'empty'})[id]:await readFile(found.path,'utf8');
  models[id]=ParseModelSource(source,{duplicateKeys:'last'});sources[id]=source;
 }
}
return {models,sources};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 if(!process.env.OXYD_ROOT) throw new Error('Set OXYD_ROOT to the trusted original source tree.');
 const {models}=await LoadOriginalModels(process.env.OXYD_ROOT);
 const result=ComposeModels(models,{variants:['WJS','W2D']});
 console.log(JSON.stringify({order:result.order,virtualModels:result.virtualModels,concreteModels:result.concreteModels,methods:Object.keys(result.methods).length,configs:Object.keys(result.configs).length},null,2));
}
