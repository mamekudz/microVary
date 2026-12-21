Erzeugt benannte Modellvarianten aus einer gemeinsamen dynamischen Definition – einschließlich Methoden, Konfigurationsschlüsseln, Bezeichnern und Bedingungen im i18x-Stil. Node.js ab Version 20; MIT. Keine Laufzeitabhängigkeiten.

### Installation

```sh
npm install --save-dev gulp-mu-vary
```

[Repository mit Quellcode, vollständigen Originalbeispielen und Entwicklungsdokumentation](https://github.com/mamekudz/microVary).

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
