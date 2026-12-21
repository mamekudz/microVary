# Template profile 2 — structured data

Implemented development target: gulp-mu-vary 0.2.0. Additive to template-v1.md. Existing valid calls default to text and retain their output. This profile is a portable contract; only the JavaScript implementation currently exists.

## Data and access

Values are null, booleans, finite IEEE-754 binary64 numbers, Unicode strings, ordered arrays and records with string keys. No undefined, functions, accessors, cycles or host objects. Copy inputs before processing. Dangerous keys __proto__, prototype and constructor remain rejected at every depth. Signed zero serializes as 0. Radix formatting is restricted to integers with absolute value <= 9007199254740991.

Tags may address own data properties: <palette.familien.F1S/>, <materials[0]/>, <items[1].color/>. Identifier segments use the profile-1 identifier grammar. Indices are canonical nonnegative decimal integers (0 or a nonzero digit followed by digits), at most 9007199254740991. No calls, computed expressions, quoted keys, negative indices, prototype access or array length/property lookup. Missing segments use the existing missing/default rules; null is an existing value.

Bare objects/arrays still raise INVALID_VALUE. The final flag attribute json serializes one complete value as strict JSON, including quotes/escapes for strings: {"families":<families json/>,"name":<name json/>}. Do not add quotes around a json placeholder. Inserted values are never reparsed as template markup. Escaped quotes, backslashes, newlines and <.../> inside strings remain data.

Nested scalar properties support all existing conditions. iftype="object|array|null|boolean|number|string" tests the actual type. It may guard a paired block containing nested lookups. A false branch does not resolve its inner values. Only one conditional attribute per tag, as before. Objects/arrays require iftype for blocks or json for direct output; existing string conditions do not coerce them. Empty arrays/objects are still array/object, not false. Iteration is deferred, not silently emulated.

## Output contract

Options.format is text (default), json or data for Render, Generate and Expand. Parse retains its result shape. Render returns one string or one native data value. Generate/Expand always return a model-ID record: each value is source text, serialized JSON or native data according to format. JSON output is per model, not an outer JSON string; serialize the entire data result explicitly if desired.

After text expansion, json/data require strict JSON syntax: double-quoted names and strings, JSON numbers, arrays, objects, null and booleans. Reject trailing commas, comments, hex literals, methods, expressions and nonfinite numbers. Duplicate decoded keys and unsafe keys are errors, never last-wins. Bound depth before exposing the result. No eval, Function, dynamic import or execution of generated code. Native records have no inherited properties in JavaScript. Returned trees do not alias input context or other calls.

json emits compact JSON with no trailing newline. Property order follows the reference host's own-key order (integer-index keys ascending, other string keys in insertion order); semantic equality of object members, not canonical byte order, is required across future ports. Array order and string content are significant. No claim of canonical JSON for signing. data and parsed json must be semantically equal. Any JSON value may be the root.

Defaults remain profile-1 limits. maxOutput bounds expanded source and serialized JSON; maxTotalOutput sums expanded source lengths across models. A data result is bounded through its generating source and nesting limit; these character budgets are not byte or heap guarantees. Limits cannot be raised above the published defaults.

## Numeric formatting

Public FormatNumber(value, format, {precision,width,prefix}) and <n format="hex" width="6" prefix="0x"/> share one implementation. Formats: decimal, hex, HEX, bin, oct, fixed, scientific. No locale separators. The format attribute runs in ordinary attribute order; precision/width/prefix are its declarative modifiers regardless of their position. json must remain last if used to quote formatted text.

- decimal: shortest round-trippable decimal representation of binary64, following ECMAScript Number-to-string conventions, including exponent notation outside the ordinary decimal range. It does not preserve input spelling.
- hex/HEX/bin/oct: unsigned magnitude digits in bases 16/16/2/8, safe integers only, lowercase/uppercase hex as named. No prefix unless requested. Negative sign precedes prefix.
- fixed: precision fractional decimal digits, default 0, range 0–15; magnitude below 1e21. Round the exact binary64 value to the closest decimal result, ties away from zero, matching Number.toFixed. No locale influence.
- scientific: precision digits after the decimal point, default 6, range 0–15; lowercase e and an explicit exponent sign without leading exponent zeroes, matching Number.toExponential. Same exact-value rounding rule.
- width: minimum digit-string length before adding sign/prefix, 0–1024, zero padded. Includes punctuation/exponent characters for fixed/scientific. prefix: arbitrary explicit string, at most 1024 code units. Negative zero normalizes to zero.

Examples for 15395042: hex+prefix 0x -> 0xeae8e2; HEX+prefix 0x -> 0xEAE8E2; hex+prefix # -> #eae8e2; decimal -> 15395042. The first three are text, not JSON numbers. Use <n json/> for JSON numeric values or <n format="hex" prefix="#" json/> for a JSON string.

## Errors and adapters

New codes: INVALID_JSON (expanded text fails strict JSON syntax), INVALID_FORMAT (unsupported numeric format/modifier), INVALID_NUMBER (wrong type, nonfinite or unsuitable range). Existing DUPLICATE_KEY, UNSAFE_KEY, DEPTH_LIMIT, INPUT_LIMIT, OUTPUT_LIMIT and MISSING_PARAMETER remain meaningful. Model errors include modelId. Parsing errors for nonfinite JSON arithmetic remain SYNTAX. Unknown format attributes now produce INVALID_FORMAT rather than the old UNSUPPORTED_ATTRIBUTE.

Gulp/CLI support source (legacy), text (alias), esm and json. json writes <id>.json via the same core. data is an in-memory API mode, not a byte-file format. No model inheritance, implicit override merge, arbitrary iteration or application color calculations in profile 2.

Shared vectors: conformance/template-v2.json. Ports must implement all required operations and errors before claiming profile-2 conformance. Node/browser JavaScript checks alone are not cross-language evidence.
