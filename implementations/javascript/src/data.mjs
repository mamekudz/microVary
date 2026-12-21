export class VaryError extends Error {
  constructor(_code, _message, _details = {}) {
    super(_message);
    this.name = 'VaryError';
    this.code = _code;
    Object.assign(this, _details);
  }
}
export function Fail(_code, _message, _details) { throw new VaryError(_code, _message, _details); }
export const DEFAULT_LIMITS = Object.freeze({ maxInput: 8_000_000, maxOutput: 8_000_000, maxTotalOutput: 64_000_000, maxModels: 10_000, maxDepth: 64 });
export function Options(_options = {}) {
  const options = { ...DEFAULT_LIMITS, missing: 'error', format: 'text', ..._options };
  for (const key of Object.keys(DEFAULT_LIMITS)) {
    if (!Number.isSafeInteger(options[key]) || options[key] < 1 || options[key] > DEFAULT_LIMITS[key]) Fail('INVALID_LIMIT', `Invalid limit: ${key}.`);
  }
  if (!['error', 'empty'].includes(options.missing)) Fail('INVALID_OPTION', 'missing must be error or empty.');
  if (!['text', 'json', 'data'].includes(options.format)) Fail('INVALID_OPTION', 'format must be text, json or data.');
  return options;
}
export function CheckText(_text, _limit) {
  if (typeof _text !== 'string') Fail('INVALID_INPUT', 'Expected source text.');
  if (_text.length > _limit) Fail('INPUT_LIMIT', 'Source exceeds the input limit.');
}
export function SafeKey(_key) {
  if (['__proto__', 'prototype', 'constructor'].includes(_key)) Fail('UNSAFE_KEY', `Unsafe key: ${_key}.`);
}

// A data/expression parser, not a JavaScript evaluator. No calls, member access,
// getters, computed keys or assignments can execute from a model header.
export class Reader {
  constructor(_text, _maxDepth = 64) { this.text = _text; this.pos = 0; this.maxDepth = _maxDepth; }
  Error(_message) { Fail('SYNTAX', _message, { offset: this.pos }); }
  Space() {
    while (this.pos < this.text.length) {
      if (/\s|\uFEFF/.test(this.text[this.pos])) { this.pos++; continue; }
      if (this.text.startsWith('//', this.pos)) {
        const end = this.text.indexOf('\n', this.pos + 2); this.pos = end < 0 ? this.text.length : end + 1; continue;
      }
      if (this.text.startsWith('/*', this.pos)) {
        const end = this.text.indexOf('*/', this.pos + 2); if (end < 0) this.Error('Unclosed comment.'); this.pos = end + 2; continue;
      }
      break;
    }
  }
  Take(_char) { this.Space(); if (this.text.startsWith(_char, this.pos)) { this.pos += _char.length; return true; } return false; }
  Need(_char) { if (!this.Take(_char)) this.Error(`Expected ${_char}.`); }
  Depth(_depth) { if (_depth > this.maxDepth) Fail('DEPTH_LIMIT', 'Nesting exceeds the depth limit.', { offset: this.pos }); }
  String() {
    this.Space(); const quote = this.text[this.pos++]; let out = '';
    if (quote !== '"' && quote !== "'") this.Error('Expected a quoted string.');
    while (this.pos < this.text.length) {
      let char = this.text[this.pos++];
      if (char === quote) return out;
      if (char === '\n' || char === '\r') this.Error('Unescaped newline in string.');
      if (char === '\\') {
        char = this.text[this.pos++];
        if (char === '\n') continue;
        if (char === '\r') { if (this.text[this.pos] === '\n') this.pos++; continue; }
        const escapes = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '\\': '\\', '"': '"', "'": "'", '/': '/' };
        if (Object.hasOwn(escapes, char)) { out += escapes[char]; continue; }
        if (char === 'u' || char === 'x') {
          const count = char === 'u' ? 4 : 2; const hex = this.text.slice(this.pos, this.pos + count);
          if (!new RegExp(`^[0-9a-fA-F]{${count}}$`).test(hex)) this.Error('Invalid character escape.');
          out += String.fromCharCode(parseInt(hex, 16)); this.pos += count; continue;
        }
        this.Error('Unsupported string escape.');
      }
      out += char;
    }
    this.Error('Unclosed string.');
  }
  Identifier() {
    this.Space(); const match = /^[A-Za-z_$][\w$]*/.exec(this.text.slice(this.pos));
    if (!match) this.Error('Expected an identifier.'); this.pos += match[0].length; return match[0];
  }
  Value(_depth = 0) {
    this.Depth(_depth); this.Space(); const char = this.text[this.pos];
    if (char === '"' || char === "'") return this.String();
    if (this.Take('{')) {
      const object = Object.create(null);
      while (!this.Take('}')) {
        this.Space(); const key = ['"', "'"].includes(this.text[this.pos]) ? this.String() : this.Identifier(); SafeKey(key);
        if (Object.hasOwn(object, key)) Fail('DUPLICATE_KEY', `Duplicate key: ${key}.`, { offset: this.pos });
        this.Need(':'); object[key] = this.Value(_depth + 1);
        if (this.Take('}')) return object; this.Need(',');
      }
      return object;
    }
    if (this.Take('[')) {
      const array = [];
      while (!this.Take(']')) { array.push(this.Value(_depth + 1)); if (this.Take(']')) return array; this.Need(','); }
      return array;
    }
    for (const [word, value] of [['true', true], ['false', false], ['null', null]]) {
      if (this.text.startsWith(word, this.pos) && !/[\w$]/.test(this.text[this.pos + word.length] || '')) { this.pos += word.length; return value; }
    }
    return this.Expression(undefined, _depth);
  }
  Expression(_x, _depth = 0, _precedence = 0) {
    this.Depth(_depth); this.Space(); let value; const char = this.text[this.pos];
    if (char === '+' || char === '-') { this.pos++; const number = this.Expression(_x, _depth + 1, 3); if (typeof number !== 'number') this.Error('Expected a number.'); value = char === '-' ? -number : number; }
    else if (char === '"' || char === "'") value = this.String();
    else if (this.Take('(')) { value = this.Expression(_x, _depth + 1); this.Need(')'); }
    else {
      const number = /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)/.exec(this.text.slice(this.pos));
      if (number) { this.pos += number[0].length; value = Number(number[0]); }
      else {
        const name = this.Identifier();
        if (name === 'x' && _x !== undefined) value = _x;
        else if (name === 'replace' && _x !== undefined) {
          this.Need('('); const source = this.Expression(_x, _depth + 1); this.Need(','); const from = this.String(); this.Need(','); const to = this.String(); this.Need(')');
          if (typeof source !== 'string' || !from) this.Error('replace requires text and a nonempty search string.');
          // Bound growth before allocating the result.
          const parts = source.split(from);
          if (source.length + (parts.length - 1) * (to.length - from.length) > 8_000_000) Fail('OUTPUT_LIMIT', 'Expression exceeds the output limit.');
          value = parts.join(to);
        } else this.Error(`Unsupported expression name: ${name}.`);
      }
    }
    this.Space();
    // Explicit legacy numeric helper, implemented here without invoking methods
    // on values supplied by the template.
    if (this.Take('.frac')) {
      this.Need('('); const digits = this.Expression(_x, _depth + 1); this.Need(')');
      if (typeof value !== 'number' || !Number.isInteger(digits) || digits < 0 || digits > 15) this.Error('Invalid frac arguments.');
      const scale = 10 ** digits; value = Math.round(value * scale) / scale;
    }
    while (true) {
      this.Space(); const operator = this.text[this.pos]; const precedence = ({ '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 })[operator] || 0;
      if (precedence <= _precedence) break;
      this.pos++; const right = this.Expression(_x, _depth + 1, precedence);
      if (typeof value !== 'number' || typeof right !== 'number') this.Error('Arithmetic requires numbers.');
      value = operator === '+' ? value + right : operator === '-' ? value - right : operator === '*' ? value * right : operator === '/' ? value / right : value % right;
    }
    if (typeof value === 'number' && !Number.isFinite(value)) this.Error('Nonfinite arithmetic result.');
    return value;
  }
  End() { this.Space(); if (this.pos !== this.text.length) this.Error('Unexpected trailing source.'); }
}
export function Evaluate(_expression, _value, _depth) {
  if (typeof _expression !== 'string' || !_expression.startsWith('=') || _expression.length > 1024) Fail('EXPRESSION', 'Expected a bounded inline expression beginning with =.');
  const parser = new Reader(_expression.slice(1), _depth); const value = parser.Expression(_value); parser.Take(';'); parser.End(); return value;
}
export function CopyData(_value, _depth, _options, _seen = new Set(), _budget = { remaining: _options.maxInput }) {
  _budget.remaining -= typeof _value === 'string' ? _value.length + 2 : 8;
  if (_budget.remaining < 0) Fail('INPUT_LIMIT', 'Parameters exceed the input limit.');
  if (_depth > _options.maxDepth) Fail('DEPTH_LIMIT', 'Parameter nesting exceeds the limit.');
  if (_value === null || typeof _value === 'boolean' || typeof _value === 'string') return _value;
  if (typeof _value === 'number' && Number.isFinite(_value)) return _value;
  if (!_value || typeof _value !== 'object') Fail('INVALID_PARAMETERS', 'Parameters must contain only data.');
  if (_seen.has(_value)) Fail('INVALID_PARAMETERS', 'Cyclic parameters are not supported.');
  if (![Object.prototype, null, Array.prototype].includes(Object.getPrototypeOf(_value))) Fail('INVALID_PARAMETERS', 'Expected plain data.');
  if (Object.getOwnPropertySymbols(_value).length) Fail('INVALID_PARAMETERS', 'Symbol keys are not supported.');
  if (Array.isArray(_value) && (_value.length > _options.maxInput || Object.keys(_value).length !== _value.length)) Fail('INVALID_PARAMETERS', 'Expected a bounded dense array.');
  _seen.add(_value); const out = Array.isArray(_value) ? [] : Object.create(null);
  for (const [key, descriptor] of Object.entries(Object.getOwnPropertyDescriptors(_value))) {
    if (Array.isArray(_value) && key === 'length') continue;
    SafeKey(key); if (!Object.hasOwn(descriptor, 'value')) Fail('INVALID_PARAMETERS', 'Parameter accessors are not supported.');
    _budget.remaining -= key.length;
    out[key] = CopyData(descriptor.value, _depth + 1, _options, _seen, _budget);
  }
  _seen.delete(_value); return out;
}
