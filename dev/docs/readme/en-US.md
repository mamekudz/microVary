> This README describes 0.3.1. For a supplied local archive, use `npm install --save-dev ./gulp-mu-vary-0.3.1.tgz`. Registry installation requires that version to be published.

Create product variants, JSON data and model definitions from one shared template instead of maintaining separate copies. µVary takes **named parameter objects and template text**, returning **text, JSON strings or JavaScript data**. Separate composition APIs resolve inherited properties and methods; the class generator produces a JavaScript class artifact. Method text is not executed during template expansion.

### Smallest useful example

```sh
npm install --save-dev gulp-mu-vary@0.3.1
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
| Integration | `gulp-mu-js2cs@0.3.0` consumes `GenerateClass`'s `ClassArtifact` for C#/C++20. Local .NET/MSVC fixtures passed; no full Unity/Unreal/mobile game build follows from that. |

Use µVary alone for variants and data. `gulp-mu-build-filter@2.1.0` can first remove build-only regions while preserving type comments. With `structured-v1`, pass `artifact.text` as a method descriptor's `source` and the artifact as `sourceArtifact`; µVary carries method provenance into the class artifact. This is not automatic extraction of complete model files. i18x localization and engine adaptation remain separate.

A universal framework for declarative variant management, structured data transformation and platform-independent code generation.

The JavaScript library is implemented: named model headers, dynamic definitions including methods, a Gulp adapter, CLI and TypeScript declarations. The engine-independent core generates source text; C#, PHP and C++ ports and general recursive parameter merging remain future work.

The npm package is `gulp-mu-vary`, and the CLI is `muvary`. Licensed under MIT. The core is intended to work in browsers without Gulp or Node.js.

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

### Original examples: model header and dynamic definition

The header declares named models and their parameters. After `//#TEMPLATE:` comes the shared dynamic definition. The importer adds `idName` and `IDNAME` for each model and expands that definition through i18x. The result is complete model source including methods, not just JSON data. These are identified excerpts; the runnable reference workflow processes both complete original files.

#### Marbles: eight models, one definition

The marble header has no `displayName`. Its original fields are `no`, `colorName` and `dscpColorName`. The definition reuses these parameters in configuration keys, references, method bodies and editor labels.

```javascript
{
	NGPlayerMarbleBlackActor:{no:0,colorName:"Black",dscpColorName:"black"},
	NGPlayerMarbleWhiteActor:{no:1,colorName:"White",dscpColorName:"white"},
	NGPlayerMarbleRedActor:{no:2,colorName:"Red",dscpColorName:"red"},
	NGPlayerMarbleGreenActor:{no:3,colorName:"Green",dscpColorName:"green"},
	NGPlayerMarbleBlueActor:{no:4,colorName:"Blue",dscpColorName:"blue"},
	NGPlayerMarbleYellowActor:{no:5,colorName:"Yellow",dscpColorName:"yellow"},
	NGPlayerMarbleMagentaActor:{no:6,colorName:"Magenta",dscpColorName:"magenta"},
	NGPlayerMarbleCyanActor:{no:7,colorName:"Cyan",dscpColorName:"cyan"}
}
//#TEMPLATE:
```

```text
// Separate original lines; not a standalone JavaScript object.
ngPlayerMarble<colorName/>Mass:{
this.SetLiveConfig(this.<idName/>_OnConfig);
displayName:"NG <colorName/> Player Marble",
shortDscr:'A <dscpColorName/> player marble.'
```

This is the complete original OnConfig method, retaining the double semicolon and commented previous friction formula. Red produces the following method, including inventory mass and spike effects.

```javascript
OnConfig:function(){
	this.mass=OxydObject.ngPlayerMarble<colorName/>Mass+this.GetTotalInventoryMass();
	//this.floorFriction=1.0-OxydObject.ngPlayerMarble<colorName/>Friction/100.0;
	this.floorFriction=1.0-(OxydObject.ngPlayerMarble<colorName/>Friction+this.NoOfInventoryItemsOfModelId(OxydObject.OXOBJID_NGSPIKETHING)*OxydObject.ngSpikeFrictionReduce)/100.0;
	this.collisionDamp=1.0-OxydObject.ngPlayerMarble<colorName/>CollisionDamp/100.0;;
	this.SetElectrostaticLoad(OxydObject.ngPlayerMarble<colorName/>ElectrostaticStartLoad/MOTIONFRAMERATE);
},
```

```javascript
OnConfig:function(){
	this.mass=OxydObject.ngPlayerMarbleRedMass+this.GetTotalInventoryMass();
	//this.floorFriction=1.0-OxydObject.ngPlayerMarbleRedFriction/100.0;
	this.floorFriction=1.0-(OxydObject.ngPlayerMarbleRedFriction+this.NoOfInventoryItemsOfModelId(OxydObject.OXOBJID_NGSPIKETHING)*OxydObject.ngSpikeFrictionReduce)/100.0;
	this.collisionDamp=1.0-OxydObject.ngPlayerMarbleRedCollisionDamp/100.0;;
	this.SetElectrostaticLoad(OxydObject.ngPlayerMarbleRedElectrostaticStartLoad/MOTIONFRAMERATE);
},
```

`ngPlayerMarble<colorName/>Mass` becomes `ngPlayerMarbleRedMass` (original default 1000.0, type double, unit gr). `this.<idName/>_OnConfig` becomes `this.NGPlayerMarbleRedActor_OnConfig`; `OxydColors.COLOR_<colorName ucase/>` becomes `OxydColors.COLOR_RED`. The editor name becomes “NG Red Player Marble” and its description “A red player marble.” Blue uses Blue/BLUE/blue; model identifiers retain NGPlayerMarble…Actor.

#### Metal plates: actual methods and conditional definitions

The original header declares nine models: Random, Full, Quarter, four QuarterHalf directions and two Half forms. Here displayName really is a header parameter. HalfHorizonal preserves the original spelling. The following complete method belongs to the shared definition.

```javascript
{
	NGMetalPlatesRandomFloor:{displayName:"NG Metal Plates Random Floor",random:true,tileSeries:"NGMetalPlatesFloors",tileOffset:0,editTileSeries:"NGMetalPlatesFloorVirtual",editTileOffset:1},
	NGMetalPlatesFullFloor:{displayName:"NG Metal Plates Full Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:0,editTileSeries:"NGMetalPlatesFloors",editTileOffset:0},
	NGMetalPlatesQuarterFloor:{displayName:"NG Metal Plates Quarter Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:1,editTileSeries:"NGMetalPlatesFloors",editTileOffset:1},
	NGMetalPlatesQuarterHalfEastFloor:{displayName:"NG Metal Plates Quarter Half East Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:2,editTileSeries:"NGMetalPlatesFloors",editTileOffset:2},
	NGMetalPlatesQuarterHalfNorthFloor:{displayName:"NG Metal Plates Quarter Half North Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:3,editTileSeries:"NGMetalPlatesFloors",editTileOffset:3},
	NGMetalPlatesQuarterHalfWestFloor:{displayName:"NG Metal Plates Quarter Half West Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:4,editTileSeries:"NGMetalPlatesFloors",editTileOffset:4},
	NGMetalPlatesQuarterHalfSouthFloor:{displayName:"NG Metal Plates Quarter Half South Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:5,editTileSeries:"NGMetalPlatesFloors",editTileOffset:5},
	NGMetalPlatesHalfVerticalFloor:{displayName:"NG Metal Plates Half Vertical Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:6,editTileSeries:"NGMetalPlatesFloors",editTileOffset:6},
	NGMetalPlatesHalfHorizonalFloor:{displayName:"NG Metal Plates Half Horizonal Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:7,editTileSeries:"NGMetalPlatesFloors",editTileOffset:7},
}
//#TEMPLATE:
```

```javascript
OnIntoLife:function()/*#bool*/{
	this.ngMaterial=OxydObject.NG_MATERIAL_METAL;
	this.floorFriction=1.0-(OxydObject.ngMetalPlatesFriction/100.0);
	this.SetLiveConfig(this.NGMetalPlatesFloorModel_OnConfig,OxydObject.OXOBJID_NGMETALPLATESFLOORMODEL);
	this.OnIntoDeath=this.NGMetalPlatesFloorModel_OnIntoDeath;
	this.OnActorOver=this.NGBaseModel_NormalFloorActorOver;
	this.SetDisplayModel(OxydObject.tiles_<tileSeries/>+<random if="true">this.RandomInt(0,7)</random><random if="false"><tileOffset/></random>);
	return false;
},
```

For NGMetalPlatesRandomFloor the final call becomes `this.SetDisplayModel(OxydObject.tiles_NGMetalPlatesFloors+this.RandomInt(0,7));`; for NGMetalPlatesQuarterFloor it becomes `this.SetDisplayModel(OxydObject.tiles_NGMetalPlatesFloors+1);`. Random selection happens when OnIntoLife runs. Material, friction, live configuration and event references remain intact. The Random editor preview uses tiles_NGMetalPlatesFloorVirtual+1; Quarter uses tiles_NGMetalPlatesFloors+1.

#### i18x, operators and translation stages

In template text, `<lt/>` and `<gt/>` emit literal operator characters; actual placeholder and conditional delimiters remain tags. `<gt/>=` becomes `>=`, `<lt/>=` becomes `<=`, and `<gt/><gt/>` becomes `>>`. This also applies inside target-specific comment blocks because the entire definition passes through i18x. Generated JavaScript/C# uses ordinary operators.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

The original marble template has English labels without context tags; OxydModels.cs collects model phrases separately through i18n.GetText. The requested i18x integration retains en-US source phrases with context for a later translation pass. The following integration example adds only context metadata to the original name. Character tags protect that context tag during model generation. Variant records do not contain locale maps.

```javascript
// Integration addition: preserve context for a SECOND i18x pass.
// First pass: model parameters; en-US source is retained.
const source = 'NG <colorName/> Player Marble<lt/>context="Oxyd model display name"/<gt/>';
const phrase = source.i18xTrans({colorName:"Red"}, "en-US");
// NG Red Player Marble<context="Oxyd model display name"/>
const registered = phrase.i18xRegister();
const label = registered.i18xTrans({}, "en-US");
// NG Red Player Marble
// Feed generated phrases to the translation extraction/catalog workflow.
// A scanner of literal source strings alone cannot discover every generated phrase.
```

#### Combining gulp-mu-build-filter and microJS2CS

The original MoveRoll method includes a double type annotation, a UCS block and C# syntax inside that comment block. Select the target after model expansion and preserve type metadata for conversion. gulp-mu-build-filter 2.0.8 removes the UCS block for WJS; for UCS it retains it with ####C#### prefixes. That output is not compiled C# and cannot be imported unchanged as a JavaScript function.

```javascript
MoveRoll:function(){
	var /*#double*/f;
	//console.log("MoveRoll mass "+this.mass);
	this.force.AddMulV2D(this.controlForce,this.controlInfluence);
	this.force.DivScalar(this.mass);
	this.acceleration.AddVec(this.force);
	this.acceleration.AddVec(OxydObject.ngBaseGravity);
	this.velocity.AddVec(this.acceleration);
	f=Math.min(Math.max(this.friction*this.floorFriction,0.0),1.0);
	this.velocity.MulScalar(f);
	this.velocity.SetToLimit(this.speedLimit);
	this.oldPos.SetToVec(this.pos);
	this.pos.AddPosVec(this.velocity,OxydObject.LANDSCAPE);
	/*@ONLY_ALL_OF:UCS
		this.Roll(this.velocity,this.shape2D.halfSize,this.drawLayer2D<gt/>OxydActorLists.DRAWLAYER_ONFLOOR||(OxydObject.LANDSCAPE.floors[(int)this.pos.x|0,(int)this.pos.y|0].groupSet&OxydGroupSets.FLOOR_GROUP_SPACE)!=0);
	//@END*/
	this.acceleration.Reset();
	this.force.Reset();
},
```

In addition, remove mode in 2.0.8 strips type markers such as `/*#double*/`. Keep the annotated expanded source separately for microJS2CS; filtered output alone is insufficient.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

The ConvertMethod call below receives unchanged generated original methods. microJS2CS 0.1.0 currently reports UNSUPPORTED_SHARED_BODY for both OnConfig and OnIntoLife. The converter is unfinished, so the examples are not simplified to fit it. Required extensions and original regression cases are tracked in docs/integrations/microjs2cs-follow-up.md. No successful C# build is claimed.

```javascript
import { ConvertMethod } from 'gulp-mu-js2cs';
import { OnConfig, OnIntoLife } from './build/examples/generation/original-methods.mjs';

// Methods are defined, not invoked. No game globals are evaluated here.
for (const [name, method] of Object.entries({OnConfig, OnIntoLife})) {
  try {
    console.log(ConvertMethod(name, method));
  } catch (error) {
    console.log(name, error.code);
  }
}
// microJS2CS 0.1.0:
// OnConfig UNSUPPORTED_SHARED_BODY
// OnIntoLife UNSUPPORTED_SHARED_BODY
```

#### Reference run and results

The reference workflow now uses the real Expand library function. OXYD_ROOT points to the complete local originals; ordinary package use has no Oxyd or i18x runtime dependency. generate.mjs writes 17 complete model sources. Only the additional comparison with the original translator and microJS2CS needs I18X_MODULE and JS2CS_MODULE.

```javascript
import { Expand } from 'gulp-mu-vary/core';
import { readFile } from 'node:fs/promises';

const source = await readFile('models/NGPlayerMarbleActors.ACT.modeltemplate.json', 'utf8');
const models = Expand(source);
console.log(models.NGPlayerMarbleRedActor);
```

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2CS/src/index.mjs'
node examples/generation/generate.mjs
node examples/generation/verify-originals.mjs
```

[Generator & original sources](https://github.com/mamekudz/microVary/tree/main/examples/generation) · [microJS2CS follow-up](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md)

### Development

Install Node.js 22 or later. Run in the repository:

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

Project information and release history are available in the µGulp dashboard. NAS preview and backup require an explicitly configured target; see `docs/backup.md`. Build and BuildJavaScript build the npm runtime; unimplemented native-port tasks still report an error.

### Documentation

The German handbook source is `dev/docs/handbook/de-DE.src.docx`. Repository README sources are in `dev/docs/readme/`; separate npm README sources are in `dev/docs/npm/`. `npm run docs` generates the repository README in eight languages and the npm README in German and English.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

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

## 0.3.1 - release notes

- Document template-to-JSON usage, model composition and source handoff with executable package examples.
- Clarify JavaScript runtime support versus planned native ports and improve npm discovery metadata.

