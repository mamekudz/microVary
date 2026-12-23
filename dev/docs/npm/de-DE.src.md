> This README describes 0.3.2. For a supplied local archive, use `npm install --save-dev ./gulp-mu-vary-0.3.2.tgz`. Registry installation requires that version to be published.

Erzeuge Produktvarianten, JSON-Daten und Modelldefinitionen aus einer gemeinsamen Vorlage statt aus getrennten Kopien. µVary erwartet **benannte Parameterobjekte und Vorlagentext** und liefert **Text, JSON-Zeichenketten oder JavaScript-Daten**. Gesonderte Kompositions-APIs lösen vererbte Eigenschaften und Methoden auf; der Klassengenerator liefert ein JavaScript-Klassenartefakt. Methodentext wird bei der Vorlagenexpansion nicht ausgeführt.

### Kleiner ausführbarer Einstieg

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

### Ausführung und Ausgabe

| Ebene | Umfang und Nachweis |
| --- | --- |
| Host | Node.js 20+ für CLI/Gulp; unabhängiger Kern auch in Chrome 143 geprüft. Frühere 0.2.0-CI unter Windows/Linux/macOS bestanden; aktueller Paketeinstieg lokal unter Windows geprüft. |
| Ausgabe | Gemeinsame Parameter → Text, JSON/Daten, Modellkomposition und JavaScript-Klassenquelltext. Ressourcen und Engine-Dienste stellt der Verbraucher. |
| Native Ziele | C#-/C++-/PHP-Laufzeitports bleiben geplant. Native Quelltexterzeugung durch ein anderes Paket ist eine andere Fähigkeit. |
| Integration | `gulp-mu-js2cs@0.4.0` verarbeitet das `ClassArtifact` von `GenerateClass` zu C#/C++20. Lokale .NET-/MSVC-Fixtures bestanden; kein vollständiger Unity-/Unreal-/Mobile-Spielbuild daraus ableitbar. |

Für Varianten und Daten genügt µVary. `gulp-mu-build-filter@2.1.1` kann vorab Buildbereiche entfernen und Typkommentare erhalten. Bei `structured-v1` erhält ein Methodendeskriptor `artifact.text` als `source` und das Artefakt als `sourceArtifact`; µVary trägt die Methodenherkunft ins Klassenartefakt weiter. Das extrahiert keine vollständigen Modelldateien automatisch. i18x-Lokalisierung und Engine-Anpassung bleiben gesonderte Schritte.

Erzeugt benannte Modellvarianten aus einer gemeinsamen dynamischen Definition – einschließlich Methoden, Konfigurationsschlüsseln, Bezeichnern und Bedingungen im i18x-Stil. Node.js ab Version 20; MIT. Der Core hat keine Laufzeitabhängigkeiten; der separate Modellquelltext-Parser verwendet Acorn.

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

### Installation

```sh
npm install --save-dev gulp-mu-vary
```

[Repository mit Quellcode, vollständigen Originalbeispielen und Entwicklungsdokumentation](https://github.com/mamekudz/microVary).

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

Der Kopf definiert die Modellnamen mit ihren Parametern; nach `//#TEMPLATE:` folgt die gemeinsame dynamische Definition. Pro Modell entsteht eine gepufferte Vinyl-Datei, etwa `NGPlayerMarbleRedActor.model.js.txt`. Methoden und Typannotationen wie `/*#...*/` bleiben erhalten. Die Ausgabe ist Quelltext, kein striktes JSON. `Vary({format:'esm'})` erzeugt `.mjs`-Dateien mit `export default (...)`. Der erzeugte Code kann globale Objekte der Anwendung voraussetzen; µVary stellt diese nicht bereit und führt die Methoden nicht aus. Vinyl-Dateien mit Streaming-Inhalt werden abgewiesen.

### Kern-API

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

Der originale Murmelkopf definiert acht benannte Modelle mit `no`, `colorName` und `dscpColorName`. Der Generator ergänzt `idName` und `IDNAME`. Für `NGPlayerMarbleRedActor` wird `ngPlayerMarble<colorName/>Mass` zu `ngPlayerMarbleRedMass`, `this.<idName/>_OnConfig` zu `this.NGPlayerMarbleRedActor_OnConfig` und `<colorName ucase/>` zu `RED`. Die originale Methode behält ihre Berechnung aus konfigurierter Masse plus Inventarmasse. Die [vollständigen Originalbeispiele](https://github.com/mamekudz/microVary/blob/main/docs/tutorials/oxyd-originals.md) stehen im Repository.

| Export | Ergebnis |
| --- | --- |
| `Parse(source, options?)` | `{models, template}` aus Modellkopf und dynamischer Definition |
| `Render(template, context?, options?)` | Ein expandierter Quelltext |
| `Generate(models, template, options?)` | Zuordnung von Modellnamen zu vollständigen Quelltexten |
| `Expand(source, options?)` | Einlesen und Generieren in einem Aufruf |
| `ToModule(source)` | ESM-Hülle für einen vertrauenswürdigen erzeugten Objektausdruck |
| `VaryError` | Fehler mit stabilem `code` und gegebenenfalls `modelId`, `parameter`, `offset` |

Das Modul `/core` importiert keine Node.js-Module. Alle Funktionen arbeiten synchron und verändern ihre Eingaben nicht. TypeScript-Deklarationen sind enthalten; die Gulp-Typisierung verwendet `@types/node` im konsumierenden Entwicklungsprojekt.

### Templates und i18x

Unterstützt werden Kopfdefinitionen mit zitierten/unzitierten Schlüsseln, Kommentaren, abschließenden Kommata, primitiven Werten, verschachtelten Daten, numerischer Arithmetik, Dezimal-/Hex-/Binär-/Oktalliteralen und dem originalen Zahlenhelfer `.frac(n)`. Dynamische Definitionen unterstützen skalare Platzhalter, `ucase`, `lcase`, verschachtelte `if`-/`ifnot`-/`ifin`-/`ifnotin`-Blöcke, Alternativen mit `|`, numerische Vergleichssuffixe, Whitespace-Blöcke und begrenzte Inline-Ausdrücke mit Arithmetik oder `replace(x, 'von', 'nach')`.

`<gt/>=` wird zu `>=`, `<lt/>` zu `<` und `<gt/><gt/>` zu `>>`. Die Begrenzungen echter Template-Tags bleiben Markup. Eingesetzte Werte werden nicht erneut interpretiert. UI-Texte bleiben en-US mit Kontext-Tags; Übersetzungskataloge und Sprachwahl übernimmt weiterhin i18x. Dieses Template-Profil ist nicht die vollständige i18x-Formatierungs- und Übersetzungsengine.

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

Die CLI liest UTF-8 sowie UTF-16LE mit BOM. Erst nach erfolgreicher Expansion werden Dateien erzeugt; Modellcode wird nicht ausgewertet.

### Prüfung und Grenzen

Fehlende Parameter sind standardmäßig Fehler; `missing:'empty'` (CLI: `--missing empty`) fordert ausdrücklich leere Ersetzungen an. Doppelte Kopfschlüssel, reservierte Parameter, unsichere Bezeichner, falsch geschlossene Tags, unbekannte Attribute, Accessors und ausführbare Kopfausdrücke führen zu `VaryError`. Der Kopfparser verwendet weder `eval` noch `Function`. Modellnamen müssen `[A-Za-z_$][\w$]*` entsprechen; `idName` und `IDNAME` sind reserviert.

Grenzen können über Optionen gesenkt werden: `maxInput` 8.000.000 Zeichen, `maxOutput` 8.000.000 je Modell, `maxTotalOutput` 64.000.000, `maxModels` 10.000 und `maxDepth` 64. Gezählt werden UTF-16-Codeeinheiten von JavaScript. Erzeugter Code ist ein Artefakt: Lade ihn nur aus vertrauenswürdigen Vorlagen und Parametern. Die Expansion löst keine Modellvererbung auf und prüft keine Spielengine-Verweise.

### build-filter und microJS2CS

Bewahre die annotierte Expansion für microJS2CS auf. `gulp-mu-build-filter` kann Zielzweige auswählen, entfernt jedoch in Version 2.0.8 im Modus `remove` Typannotationen und ergänzt bei UCS-Code `####C####`. Seine Ausgabe ersetzt daher nicht unmittelbar den annotierten Konvertereingang. Das noch unfertige microJS2CS 0.1.0 weist die originalen Methoden `OnConfig` und `OnIntoLife` mit `UNSUPPORTED_SHARED_BODY` ab; die nötigen [Nacharbeiten sind im Repository vorgemerkt](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md). Dieses Paket erzeugt Methodenquelltext; es behauptet keine C#-Kompilation und enthält keine C#-/PHP-/C++-Ports.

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


## Release-Metadaten und geprüfte Kombinationen

[Release-Notizen](RELEASES.json) und [Migrationshinweise](RELEASE-NOTES.md), [exakt geprüfte Versionskombinationen](COMPATIBILITY.json) und [Wächter-/Paketierungsvertrag](RELEASE-NOTES.md). Die Laufzeit-APIs bleiben unverändert.
