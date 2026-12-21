import { CopyData, Options, Fail, SafeKey } from './data.mjs';
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
function _Name(_name) {
  if (typeof _name !== 'string' || !IDENTIFIER.test(_name)) Fail('INVALID_MODEL_ID', 'Expected a model identifier.');
  SafeKey(_name); return _name;
}
function _Record(_value, _label) {
  if (!_value || typeof _value !== 'object' || Array.isArray(_value)) Fail('INVALID_MODEL', `Expected a record: ${_label}.`);
  return _value;
}
function _List(_value, _label) {
  if (!Array.isArray(_value) || _value.some(value => typeof value !== 'string')) Fail('INVALID_MODEL', `Expected a string array: ${_label}.`);
  return _value;
}
function _Setup(_models, _options) {
  const options = Options(_options); const models = CopyData(_models, 0, options);
  const names = Object.keys(_Record(models, 'models'));
  if (!names.length || names.length > options.maxModels) Fail('MODEL_LIMIT', 'Invalid model count.');
  const maxSteps = _options.maxGraphSteps ?? 1_000_000;
  if (!Number.isSafeInteger(maxSteps) || maxSteps < 1 || maxSteps > 1_000_000) Fail('INVALID_LIMIT', 'Invalid maxGraphSteps.');
  let steps = 0;
  function Step() { if (++steps > maxSteps) Fail('GRAPH_LIMIT', 'Model composition work limit exceeded.'); }
  for (const name of names) {
    _Name(name); const info = _Record(_Record(models[name], name).modelInfo, name + '.modelInfo');
    if (info.inherits === undefined) info.inherits = [];
    if (info.usings === undefined) info.usings = [];
    for (const key of ['inherits','usings']) for (const dependency of _List(info[key], name + '.' + key)) { Step(); _Name(dependency); }
    if (info.isVirtual !== undefined && typeof info.isVirtual !== 'boolean') Fail('INVALID_MODEL', 'isVirtual must be boolean.', {modelId:name});
  }
  let declarationOrder = names;
  if (_options.roots !== undefined) {
    const roots = _List(_options.roots, 'roots'); const selected = new Set();
    for (const id of roots) { _Name(id); if (!Object.hasOwn(models,id)) Fail('UNKNOWN_MODEL', `Unknown model: ${id}.`, {modelId:id}); selected.add(id); }
    // Like the original used-model collector: roots first, then recursive
    // inherits/usings discovery. A using cycle is legal and terminates by identity.
    const Visit = (id, depth) => {
      if (depth > options.maxDepth) Fail('DEPTH_LIMIT', 'Dependency traversal exceeds the limit.', {modelId:id});
      const info = models[id].modelInfo;
      for (const kind of ['inherits','usings']) for (const dependency of info[kind]) {
        Step(); if (!Object.hasOwn(models,dependency)) Fail(kind === 'inherits' ? 'UNKNOWN_BASE' : 'UNKNOWN_USING', `Unknown ${kind} model: ${dependency}.`, {modelId:id,dependency});
        if (!selected.has(dependency)) { selected.add(dependency); Visit(dependency,depth+1); }
      }
    };
    for (const id of roots) Visit(id,0);
    declarationOrder = [...selected];
  }
  for (const id of declarationOrder) for (const kind of ['inherits','usings']) for (const dependency of models[id].modelInfo[kind]) {
    Step(); if (!Object.hasOwn(models,dependency)) Fail(kind === 'inherits' ? 'UNKNOWN_BASE' : 'UNKNOWN_USING', `Unknown ${kind} model: ${dependency}.`, {modelId:id,dependency});
  }
  const state = new Map(); const chain = [];
  function Check(id) {
    Step();
    if (state.get(id) === 1) Fail('INHERITANCE_CYCLE', 'Cyclic model inheritance.', {modelId:id,chain:[...chain.slice(chain.indexOf(id)),id]});
    if (state.get(id) === 2) return;
    if (chain.length > options.maxDepth) Fail('DEPTH_LIMIT', 'Inheritance depth exceeds the limit.', {modelId:id});
    state.set(id,1); chain.push(id);
    for (const dependency of models[id].modelInfo.inherits) Check(dependency);
    chain.pop(); state.set(id,2);
  }
  for (const id of declarationOrder) Check(id);
  // Preserve Oxyd's stable repeated-scan algorithm. DFS/C3/left-to-right base
  // merging would change independent-base precedence and diamond behavior.
  const order = []; const done = new Set();
  while (order.length < declarationOrder.length) {
    for (const id of declarationOrder) {
      Step(); if (done.has(id)) continue;
      if (models[id].modelInfo.inherits.every(dependency => { Step(); return done.has(dependency); })) { order.push(id); done.add(id); }
    }
  }
  return {options, models:Object.fromEntries(declarationOrder.map(id=>[id,models[id]])), declarationOrder, order, Step};
}
export function ResolveModelGraph(_models, _options = {}) {
  const {models,declarationOrder,order} = _Setup(_models,_options);
  return {models,declarationOrder,order,concreteModels:order.filter(id=>!models[id].modelInfo.isVirtual),virtualModels:order.filter(id=>models[id].modelInfo.isVirtual)};
}
/** Compose model declarations using the original Oxyd collection rules.
 * Function bodies remain source data; this never executes or implicitly chains them.
 */
export function ComposeModels(_models, _options = {}) {
  const {models,declarationOrder,order,Step,options} = _Setup(_models,_options);
  const variants = _List(_options.variants ?? [], 'variants');
  const properties = Object.create(null), methods = Object.create(null), configs = Object.create(null);
  const propertyOwners = Object.create(null), configOwners = Object.create(null), callbacks = Object.create(null);
  const resources = {tiles:[],sprites:[],sounds:[],images:[]}; const libraries = [];
  const lifecycle = {Init:[],Start:[],Exit:[]}; const dispatch = Object.create(null);
  const collisions = [];
  function Included(value) { return !Object.hasOwn(value,'variants') || _List(value.variants,'variants').some(v=>variants.includes(v)); }
  function Method(id,name,value,isStatic,generated=false) {
    Step(); _Name(name);
    if (!value || value.kind !== 'function' || typeof value.source !== 'string') Fail('INVALID_METHOD', 'Methods must be inert function-source descriptors.', {modelId:id,method:name});
    const qualified = id + '_' + name;
    if (Object.hasOwn(methods,qualified) && methods[qualified].modelId !== id) Fail('METHOD_COLLISION', `Ambiguous qualified method: ${qualified}.`, {modelId:id});
    methods[qualified] = {modelId:id,name,static:isStatic,generated,body:value}; return qualified;
  }
  for (const id of order) {
    const info = models[id].modelInfo;
    for (const name of _List(info.libs ?? [],id+'.libs')) { Step(); if (!libraries.includes(name)) libraries.push(name); }
    for (const [kind,list] of Object.entries(info.resources ?? {})) {
      _List(list,id+'.resources.'+kind);
      if (!Object.hasOwn(resources,kind)) resources[kind]=[];
      for (const path of list) { Step(); resources[kind].push({modelId:id,path}); }
    }
    for (const kind of ['properties','staticProperties']) for (const [name,value] of Object.entries(_Record(info[kind] ?? {},id+'.'+kind))) {
      Step(); SafeKey(name); _Record(value,id+'.'+kind+'.'+name); if (!Included(value)) continue;
      if (Object.hasOwn(properties,name)) collisions.push({name,previous:propertyOwners[name],next:id,table:'properties'});
      properties[name] = {...value,static:kind === 'staticProperties'}; propertyOwners[name]=id;
    }
    for (const [name,value] of Object.entries(_Record(info.staticMethodes ?? {},id+'.staticMethodes'))) {
      const qualified = Method(id,name,value,true);
      if (Object.hasOwn(lifecycle,name)) lifecycle[name].push(qualified);
    }
    const instance = _Record(info.methodes ?? {},id+'.methodes');
    dispatch[id] = Object.create(null);
    for (const name of ['OnIntoLife','OnIntoMorph']) {
      const value = instance[name] ?? {kind:'function',source:'function()/*#bool*/{return false;}'};
      const qualified = Method(id,name,value,false,!Object.hasOwn(instance,name));
      const wrapperName = name === 'OnIntoLife' ? 'StaticOnIntoLifeMeth' : 'StaticOnIntoMorphMeth';
      const wrapperSource = name === 'OnIntoLife'
        ? `function ${id}_${wrapperName}(/*#OxydObject*/_oxydObject)/*#bool*/{\n_oxydObject.OnIntoLife=_oxydObject.${qualified};return _oxydObject.OnIntoLife();\n}`
        : `function ${id}_${wrapperName}(/*#OxydObject*/_oxydObject,/*#int*/_toModelId)/*#bool*/{\nif(_oxydObject.${qualified}()){_oxydObject.OnIntoMorph=_oxydObject.${qualified};_oxydObject.modelId=_toModelId;return true;};return false;\n}`;
      const wrapper = Method(id,wrapperName,{kind:'function',source:wrapperSource},true,true);
      // Explicit dispatch, matching Oxyd: no automatic base callback invocation.
      dispatch[id][name] = {method:qualified,wrapper,bindOnSuccess:name==='OnIntoMorph',setModelIdOnSuccess:name==='OnIntoMorph'};
    }
    for (const [name,value] of Object.entries(instance)) {
      if (name === 'ConstructorStr') continue;
      const qualified = Method(id,name,value,false);
      if (name.startsWith('On') && !Object.hasOwn(properties,name)) {
        callbacks[name] = {signatureFrom:qualified,fallback:'None_'+name};
        properties[name] = {kind:'callback',signatureFrom:qualified,default:'this.None_'+name,static:false}; propertyOwners[name]=id;
      }
    }
  }
  // Original runtime configuration collection is first-wins in input order,
  // not last-wins in inheritance order and not a recursive object merge.
  for (const id of declarationOrder) for (const [name,value] of Object.entries(_Record(models[id].modelInfo.configs ?? {},id+'.configs'))) {
    Step(); SafeKey(name); _Record(value,id+'.configs.'+name);
    if (Included(value) && !Object.hasOwn(configs,name)) { configs[name]=value; configOwners[name]=id; }
  }
  const result = {models,declarationOrder,order,concreteModels:order.filter(id=>!models[id].modelInfo.isVirtual),virtualModels:order.filter(id=>models[id].modelInfo.isVirtual),properties,propertyOwners,methods,configs,configOwners,resources,libraries,lifecycle,dispatch,callbacks,collisions};
  if (JSON.stringify(result).length > options.maxTotalOutput) Fail('OUTPUT_LIMIT','Composition output exceeds the limit.');
  return result;
}
