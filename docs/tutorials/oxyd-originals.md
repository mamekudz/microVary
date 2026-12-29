# Oxyd: Modellkopf, dynamische Definition und Methoden

### Murmeln direkt im Speicher

Der originale Kopf mit allen acht Murmeln wird hier als JavaScript-Datenobjekt übergeben. Die dynamische Definition ist die unveränderte originale OnConfig-Methode als String. Dies ist ein gekennzeichneter Ausschnitt, kein vollständiges Actor-Modell. Generate erzeugt acht Quelltext-Strings im Speicher; weder Gulp noch Dateizugriffe sind erforderlich.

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

Für Red enthält redSource `this.mass=OxydObject.ngPlayerMarbleRedMass+this.GetTotalInventoryMass();`; ebenso werden die Namen für Reibung, Kollisionsdämpfung und elektrostatische Ladung mit Red gebildet. Für Black, White, Green, Blue, Yellow, Magenta und Cyan entstehen die entsprechenden Varianten. Die Methoden werden dabei weder ausgeführt noch in Funktionsobjekte umgewandelt. Der Anwendungscode kann die Strings unmittelbar an weitere Verarbeitungsschritte übergeben. Expand akzeptiert alternativ den kombinierten Kopf-/Template-String, ebenfalls ohne Dateien.

### Originalbeispiele: Modellkopf und dynamische Definition

Der Kopf definiert benannte Modelle mit ihren Parametern. Nach `//#TEMPLATE:` folgt die gemeinsame dynamische Definition. Der Importer ergänzt pro Modell `idName` und `IDNAME` und wertet diese Definition mit i18x aus. Es entstehen vollständige Modellquellen einschließlich Methoden, keine bloßen JSON-Daten. Die folgenden Originalausschnitte sind ausdrücklich Ausschnitte; der ausführbare Referenzlauf verarbeitet beide vollständigen Originaldateien.

#### Murmeln: acht Modelle, eine Definition

Im Murmelkopf gibt es kein `displayName`. `no`, `colorName` und `dscpColorName` bleiben wie im Original. Die Definition verwendet dieselben Parameter in Konfigurationsschlüsseln, Verweisen, Methodencode und Editorbezeichnungen.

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

Dies ist die vollständige originale Methode `OnConfig`. Die doppelte Semikolonstelle und der auskommentierte ältere Reibungsansatz sind unverändert. Für Red entsteht genau die folgende Methode; die Inventarmasse und die Wirkung der Spikes bleiben enthalten.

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

Der Schlüssel `ngPlayerMarble<colorName/>Mass` wird zu `ngPlayerMarbleRedMass` (Originalstandard: 1000.0, Typ double, Einheit gr). Der Methodenverweis `this.<idName/>_OnConfig` wird zu `this.NGPlayerMarbleRedActor_OnConfig`; `OxydColors.COLOR_<colorName ucase/>` wird zu `OxydColors.COLOR_RED`. `editInfo.displayName` ergibt „NG Red Player Marble“, `shortDscr` ergibt „A red player marble.“. Blue ergibt entsprechend Blue/BLUE/blue; die Modellkennungen bleiben NGPlayerMarble…Actor.

#### Metallplatten: echte Methoden und bedingte Definition

Der Originalkopf enthält neun Modelle, darunter Random, Full, Quarter, vier QuarterHalf-Richtungen und zwei Half-Formen. Hier steht `displayName` tatsächlich im Kopf. `HalfHorizonal` ist die originale Schreibweise und wird nicht stillschweigend korrigiert. Die folgende vollständige Methode stammt aus der gemeinsamen Definition.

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

Bei NGMetalPlatesRandomFloor wird der letzte Aufruf zu `this.SetDisplayModel(OxydObject.tiles_NGMetalPlatesFloors+this.RandomInt(0,7));`, bei NGMetalPlatesQuarterFloor zu `this.SetDisplayModel(OxydObject.tiles_NGMetalPlatesFloors+1);`. Die Zufallsauswahl geschieht erst beim Aufruf von OnIntoLife. Material, Reibungsberechnung, Live-Konfiguration und Ereignisverweise bleiben erhalten. Im Editor liefert Random `tiles_NGMetalPlatesFloorVirtual+1`, Quarter dagegen `tiles_NGMetalPlatesFloors+1`.

#### i18x, Operatoren und Übersetzungsdurchlauf

Im Template-Text werden literale Operatorzeichen durch `<lt/>` und `<gt/>` ausgegeben; die Begrenzungen echter Platzhalter und Bedingungen bleiben Tags. So wird `<gt/>=` zu `>=`, `<lt/>=` zu `<=` und `<gt/><gt/>` zu `>>`. Das betrifft auch Methodencode in zielabhängigen Kommentarblöcken, weil der gesamte Definitionstext durch i18x läuft. Im bereits erzeugten JavaScript oder C# stehen normale Operatoren.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

Original und gewünschte i18x-Anbindung werden getrennt: Die gelesene Murmelvorlage enthält englische Bezeichnungen ohne Kontext-Tag; OxydModels.cs sammelt Modelltexte separat über i18n.GetText. Für die gewünschte i18x-Anbindung bleiben en-US-Texte mit Kontext erhalten und werden erst im Übersetzungsdurchlauf übersetzt. Das folgende Beispiel ergänzt ausschließlich diese Kontextmetadaten zum originalen Namen. `<lt/>` und `<gt/>` schützen den Kontext-Tag während der Modellgenerierung. Es gibt keine Sprachkarten in den Varianten.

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

#### Kombination mit gulp-mu-build-filter und microJS2XXL

Die originale MoveRoll-Methode enthält `/*#double*/`, einen UCS-Block und C#-Syntax innerhalb dieses Kommentarblocks. Nach der Modellgenerierung kann der Zielzweig ausgewählt werden. Typmetadaten dürfen nicht vor dem Konverter entfernt werden. gulp-mu-build-filter 2.0.8 entfernt den UCS-Block für WJS und erhält ihn für UCS mit `####C####`-Präfixen. Diese Ausgabe ist noch kein kompilierbares C# und kann nicht unverändert als JavaScript-Funktion importiert werden.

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

Zusätzlich entfernt remove in Version 2.0.8 die Typmarker wie `/*#double*/`. Die annotierte, expandierte Quelle muss deshalb separat für microJS2XXL erhalten bleiben; die Filterausgabe allein genügt nicht.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

Die unten gezeigte ConvertMethod-Übergabe verwendet die unveränderten, erzeugten Originalmethoden. microJS2CS 0.1.0 meldet derzeit für OnConfig und OnIntoLife `UNSUPPORTED_SHARED_BODY`. Der Konverter ist noch in Arbeit: Die Beispiele werden deshalb nicht vereinfacht. Die benötigten Erweiterungen und Original-Prüffälle sind in docs/integrations/microjs2cs-follow-up.md festgehalten. Ein erfolgreicher C#-Build wird noch nicht behauptet.

```javascript
import { ConvertMethod } from 'gulp-mu-js2xxl';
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

#### Referenzlauf und Ergebnisse

Der Referenzlauf verwendet jetzt die echte Bibliotheksfunktion Expand. OXYD_ROOT verweist auf die vollständigen lokalen Originale; die normale Paketnutzung benötigt weder Oxyd noch i18x als Laufzeitabhängigkeit. generate.mjs schreibt 17 vollständige Modellquellen. Nur der zusätzliche Vergleich mit dem ursprünglichen Übersetzer und microJS2XXL benötigt I18X_MODULE und JS2CS_MODULE.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2XXL/src/index.mjs'
node examples/generation/generate.mjs
node examples/generation/verify-originals.mjs
```

[Generator & original sources](https://github.com/mamekudz/microVary/tree/main/examples/generation) · [microJS2XXL follow-up](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md)

## Originaler Importer

Historischer Quelltext aus libs/OxydDevelopment.js, _MakeTemplateModels. Die eval-Aufrufe beschreiben das damalige Verhalten, keine neue µVary-API. _MakeModel wertet anschließend auch den methodenhaltigen Modelltext aus. Unser Referenzskript erzeugt nur Text und wertet weder Kopf noch Modell per eval aus.

```javascript
function _MakeTemplateModels(_jsonTxt, _fileName, _file, _fileCTime = 0) {
	var t = _jsonTxt.split("//#TEMPLATE:"), tplData;
	//log(t[0]);
	tplData = eval("(" + t[0] + ")");
	asyncCounter--;
	for (m in tplData) {
		tplData[m]["idName"] = m;
		tplData[m]["IDNAME"] = m.toUpperCase();
		mj = t[1].RemoveEmtpyLines();
		mj = mj.str_replace("\t", "<tab/>").str_replace("\n", "<newline/>").i18xTrans(tplData[m]);
		modelCount++;
		_UpdateProgress();
		//log("Template:",tplData[m],mj);
		_MakeModel(mj, m, _fileName, _file, _fileCTime);
	};
};
```

## Vollständiger Kopf der Metallplatten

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

## Ausführbarer Generierungscode

Der Referenzlauf verwendet jetzt die echte Bibliotheksfunktion Expand. OXYD_ROOT verweist auf die vollständigen lokalen Originale; die normale Paketnutzung benötigt weder Oxyd noch i18x als Laufzeitabhängigkeit. generate.mjs schreibt 17 vollständige Modellquellen. Nur der zusätzliche Vergleich mit dem ursprünglichen Übersetzer und microJS2XXL benötigt I18X_MODULE und JS2CS_MODULE.

```javascript
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { Expand } from '../../implementations/javascript/src/core.mjs';

// Repository workflow using the real package core. Original game sources stay external.
export async function GenerateExamples(_oxydRoot) {
  const files = [
    'NGPlayerMarbleActors/NGPlayerMarbleActors.ACT.modeltemplate.json',
    'NGMetalPlatesFloors/NGMetalPlatesFloors.FLR.modeltemplate.json'
  ];
  const output = new URL('../../build/examples/generation/', import.meta.url);
  await mkdir(output, { recursive: true });
  const models = {};
  for (const file of files) {
    const source = await readFile(join(_oxydRoot, 'dev/models/nextgeneration', file), 'utf8');
    Object.assign(models, Expand(source));
  }
  for (const [name, source] of Object.entries(models)) {
    await writeFile(new URL(`${name}.model.js.txt`, output), source, 'utf8');
  }
  return models;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.OXYD_ROOT) throw new Error('Set OXYD_ROOT to the trusted original source tree.');
  const models = await GenerateExamples(process.env.OXYD_ROOT);
  console.log(`Generated ${Object.keys(models).length} original models with gulp-mu-vary.`);
}
```

## Quellen und Nachweis

Originale unter C:/Projects/Oxyd: dev/models/nextgeneration/NGPlayerMarbleActors/NGPlayerMarbleActors.ACT.modeltemplate.json; NGMetalPlatesFloors/NGMetalPlatesFloors.FLR.modeltemplate.json; libs/OxydDevelopment.js (_MakeTemplateModels, _MakeModel); libs/OxydFunctionParser.js; App_Code/OxydModels.cs (i18n.GetText). i18x: C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js. Konverter: C:/Projects/microJS2XXL/src/index.mjs, Version 0.1.0. Originalausschnitte: ©1989–2022 Dongleware Verlags GmbH, Autor Meinolf Amekudzi, laut editInfo der Modelle. Sie behalten ihre ursprüngliche Rechtezuordnung. Keine Spielassets werden kopiert.

Der Prüfbericht wird unter build/examples/generation/verification.json erzeugt. Er bestätigt 17 expandierte Modelle und geprüfte Referenzstellen, jedoch keinen ausgeführten Spielablauf und keinen kompilierten C#-Export.

## Implementierungsstand

Die öffentliche API Expand/Parse/Generate/Render ist implementiert, mit Gulp-Adapter, CLI und TypeScript-Deklarationen. Das [Template-Profil](../../spec/template-v1.md) beschreibt den unterstützten Umfang und bewusste Unterschiede zum permissiven historischen Importer. Der ursprüngliche Quellfilter-Kommentar @<BUILD_ bleibt inklusive öffnendem Zeichen erhalten; der alte i18x-Durchlauf entfernte dieses Zeichen. Doppelte Kopfschlüssel und fehlerhafte Tags werden gemeldet.

## Mehrfachvererbung und virtuelle Modelle

Die vollständige Murmelfamilie einschließlich ihrer echten inherits/usings-Abhängigkeiten wird jetzt durch [das Vererbungsbeispiel](../../examples/inheritance/README.md) verarbeitet. ComposeModelSources arbeitet mit vollständigen Modellquellen im Speicher, ComposeModels mit bereits geparsten Daten. Die Referenz umfasst 76 Modelle, davon 17 virtuelle; Methoden bleiben unverändert erhalten. Property-/Konfigurationssammlung und Reihenfolge werden gegen die Originalschleifen geprüft. Die Regeln und Backend-Grenzen stehen in [der Spezifikation](../../spec/inheritance-v1.md).
