# JavaScript template profile 1

Implemented in gulp-mu-vary 0.1.0. This source-generation contract is separate from the proposed generic data-merge resolver and future native ports. It follows Oxyd's named-model header and dynamic definition, not an invented Cartesian-product schema.

## Input and output

`Parse(source)` reads a data object from the beginning of a string, followed by whitespace and the exact `//#TEMPLATE:` marker. Strings may contain that marker without splitting the header. Each top-level own key names one model; its value is a parameter record. IDs match `[A-Za-z_$][\w$]*`. `idName` and `IDNAME` are reserved and generated from the model key. Parameter and model inputs are not mutated.

Headers allow single/double quoted strings, escaped characters, line/block comments, identifier or quoted keys, trailing commas, arrays, nested objects, booleans, null and finite numbers. Numeric literals include decimal/exponents, hex, binary and octal. A bounded arithmetic grammar supports parentheses, unary +/-, +, -, *, /, %, and the observed numeric `.frac(n)` helper (Math.round(value * 10**n) / 10**n, n from 0 to 15). No function execution, member lookup, accessors or arbitrary JavaScript evaluation. Duplicate keys are errors, including duplicates the original JavaScript evaluator would have silently overwritten.

`Generate(models, template)` expands the template once per model. `Expand(source)` combines Parse and Generate. The result is a null-prototype own-property record of model ID to source text. `Render(template, context)` expands one explicit context. Template CRLF/LF, method bodies, static methods, resources, inheritance declarations, target directives and type annotations remain text. The core does not link inheritance or execute model methods. Output order follows JavaScript own-string-key insertion order; model IDs cannot be integer keys.

`ToModule(source)` only wraps a trusted object expression in `export default (...)`. It does not validate or execute it. The generated module may require application globals when loaded.

## Template grammar

- `<name/>`: scalar parameter insertion. No recursive evaluation of inserted values. Null inserts an empty string. Objects and arrays cannot be interpolated as scalars.
- `ucase`, `lcase`: invariant JavaScript case conversion, in attribute order.
- `default="text"` substitutes for missing/null; `value="text"` explicitly replaces the value; `repeat="n"` repeats with bounds.
- Paired tags render their children. `if`, `ifnot`, `ifin`, `ifnotin` choose whether children or a self-closing value is emitted. Only one conditional attribute per tag; nest tags to combine conditions. Inactive branches do not look up inner parameters.
- Conditions use `|` alternatives. `if` compares scalar text; `ifin` checks case-sensitive substrings. The negative forms invert the combined result. For `if`/`ifnot`, suffix `+` means greater than, `-` less than, `=` equal, `~` unequal and `*` substring; numeric comparisons require finite numbers. This explicit profile does not adopt legacy parseInt coercion of strings such as `12abc`.
- `expression="=..."`: bounded arithmetic in x, or `replace(x,'from','to')`. Replacement is literal and global, not a regular expression. Attribute order is respected, so expression followed by ucase transforms then uppercases. The expression grammar has no global scope. Optional final semicolon is allowed.
- `<lt/>`, `<gt/>`, `<tab/>`, `<newline/>`, `<slashnewline/>`, `<quote/>`, `<singlequote/>`, `<space/>`, `<amp/>`, `<nbsp/>` emit their literal characters. `<gt/>=` emits >=; `<gt/><gt/>` emits >>. A raw `<` that is not markup must be escaped. Existing `//---- @<BUILD_...` comment markers are preserved explicitly; the legacy i18x importer dropped their opening `<` as a parsing side effect.
- `<whitespaceclear>...</whitespaceclear>` removes whitespace from its content; `<singlewhitespace>...</singlewhitespace>` collapses it and trims the content.
- Self-closing `<context="..."/>` and `<info context="..."/>` remain unchanged for a later i18x stage. Encoded metadata using `<lt/>`/`<gt/>` likewise survives one expansion. The core does not choose locales, load dictionaries or implement the full i18x formatter.

Tag names and closing tags are case-sensitive and must match. Unknown attributes fail instead of being silently ignored. Unsupported i18x constructs require an explicit future profile extension; they are not claimed as supported.

## Errors and bounds

`VaryError.code` is stable; diagnostic prose is en-US. Relevant errors carry modelId, parameter or a zero-based UTF-16 offset in the parsed fragment. Codes include SYNTAX, DUPLICATE_KEY, UNSAFE_KEY, INVALID_MODELS, INVALID_MODEL_ID, RESERVED_PARAMETER, INVALID_PARAMETERS, INVALID_INPUT, INVALID_VALUE, INVALID_OPTION, INVALID_LIMIT, MISSING_TEMPLATE, MISSING_PARAMETER, TAG_SYNTAX, TAG_NESTING, UNSUPPORTED_ATTRIBUTE, EXPRESSION, DEPTH_LIMIT, MODEL_LIMIT, INPUT_LIMIT, OUTPUT_LIMIT, UNSUPPORTED_FILE and DUPLICATE_OUTPUT.

Default limits: 8,000,000 input code units; 8,000,000 per-model output; 64,000,000 combined output; 10,000 models; depth 64. Options may lower these values. Expressions are limited to 1024 characters. Data accessors, cycles, symbol keys and unsafe object keys are rejected. Only plain parameter data is accepted. `missing:'empty'` deliberately selects permissive missing substitution; default is `missing:'error'`.

## Adapters and scope

The Gulp adapter accepts buffered Vinyl files, preserves cwd/base metadata, clones one output per model and rejects duplicate output paths. Source mode writes `<id>.model.js.txt`; esm mode writes `<id>.mjs`. CLI uses the same formats and validates expansion before writes. UTF-8 and BOM-marked UTF-16LE are supported by the file adapters. Runtime dependencies: none.

i18x translation remains a separate stage. Preserve the annotated expansion for microJS2XXL; filtered UCS output from build-filter 2.0.8 is not a compatible replacement. No C# compilation, game execution, native-language conformance or universal i18x compatibility is claimed.
