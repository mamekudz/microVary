import {ValidateSourceArtifact} from "./source-artifact.mjs";
import {parse} from 'acorn';
import {ComposeModels} from './inheritance.mjs';
import {CopyData,Options,Fail,SafeKey} from './data.mjs';
import {ParseModelSource} from './model-source.mjs';
import {AnalyzeMethod,SelectMethodSource,BindEnvironment} from './class-source.mjs';
export {AnalyzeMethod,SelectMethodSource,ParseLibrarySource} from './class-source.mjs';
const FN=source=>({kind:'function',source});
function _Name(value){if(typeof value!=='string'||! /^[A-Za-z_$][\w$]*$/.test(value))Fail('INVALID_IDENTIFIER','Invalid class/member identifier.');SafeKey(value);return value;}
function _Expression(value,type='') {
  if(value===undefined)return null;
  if(value&&typeof value==='object'&&['expression','function'].includes(value.kind))return value.source;
  if(type==='string')return JSON.stringify(value);
  if(typeof value==='string')return value;
  return JSON.stringify(value);
}
function _CheckExpression(source){try{const ast=parse('('+source+'\n)',{ecmaVersion:2022});if(ast.body.length!==1)throw new Error('Expected one expression.');}catch(e){Fail('DEFAULT_SYNTAX',e.message);}}
/** Generate an ESM class factory; generation never executes supplied code. */
export function GenerateClass(_models,_options={}) {
  const options=Options(_options),variants=_options.variants??['WJS'];
  let work=0;const Step=()=>{if(++work>(options.maxGraphSteps??1_000_000))Fail('GRAPH_LIMIT','Class generation work limit exceeded.');};
  const className=_Name(_options.className??'OxydObject');
  if(['__muEnvironment','CreateModelClass','Object','Error'].includes(className))Fail('INVALID_IDENTIFIER','Reserved generator name.');
  const input=CopyData(_models,0,options);
  const none={modelInfo:{id:0,idName:'None',version:0,isVirtual:true,methodes:{OnIntoLife:FN('function()/*#bool*/{return false;}')}}};
  const models={None:input.None??none,...input};
  const plan=ComposeModels(models,{...options,variants,...(options.roots?{roots:['None',...options.roots]}:{})});
  const engine=CopyData(options.engine??{},0,options),libraries=CopyData(options.libraries??{},0,options);
  const methods={},properties={...engine.properties},callbacks={},delegates={},signatures={};
  const series=CopyData(options.series??{},0,options),types={...(engine.metadata?.types??{})};
  const usings=new Set(),casts={};
  const CollectMetadata=value=>{for(const item of value?.usings??[]){if(typeof item!=='string')Fail('TYPE_METADATA','Using names must be strings.');usings.add(item);}Object.assign(casts,value?.casts??{});};
  CollectMetadata(engine.metadata);
  const AddMethod=(name,body,isStatic=true)=>{_Name(name);methods[name]={name,body,static:isStatic,generated:true};};
  for(const [name,value]of Object.entries(engine.methods??{}))methods[name]={...value,name};
  Object.assign(methods,plan.methods);
  const resourceProperties={};for(const group of Object.values(series))for(const [name,value]of Object.entries(group)){_Name(name);if(!Number.isSafeInteger(value))Fail('INVALID_RESOURCE','Resource offsets must be integers.');resourceProperties[name]={type:'const int',default:value,static:true};}
  for(const id of plan.order){
    const info=plan.models[id].modelInfo;Object.assign(properties,resourceProperties);
    for(const kind of ['properties','staticProperties'])for(const [name,value]of Object.entries(info[kind]??{}))if(!value.variants||value.variants.some(v=>variants.includes(v)))properties[name]={...value,static:kind==='staticProperties'};
    for(const name of Object.keys(info.methodes??{}))if(name.startsWith('On')&&!Object.hasOwn(properties,name)){
      const qualified=id+'_'+name;const selected=SelectMethodSource(methods[qualified].body.source,variants);
      const signature=AnalyzeMethod(selected,options);
      const suffix=signature.parameters.map(p=>p.type+(p.default?'_'+p.default.toUpperCase().replace(/[."]/g,'_'):'')).join('_').toUpperCase();
      const type='METH_'+signature.returnType.toUpperCase()+(suffix?'_'+suffix:'');
      const fallback='None_'+name;
      if(delegates[type]&&JSON.stringify(delegates[type])!==JSON.stringify(signature)){
        // Parameter names/local metadata can differ; delegate identity is types/defaults.
        const shape=s=>JSON.stringify([s.returnType,s.parameters.map(p=>[p.type,p.default])]);
        if(shape(delegates[type])!==shape(signature))Fail('DELEGATE_COLLISION','Ambiguous delegate signature: '+type);
      }
      delegates[type]=signature;callbacks[name]={type,fallback,signatureFrom:qualified};
      if(!Object.hasOwn(methods,fallback)){
        const result={double:'0.0',bool:'false',int:'0'}[signature.returnType]??'null';
        AddMethod(fallback,FN('function '+fallback+'('+signature.parameters.map(p=>(p.type?'/*#'+p.type+'*/':'')+p.name).join(',')+')/*#'+signature.returnType+'*/{\n'+(signature.returnType&&signature.returnType!=='void'?'return '+result+';\n':'')+'}'),false);
      }
      properties[name]={type,default:'this.'+fallback,static:false};
    }
  }
  // Library constructor fields and prototype members follow model declarations.
  for(const id of [...plan.libraries,...(options.extraLibraries??[])]){
    const library=libraries[id];if(!library)Fail('UNKNOWN_LIBRARY','Missing library definition: '+id,{library:id});
    CollectMetadata(library.metadata);
    Object.assign(properties,library.properties??{});
    for(const [name,value]of Object.entries(library.methods??{}))if(!['Clone','Create'].includes(name)){_Name(name);methods[name]={...value,name};}
  }
  Object.assign(properties,engine.finalProperties??{});
  properties.modelId={type:'int',default:0,static:false};
  const ids={},names={},versions={},stringVersions={},unique=[],layers=[],dependencies={},constants={},idNames=new Set();
  for(const [index,id]of plan.declarationOrder.entries()){
    const info=plan.models[id].modelInfo;const number=options.modelIds?.[id]??info.id;
    if(!Number.isSafeInteger(number)||number<0||(id==='None'&&number!==0)||Object.hasOwn(ids,number))Fail('MODEL_ID','Missing, duplicate or invalid numeric model ID.',{modelId:id});
    ids[number]=index;const name=info.idName??id;if(typeof name!=='string'||idNames.has(name))Fail('MODEL_ID','Invalid/duplicate idName.',{modelId:id});idNames.add(name);names[name]=number;
    const constant='OXOBJID_'+id.toUpperCase();if(Object.hasOwn(constants,constant))Fail('MODEL_ID','Case-folded model constant collision.');constants[constant]=index;
    versions[number]=number===0?0:info.version??0;stringVersions[number]=String(versions[number]);
    unique.push(info.isUnique??false);layers.push(info.layer??options.defaultLayer??0);
  }
  for(const id of plan.declarationOrder){const found=new Set();const Visit=(name,depth=0)=>{Step();if(found.has(name))return;if(depth>options.maxDepth)Fail('DEPTH_LIMIT','Model dependency depth exceeded.');found.add(name);const info=plan.models[name].modelInfo;for(const child of [...info.inherits,...info.usings])Visit(child,depth+1);};Visit(id);found.delete(id);const number=options.modelIds?.[id]??plan.models[id].modelInfo.id;dependencies[ids[number]]=[...found].map(name=>ids[options.modelIds?.[name]??plan.models[name].modelInfo.id]);}
  const Static=(name,value,type)=>{properties[name]={type,default:value,static:true};};
  Static('MODELID_MAP',ids,'Dictionary<int,int>');Static('MODELID_NAMES',names,'Dictionary<string,int>');
  Static('MODELID_VERSIONS',versions,'Dictionary<int,double>');Static('MODELID_STRVERSIONS',stringVersions,'Dictionary<int,string>');Static('MODELID_DEPS',dependencies,'Dictionary<int,int[]>');
  Static('MODELID_ISUNIQUE',unique,'bool[]');
  Static('STDLAYERS_BY_MODELID',{kind:'expression',source:'['+layers.map(v=>_Expression(v)).join(',')+']'},'int[]');
  for(const [name,value]of Object.entries(constants))Static(name,value,'const int');
  for(const [event,list]of Object.entries(plan.lifecycle))AddMethod(event+'Models',FN('function(){\n'+list.map(name=>className+'['+JSON.stringify(name)+']();').join('\n')+'\n}'));
  for(const [event,field,type]of [['OnIntoLife','intoLifeMeths','METH_BOOL_OXYDOBJECT[]'],['OnIntoMorph','intoMorphMeths','METH_BOOL_OXYDOBJECT_INT[]']])Static(field,{kind:'expression',source:'['+plan.declarationOrder.map(id=>className+'['+JSON.stringify(plan.dispatch[id][event].wrapper)+']').join(',')+']'},type);
  // Constructor fields are captured before configuration creates static entries,
  // matching the original ThisDefinitions / SetUpConfig order.
  const instanceProperties=Object.fromEntries(Object.entries(properties).filter(([,v])=>!v.static));
  const configSprites={};
  for(const [name,value]of Object.entries(plan.configs)){
    if(['world','landscape'].includes(value.place)&&value.spriteSeries)configSprites[value.spriteSeries]=value.spriteSeries;
    if(!['int','double','bool','string'].includes(value.type))continue;
    if(value.type==='int')for(const [key,item]of Object.entries(value.enumeration??{}))Static(key,item.value,value.type);
    const fallback={int:0,double:0,bool:false,string:''}[value.type];Static(name,value.default??fallback,value.type);
  }
  for(const [group,prefix,field]of [['tilesSeries','tiles_','TILESERIES'],['spritesSeries','sprites_','SPRITESERIES']])Static(field,Object.fromEntries(Object.entries(series[group]??{}).map(([name,value])=>[name.startsWith(prefix)?name.slice(prefix.length):name,value])),'Dictionary<string,int>');
  Static('CONFIGFORMSPRITESERIES',configSprites,'Dictionary<string,int>');
  const setup=[];for(const name of Object.keys(plan.configs))if(properties[name]){const value=_Expression(properties[name].default,properties[name].type);if(value===null)continue;setup.push(className+'['+JSON.stringify(name)+']='+value+';\nif(_conf!=null&&_conf['+JSON.stringify(name)+']!=null)'+className+'['+JSON.stringify(name)+']=_conf['+JSON.stringify(name)+'];');}
  AddMethod('SetUpConfig',FN('function(/*#JObject*/_conf){\n'+setup.join('\n')+'\n}'));
  const constructor=[];for(const [name,property]of Object.entries(instanceProperties)){_Name(name);const value=_Expression(property.default,property.type);if(value!==null){_CheckExpression(value);constructor.push('this['+JSON.stringify(name)+']='+value+';');}else constructor.push('this['+JSON.stringify(name)+'];');types[name]=property.type??'';}
  const lines=['export default function CreateModelClass(__muEnvironment = {}) {','function '+className+'(_landscape){',...constructor,'}'];
  for(const [name,method]of Object.entries(methods)){
    _Name(name);if(method.body?.kind!=='function')Fail('INVALID_METHOD','Expected method source descriptor.',{method:name});
    if(method.static&&['name','length','arguments','caller'].includes(name))Fail('MEMBER_COLLISION','Reserved function member: '+name);
    if(method.body.sourceArtifact){const origin=ValidateSourceArtifact(method.body.sourceArtifact);if(origin.text!==method.body.source)Fail('INVALID_SOURCE_ARTIFACT','Method source does not match artifact.');}
    const selected=SelectMethodSource(method.body.source,variants);signatures[name]=AnalyzeMethod(selected,options);CollectMetadata(signatures[name]);
    lines.push((method.static?className+'['+JSON.stringify(name)+']=':'')+className+'.prototype['+JSON.stringify(name)+']=('+selected+'\n);');
  }
  for(const [name,property]of Object.entries(properties)){_Name(name);types[name]=property.type??'';if(!property.static)continue;if(['name','length','arguments','caller'].includes(name))Fail('MEMBER_COLLISION','Reserved function member: '+name);const value=_Expression(property.default,property.type);if(value===null)continue;_CheckExpression(value);lines.push(className+'['+JSON.stringify(name)+']='+className+'.prototype['+JSON.stringify(name)+']=('+value+'\n);');}
  lines.push('return '+className+';','}');
  const classMetadata={className,types,usings:[...usings],casts};
  let annotatedSource=lines.join('\n').replace('function '+className+'(_landscape){','function '+className+'(_landscape){\n//@UCS:'+JSON.stringify(classMetadata));
  const staticBindings=new Set();
  function Inspect(node){if(!node||typeof node!=='object')return;if(Array.isArray(node)){node.forEach(Inspect);return;}
    if(node.type==='MemberExpression'&&node.object.type==='Identifier'&&node.object.name===className){const name=node.computed?(node.property.type==='Literal'?node.property.value:null):node.property.name;
      if(typeof name==='string'&&name!=='prototype'&&!Object.hasOwn(properties,name)&&!Object.hasOwn(methods,name))staticBindings.add(name);
    }for(const [key,value]of Object.entries(node))if(!['start','end'].includes(key))Inspect(value);
  }
  Inspect(parse(annotatedSource,{ecmaVersion:2022,sourceType:'module'}));
  const requiredStatics=[...staticBindings].sort();
  const inject=requiredStatics.map(name=>{_Name(name);return 'if(!Object.prototype.hasOwnProperty.call(__muEnvironment.classStatics??{},'+JSON.stringify(name)+'))throw new Error('+JSON.stringify('Missing engine class member: '+name)+');\n'+className+'['+JSON.stringify(name)+']='+className+'.prototype['+JSON.stringify(name)+']=__muEnvironment.classStatics['+JSON.stringify(name)+'];';}).join('\n');
  annotatedSource=annotatedSource.replace('function '+className+'(_landscape){',inject+'\nfunction '+className+'(_landscape){');
  const bound=BindEnvironment(annotatedSource,options);
  const guard='\nfor(const name of '+JSON.stringify(bound.requirements)+')if(!Object.prototype.hasOwnProperty.call(__muEnvironment,name))throw new Error("Missing engine binding: "+name);\n';
  const source=bound.source.replace('CreateModelClass(__muEnvironment = {}) {','CreateModelClass(__muEnvironment = {}) {'+guard);
  const sourceOrigins=Object.fromEntries(Object.entries(methods).filter(([,m])=>m.body.sourceArtifact).map(([name,m])=>[name,m.body.sourceArtifact]));
  const result={sourceOrigins,source,annotatedSource,requirements:bound.requirements,staticBindings:requiredStatics,metadata:{...classMetadata,delegates,signatures,callbacks,modelIds:ids,modelNames:names,virtualModels:plan.virtualModels,concreteModels:plan.concreteModels},plan};
  if(JSON.stringify(result).length>options.maxTotalOutput)Fail('OUTPUT_LIMIT','Generated class exceeds the output budget.');return result;
}
export function GenerateClassSources(_sources,_options={}) {
  const models=Object.create(null);for(const [id,value]of Object.entries(CopyData(_sources,0,Options(_options))))models[id]=ParseModelSource(value,_options);
  return GenerateClass(models,_options);
}
