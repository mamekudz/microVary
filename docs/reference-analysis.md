# Local reference analysis — 2026-12-21

Read-only source inspection; no reference builds or reference modifications. Code presence is evidence of an existing mechanism, not a new execution or production verification.

| Project / actual directory | Inspected evidence | Findings and limits |

| --- | --- | --- |

| microGulp — C:/Projects/microGulp | CLAUDE.md, AGENTS.md, docs/ai/{README,HANDOVER,CONVENTIONS}.md, relevant legacy rules, package.json | Current CLAUDE delegates to common rules. ESM tasks, lazy heavy imports, RELEASES source, context-marked i18x task text and private AI memory transfer well. IDE hosts, hardware and deployment policies are not µVary features. Root HANDOVER.md referenced by CLAUDE is absent; actual file is docs/ai/HANDOVER.md. |

| i18x — C:/Projects/i18xe | README.md, project layout; Oxyd i18x consumers | i18x uses XML-like phrases and placeholders; i18e is JSON database translation. i18xe-sync extracts marked phrases and manages translations. This is not a documented general-purpose JSON merge contract. |

| Oxyd — C:/Projects/Oxyd | App_Code/OxydModels.cs:487, 695–729; libs/OxydObject_Description.json; libs/OxydFunctionParser.js:172–227; gulpfile.js | i18x.Trans(STANDARDMODELJSON, placeholders, lid) creates model JSON, then JObject.Parse parses it. Model metadata contains inherits/usings; resources collect tiles/sprites/sounds/images. FunctionParser selects target variants (default UCS/U3D), including intersection/all selectors. Build copies i18x data and prepares Unity font resources. |

| Older Oxyd candidate — C:/Projects/_Oxyd | top-level layout | Similar older layout exists; not assumed authoritative and not deeply analyzed. |

| microJS2CS — C:/Projects/microJS2CS | README.md, gulpfile.mjs, RELEASES.json, microgulp.config.json | Annotated JavaScript methods convert to C# in a limited subset. Output needs compilation; unsuitable as an assumed automatic portability solution. ESM tasks expose displayName and µGroup metadata. |

| AIGCF — C:/Projects/AIGCF | README.md | Engine-independent sessions/adapters, permissions, replay and experiment conditions. µVary may supply versioned configuration; integration is proposed, not implemented. Independent rights apply. |

| Bolo Cube — C:/Projects/stone-cube | README.md | Explicitly renamed from Stone Cube; Unreal target and additional Unity project. C:/Projects/Bolo is a different Bolo family project, not the Cube repository. |

Oxyd's object-description file is commented pseudo-JSON with functions and inconsistencies; it must not be used as a valid JSON schema. It describes inherited resource access, initializers, properties and methods. Actual server code iterates inherits as an array, whereas the description illustrates an object: evidence of a documentation/runtime mismatch requiring a real fixture review.

Observed mechanisms: template expansion into model JSON, explicit inheritance/use metadata, typed resource groups, target-conditioned source processing, browser/Unity build paths. Generalized dimensions, pure JSON deep merge, strict cycles, canonical outputs and four-language conformance are new proposals.

Still missing: confirmation that this local Oxyd snapshot is the intended current new-Oxyd code; a traced end-to-end generation fixture; actual conflict precedence and deep merge behavior; animation timing/schema and sprite generation contracts; inherited override order, cycle behavior and target parity. Source is locally available, so it would be inaccurate to mark all Oxyd analysis as unavailable. No claim of exhaustive analysis or tested legacy behavior is made.

Next analysis should select a permitted minimal model, locate its generator call chain, record baseline outputs in each available target, then decide µVary syntax. Do not copy game assets or private source into this repository.

Follow-up: inspected dev/models/nextgeneration/NGCrackingFloorThings/NGCrackingFloorThings.THG.modeltemplate.json and NGCrackingFloorThingModel.VIR.model.json. Three destinations × five phase presets, shared inheritance/resources, diffusion default 25, tile offsets 0–4 and category-dependent floor replacement provide an evidence-backed conceptual example. See ../examples/game-objects/cracking-floor/README.md for the deliberate simplifications and proposed JSON representation.

Generation chain correction: OxydDevelopment.js _MakeTemplateModels (1012–1025) splits //#TEMPLATE:, evals the preamble, adds idName/IDNAME, expands via i18xTrans and calls _MakeModel (875 onward), which evals method-bearing model text. This is JavaScript object-source generation, not strict JSON merging. Inspected NGPlayerMarbleActors.ACT.modeltemplate.json (eight colors, dynamic controls/configuration/animation fields), NGMetalPlatesFloors.FLR.modeltemplate.json (shape variants, names, random/fixed source), NGTopographicFloors and NGStdFloors (dynamic categories/configuration keys). No original code executed.

Correction: invented data studies withdrawn. See tutorials/oxyd-originals.md for original headers, methods and actual expansion. Eight marble and nine metal-plate models verified. microJS2CS follow-up: integrations/microjs2cs-follow-up.md. build-filter remove strips type markers; preserve annotated expansion independently.

JavaScript runtime verification: standalone parsing/rendering supports the observed condition/case/expression profile without importing legacy i18x. A read-only scan of 81 nextgeneration template files expanded 69 files (847 named models); 12 files were rejected for missing fields, duplicate keys, malformed tags or unsupported/raw source syntax. 64 expanded template families matched the legacy formatter after normalizing line endings/blank lines and the documented BUILD comment delimiter difference; the remaining five comparisons were inconclusive because the isolated legacy formatter lacked its StringReplace host helper. No original files were changed. This is scoped evidence, not universal legacy compatibility.
