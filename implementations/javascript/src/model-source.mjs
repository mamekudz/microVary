import { parse, tokenizer } from 'acorn';
import { CheckText, Options, Fail, SafeKey } from './data.mjs';
import { ComposeModels } from './inheritance.mjs';
/** Parse JavaScript object source without evaluating expressions or methods. */
export function ParseModelSource(_source, _options = {}) {
  const options = Options(_options); CheckText(_source,options.maxInput);
  if (!['error','last'].includes(_options.duplicateKeys ?? 'error')) Fail('INVALID_OPTION','duplicateKeys must be error or last.');
  let program;
  try {
    const tokens = tokenizer(_source,{ecmaVersion:2022}); let depth=0;
    for (;;) {
      const token=tokens.getToken(); if (token.type.label==='eof') break;
      if (['{','[','(','${'].includes(token.type.label) && ++depth>options.maxDepth) Fail('DEPTH_LIMIT','Model syntax nesting exceeds the limit.');
      if (['}',']',')'].includes(token.type.label)) depth--;
    }
    program=parse('('+_source+'\n)',{ecmaVersion:2022,sourceType:'script'});
  } catch(error) { if(error.code) throw error; Fail('MODEL_SYNTAX',error.message,{offset:Math.max(0,(error.pos ?? 1)-1)}); }
  const expression=program.body[0]?.expression;
  if(program.body.length!==1 || expression?.type!=='ObjectExpression') Fail('INVALID_MODEL','Expected one model object expression.');
  function Read(node,depth=0) {
    if(depth>options.maxDepth) Fail('DEPTH_LIMIT','Model data nesting exceeds the limit.');
    if(node.type==='ObjectExpression') {
      const object=Object.create(null);
      for(const property of node.properties) {
        if(property.type!=='Property'||property.computed||property.kind!=='init'||property.method||property.shorthand) Fail('MODEL_SYNTAX','Only explicit own data members are supported.');
        const key=property.key.type==='Identifier'?property.key.name:property.key.value;
        const name=typeof key==='number'&&Number.isFinite(key)?String(key):key;
        if(typeof name!=='string') Fail('MODEL_SYNTAX','Model member keys must be strings.');
        SafeKey(name);if(Object.hasOwn(object,name)&&_options.duplicateKeys!=='last') Fail('DUPLICATE_KEY',`Duplicate model member: ${name}.`);
        object[name]=Read(property.value,depth+1);
      }
      return object;
    }
    if(node.type==='ArrayExpression') {
      if(node.elements.some(item=>!item||item.type==='SpreadElement')) Fail('MODEL_SYNTAX','Sparse arrays and spread are not data.');
      return node.elements.map(item=>Read(item,depth+1));
    }
    if(node.type==='Literal'&&!node.regex&&!node.bigint) {
      if(typeof node.value==='number'&&!Number.isFinite(node.value)) Fail('INVALID_VALUE','Nonfinite model number.');
      return node.value;
    }
    if(node.type==='UnaryExpression'&&['-','+'].includes(node.operator)&&node.argument.type==='Literal'&&typeof node.argument.value==='number') {
      if(!Number.isFinite(node.argument.value)) Fail('INVALID_VALUE','Nonfinite model number.');
      return node.operator==='-'?-node.argument.value:node.argument.value;
    }
    return {kind:node.type==='FunctionExpression'||node.type==='ArrowFunctionExpression'?'function':'expression',source:_source.slice(node.start-1,node.end-1)};
  }
  return Read(expression);
}
export function ComposeModelSources(_sources, _options = {}) {
  if(!_sources||typeof _sources!=='object'||Array.isArray(_sources)) Fail('INVALID_MODELS','Expected named model sources.');
  if(![null,Object.prototype].includes(Object.getPrototypeOf(_sources))||Object.getOwnPropertySymbols(_sources).length) Fail('INVALID_INPUT','Expected a plain source record without symbol keys.');
  const options=Options(_options); const models=Object.create(null); let total=0;
  if(Object.keys(_sources).length>options.maxModels) Fail('MODEL_LIMIT','Too many model sources.');
  for(const [id,descriptor] of Object.entries(Object.getOwnPropertyDescriptors(_sources))) {
    SafeKey(id);if(!Object.hasOwn(descriptor,'value')) Fail('INVALID_INPUT','Source accessors are not supported.');
    CheckText(descriptor.value,options.maxInput);total+=descriptor.value.length;
    if(total>options.maxTotalOutput) Fail('INPUT_LIMIT','Combined sources exceed the limit.');
    models[id]=ParseModelSource(descriptor.value,options);
  }
  return ComposeModels(models,_options);
}
