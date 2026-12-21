# Oxyd model composition profile 1

Status: implemented in JavaScript for product 0.2.0. This profile follows the model collection and dispatch rules in the readable original `libs/OxydLibs.js`, not the earlier generic merge proposal. Shared vectors: `conformance/inheritance-v1.json`. No embedded model code is executed.

## API and input

`ResolveModelGraph(models, options?)` validates and orders a named table of portable model records. `ComposeModels(models, options?)` also constructs property, configuration, method, resource, lifecycle and dispatch tables. Both are synchronous exports of `gulp-mu-vary/core`, independent of Node, the filesystem and parser libraries. Inputs are copied; results are fresh mutable data.

Each record has `modelInfo`. `inherits` and `usings` are string arrays, defaulting to empty only when absent. `isVirtual` is boolean when present. IDs use the existing safe identifier grammar. Accessors, symbol keys and unsafe object keys are rejected by the data copier. Methods are inert `{kind:'function', source:string}` records, never live JavaScript functions. Other source expressions use `{kind:'expression', source:string}`. The caller must not mistake source descriptors for evaluated values.

The separate `gulp-mu-vary/model-source` adapter exports `ParseModelSource(source, options?)` and `ComposeModelSources(sourcesById, options?)`. Acorn parses a single JavaScript object expression; function and other expression nodes retain their exact source slice, including internal type annotations and target directives. Calls are not evaluated. Explicit own data properties and dense arrays are supported; getters, setters, computed keys, spreads and shorthand members are rejected. Numeric object keys become strings. Finite literals are data. The parser does not resolve global engine constants.

Duplicate object members are errors by default. Only `duplicateKeys:'last'` opts into original JavaScript object-literal behavior, required by repeated `units` in some original files. This option does not change template-head or strict-JSON parsing. This adapter can be bundled for browsers or supplied Acorn through an import map; the core does not import it.

## Selection and ordering

Without `roots`, the supplied catalogue is selected in its own-key enumeration order. With `roots`, selected roots are inserted first, then recursive discovery adds inherited and used models in first-encounter order, like the designer's `GetUsedModelsIds`. `usings` are required dependencies, but are not inheritance edges. A cycle made entirely of `usings` is legal. The whole input is structurally validated; unresolved references and inheritance cycles are checked in the selected closure.

Sort by repeated stable scans of the selected declaration order. During each scan append any not-yet-appended model whose inherited bases are already appended. Later models in the same scan may immediately use that progress. Every model appears once, including a shared ancestor in a diamond. Independent sibling precedence therefore depends on catalogue order; it is not determined solely by the `inherits` array. DFS is used only for cycle diagnostics, never for output ordering. Missing bases/usings and inheritance cycles fail without partial results.

Virtual models stay in `models` and `order` and contribute all their declarations. `virtualModels` and `concreteModels` classify them for the host's placement/selection UI. Virtual does not mean deletion from the internal model registry or omission of initialization.

## Collection rules

| Table | Rule |
| --- | --- |
| `properties` | In model order, dynamic properties then static properties; last selected declaration replaces the whole descriptor. No recursive merge. `propertyOwners` records provenance. |
| `configs` | In selected declaration order, first selected declaration wins. `configOwners` records provenance. |
| `methods` | Static and instance methods retain model-qualified names, `Model_Method`; child models do not rename/copy base methods. Within one model an instance method replaces a same-named static method. `ConstructorStr` is excluded. |
| `lifecycle` | Static `Init`, `Start`, `Exit` entries in model order, including virtual models. |
| `resources` | Concatenation in model order, retaining duplicates and model provenance. No file loading or packing. |
| `libraries` | First-occurrence string deduplication in model order. |

Properties and configurations with a `variants` member are included iff it intersects `options.variants`. Without a guard they are included. The default target list is empty; it includes only unguarded declarations. Original target examples: `['WJS','W2D']`, `['UCS','U3D']`. This selects declarations, not conditional branches inside method bodies.

Property descriptors retain source metadata and an explicit static flag. The original runtime's narrower table can be derived as `{type, default, static}` plus `model:propertyOwners[name]` for static members. Retained metadata is not additional runtime evaluation. `collisions` describes property replacements.

## Methods and dispatch

Every model has its own `OnIntoLife` and `OnIntoMorph`, defaulting to a function returning false if absent. A missing child callback is not automatically inherited from a base. The generated static wrapper `Model_StaticOnIntoLifeMeth` binds the model-qualified method to the shared callback before calling it. `Model_StaticOnIntoMorphMeth` calls the qualified method first, and binds `OnIntoMorph` and changes `modelId` only on success. There is no implicit super-call chain. Generated wrapper source retains the original type markers.

Other `On*` methods allocate a callback slot only if a property with that name does not yet exist. The first allocating method supplies `callbacks[name].signatureFrom`; the fallback name is `None_On...`. These are backend inputs. The subsequent GenerateClass stage now generates typed fallback bodies and delegate metadata; engine builtin declarations are explicit inputs. See class-v1.md. Same-model duplicate qualified names follow original assignment; ambiguous cross-model qualification, e.g. A_B.C versus A.B_C, fails with `METHOD_COLLISION` instead of silently corrupting the table.

Composition returns an executable library result consisting of inert tables and generated source. The subsequent GenerateClass stage in class-v1.md implements general class emission, library member import, resource constants and method target selection. Engine services, asset allocation, i18x translation and C# conversion remain separate. Existing `Expand` remains source expansion; call composition explicitly afterward. Plain parameter records do not gain an implicit deep merge.

## Limits and errors

Existing model count, data/source depth, input and combined output limits apply. Source parsing bounds delimiter nesting before constructing the syntax tree. `maxGraphSteps` defaults to 1,000,000 and may only be reduced; graph traversal/scanning and member collection consume the budget. Dependency traversal is bounded by `maxDepth`. Serialized composition output is bounded by `maxTotalOutput`. Limits are character/structure/work budgets, not heap guarantees.

Additional errors include `INVALID_MODEL`, `UNKNOWN_MODEL`, `UNKNOWN_BASE`, `UNKNOWN_USING`, `INHERITANCE_CYCLE` (with the actual cycle in `chain`), `GRAPH_LIMIT`, `INVALID_METHOD`, `METHOD_COLLISION` and `MODEL_SYNTAX`. Existing unsafe-key, value, duplicate-key and limit errors remain applicable.

## Original evidence

Read-only reference locations: `libs/OxydLibs.js`, `CreateOxydObjectClass`, validation/order around 5970–6004, member collection from 6066; designer `PrepareModels` from 3061 and `GetUsedModelsIds` from 5779 in `OxydDesigner.js`. Prefer anchors to fixed line numbers when the reference changes.

The repository runner `examples/inheritance/verify-originals.mjs` reads a trusted external tree and compares unchanged original validation/order/property/configuration loops with this implementation for WJS/W2D and UCS/U3D. A local variant-intersection helper replaces the original array extension. Original model method bodies are compared byte-for-byte, never executed. The complete marble dependency closure contains 76 models, including 17 virtual models, 236 selected declared properties and 93 configurations. The plan has 1,131 method entries including generated wrappers/defaults and 22 callback slots. These counts describe the inspected reference revision, not API constants. Synthetic small vectors isolate edge cases; they are not substituted for the original regression.
