# Planned API (not implemented)

Conceptual operations: Validate(document, options), Resolve(document, selection), Generate(resolved, generator). Return immutable JSON-compatible data or structured diagnostics. Names/signatures are proposals. JavaScript may expose ESM exports and TypeScript declarations; C# a MicroVary namespace; PHP a namespaced Composer API; C++ a microvary namespace with explicit ownership/error policy. No runtime callable stub is presented as a library.

The future muvary CLI should provide validate, resolve and generate with explicit input/output paths and nonzero error exits. Machine output uses stdout; diagnostics stderr. Final flags, streaming and cancellation are open.
