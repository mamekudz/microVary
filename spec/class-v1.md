# JavaScript class generation profile 1

Implemented for 0.2.0 in `gulp-mu-vary/class-generator`. This extends the original-composition profile into an executable JavaScript constructor/prototype class factory. It follows the generic stages of Oxyd's readable `CreateOxydObjectClass`; it does not depend on the Oxyd engine. Acorn is used for syntax, signatures and lexical binding analysis. The core stays dependency-free.

## API and artifacts

`GenerateClass(models, options?)` consumes portable model records. `GenerateClassSources(sourcesById, options?)` additionally parses expanded source strings. Each returns `{source, annotatedSource, requirements, staticBindings, metadata, plan}`. `source` is an ESM module whose default export is `CreateModelClass(environment)`. Importing the module does not construct the class. Calling that factory initializes static values and returns the constructor; `new Constructor()` initializes an instance. Generation does not execute expressions or methods. Import and invoke only artifacts generated from trusted code.

`annotatedSource` is the selected JavaScript class factory before external identifier binding. Both sources retain type comments and UCS metadata. `metadata` includes field types, method signatures (parameters, defaults, return type, local types, usings, casts), delegate signatures, callback mappings, numeric ID/name maps and virtual/concrete classification. Library/engine usings and casts are aggregated, and a class-level UCS metadata directive is emitted in the constructor. This supplies microJS2XXL with a class/type context; it is not a C# converter. Raw UCS-only C# bodies are not executable JavaScript and are rejected by JavaScript syntax validation. C# lowering remains the separately recorded microJS2XXL work.

`ParseLibrarySource(source, name)` extracts the original-style constructor field declarations and prototype assignments from JavaScript without loading or running the library. It recognizes chained static/prototype assignments. Constructor fields require direct own assignments; unsupported constructor logic fails explicitly instead of disappearing. As in Oxyd, Clone/Create prototype methods are excluded from imported library members. Libraries may also be supplied directly as portable property/method descriptors.

## Original generation order and behavior

1. Add the original virtual `None` sentinel if absent, with persistent ID zero, and retain its dispatch slot at index zero. Compose selected models with the original stable scan and multiple/virtual inheritance rules.
2. Start with explicit engine field/method declarations. Reapply resource series constants in each model pass, then collect dynamic/static properties and callback slots. Generate typed `None_On...` methods from the first callback signature. Default returns follow the original: double 0.0, int 0, bool false, other nonvoid types null; void has no return value.
3. Import library constructor fields and prototype members after model declarations, including their original overwrite precedence. Missing libraries fail. Apply final engine fields and the generic modelId field.
4. Construct model registry maps and `OXOBJID_...` constants in input order, including virtual models. Preserve persistent IDs separately from dense runtime indices. IDs must be unique nonnegative safe integers; source files without server-assigned IDs require `options.modelIds`. Never silently invent persistent IDs. Case-folded constant collisions fail.
5. Generate callable `InitModels`, `StartModels`, `ExitModels` in composed order, including virtual model methods. Produce dispatch arrays linked to the original OnIntoLife/OnIntoMorph wrappers. Do not invent super calls.
6. Capture instance initialization before configuration lowering, as in the original. Lower int/double/bool/string configuration fields, enumeration constants and defaults into static members; preserve other configuration metadata in the plan. Generate SetUpConfig with reset-to-default and non-null override behavior. Produce configuration-sprite and tile/sprite series maps. Configuration UI controls are not invented as numeric fields.
7. Emit the constructor with fresh per-instance defaults, attach methods to the prototype and static methods to both constructor and prototype, then initialize static properties on both. Like the original, later assignment to a constructor static does not automatically update the prototype alias.

Property default strings are source expressions except when `type:'string'`, where they are string literals. Explicit expression descriptors are source expressions. Data records/arrays serialize as literals. Expression syntax is checked before emission. Engine-specific source-producing helpers such as Vector2D.ConstructorStr must be resolved by the host into their actual constructor source before supplying engine declarations; they are not evaluated by the generator.

## Explicit engine inputs

Options include `className` (default OxydObject), `libraries`, `extraLibraries`, `series` with integer offsets, `modelIds`, `defaultLayer`, and `engine:{properties,methods,finalProperties}`. Library descriptors are `{properties,methods}`; each method is `{body:{kind:'function',source},static}`. The host supplies real engine-specific field defaults, symbols, methods and resource offsets. No empty library substitution or asset loading occurs.

Free identifiers in generated code become live accesses to `environment`; lexical scopes, local shadowing, shorthand properties and unqualified function-call receivers are respected. Mutations also address that environment. `requirements` lists these names. Factory creation rejects absent bindings. Known standard JavaScript globals remain native globals.

References to undeclared static members of the generated class are listed separately in `staticBindings`. The host supplies these through `environment.classStatics`; they are checked and installed before static initialization. Thus a reference to OxydObject.LANDSCAPE or an engine layer constant cannot silently become undefined. Engine instance state is supplied through explicit field declarations or set by the actual engine lifecycle. Computed/dynamic member names cannot be fully checked statically.

This boundary excludes concrete engine services and data: landscape/display/session objects, physics implementations, browser GUI, i18x catalogs, graphics/audio loading and persistent ID allocation. General constructor, callback, configuration, library import and registry generation are implemented here.

## Target selection, safety and limits

Original line-oriented ONLY/NEVER ANY/ALL blocks are selected before method analysis. ALL follows the original `declaredTags.containsAll(selectedVariants)` direction. Nested/unclosed blocks are rejected. Typed comments are retained; metadata is parsed as data without eval. Standard library functions are not imported from the engine by accident. Unsupported ordinary-function signatures, ambiguous delegate names, missing IDs/libraries, invalid expressions and reserved constructor members fail explicitly.

Existing input/depth/model/output limits apply, plus the composition graph work limit. A complete artifact counts toward maxTotalOutput. Class generation is source emission, not a sandbox for running generated source. Runtime loading is explicitly performed by the consuming build/application. The original used eval; this implementation emits importable code instead.

## Verification

Shared portable vectors: `conformance/class-v1.json`. Node tests import emitted temporary modules and exercise fresh instance values, static aliases, inheritance callbacks, lifecycle order, configuration, library precedence, live external bindings and original OnConfig calculations with a clearly identified engine test harness. Browser tests import generated modules through Blob URLs and execute a class instance.

`examples/inheritance/generate-class.mjs` reads the complete marble closure, ten real libraries and IDs from the original server-registry export: 76 models plus None, 1,342 methods including callbacks/wrappers, 22 callback slots. No original source is copied into the repository/package.

`examples/inheritance/verify-class-originals.mjs` executes the unchanged trusted original generator and FunctionParser with synthetic inputs isolating general behavior. It compares constructor defaults, fresh instances, callback returns, configuration, lifecycle, model IDs and dispatch with the emitted class. Its tiny engine harness is test-only; the full marble example always reads the real models/libraries. This is not a claim of complete game or C# execution.
