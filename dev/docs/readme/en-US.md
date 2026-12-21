A universal framework for declarative variant management, structured data transformation and platform-independent code generation.

Foundation only: the libraries and variant resolver are not implemented yet. JavaScript/TypeScript, C#, PHP and C++ will share one specification and conformance suite. Games are a reference use case; the core remains engine-independent.

The npm package is `gulp-mu-vary`, and the CLI is `muvary`. Licensed under MIT. The core is intended to work in browsers without Gulp or Node.js.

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

The complete original files and original i18x implementation remain in the local reference projects. The script reads them and writes 17 complete model sources to build/examples/generation/*.model.js.txt without invoking game methods. It parses the simple headers of these two templates without eval; it is not a general µVary API. verify-originals.mjs additionally checks identifiers, methods, escapes, i18x, filtering and the current converter result.

```javascript
export function ExpandTemplate(_source, _translate) {
  const parts = _source.replace(/\r\n/g, '\n').split('//#TEMPLATE:');
  if (parts.length !== 2) throw new Error('Expected one //#TEMPLATE: separator.');
  // These two original headers contain only records of strings/numbers/booleans.
  // Reject other JavaScript through JSON.parse; never evaluate the header or model.
  const header = parts[0].replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/,\s*([}\]])/g, '$1');
  const models = JSON.parse(header.trim());
  const template = parts[1].split('\n').filter(line => line.trim()).join('\n')
    .replace(/\t/g, '<tab/>').replace(/\n/g, '<newline/>');
  return Object.fromEntries(Object.entries(models).map(([idName, parameters]) => {
    if (!/^[A-Za-z_]\w*$/.test(idName)) throw new Error('Invalid model identifier.');
    const context = { ...parameters, idName, IDNAME: idName.toUpperCase() };
    return [idName, _translate(template, context)];
  }));
}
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
npm run tasks
```

Project information and release history are available in the µGulp dashboard. NAS preview and backup require an explicitly configured target; see `docs/backup.md`. Prepared library tasks fail explicitly until implemented.

### Documentation

The German handbook source is `dev/docs/handbook/de-DE.src.docx`. README sources are in `dev/docs/readme/`. `npm run docs` generates the repository README in eight languages and the npm README in German and English.
