# microJS2CS follow-up: original Oxyd models

Status: pending implementation in microJS2CS. This backlog records the converter work to be completed later. Preserve the original methods as acceptance fixtures for the unfinished converter.

## Reproduced failures

On the inspected 0.1.0 implementation, ConvertMethod rejects both generated original methods with `UNSUPPORTED_SHARED_BODY`:

- `NGPlayerMarbleRedActor.modelInfo.methodes.OnConfig`: assignments to instance members, static model configuration references, method calls, inventory-dependent arithmetic, division and the original double semicolon.
- `NGMetalPlatesRandomFloor.modelInfo.methodes.OnIntoLife`: `/*#bool*/` return annotation, material/friction assignments, live-configuration registration, event-handler references, display-model call with `RandomInt(0,7)`, and `return false`.

The first unsupported statement ends conversion. This demonstrates that the methods are unsupported; it does not establish a separate executed failure for every later construct listed here.

## Requirements exposed by the original source

1. Support shared method statements with `this` members and qualified static members, method calls and the actual arithmetic in OnConfig. Keep side effects and ordering unchanged.
2. Preserve return/parameter/local type metadata through generation. Track instance and static member types and dependencies through model metadata/inheritance; do not infer a complete type environment from one method alone.
3. Handle original target markers, including `/*@ONLY_ALL_OF:UCS ... //@END*/`. MoveRoll combines shared JavaScript with C# casts, a multidimensional index, bitwise operations and engine references in its UCS block.
4. Define the build-filter handoff explicitly. Version 2.0.8 produces `####C####` lines for UCS in remove mode and strips `/*#...*/` type annotations. Preserve the annotated expanded source separately; filtered output alone loses required converter input. Current ConvertMethod expects an ordinary function and recognizes a limited set of comment directives. Do not pass activated C# through JavaScript module evaluation or merely strip prefixes and claim conversion. Choose either supported annotated-source processing or a documented source-text adapter.
5. Resolve qualified callbacks such as `this.NGPlayerMarbleRedActor_OnConfig`, inheritance and framework types in the containing generated class. This is separate from changing identifier text during template expansion.
6. Add fixtures for original annotated signatures with default arguments (for example OnCommand), control flow, collection operations and resource references after the first two methods work. These are source-observed follow-up requirements, not currently executed conversion checks.
7. Template character tags must already be expanded before conversion: `<gt/>=` → `>=`, `<gt/><gt/>` → `>>`. Keep UI phrase context until the i18x translation stage; neither translation nor template decoding belongs in a C# operator rewrite.

## Acceptance and regression inputs

Run `examples/generation/verify-originals.mjs` with OXYD_ROOT, I18X_MODULE and JS2CS_MODULE pointing to the trusted local sources. The workflow expands both complete original templates without evaluating model objects, checks 17 model outputs, writes unchanged OnConfig/OnIntoLife function declarations and calls ConvertMethod without invoking game methods. It records the current result in build/examples/generation/verification.json.

After converter work, require generated C# with unchanged method behavior, class/member/type resolution, target-block tests and an actual C# compilation against suitable Oxyd runtime contracts. A generated string or a generic stub that omits the original statements is not acceptance. Record which runtime contracts are real and which are test doubles; do not claim a game execution from a compile-only test.

The original source excerpts and references are in [the tutorial](../tutorials/oxyd-originals.md). This backlog does not authorize changes or publication in the microJS2CS repository.

## Composition metadata available in µVary 0.2.0

ComposeModels now exposes original dependency order, virtual/concrete classification, property/configuration owners, qualified methods, lifecycle entries and original OnIntoLife/OnIntoMorph wrapper source. Callback records identify the first signature and None_On fallback name. GenerateClass now emits complete JavaScript class source and typed callback fallback bodies, plus field/method/delegate metadata. A future microJS2CS backend should consume these artifacts, preserve type markers, lower delegate declarations and resolve engine/library symbols without inventing a deep-merge or automatic super-call mechanism. Original WJS/UCS branches still need the earlier documented lowering work. No converter implementation was changed by this addition.

The JavaScript class generator now supplies constructors, static/prototype members, numeric registry tables, SetUpConfig, lifecycle aggregators and dispatch tables. Original sources remain in artifact.plan; selected typed JavaScript is in annotatedSource. The converter must handle its own C# lowering, including UCS-only source, rather than asking µVary consumers to reconstruct these general class stages.
