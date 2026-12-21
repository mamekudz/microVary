import {parse} from 'acorn';
import {Fail,CheckText,Options} from './data.mjs';
import {ParseModelSource} from './model-source.mjs';

// Oxyd's line-oriented target blocks. Keep typed comments and UCS metadata.
export function SelectMethodSource(_source,_variants=['WJS']) {
  let active=true,block=false;const lines=[];
  for(const line of _source.split('\n')) {
    const tag=line.trim().match(/^(?:\/\/|\/\*)@(ONLY|NEVER)_(ANY|ALL)_OF:(.*)$/);
    if(tag){if(block)Fail('TARGET_SYNTAX','Nested original target blocks are not supported.');block=true;const values=tag[3].trim().split(',').map(v=>v.trim());const match=tag[2]==='ANY'?values.some(v=>_variants.includes(v)):_variants.every(v=>values.includes(v));active=tag[1]==='ONLY'?match:!match;continue;}
    if(/^\s*\/\/@END(?:\*\/)?\s*$/.test(line)){if(!block)Fail('TARGET_SYNTAX','Unexpected target end.');active=true;block=false;continue;}
    if(active)lines.push(line);
  }
  if(block)Fail('TARGET_SYNTAX','Unclosed target block.');return lines.join('\n');
}
function _Metadata(_source) {
  const result={types:{},returnType:'void',usings:[],casts:{}};
  for(const line of _source.split('\n')) {
    const match=line.match(/^\s*\/\/@UCS:(.*)$/);if(!match)continue;
    const data=ParseModelSource(match[1]);
    Object.assign(result.types,data.types??{});Object.assign(result.casts,data.casts??{});
    if(data.returnType)result.returnType=data.returnType;
    if(data.usings)result.usings.push(...data.usings);
  }
  if(typeof result.returnType!=='string'||Object.values(result.types).some(type=>typeof type!=='string'))Fail('TYPE_METADATA','Type metadata must contain strings.');
  return result;
}
export function AnalyzeMethod(_source,_options={}) {
  const options=Options(_options);CheckText(_source,options.maxInput);
  // Reuse the bounded source parser before constructing the annotated syntax tree.
  ParseModelSource('{method:'+_source+'}',options);
  let node;try{node=parse('('+_source+'\n)',{ecmaVersion:2022}).body[0].expression;}catch(e){Fail('METHOD_SYNTAX',e.message);}
  if(node.type!=='FunctionExpression'||node.async||node.generator)Fail('METHOD_SYNTAX','Expected an ordinary original-style function.');
  const metadata=_Metadata(_source);const parameters=[];let previous=_source.indexOf('(')+1;
  for(const param of node.params){const target=param.type==='AssignmentPattern'?param.left:param;
    if(target.type!=='Identifier')Fail('METHOD_SYNTAX','Callback signatures require named parameters.');
    const type=_source.slice(previous,target.start-1).match(/\/\*#([^]*?)\*\/\s*$/)?.[1]??metadata.types[target.name]??'';
    const value=param.type==='AssignmentPattern'?_source.slice(param.right.start-1,param.right.end-1):'';
    parameters.push({name:target.name,type,default:value});if(type)metadata.types[target.name]=type;previous=param.end-1;
  }
  const resultType=_source.slice(previous,node.body.start-1).match(/\/\*#([^]*?)\*\//)?.[1]??metadata.returnType;
  // Local type markers remain in source and are also available to downstream converters.
  for(const match of _source.matchAll(/\/\*#([^*]+)\*\/\s*(?:this\.)?([A-Za-z_$][\w$]*)/g))if(!match[1].startsWith('('))metadata.types[match[2]]=match[1];
  return {...metadata,returnType:resultType,parameters};
}

/** Read library constructor/prototype declarations without executing the library. */
export function ParseLibrarySource(_source,_name,_options={}) {
  const options=Options(_options);CheckText(_source,options.maxInput);let program;
  try{program=parse(_source,{ecmaVersion:2022});}catch(e){Fail('LIBRARY_SYNTAX',e.message);}
  const constructor=program.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===_name);
  if(!constructor)Fail('UNKNOWN_LIBRARY','Missing library constructor: '+_name);
  const source=_source.slice(constructor.start,constructor.end), metadata=_Metadata(source);
  const properties=Object.create(null),methods=Object.create(null),members=new Map();
  for(const statement of constructor.body.body){
    const expression=statement.expression;
    if(statement.type==='EmptyStatement')continue;
    if(expression?.type!=='AssignmentExpression'||expression.operator!=='='||expression.left.type!=='MemberExpression'||expression.left.object.type!=='ThisExpression'||expression.left.computed)Fail('LIBRARY_SYNTAX','Library constructor must declare own fields.',{library:_name});
    const name=expression.left.property.name;
    const prefix=_source.slice(_source.lastIndexOf('\n',statement.start)+1,statement.start);
    const type=prefix.match(/\/\*#(.*?)\*\//)?.[1]??metadata.types[name]??'';
    if(!Object.hasOwn(properties,name))properties[name]={type,default:{kind:'expression',source:_source.slice(expression.right.start,expression.right.end)},static:false};
  }
  for(const statement of program.body){let node=statement.expression;const targets=[];
    while(node?.type==='AssignmentExpression'&&node.operator==='='){const target=node.left;
      if(target.type==='MemberExpression'&&!target.computed){let owner=target.object,isStatic=true;
        if(owner.type==='MemberExpression'&&!owner.computed&&owner.property.name==='prototype'){isStatic=false;owner=owner.object;}
        if(owner.type==='Identifier'&&owner.name===_name)targets.push({name:target.property.name,static:isStatic});
      }node=node.right;
    }
    if(!targets.length)continue;
    for(const target of targets){const entry=members.get(target.name)??{};entry[target.static?'static':'prototype']=node;members.set(target.name,entry);}
  }
  for(const [name,entry]of members){if(!entry.prototype||['Clone','Create'].includes(name))continue;
    const body=_source.slice(entry.prototype.start,entry.prototype.end);
    if(entry.prototype.type==='FunctionExpression')methods[name]={body:{kind:'function',source:body},static:!!entry.static};
    else properties[name]={type:metadata.types[name]??'',default:{kind:'expression',source:body},static:!!entry.static};
  }
  return {properties,methods,metadata};
}

// Resolve lexical scopes before binding external identifiers. Property names,
// labels, local variables and shadowed names must never become engine bindings.
export function BindEnvironment(_source,_options={}) {
  const options=Options(_options);CheckText(_source,options.maxTotalOutput);
  let ast;try{ast=parse(_source,{ecmaVersion:2022,sourceType:'module'});}catch(e){Fail('CLASS_SYNTAX',e.message,{offset:e.pos});}
  const references=[],bindings=new WeakSet();
  const Scope=(parent,func=false)=>({parent,func,names:new Set()});const root=Scope(null,true);
  function Declare(node,scope){if(!node)return;if(node.type==='Identifier'){scope.names.add(node.name);bindings.add(node);}else if(node.type==='AssignmentPattern'){Declare(node.left,scope);}else if(node.type==='RestElement')Declare(node.argument,scope);else if(node.type==='ArrayPattern')node.elements.forEach(n=>Declare(n,scope));else if(node.type==='ObjectPattern')node.properties.forEach(n=>Declare(n.type==='RestElement'?n.argument:n.value,scope));}
  function Walk(node,scope,parent=null,key='') {
    if(!node||typeof node!=='object')return;
    if(Array.isArray(node)){node.forEach(n=>Walk(n,scope,parent,key));return;}
    if(!node.type)return;
    if(['FunctionDeclaration','FunctionExpression','ArrowFunctionExpression'].includes(node.type)){
      if(node.type==='FunctionDeclaration')Declare(node.id,scope);
      scope=Scope(scope,true);Declare(node.id,scope);node.params.forEach(p=>Declare(p,scope));scope.names.add('arguments');
    }else if(['BlockStatement','ForStatement','ForInStatement','ForOfStatement','SwitchStatement','CatchClause'].includes(node.type)){scope=Scope(scope);if(node.type==='CatchClause')Declare(node.param,scope);}
    if(node.type==='VariableDeclaration'){let target=scope;if(node.kind==='var')while(!target.func)target=target.parent;node.declarations.forEach(d=>Declare(d.id,target));}
    if(node.type==='ClassDeclaration')Declare(node.id,scope);
    if(node.type==='ClassExpression'){scope=Scope(scope);Declare(node.id,scope);}
    if(node.type==='Identifier'){
      if(bindings.has(node))return;
      if((parent?.type==='MemberExpression'&&key==='property'&&!parent.computed)||(['Property','MethodDefinition','PropertyDefinition'].includes(parent?.type)&&key==='key'&&!parent.computed)||['LabeledStatement','BreakStatement','ContinueStatement'].includes(parent?.type))return;
      references.push({node,scope,parent,key});return;
    }
    for(const [k,v]of Object.entries(node))if(!['start','end','type'].includes(k))Walk(v,scope,node,k);
  }
  Walk(ast,root);
  const standard=new Set('undefined NaN Infinity Object Array Number String Boolean Math JSON Date RegExp Map Set WeakMap WeakSet Promise Symbol BigInt Error TypeError RangeError SyntaxError ReferenceError Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Float32Array Float64Array ArrayBuffer DataView parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent encodeURI decodeURI'.split(' '));
  const requirements=new Set(),edits=new Map();
  for(const ref of references){let scope=ref.scope;while(scope&&!scope.names.has(ref.node.name))scope=scope.parent;
    if(scope||standard.has(ref.node.name))continue;
    let environmentScopes=0;for(let s=ref.scope;s;s=s.parent)if(s.names.has('__muEnvironment'))environmentScopes++;
    if(environmentScopes>1)Fail('BINDING_COLLISION','A method shadows the generated engine binding.');
    requirements.add(ref.node.name);
    let value='__muEnvironment['+JSON.stringify(ref.node.name)+']';
    if(ref.parent?.type==='CallExpression'&&ref.key==='callee')value='(0, '+value+')';
    if(ref.parent?.type==='Property'&&ref.parent.shorthand)value=ref.node.name+': '+value;
    edits.set(ref.node.start,{end:ref.node.end,value});
  }
  let source=_source;for(const [start,{end,value}]of [...edits].sort((a,b)=>b[0]-a[0]))source=source.slice(0,start)+value+source.slice(end);
  return {source,requirements:[...requirements].sort()};
}
