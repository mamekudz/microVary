# µVary specification 0.1.0-draft.1

Status: review draft, not a stable runtime contract. The normative entry point will be this directory. No definition syntax is frozen in this foundation. Observed Oxyd code uses templates and executable model fields; these cannot be silently reinterpreted as portable JSON.

Candidate scope for the first resolver: named definitions, one base per definition, explicit defaults, recursively merged objects, selected overrides, reference validation and useful errors. Multiple inheritance, conditions and Cartesian expansion need separate review. Templates and generator plugins follow after data semantics.

See [semantics](semantics/README.md), [conformance](conformance/README.md), and [open decisions](../docs/decisions.md). JSON Schema 2020-12 is the proposed structural validation format (https://json-schema.org/draft/2020-12). It cannot alone enforce reference existence, cycle freedom or dimension selection semantics. The included schema validates the test-vector envelope only; it is deliberately not a premature definition-language schema.
