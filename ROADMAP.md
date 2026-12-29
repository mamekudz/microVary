# Roadmap

No milestone authorizes publication. Product version: 0.2.0; spec profiles are versioned separately. The earlier phase roadmap is superseded by these evidence-based milestones.

## 0.1 — Original source templates (implemented)

Named model heads, i18x-style expansion, preserved methods/type markers, Gulp/CLI, TypeScript declarations and MIT packaging. Oxyd marble/floor references and the Bolo Cube integration establish source-generation requirements. 0.1.1 adds direct in-memory examples and separate multilingual repository/npm documentation.

## 0.2 — Structured values and safe output (implemented)

- Own nested-property and array-index access; explicit json serialization of null, booleans, numbers, strings, records and arrays.
- Typed conditions and unchanged scalar conditions; all previously valid text templates remain text by default.
- text/json/data core modes; strict JSON validation without execution; one-value Render and all-model Generate/Expand.
- Decimal, hex, binary, octal, scientific, precision, padding and prefix formatting without locale dependence.
- Same pure core in Node and browser; JSON file adapters and declarations.
- Bolo Cube data example with all eight color modes, 26 family colors, explicit runtime inputs and hex source formatting. Patterns/physical floors use the same general data contract.
- General executable class emission from original model/library declarations, explicit engine bindings and complete type metadata for downstream converters.
- Original Oxyd multiple inheritance and virtual models, exact collection/dispatch rules and full original dependency regression.
- Shared positive/negative vectors, original output comparison, malicious-input checks, browser evidence and local performance/memory measurements.

Iteration is deferred: array/record transport works now; loops require separately specified aliases, ordering and work budgets. Parsing once across multiple calls remains a 0.3 API. Oxyd inheritance and model composition are implemented explicitly through ResolveModelGraph/ComposeModels and the separate source parser; see spec/inheritance-v1.md. General JavaScript class generation, typed callbacks, registries, configuration and lifecycle methods are implemented in class-v1.md. Only concrete engine dependencies remain host inputs.

## 0.3 — Parameter merging and prepared runtime templates (design)

Resolve opt-in ordered base dependencies, abstract bases, recursive record merge, whole-array replacement, explicit null, runtime overrides and immutable prepared templates. Preserve the existing meaning of all model parameters. Oxyd already has multiple inheritance, virtual models, dependency validation, property collection and qualified method/lifecycle composition; use those findings and fixtures rather than assuming a single-base JSON merge reproduces it.

Acceptance: approved conflict/diamond semantics; no mutation; unknown-base/cycle chains; deterministic limits; Compile/ExpandModel reuse the current parser and renderer; repeated-runtime browser measurements. Keep generic parameter inheritance separate from engine-specific model composition. Incompatible syntax changes require prior user agreement.

## 0.4 — Native implementations and conformance (planned)

C#, PHP and C++ ports of the same profiles, executable adapters for the shared vectors, numeric/Unicode/ordering/error parity, compiler and platform coverage. Unity/Unreal examples only after their adapters work. No unavailable port is counted as a pass. Native runtime baselines and packaging remain decisions to record.

## 1.0 — Stable API (planned)

Ratified specification, migration guarantees, independently checked conformance, reproducible packages, documented reference integrations and explicit release authorization for every platform.

## Separate integration work

- i18x catalogs/locales stay outside the core; do not claim the entire i18x format engine.
- [microJS2XXL follow-up](docs/integrations/microjs2cs-follow-up.md): preserve typed source and resolve unsupported original methods later; no converter changes in this project.
- Bolo OKLCH, material behavior, game physics, resource loading and UI remain host functions. Reference repository is read-only.
- [Architecture analysis](docs/architecture/data-runtime.md), [profile 2](spec/template-v2.md), [runtime draft](spec/runtime-v3-draft.md).
