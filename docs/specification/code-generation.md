# Code generation

Planned generator plugins consume validated resolved data and explicit target options. Templates must have an allowlisted, non-executable expression model, deterministic ordering, escaping per output language and path containment. Browser use returns artifacts in memory; CLI adapters write them. Template engine and plugin API remain open. Compile generated C#/C++ and test generated JavaScript before claiming support.

See [build-filter integration](../tutorials/build-filter.md) for executable source-filter examples and the proposed resolved-data boundary.

## Method-bearing templates and downstream conversion

The Oxyd reference specializes model source, including method bodies, identifiers, configuration keys and references. A data-only JSON example does not demonstrate this contract. The corrected `examples/generation` workflow reads complete original marble and metal-plate templates, preserves their methods and generates source text. It is a reference reproduction, not the public µVary API.

Template escaping belongs to the template-processing stage. Literal comparison and shift operators in i18x template text use character tags: `<gt/>=` becomes `>=`, `<lt/>` becomes `<`, and `<gt/><gt/>` becomes `>>`. Actual placeholder and conditional tag delimiters remain markup. Generated JavaScript/C# uses ordinary operators; these character tags are not microJS2XXL type annotations. Nested processing requires an explicit escaping contract for each pass.

The intended composition must preserve annotated methods through variant expansion and target selection for downstream microJS2XXL conversion. Preserve `/*#...*/` type metadata until the converter consumes it. UI phrases originate in en-US with context tags and use i18x translation; per-variant locale maps are not the reference design.

This is a requirement, not an implemented integration. The inspected microJS2XXL API converts a limited annotated method subset. The historical Oxyd FunctionParser handles additional target selection and conversion behavior; their compatibility must be established with generated-method fixtures and compiled C# output, not inferred from their shared origin.
