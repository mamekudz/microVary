# Vererbung mit den vollständigen Oxyd Murmeln

`oxyd.mjs` liest die vollständigen Originale aus einem externen Oxyd-Verzeichnis. Es verändert keine Referenzdatei und ersetzt keine fehlende Basis durch ein erfundenes Modell. Alle über `inherits` und `usings` benötigten Modelle werden ebenfalls eingelesen. Die ursprünglichen Methoden bleiben Quelltext.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
node examples/inheritance/oxyd.mjs
node examples/inheritance/verify-originals.mjs
```

Für die untersuchte Originalfassung ergibt das 76 Modelle: 17 virtuelle und 59 konkrete, 236 ausgewählte Property-Deklarationen, 22 Callback-Platzhalter, 93 Konfigurationen und 1.131 Methodeneinträge einschließlich erzeugter Wrapper und Standardmethoden. Die Konfigurations- und Property-Anzahl gilt hier sowohl für WJS/W2D als auch UCS/U3D. Die vielen weiteren Modelle stammen aus den echten `usings`-Abhängigkeiten.

## Direkte Verarbeitung im Speicher

Die Bibliothek benötigt keine Dateien. `sources` ist eine Zuordnung von Modellnamen zu vollständigen, bereits expandierten Originalquellen. Der Referenzloader liefert genau diese Zuordnung; in einer Anwendung kann sie aus dem Speicher kommen.

```javascript
import { ComposeModelSources } from 'gulp-mu-vary/model-source';

// sources contains the complete expanded original models, including all bases/usings.
const plan = ComposeModelSources(sources, {
  variants: ['WJS', 'W2D'],
  duplicateKeys: 'last'
});
const red = plan.models.NGPlayerMarbleRedActor;
console.log(red.modelInfo.inherits);
// ['NGPlayerMarbleModel', 'OXPlayerColorRedControlModel']
console.log(plan.methods.NGPlayerMarbleRedActor_OnConfig.body.source);
```

Der Originalkopf erzeugt acht Farbmurmeln. Bei Rot entstehen die beiden oben gezeigten Basen. `NGPlayerMarbleModel` erbt wiederum von `NGBaseModel`, dieser von `OXBaseModel`; der rote Steuerungszweig führt über `OXPlayerColorControlModel` ebenfalls zu `OXBaseModel`. Dieser gemeinsame Vorfahr wird einmal verarbeitet. Virtuelle Basen bleiben intern erhalten und liefern Eigenschaften, Methoden, Ressourcen und statische Initialisierung. `plan.concreteModels` ist die separate Auswahl für platzierbare Modelle.

`ParseModelSource` erhält die Methoden einschließlich `/*#...*/` und nicht ausgewerteter Engine-Ausdrücke. `ComposeModels` aus `/core` verarbeitet alternativ bereits geparste portable Daten. `ResolveModelGraph` aus `/core` liefert nur Prüfung, Reihenfolge und Klassifikation. Keine dieser Funktionen führt Modellmethoden aus.

Der Loader nutzt `missing:'empty'` ausschließlich für den historischen fehlenden `dsp`-Parameter sowie `duplicateKeys:'last'` für tatsächlich doppelt vorkommende Originalfelder. Standardmäßig bleiben doppelte Schlüssel Fehler. Zum Auffinden abhängiger Originalvorlagen nutzt er den sicheren Datenparser auch für ursprüngliche numerische Kopfausdrücke. Nicht lesbare fremde Vorlagen werden beim Indexaufbau übersprungen; eine tatsächlich benötigte, nicht auffindbare Definition beendet den Lauf mit Fehler.

## Die Regeln aus dem Original

Die Reihenfolge entsteht durch wiederholtes Scannen der Eingabereihenfolge. Eine Basis muss vor ihrem abgeleiteten Modell stehen; unabhängige Zweige behalten die dadurch entstehende Originalpriorität. Eine reine Tiefensuche oder ein Links-nach-rechts-Merge der Basen würde andere Ergebnisse liefern.

Properties werden in dieser Modellreihenfolge vollständig ersetzt: die letzte Deklaration gewinnt. Konfigurationen werden dagegen in Eingabereihenfolge gesammelt: die erste gewinnt. Methoden behalten qualifizierte Namen wie `NGPlayerMarbleRedActor_OnConfig`. Eine Basismethode wird nicht stillschweigend unter dem Namen des Kindes kopiert. Fehlende eigene `OnIntoLife`-/`OnIntoMorph`-Methoden erhalten wie im Original eine false-Rückgabe. Die generierten Wrapper binden die jeweiligen Callback-Slots nach den Originalregeln.

Der Vergleichsrunner übernimmt die unveränderten Sortier-, Property- und Konfigurationsschleifen aus dem vertrauenswürdigen Original in ein temporäres Prüfmodul. Nur diese Verwaltungslogik wird ausgeführt; Spielmethoden werden bytegenau verglichen. Ein kleiner Variantenhelfer ersetzt die historische Array-Erweiterung. Der Lauf prüft beide Zielkombinationen. Keine Originaldateien werden ins Repository oder npm-Paket kopiert.

## Weiterverarbeitung

ComposeModels liefert den Kompositionsplan. Die nachgeschaltete GenerateClass-API erzeugt jetzt die vollständige allgemeine Klasse einschließlich Bibliotheksmitgliedern und typisierten Fallbacks. Ressourcenladen und konkrete Engine-Dienste bleiben beim Host. Kontextmarkierte en-US-Texte gehen anschließend an i18x. Zielzweige und Typannotationen bleiben für build-filter bzw. microJS2XXL erhalten; eine erfolgreiche C#-Übersetzung der Originalmethoden ist damit noch nicht behauptet. Die ausstehende microJS2XXL-Unterstützung ist [gesondert vorgemerkt](../../docs/integrations/microjs2cs-follow-up.md).

Die [normative Spezifikation](../../spec/inheritance-v1.md) beschreibt Rückgabefelder, Grenzen und Fehler. Ein allgemeiner rekursiver Merge von Template-Parametern ist ein anderer, weiterhin offener Entwurf.

## Vollständige allgemeine Klassenerzeugung

Die Komposition wird jetzt durch `GenerateClass` und `GenerateClassSources` aus `gulp-mu-vary/class-generator` zu einer importierbaren JavaScript-Klasse weiterverarbeitet. Konstruktor, statische Felder, Methoden, typisierte Callback-Fallbacks, Modelltabellen, Konfiguration und Lifecycle-Sammelmethoden werden erzeugt.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
node examples/inheritance/generate-class.mjs
node examples/inheritance/verify-class-originals.mjs
```

Der erste Lauf liest dieselben 76 Originalmodelle, alle zehn tatsächlichen Bibliotheken und die persistenten IDs aus dem Originalexport `export/db/dev/oxyd_models.sql`. Die Klasse umfasst mit `None` 77 Modelle und 1.342 Methoden. Ausgabe: `.local/original-class.mjs` und daneben die Typ-/Abhängigkeitsmetadaten. Die Originaldaten bleiben außerhalb von Repository und npm-Paket.

```javascript
import { GenerateClassSources } from 'gulp-mu-vary/class-generator';

// Full original model sources, library descriptors and persistent IDs supplied in memory.
function BuildOriginalClass(sourcesById, libraries, modelIds, engine, series) {
  return GenerateClassSources(sourcesById, {
    libraries, modelIds, engine, series,
    variants: ['WJS', 'W2D'], duplicateKeys: 'last'
  });
}
```

`artifact.source` ist der Modulquelltext. Nach dessen Import liefert der Default-Export `CreateModelClass(environment)` den Konstruktor. Auch ohne Dateien kann die Anwendung in einem Browser einen Blob-Modulimport verwenden. Erzeugter Code darf nur aus vertrauenswürdigen Quellen geladen werden.

```javascript
// artifact comes from BuildOriginalClass; environment contains the actual engine bindings.
async function LoadOriginalClass(artifact, environment) {
  const url = URL.createObjectURL(new Blob([artifact.source], {type:'text/javascript'}));
  try {
    const {default: CreateModelClass} = await import(url);
    return CreateModelClass(environment);
  } finally { URL.revokeObjectURL(url); }
}
```

Für die echte Engine-Anbindung benennt `artifact.requirements` alle freien Symbole, etwa Vector2D oder i18x. Diese werden im übergebenen environment live gelesen. `artifact.staticBindings` nennt benötigte, noch nicht deklarierte Klassenmitglieder; die echten Werte kommen über environment.classStatics. Engine-Instanzfelder werden über engine.properties bzw. engine.finalProperties deklariert, Engine-Methoden über engine.methods. Fehlt ein erforderliches Symbol, Klassenmitglied oder eine Bibliothek, entsteht ein Fehler. Es gibt keine leeren Ersatzbibliotheken.

Die erzeugte Klasse besitzt unter anderem `InitModels`, `StartModels`, `ExitModels`, `SetUpConfig`, `intoLifeMeths`, `intoMorphMeths` und `OXOBJID_NGPLAYERMARBLEREDACTOR`. Eine Instanz besitzt die gesammelten Felder und die originale `NGPlayerMarbleRedActor_OnConfig`-Methode. Die Erzeugung ruft keine Lifecycle-Methode automatisch auf: Das Original stellt diese ebenfalls für den Spielablauf bereit.

Der zweite Lauf vergleicht die unveränderte ursprüngliche Klassenerzeugung mit der neuen Ausgabe anhand kleiner, ausdrücklich synthetischer Prüffälle. Zusätzlich wird der unveränderte originale OnConfig-Körper in einer erzeugten Klasse mit einem gekennzeichneten Engine-Testgerüst ausgeführt. Eine komplette Spielausführung und C#-Übersetzung bleiben separate Integrationsprüfungen. Details: [Klassenprofil](../../spec/class-v1.md).
