# µVary specification profiles

Implemented: [profile 1](template-v1.md) and additive [profile 2](template-v2.md), with shared vectors. Implemented: [Oxyd composition profile 1](inheritance-v1.md), including multiple inheritance and virtual bases. Planned: [generic parameter merging and prepared runtime](runtime-v3-draft.md). Native ports are not implemented.

## Historical generic resolver draft

# µVary specification 0.1.0-draft.1

Status: the generic merge resolver remains a review draft. JavaScript template profile 1 is implemented and specified in template-v1.md. Observed Oxyd code uses templates and executable model fields; these cannot be silently reinterpreted as portable JSON.

Historical proposal, not the current Oxyd composition contract. Candidate scope for a generic parameter resolver: named definitions, one base per definition, explicit defaults, recursively merged objects, selected overrides, reference validation and useful errors. Multiple inheritance, conditions and Cartesian expansion need separate review. The original named-model headers and dynamic method-bearing definitions must inform the first template/context contract; a data-only merge API does not cover this reference.

See [semantics](semantics/README.md), [conformance](conformance/README.md), and [open decisions](../docs/decisions.md). JSON Schema 2020-12 is the proposed structural validation format (https://json-schema.org/draft/2020-12). It cannot alone enforce reference existence, cycle freedom or dimension selection semantics. The included schema validates the test-vector envelope only; it is deliberately not a premature definition-language schema.

## Template generation requirement from Oxyd

Data merging alone does not capture the reference use case. Oxyd templates generate object keys, stable IDs, configuration names, resource references, localized display strings and conditional method source. µVary must evaluate a portable template/context contract as a first-class requirement, not just a late output-format adapter. A trusted host-language producer may compute context before portable processing; it must stay separate from untrusted JSON. examples/generation now uses the implemented JavaScript Expand API. The supported runtime contract is documented in spec/template-v1.md. Grammar, typed interpolation, key collision handling, conditional structures, escaping and cross-language equivalence need specification and vectors before a generic engine.

Implemented JavaScript source-generation contract: [template profile 1](template-v1.md), with shared positive/negative vectors in conformance/template-v1.json. The generic merge semantics remain a separate proposal.

Implemented: [general JavaScript class generation](class-v1.md). Constructors, static/prototype members, callbacks, registries, configuration and lifecycle generation are part of µVary; concrete engine services are explicit inputs.
