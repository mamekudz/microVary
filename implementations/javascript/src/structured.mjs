import { Reader, Fail, SafeKey } from './data.mjs';

// Own data properties only; no prototype lookup, method calls or computed expressions.
export function Lookup(_context, _path) {
  const parts = _path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let value = _context;
  for (const part of parts) {
    SafeKey(part);
    if (value === null || typeof value !== 'object' || (Array.isArray(value) && !/^(0|[1-9]\d*)$/.test(part)) || !Object.hasOwn(value, part)) return { exists: false };
    value = value[part];
  }
  return { exists: true, value };
}
export function ValueType(_value) { return _value === null ? 'null' : Array.isArray(_value) ? 'array' : typeof _value; }

export function FormatNumber(_value, _format = 'decimal', _options = {}) {
  if (typeof _value !== 'number' || !Number.isFinite(_value)) Fail('INVALID_NUMBER', 'Numeric formatting requires a finite number.');
  const { precision, width = 0, prefix = '' } = _options;
  if (!Number.isInteger(width) || width < 0 || width > 1024 || typeof prefix !== 'string' || prefix.length > 1024) Fail('INVALID_FORMAT', 'Invalid numeric width or prefix.');
  if (precision !== undefined && (!Number.isInteger(precision) || precision < 0 || precision > 15)) Fail('INVALID_FORMAT', 'Precision must be an integer from 0 to 15.');
  if (!['decimal','hex','HEX','bin','oct','fixed','scientific'].includes(_format)) Fail('INVALID_FORMAT', 'Unknown numeric format.');
  if (precision !== undefined && !['fixed','scientific'].includes(_format)) Fail('INVALID_FORMAT', 'Precision applies only to fixed or scientific output.');
  const negative = _value < 0; const number = Math.abs(_value); let digits;
  if (['hex','HEX','bin','oct'].includes(_format)) {
    if (!Number.isSafeInteger(number)) Fail('INVALID_NUMBER', 'Radix output requires a safe integer.');
    digits = number.toString(_format === 'bin' ? 2 : _format === 'oct' ? 8 : 16);
    if (_format === 'HEX') digits = digits.toUpperCase();
  } else if (_format === 'fixed') {
    if (number >= 1e21) Fail('INVALID_NUMBER', 'Fixed output requires magnitude below 1e21.');
    digits = number.toFixed(precision ?? 0);
  } else if (_format === 'scientific') digits = number.toExponential(precision ?? 6);
  else digits = String(number);
  return (negative ? '-' : '') + prefix + digits.padStart(width, '0');
}

export function Serialize(_value, _options) {
  const text = JSON.stringify(_value);
  if (text === undefined) Fail('INVALID_VALUE', 'Value cannot be represented as JSON.');
  if (text.length > _options.maxOutput) Fail('OUTPUT_LIMIT', 'Serialized value exceeds the output limit.');
  return text;
}
export function Output(_source, _options) {
  if (_options.format === 'text') return _source;
  // Reject excessive nesting before the host JSON parser allocates a data tree.
  // Brackets inside quoted JSON strings do not contribute to nesting.
  let depth = 0; let quoted = false;
  for (let index = 0; index < _source.length; index++) {
    const character = _source[index];
    if (quoted) {
      if (character === '\\') index++;
      else if (character === '"') quoted = false;
    } else if (character === '"') quoted = true;
    else if (character === '[' || character === '{') {
      if (++depth > _options.maxDepth + 1) Fail('DEPTH_LIMIT', 'JSON nesting exceeds the depth limit.');
    } else if (character === ']' || character === '}') depth--;
  }
  // JSON.parse first enforces strict JSON (not the permissive model-header grammar).
  // The bounded reader then rejects duplicate/unsafe keys before exposing data.
  try { JSON.parse(_source); }
  catch { Fail('INVALID_JSON', 'Expanded output is not strict JSON. Use text for source-code templates.'); }
  const reader = new Reader(_source, _options.maxDepth);
  const value = reader.Value(); reader.End();
  return _options.format === 'data' ? value : Serialize(value, _options);
}
