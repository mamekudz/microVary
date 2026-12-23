> This README describes 0.3.1. For a supplied local archive, use `npm install --save-dev ./gulp-mu-vary-0.3.1.tgz`. Registry installation requires that version to be published.

Erzeuge Produktvarianten, JSON-Daten und Modelldefinitionen aus einer gemeinsamen Vorlage statt aus getrennten Kopien. µVary erwartet **benannte Parameterobjekte und Vorlagentext** und liefert **Text, JSON-Zeichenketten oder JavaScript-Daten**. Gesonderte Kompositions-APIs lösen vererbte Eigenschaften und Methoden auf; der Klassengenerator liefert ein JavaScript-Klassenartefakt. Methodentext wird bei der Vorlagenexpansion nicht ausgeführt.

### Kleiner ausführbarer Einstieg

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

### Ausführung und Ausgabe

| Ebene | Umfang und Nachweis |
| --- | --- |
| Host | Node.js 20+ für CLI/Gulp; unabhängiger Kern auch in Chrome 143 geprüft. Frühere 0.2.0-CI unter Windows/Linux/macOS bestanden; aktueller Paketeinstieg lokal unter Windows geprüft. |
| Ausgabe | Gemeinsame Parameter → Text, JSON/Daten, Modellkomposition und JavaScript-Klassenquelltext. Ressourcen und Engine-Dienste stellt der Verbraucher. |
| Native Ziele | C#-/C++-/PHP-Laufzeitports bleiben geplant. Native Quelltexterzeugung durch ein anderes Paket ist eine andere Fähigkeit. |
| Integration | `gulp-mu-js2cs@0.3.0` verarbeitet das `ClassArtifact` von `GenerateClass` zu C#/C++20. Lokale .NET-/MSVC-Fixtures bestanden; kein vollständiger Unity-/Unreal-/Mobile-Spielbuild daraus ableitbar. |

Für Varianten und Daten genügt µVary. `gulp-mu-build-filter@2.1.0` kann vorab Buildbereiche entfernen und Typkommentare erhalten. Bei `structured-v1` erhält ein Methodendeskriptor `artifact.text` als `source` und das Artefakt als `sourceArtifact`; µVary trägt die Methodenherkunft ins Klassenartefakt weiter. Das extrahiert keine vollständigen Modelldateien automatisch. i18x-Lokalisierung und Engine-Anpassung bleiben gesonderte Schritte.

Ein universelles Framework für deklarative Variantenverwaltung, strukturierte Datentransformation und plattformunabhängige Codegenerierung.

Die JavaScript-Bibliothek ist implementiert: benannte Modellköpfe, dynamische Definitionen einschließlich Methoden, Gulp-Adapter, CLI und TypeScript-Deklarationen. Der engineunabhängige Kern erzeugt Quelltext; C#-, PHP- und C++-Ports sowie ein allgemeiner rekursiver Parametermerge bleiben zukünftige Arbeiten.

Das npm-Paket heißt `gulp-mu-vary`, die CLI `muvary`. Lizenz: MIT. Der Kern soll auch ohne Gulp und Node.js im Browser nutzbar sein.

### Neu in 0.2.0: strukturierte Daten

Verschachtelte Parameter bleiben als Objekte, Arrays, Zahlen, Boolesche Werte und null erhalten. Pfade wie `<farben.familien.F1S/>` oder `<materialien[0]/>` lesen eigene Datenfelder. `<wert json/>` serialisiert einen kompletten Wert; Strings werden einschließlich Anführungszeichen maskiert. `iftype="object"` kann einen Strukturblock schützen.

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

`text` bleibt Standard, `json` liefert JSON-Text je Modell und `data` native Daten je Modell. Für einen einzelnen Laufzeitkontext dient `Render(template, context, {format:"data"})`. JSON-/Datenausgabe akzeptiert nur striktes JSON, keine Methoden oder Hex-Zahlliterale. Ohne eval. Zahlenformate: decimal, hex, HEX, bin, oct, fixed, scientific; zusätzlich precision, width und prefix.

[Bolo-Beispiel mit acht Farbmodi](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube) · [Migration und Grenzen](https://github.com/mamekudz/microVary/blob/main/docs/migration-0.2.md). Iteration, allgemeiner Parameter-Deep-Merge und wiederverwendbare Compile-Handles sind weiterhin offen. Oxyd-Modellvererbung ist jetzt explizit über die unten gezeigte Kompositions-API verfügbar.


### Oxyd Vererbung in 0.2.0

Mehrfachvererbung und virtuelle Basismodelle sind über ComposeModels und ResolveModelGraph implementiert. ComposeModelSources verarbeitet vollständige, bereits expandierte Originalquellen direkt im Speicher. Die rote Murmel erbt von NGPlayerMarbleModel und OXPlayerColorRedControlModel; beide Zweige führen zu OXBaseModel. Virtuelle Modelle tragen weiterhin Eigenschaften, Ressourcen und Methoden bei.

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

Die Originalreihenfolge entsteht durch wiederholte Scans. Bei Properties gewinnt die letzte vollständige Deklaration, bei Konfigurationen die erste in Eingabereihenfolge. Methoden bleiben modellqualifiziert; Basismethoden werden nicht automatisch zusätzlich aufgerufen. Das Ergebnis enthält Tabellen und Dispatch-Quelltext für den Host. Ressourcenladen, konkrete Engine-Dienste, i18x und microJS2CS bleiben separate Stufen.

Der Core hat keine Laufzeitabhängigkeiten; der separate Modellquelltext-Parser verwendet Acorn. [Vollständiges Originalbeispiel und Vergleich](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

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

#### Kombination mit gulp-mu-build-filter und microJS2CS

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

Zusätzlich entfernt remove in Version 2.0.8 die Typmarker wie `/*#double*/`. Die annotierte, expandierte Quelle muss deshalb separat für microJS2CS erhalten bleiben; die Filterausgabe allein genügt nicht.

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

#### Referenzlauf und Ergebnisse

Der Referenzlauf verwendet jetzt die echte Bibliotheksfunktion Expand. OXYD_ROOT verweist auf die vollständigen lokalen Originale; die normale Paketnutzung benötigt weder Oxyd noch i18x als Laufzeitabhängigkeit. generate.mjs schreibt 17 vollständige Modellquellen. Nur der zusätzliche Vergleich mit dem ursprünglichen Übersetzer und microJS2CS benötigt I18X_MODULE und JS2CS_MODULE.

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

### Entwicklung

Node.js ab Version 22 installieren. Im Repository ausführen:

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

Info und Versionshistorie sind im µGulp-Dashboard verfügbar. Die NAS-Vorschau und Sicherung benötigen ein ausdrücklich konfiguriertes Ziel; siehe `docs/backup.md`. Build und BuildJavaScript erstellen das npm-Paket; die noch nicht implementierten Sprachports melden weiterhin einen Fehler.

### Dokumentation

Die deutsche Handbuchquelle liegt unter `dev/docs/handbook/de-DE.src.docx`. Repository-README-Quellen liegen unter `dev/docs/readme/`, eigenständige npm-README-Quellen unter `dev/docs/npm/`. `npm run docs` erzeugt das Repository-README in acht Sprachen und das npm-README auf Deutsch und Englisch.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### Allgemeine Klassenerzeugung

GenerateClassSources erzeugt aus vollständigen Originalquellen eine importierbare JavaScript-Klasse: Konstruktor, Felder, Methoden, typisierte Callback-Fallbacks, Modelltabellen, Konfiguration und Lifecycle-Aufrufe. Die vollständige Murmelfamilie samt zehn Originalbibliotheken ergibt mit None 77 Modelle und 1.342 Methoden.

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

Der Default-Export von artifact.source ist CreateModelClass(environment). Er liefert den Konstruktor; new erzeugt eine Instanz. artifact.requirements nennt echte Engine-Symbole, artifact.staticBindings benötigte Klassenmitglieder für environment.classStatics. Engine-Felder und -Methoden kommen über engine.properties, engine.finalProperties und engine.methods. Fehlende Bibliotheken oder Bindungen führen zu Fehlern. Die Erzeugung führt keinen Modellcode aus; lade nur vertrauenswürdigen erzeugten Code. Typmetadaten und Originalquellen bleiben für microJS2CS erhalten; eine C#-Übersetzung wird nicht behauptet.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)


### 0.3.0: strukturierte Quellherkunft

Methoden können optional sourceArtifact mit dem Vertrag mu.annotated-source/1 tragen. GenerateClass erhält die geprüfte Herkunft in sourceOrigins und im Modellplan. Alte Methodenstrings bleiben kompatibel. Die Zuordnung zum Compiler ist methodengenau; keine tokenexakte Source Map. Artefakte enthalten Originalquellen einschließlich ausgefilterter Bereiche und gehören nicht ungeprüft in öffentliche Ausgaben. Vertrag: spec/source-artifact-v1.md im Repository.

## 0.3.1 - release notes

- Document template-to-JSON usage, model composition and source handoff with executable package examples.
- Clarify JavaScript runtime support versus planned native ports and improve npm discovery metadata.

