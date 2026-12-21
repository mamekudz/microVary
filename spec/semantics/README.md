# Proposed portable semantics

All rules below are draft proposals to ratify with vectors before runtime work.

| Area | Proposed rule |
| --- | --- |
| Values | JSON objects, ordered arrays, Unicode strings, booleans, null and finite numbers; no functions or host objects |
| Numbers | IEEE-754 binary64; exact integers limited to ±9007199254740991; reject nonfinite/overflow; negative zero canonicalizes to zero; decimal round-trip algorithm remains open |
| Unicode | Valid scalar sequences; reject unpaired surrogates; no implicit normalization or locale comparison |
| Missing/null | Missing permits a default; explicit null is a value and replaces; null never deletes |
| Merge | Objects recursively merge; arrays replace whole; scalar/type conflicts replace with later value; inputs remain unchanged |
| Priority | Defaults, base chain root-to-leaf, local definition, selected overrides in explicitly declared order; no dependence on object enumeration |
| Selection | Unknown dimensions/values and ambiguous matches are errors; explicit selections precede defaults; no arbitrary first match |
| References | Explicit data references, no implicit string interpolation; missing targets fail; cycles report full path; exact reference syntax and resolution phase need ratification |
| Conditions | Deferred; prefer finite equality predicates over executable expressions |
| Validation | Syntax and shape before graph resolution, then resolved-value validation; schemas local and explicitly provided |
| Errors | Stable code, JSON Pointer, definition ID and dependency path; message may be localized; deterministic failure ordering |
| Serialization | UTF-8 without BOM; arrays retain order; no locale-dependent output; duplicate input object keys must be rejected before ordinary JSON parsing discards them |
| Canonical output | Proposed scalar-value key order, minimal JSON separators and final LF; escaping and shortest-number serialization require cross-language vectors before byte-compatibility claims |

Do not use platform parser defaults as the specification. Define depth, reference count, expansion and output limits before production. Standard limit values and error precedence remain open. No arithmetic expression language in the initial core.
