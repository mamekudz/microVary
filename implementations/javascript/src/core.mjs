export { ResolveModelGraph, ComposeModels } from './inheritance.mjs';
import { Lookup, ValueType, FormatNumber, Serialize, Output } from './structured.mjs';
export { FormatNumber } from './structured.mjs';
import { Reader, Evaluate, Fail, Options, CheckText, CopyData, SafeKey } from './data.mjs';
export { VaryError } from './data.mjs';
const CHARACTERS = Object.freeze({ lt: '<', gt: '>', tab: '\t', newline: '\n', slashnewline: '\\\n', quote: '"', singlequote: "'", space: ' ', amp: '&', nbsp: '\u00a0' });
const ATTRIBUTES = new Set(['if', 'ifnot', 'ifin', 'ifnotin', 'ucase', 'lcase', 'expression', 'default', 'value', 'repeat', 'json', 'iftype', 'format', 'precision', 'width', 'prefix']);
const BLOCKS = new Set(['whitespaceclear', 'singlewhitespace']);

function _ParseTemplate(_source, _options) {
  const root = []; const stack = [{ name: null, nodes: root }]; let offset = 0;
  while (offset < _source.length) {
    const start = _source.indexOf('<', offset);
    if (start < 0) { stack.at(-1).nodes.push(_source.slice(offset)); break; }
    if (start > offset) stack.at(-1).nodes.push(_source.slice(offset, start));
    // Historical source-filter comment markers are not i18x tags. Keep their
    // literal delimiter, including inside the original marble UCS block.
    if (_source.slice(Math.max(0, start - 9), start).endsWith('//---- @') && /^<BUILD_[A-Z_]+:/.test(_source.slice(start))) {
      stack.at(-1).nodes.push('<'); offset = start + 1; continue;
    }
    let end = start + 1; let quote = null;
    for (; end < _source.length; end++) {
      const char = _source[end];
      if (quote) { if (char === '\\') end++; else if (char === quote) quote = null; }
      else if (char === '"' || char === "'") quote = char;
      else if (char === '>') break;
    }
    if (end === _source.length) Fail('TAG_SYNTAX', 'Unclosed tag; use <lt/> for a literal less-than operator.', { offset: start });
    const raw = _source.slice(start, end + 1); const closing = raw.startsWith('</'); const self = raw.endsWith('/>');
    const parser = new Reader(raw.slice(closing ? 2 : 1, self ? -2 : -1), _options.maxDepth);
    let name = parser.Identifier(); SafeKey(name);
    while (parser.text[parser.pos] === '.' || parser.text[parser.pos] === '[') {
      if (parser.text[parser.pos] === '.') { parser.pos++; const part = parser.Identifier(); SafeKey(part); name += '.' + part; }
      else {
        const match = /^\[(0|[1-9]\d*)\]/.exec(parser.text.slice(parser.pos));
        if (!match || !Number.isSafeInteger(Number(match[1]))) Fail('TAG_SYNTAX', 'Expected a nonnegative array index.');
        parser.pos += match[0].length; name += match[0];
      }
    }
    if (closing) {
      parser.End();
      if (stack.length === 1 || stack.at(-1).name !== name) Fail('TAG_NESTING', `Unexpected closing tag: ${name}.`, { offset: start });
      stack.pop();
    } else {
      const attributes = []; const keys = new Set();
      if (name === 'context' && parser.Take('=')) { parser.String(); parser.End(); }
      else {
        parser.Space();
        while (parser.pos < parser.text.length) {
          const key = parser.Identifier(); if (keys.has(key)) Fail('TAG_SYNTAX', `Duplicate attribute: ${key}.`, { offset: start }); keys.add(key);
          const value = parser.Take('=') ? parser.String() : true;
          if (!ATTRIBUTES.has(key) && !(name === 'info' && key === 'context')) Fail('UNSUPPORTED_ATTRIBUTE', `Unsupported attribute: ${key}.`, { offset: start });
          attributes.push([key, value]); parser.Space();
        }
      }
      if (attributes.filter(([key]) => key.startsWith('if')).length > 1) Fail('TAG_SYNTAX', 'Use nested tags for multiple conditions.', { offset: start });
      if (keys.has('json') && (attributes.at(-1)[0] !== 'json' || attributes.at(-1)[1] !== true || !self)) Fail('TAG_SYNTAX', 'json must be the last attribute of a self-closing tag.');
      if (['precision','width','prefix'].some(key => keys.has(key)) && !keys.has('format')) Fail('INVALID_FORMAT', 'Numeric modifiers require format.');
      for (const [key, value] of attributes) {
        if (['precision','width'].includes(key) && (typeof value !== 'string' || !/^(0|[1-9]\d*)$/.test(value))) Fail('INVALID_FORMAT', 'Numeric modifiers require quoted nonnegative decimal integers.');
      }
      if ((name === 'context' || name === 'info') && !self) Fail('TAG_SYNTAX', 'Context metadata must be self-closing.', { offset: start });
      const node = { name, attributes, self, raw, nodes: [], offset: start };
      stack.at(-1).nodes.push(node);
      if (!self) {
        if (stack.length > _options.maxDepth) Fail('DEPTH_LIMIT', 'Template nesting exceeds the limit.', { offset: start });
        stack.push(node);
      }
    }
    offset = end + 1;
  }
  if (stack.length !== 1) Fail('TAG_NESTING', `Unclosed tag: ${stack.at(-1).name}.`);
  return root;
}
function _Condition(_value, _condition, _kind) {
  if (typeof _condition !== 'string') Fail('TAG_SYNTAX', 'A condition requires a quoted value.');
  const text = String(_value ?? '');
  const match = _condition.split('|').some(part => {
    if (_kind.endsWith('in')) return text.includes(part);
    const suffix = part.at(-1);
    if (['+', '-', '=', '~', '*'].includes(suffix)) {
      const operand = part.slice(0, -1);
      if (suffix === '*') return text.includes(operand);
      if (suffix === '=') return text === operand;
      if (suffix === '~') return text !== operand;
      const left = Number(_value); const right = Number(operand);
      return Number.isFinite(left) && Number.isFinite(right) && (suffix === '+' ? left > right : left < right);
    }
    return text === part;
  });
  return _kind.startsWith('ifnot') ? !match : match;
}
function _Render(_nodes, _context, _options) {
  let output = '';
  function Add(_text) {
    if (output.length + _text.length > _options.maxOutput) Fail('OUTPUT_LIMIT', 'Expanded model exceeds the output limit.');
    output += _text;
  }
  for (const node of _nodes) {
    if (typeof node === 'string') { Add(node); continue; }
    const { name, attributes, self } = node;
    if (name === 'context' || name === 'info') { Add(node.raw); continue; }
    if (BLOCKS.has(name)) {
      if (self || attributes.length) Fail('TAG_SYNTAX', 'Whitespace blocks require content and no attributes.');
      const inner = _Render(node.nodes, _context, _options);
      Add(name === 'whitespaceclear' ? inner.replace(/\s/g, '') : inner.replace(/\s+/g, ' ').trim()); continue;
    }
    const isCharacter = Object.hasOwn(CHARACTERS, name); const found = Lookup(_context, name); const exists = found.exists;
    let value = isCharacter ? CHARACTERS[name] : found.value;
    if (!exists && !isCharacter && !attributes.some(([key]) => key === 'default' || key === 'value')) {
      if (_options.missing === 'error') Fail('MISSING_PARAMETER', `Missing parameter: ${name}.`, { parameter: name, offset: node.offset });
      value = '';
    }
    let visible = true;
    for (const [key, argument] of attributes) {
      if (key === 'iftype') {
        if (typeof argument !== 'string' || argument.split('|').some(type => !['null','boolean','number','string','array','object'].includes(type))) Fail('TAG_SYNTAX', 'Unknown type condition.');
        visible = argument.split('|').includes(ValueType(value));
      } else if (key === 'json') value = Serialize(value, _options);
      else if (key === 'format') {
        const modifiers = Object.fromEntries(attributes);
        value = FormatNumber(value, argument, {
          precision: modifiers.precision === undefined ? undefined : Number(modifiers.precision),
          width: modifiers.width === undefined ? 0 : Number(modifiers.width),
          prefix: modifiers.prefix ?? ''
        });
      } else if (['precision','width','prefix'].includes(key)) continue;
      else if (value !== null && typeof value === 'object') Fail('INVALID_VALUE', `Parameter ${name} requires json or iftype.`, { parameter: name });
      else if (key.startsWith('if')) visible = _Condition(value, argument, key);
      else if (key === 'default') { if (value == null || !exists && !isCharacter) value = argument; }
      else if (key === 'value') value = argument;
      else if (key === 'ucase') value = String(value ?? '').toUpperCase();
      else if (key === 'lcase') value = String(value ?? '').toLowerCase();
      else if (key === 'expression') value = Evaluate(argument, value, _options.maxDepth);
      else if (key === 'repeat') {
        const count = Number(argument); const text = String(value ?? '');
        if (!Number.isSafeInteger(count) || count < 0 || count > _options.maxOutput || text.length * count > _options.maxOutput) Fail('OUTPUT_LIMIT', 'Invalid repetition or repeated value too large.');
        value = text.repeat(count);
      }
    }
    if (!visible) continue;
    if (value !== null && typeof value === 'object' && (self || !attributes.some(([key]) => key === 'iftype'))) Fail('INVALID_VALUE', `Parameter ${name} is not scalar.`, { parameter: name });
    Add(self ? String(value ?? '') : _Render(node.nodes, _context, _options));
  }
  return output;
}
function _Models(_models, _options) {
  if (!_models || typeof _models !== 'object' || Array.isArray(_models)) Fail('INVALID_MODELS', 'Expected named model records.');
  const models = CopyData(_models, 0, _options); const names = Object.keys(models);
  if (!names.length || names.length > _options.maxModels) Fail('MODEL_LIMIT', 'Invalid number of models.');
  for (const name of names) {
    if (!/^[A-Za-z_$][\w$]*$/.test(name)) Fail('INVALID_MODEL_ID', `Invalid model identifier: ${name}.`);
    if (!models[name] || typeof models[name] !== 'object' || Array.isArray(models[name])) Fail('INVALID_PARAMETERS', `Expected parameters for ${name}.`);
    if (Object.hasOwn(models[name], 'idName') || Object.hasOwn(models[name], 'IDNAME')) Fail('RESERVED_PARAMETER', 'idName and IDNAME are supplied by the generator.');
  }
  if (JSON.stringify(models).length > _options.maxInput) Fail('INPUT_LIMIT', 'Parameters exceed the input limit.');
  return models;
}
/** Parse the original named-model header; never evaluate JavaScript. */
export function Parse(_source, _options = {}) {
  const options = Options(_options); CheckText(_source, options.maxInput);
  const parser = new Reader(_source, options.maxDepth); const models = _Models(parser.Value(), options);
  const remaining = _source.slice(parser.pos); const marker = /^\s*\/\/#TEMPLATE:[ \t]*(?:\r?\n)?/.exec(remaining);
  if (!marker) Fail('MISSING_TEMPLATE', 'Expected //#TEMPLATE: after the model header.', { offset: parser.pos });
  return { models, template: remaining.slice(marker[0].length) };
}
/** Render one definition with explicit context. Translation remains an i18x stage. */
export function Render(_template, _context = {}, _options = {}) {
  const options = Options(_options); CheckText(_template, options.maxInput);
  const context = CopyData(_context, 0, options);
  if (!context || typeof context !== 'object' || Array.isArray(context)) Fail('INVALID_PARAMETERS', 'Expected a context record.');
  if (JSON.stringify(context).length > options.maxInput) Fail('INPUT_LIMIT', 'Context exceeds the input limit.');
  return Output(_Render(_ParseTemplate(_template, options), context, options), options);
}
/** Specialize the complete definition once per named model. */
export function Generate(_models, _template, _options = {}) {
  const options = Options(_options); const models = _Models(_models, options); CheckText(_template, options.maxInput);
  const nodes = _ParseTemplate(_template, options); const outputs = Object.create(null); let total = 0;
  for (const [idName, parameters] of Object.entries(models)) {
    try {
      const source = _Render(nodes, { ...parameters, idName, IDNAME: idName.toUpperCase() }, options);
      total += source.length;
      if (total > options.maxTotalOutput) Fail('OUTPUT_LIMIT', 'Combined outputs exceed the limit.');
      outputs[idName] = Output(source, options);
    } catch (error) { if (error && typeof error === 'object') error.modelId = idName; throw error; }
  }
  return outputs;
}
export function Expand(_source, _options = {}) {
  const parsed = Parse(_source, _options); return Generate(parsed.models, parsed.template, _options);
}
/** Wrap a trusted generated object expression; engine references remain external. */
export function ToModule(_source) { CheckText(_source, 8_000_000); return `export default (\n${_source}\n);\n`; }
