# Architecture proposal

Accepted foundation decisions: a monorepo; JSON exchange; language-neutral specification and vectors; independent package directories; core without engine or host dependencies. Reason: shared semantics must survive browser, server, native and game engine boundaries. npm name gulp-mu-vary does not make Gulp a runtime dependency.

Proposed pipeline: parse and validate → normalize → build dependency graph → detect cycles → resolve bases → select dimension values → apply ordered overrides → resolve explicit data references → validate resolved data → generate outputs. The placement of reference resolution relative to merge is a draft decision requiring fixtures before adoption.

Layers: pure resolution core; optional schema validation adapter; host IO adapters; explicit generator plugins; CLI orchestration; optional Unity/Unreal integrations. Resolved data is an immutable JSON-compatible intermediate representation. Resource identifiers are opaque data, never fetched by the core. Provenance can map each final path to its definition/override for diagnostics.

Native ports are independent implementations, not generated translations. microJS2CS's limited annotated-method converter is a possible generator experiment, not evidence that the full resolver can be translated. Package and specification versions are separate. A manifest records supported spec versions and capabilities.

Shared vectors live only in spec/conformance; tests/conformance contains runners, avoiding duplicate sources. docs/ai is private operational memory. Package directories contain their own manifests and future tests. No runtime dependency on neighboring local projects.
