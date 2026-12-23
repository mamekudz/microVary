> This README describes 0.3.2. For a supplied local archive, use `npm install --save-dev ./gulp-mu-vary-0.3.2.tgz`. Registry installation requires that version to be published.

Create product variants, JSON data and model definitions from one shared template instead of maintaining separate copies. µVary takes **named parameter objects and template text**, returning **text, JSON strings or JavaScript data**. Separate composition APIs resolve inherited properties and methods; the class generator produces a JavaScript class artifact. Method text is not executed during template expansion.

### Smallest useful example

```sh
npm install --save-dev gulp-mu-vary@0.3.2
```

```javascript
// quickstart.mjs - node quickstart.mjs
import { Generate } from 'gulp-mu-vary/core';
const variants = { Small: { size: 2 }, Large: { size: 4 } };
const data = Generate(variants, '{"id":<idName json/>,"size":<size json/>}', { format: 'data' });
console.log(JSON.stringify(data));
// {"Small":{"id":"Small","size":2},"Large":{"id":"Large","size":4}}
```

### Where it runs and what it produces

| Layer | Scope and evidence |
| --- | --- |
| Host | Node.js 20+ for CLI/Gulp; engine-independent core also tested in Chrome 143. Prior 0.2.0 CI passed on Windows/Linux/macOS; current package quickstart checked locally on Windows. |
| Output | Shared parameters → text, JSON/data, model composition and JavaScript class source. Consumers provide resources and engine services. |
| Native targets | C#/C++/PHP runtime ports remain planned. Generating native source through another package is a different capability. |
| Integration | `gulp-mu-js2cs@0.4.0` consumes `GenerateClass`'s `ClassArtifact` for C#/C++20. Local .NET/MSVC fixtures passed; no full Unity/Unreal/mobile game build follows from that. |

Use µVary alone for variants and data. `gulp-mu-build-filter@2.1.1` can first remove build-only regions while preserving type comments. With `structured-v1`, pass `artifact.text` as a method descriptor's `source` and the artifact as `sourceArtifact`; µVary carries method provenance into the class artifact. This is not automatic extraction of complete model files. i18x localization and engine adaptation remain separate.

Generate named model variants from a shared dynamic definition, including method bodies, configuration keys, identifiers and i18x-style conditions. Node.js 20+; MIT. The core has no runtime dependencies; the separate model-source parser uses Acorn.

### New in 0.2.0: structured data

Nested parameters retain objects, arrays, numbers, booleans and null. Paths such as `<farben.familien.F1S/>` or `<materials[0]/>` read own data properties. `<value json/>` serializes a complete value, including quotes and escapes for strings. `iftype="object"` can guard structured blocks.

```javascript
import { Generate, Render } from 'gulp-mu-vary/core';

// Selected original Bolo Cube values, not the complete palette.
const parameters = {
  Neu: { farben: {
    stein: 0xeae8e2,
    familien: { F1S: 0x6dadff, F2S: 0x53a0ff }
  } }
};
const template = '{"id":<idName json/>,"farben":<farben json/>}';
const data = Generate(parameters, template, { format: 'data' });
console.log(data.Neu.farben.familien.F1S); // 7187967
const json = Generate(parameters, template, { format: 'json' });
const hex = Render('<farben.stein format="hex" prefix="0x"/>', parameters.Neu);
console.log(hex); // 0xeae8e2
```

text remains the default; json returns JSON text per model and data returns native data per model. Use `Render(template, context, {format:"data"})` for one runtime context. JSON/data output requires strict JSON, with no methods or hex numeric literals and no eval. Numeric formats: decimal, hex, HEX, bin, oct, fixed, scientific; modifiers: precision, width, prefix.

[Eight Bolo color modes](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube) · [Migration and limits](https://github.com/mamekudz/microVary/blob/main/docs/migration-0.2.md). Iteration, general parameter deep merging and reusable Compile handles remain open. Oxyd model inheritance is now available explicitly through the composition API below.


### Oxyd inheritance in 0.2.0

Multiple inheritance and virtual base models are implemented through ComposeModels and ResolveModelGraph. ComposeModelSources processes complete, already expanded original sources directly in memory. The red marble inherits NGPlayerMarbleModel and OXPlayerColorRedControlModel; both branches reach OXBaseModel. Virtual models still contribute properties, resources and methods.

```javascript
import { ComposeModelSources } from 'gulp-mu-vary/model-source';

// sourcesById: complete expanded original sources, including all bases/usings.
function ComposeOriginalMarbles(sourcesById) {
  const plan = ComposeModelSources(sourcesById, {
    variants: ['WJS', 'W2D'],
    duplicateKeys: 'last' // Explicit compatibility with duplicate original fields.
  });
  console.log(plan.models.NGPlayerMarbleRedActor.modelInfo.inherits);
  // ['NGPlayerMarbleModel', 'OXPlayerColorRedControlModel']
  console.log(plan.methods.NGPlayerMarbleRedActor_OnConfig.body.source);
  return plan;
}
```

Original ordering uses repeated scans. Properties use the last complete declaration; configurations use the first declaration in input order. Methods retain model-qualified names; base methods are not implicitly called. The result contains tables and dispatch source for the host. Resource loading, concrete engine services, i18x and microJS2CS remain separate stages.

The core has no runtime dependencies; the separate model-source parser uses Acorn. [Complete original example and comparison](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### Install

```sh
npm install --save-dev gulp-mu-vary
```

[Source repository, complete original examples and development documentation](https://github.com/mamekudz/microVary).

### Marbles directly in memory

Pass the original header containing all eight marbles as a JavaScript data object. The dynamic definition is the unchanged original OnConfig method as a string. This is an explicitly identified excerpt, not a complete actor model. Generate returns eight source strings in memory; neither Gulp nor file access is required.

```javascript
import { Generate, Expand } from 'gulp-mu-vary/core';

const parameters = {
	NGPlayerMarbleBlackActor:{no:0,colorName:"Black",dscpColorName:"black"},
	NGPlayerMarbleWhiteActor:{no:1,colorName:"White",dscpColorName:"white"},
	NGPlayerMarbleRedActor:{no:2,colorName:"Red",dscpColorName:"red"},
	NGPlayerMarbleGreenActor:{no:3,colorName:"Green",dscpColorName:"green"},
	NGPlayerMarbleBlueActor:{no:4,colorName:"Blue",dscpColorName:"blue"},
	NGPlayerMarbleYellowActor:{no:5,colorName:"Yellow",dscpColorName:"yellow"},
	NGPlayerMarbleMagentaActor:{no:6,colorName:"Magenta",dscpColorName:"magenta"},
	NGPlayerMarbleCyanActor:{no:7,colorName:"Cyan",dscpColorName:"cyan"}
};

// Original OnConfig excerpt, not the complete actor definition.
const template = `OnConfig:function(){
	this.mass=OxydObject.ngPlayerMarble<colorName/>Mass+this.GetTotalInventoryMass();
	//this.floorFriction=1.0-OxydObject.ngPlayerMarble<colorName/>Friction/100.0;
	this.floorFriction=1.0-(OxydObject.ngPlayerMarble<colorName/>Friction+this.NoOfInventoryItemsOfModelId(OxydObject.OXOBJID_NGSPIKETHING)*OxydObject.ngSpikeFrictionReduce)/100.0;
	this.collisionDamp=1.0-OxydObject.ngPlayerMarble<colorName/>CollisionDamp/100.0;;
	this.SetElectrostaticLoad(OxydObject.ngPlayerMarble<colorName/>ElectrostaticStartLoad/MOTIONFRAMERATE);
},`;

const models = Generate(parameters, template);
const redSource = models.NGPlayerMarbleRedActor;
console.log(Object.keys(models).length); // 8
console.log(redSource);

// The combined header/template format also works entirely in memory.
const combinedSource = JSON.stringify(parameters) + '\n//#TEMPLATE:\n' + template;
const sameModels = Expand(combinedSource);
console.assert(sameModels.NGPlayerMarbleRedActor === redSource);
```

For Red, redSource contains `this.mass=OxydObject.ngPlayerMarbleRedMass+this.GetTotalInventoryMass();`; friction, collision damping and electrostatic load names also use Red. Black, White, Green, Blue, Yellow, Magenta and Cyan produce their corresponding variants. Methods are neither executed nor converted into function objects. Application code can pass these strings directly to subsequent processing stages. Expand also accepts the combined header/template string without files.

### Gulp

```javascript
import gulp from 'gulp';
import Vary from 'gulp-mu-vary';

export function BuildModels() {
  return gulp.src('models/**/*.modeltemplate.json')
    .pipe(Vary())
    .pipe(gulp.dest('build/models'));
}
```

The header declares model names and parameter records. The shared definition follows `//#TEMPLATE:`. Each input produces one buffered Vinyl file per model, such as `NGPlayerMarbleRedActor.model.js.txt`. Methods and `/*#...*/` type annotations remain intact. The output is source text, not strict JSON. `Vary({format:'esm'})` emits `.mjs` files wrapping each definition with `export default (...)`. The generated code may reference the application's engine globals; µVary neither supplies them nor executes the methods. Streaming Vinyl contents are rejected.

### Core API

```javascript
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { Expand } from 'gulp-mu-vary/core';

const source = await readFile(
  'models/NGPlayerMarbleActors.ACT.modeltemplate.json', 'utf8'
);
const models = Expand(source);
await mkdir('build/models', {recursive:true});
for (const [idName, code] of Object.entries(models)) {
  await writeFile(`build/models/${idName}.model.js.txt`, code, 'utf8');
}
```

The original marble header defines eight named models with `no`, `colorName` and `dscpColorName`. The generator adds `idName` and `IDNAME`. For `NGPlayerMarbleRedActor`, `ngPlayerMarble<colorName/>Mass` becomes `ngPlayerMarbleRedMass`; `this.<idName/>_OnConfig` becomes `this.NGPlayerMarbleRedActor_OnConfig`; `<colorName ucase/>` becomes `RED`. The original method retains its calculation of configuration mass plus inventory mass. See the [complete original examples](https://github.com/mamekudz/microVary/blob/main/docs/tutorials/oxyd-originals.md).

| Export | Result |
| --- | --- |
| `Parse(source, options?)` | `{models, template}` from the original header/definition format |
| `Render(template, context?, options?)` | One expanded source string |
| `Generate(models, template, options?)` | Record mapping model names to complete source strings |
| `Expand(source, options?)` | Parse and generate in one call |
| `ToModule(source)` | ESM wrapper for a trusted generated object expression |
| `VaryError` | Error with stable `code`, and where applicable `modelId`, `parameter`, `offset` |

The `/core` module has no Node.js imports. All functions are synchronous and leave input data unchanged. TypeScript declarations are included; Gulp typings use `@types/node` in the consuming development project.

### Templates and i18x

Supported features: quoted/unquoted header keys, comments, trailing commas, primitive values, nested data, numeric arithmetic, decimal/hex/binary/octal literals and the original numeric `.frac(n)` helper. Dynamic definitions support scalar placeholders, `ucase`, `lcase`, nested `if`/`ifnot`/`ifin`/`ifnotin` blocks, alternatives separated by `|`, numeric comparison suffixes, whitespace blocks and bounded inline arithmetic or `replace(x, 'from', 'to')` expressions.

`<gt/>=` becomes `>=`, `<lt/>` becomes `<` and `<gt/><gt/>` becomes `>>`. Actual template tag delimiters remain markup. Inserted values are not interpreted recursively. UI text stays en-US with context tags; translation catalogs and language selection remain the responsibility of i18x. This template profile is not the complete i18x formatting/translation engine.

```javascript
import { Render } from 'gulp-mu-vary/core';
const phrase = Render(
  'NG <colorName/> Player Marble<lt/>context="Oxyd model display name"/<gt/>',
  {colorName:'Red'}
);
// NG Red Player Marble<context="Oxyd model display name"/>
// Pass this phrase to your i18x registration/extraction and translation stage.
```

### CLI

```sh
npx muvary models/NGPlayerMarbleActors.ACT.modeltemplate.json --out build/models
npx muvary models/NGMetalPlatesFloors.FLR.modeltemplate.json --out build/models --format esm
```

The CLI accepts UTF-8 and BOM-marked UTF-16LE source files. It generates files after successful expansion; it does not evaluate model code.

### Validation and limits

Missing parameters are errors by default; `missing:'empty'` (CLI: `--missing empty`) explicitly requests empty substitution. Duplicate header keys, reserved parameters, unsafe identifiers, mismatched tags, unsupported attributes, accessors and executable header expressions fail with `VaryError`. Header parsing does not use `eval` or `Function`. Model IDs must match `[A-Za-z_$][\w$]*`; `idName` and `IDNAME` are reserved.

Limits can be lowered through options: `maxInput` 8,000,000 characters, `maxOutput` 8,000,000 per model, `maxTotalOutput` 64,000,000, `maxModels` 10,000 and `maxDepth` 64. Limits count JavaScript UTF-16 code units. Generated code is an artifact: only load it when its templates and parameter sources are trusted. Expanding a model does not resolve its inheritance or validate its game-engine references.

### build-filter and microJS2CS

Keep the annotated expansion for microJS2CS. `gulp-mu-build-filter` can select target branches, but version 2.0.8 strips type annotations in `remove` mode and adds `####C####` for UCS code. Its output is not a direct replacement for annotated converter input. The unfinished microJS2CS 0.1.0 rejects the original `OnConfig` and `OnIntoLife` with `UNSUPPORTED_SHARED_BODY`; follow-up work is [tracked in the repository](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md). This package generates method source; it does not claim C# compilation or provide the C#/PHP/C++ ports.

### General class generation

GenerateClassSources turns complete original sources into an importable JavaScript class: constructor, fields, methods, typed callback fallbacks, model tables, configuration and lifecycle calls. The complete marble family with ten original libraries produces 77 models including None and 1,342 methods.

```javascript
import { GenerateClassSources } from 'gulp-mu-vary/class-generator';

// All arguments come from the complete original models and their engine adapter.
function BuildOriginalClass(sourcesById, libraries, modelIds, engine, series) {
  return GenerateClassSources(sourcesById, {
    libraries, modelIds, engine, series,
    variants: ['WJS', 'W2D'], duplicateKeys: 'last'
  });
}
```

The default export of artifact.source is CreateModelClass(environment). It returns the constructor; new creates an instance. artifact.requirements lists actual engine symbols; artifact.staticBindings lists required class members supplied through environment.classStatics. Engine fields and methods enter through engine.properties, engine.finalProperties and engine.methods. Missing libraries or bindings fail explicitly. Generation executes no model code; load only trusted generated code. Type metadata and original sources remain available to microJS2CS; C# conversion is not claimed.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)


### 0.3.0: structured source provenance

Method descriptors optionally carry sourceArtifact (mu.annotated-source/1).
GenerateClass retains validated provenance in sourceOrigins and the model plan.
Existing source strings remain compatible. Compiler provenance is method-level,
not token-level. Artifacts include original excluded source and must not be
published blindly. See spec/source-artifact-v1.md in the repository.

## 0.3.1 - release notes

- Document template-to-JSON usage, model composition and source handoff with executable package examples.
- Clarify JavaScript runtime support versus planned native ports and improve npm discovery metadata.


## Release metadata and tested combinations

See [release notes](RELEASES.json) and [migration guidance](RELEASE-NOTES.md), [exact tested combinations](COMPATIBILITY.json) and the [watcher/packaging guide](RELEASE-NOTES.md). The runtime APIs are unchanged.
