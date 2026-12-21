# Roadmap

Priorities follow phase order. Foundation work does not close unresolved analysis gates. No phase implies release authorization.

## Phase 0 — Analysis and design

Work: Confirm Oxyd snapshot and trace inheritance/merge/animation fixtures; review i18x subset.

Dependencies: No dependencies.

Acceptance: Evidence-backed syntax proposal, discrepancy log and scope approved.

Open decisions: Multiple inheritance, reference timing, permitted expressions.

## Phase 1 — Project foundation

Work: Maintain package roots, common rules, µGulp tasks, CI and vector harness.

Dependencies: Initial reference analysis.

Acceptance: Clean install, infrastructure checks and task discovery pass; unavailable libraries fail explicitly.

Open decisions: CI platforms, licenses, runtime baselines.

## Phase 2 — JavaScript reference

Work: Implement immutable merge, validation, resolver, references, errors, ESM/browser API, types and muvary CLI.

Dependencies: Reviewed syntax and foundation.

Acceptance: Positive/negative vectors pass; browser and CLI tests, pollution/cycle/limit regressions and package smoke test pass.

Open decisions: Public API, browser floor and schema validator.

## Phase 3 — Conformance specification

Work: Ratify semantic version, canonical bytes and central adapter protocol.

Dependencies: Reference implementation and independent review.

Acceptance: Exact expected vectors plus malformed input, Unicode, numeric boundaries and error ordering; no self-generated oracle.

Open decisions: Number serialization and profile evolution.

## Phase 4 — Other implementations

Work: Implement C#, PHP and C++; independent tests, builds and packaging.

Dependencies: Ratified specification.

Acceptance: All four adapters pass identical vectors; Windows/macOS/Linux coverage and target compilers verified.

Open decisions: Unity framework baseline, PHP floor, C++ standard/JSON dependency.

## Phase 5 — Code generation

Work: Design safe templates and explicit output plugins, compile generated artifacts.

Dependencies: Stable resolved-data contract.

Acceptance: Deterministic JS/C#/C++ output, escaping and traversal tests; no implicit code execution.

Open decisions: Template engine and plugin capabilities.

## Phase 6 — Game development

Work: Synthetic browser/headless, Unity and Unreal examples; evaluate Oxyd and Bolo Cube.

Dependencies: Generators and ports.

Acceptance: Equivalent logical data with engine-specific presentation; reviewed legacy comparison and AIGCF catalog provenance.

Open decisions: Resource mapping, animation units and SDK availability.

## Phase 7 — Publication

Work: Select license, package ownership, release automation, website and tutorials.

Dependencies: All preceding release gates and explicit authorization.

Acceptance: Approved rights, complete docs, package audits, reproducible artifacts and separate publication approval.

Open decisions: Registry names, distribution channels and support policy.

## Revised Phase 0 acceptance

Trace variant-table expansion and dynamic keys/names/references/conditional code from Oxyd, not only merge semantics. Review the colored-marble and floor-plate original template reproduction in examples/generation before fixing input syntax. Prototype templates and context production early; Phase 5 remains production generators and packaging, not the first consideration of template generation.

Follow-up: implement the recorded [microJS2CS compatibility requirements](docs/integrations/microjs2cs-follow-up.md) later, without simplifying the original methods.

Implemented JavaScript milestone: safe named-model header parsing, dynamic source generation, original expression/condition profile, Gulp adapter, CLI, declarations and runtime tests. Native ports, full i18x formatting, model linking and unfinished microJS2CS integration remain separate work. Package documentation now has its own de-DE/en-US sources under dev/docs/npm; the repository retains eight-language development/reference documentation.
