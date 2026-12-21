# Prüfung des Entwicklungsstands 0.2.0

Ausgeführt auf Windows mit Node.js v22.19.0. Die Prüfungen beziehen sich auf den lokalen Branch feature/oxyd-class-generation; sie sind keine Freigabe zur Veröffentlichung.

- Bestehende Infrastruktur-/Runtime-Tests und neue Strukturtests: separate Ergebnisse unter npm test; positive/negative sprachneutrale Vektoren in spec/conformance/template-v1.json und template-v2.json.
- Browser: 90 gemeinsame Vektoren, ein Modellquelltext-Parserfall und eine tatsächlich importierte/ausgeführte Klasse (92 Prüfungen) bestanden in Headless Chrome 143.0.0.0. Kommando: MUVARY_BROWSER auf die lokale Chrome-Datei setzen, dann node tests/conformance/browser.mjs. Keine Aussage über ungeprüfte Safari-/Firefox-Versionen oder native Ports.
- Bolo: acht unveränderte Original-Textausgaben aus PR-Commit adf822a2ebe754362f84a245ad70427cd9e544ef bytegleich zur gesicherten 0.1.1-Core-Baseline. Das strukturierte Beispiel reproduziert die unabhängig eingelesenen Werte aller acht Modelle und 26 Familienfarben. Die neun Spielvergleichsfälle sind separat vom Bolo-Projekt berichtet; keine eigene Spielausführung behauptet.
- Oxyd: 17 vollständige Modelle (acht Murmeln, neun Metallplatten), i18x-Phase, Operator-Escapes und Build-Filter geprüft. microJS2CS meldet für originale OnConfig/OnIntoLife weiterhin UNSUPPORTED_SHARED_BODY.
- TypeScript: npm run typecheck prüft Text-/Datentypen sowie unzulässige Datei-Ausgabeformate.
- Paket: Prepare baut und testet das Archiv mit frischer Installation, tatsächlichem Vinyl-Stream, CLI sowie Daten- und Zahlenformat-Exports. Referenzquellen und lokale Prüfdateien gehören nicht zum npm-Paket.
- Word: 20 Seiten gerendert; geänderte Seite 18 und neue Seiten 19–20 visuell geprüft. Seiten 1–17 pixelidentisch zur zuvor geprüften Ausgabe.

Lokale Messung mit node --expose-gc tests/conformance/benchmark.mjs: 5.000 Render-Aufrufe in 241 ms; 1.000 Modelle in einem Generate-Aufruf in 67 ms. Heap vor/nach expliziter GC: 4.170.176 / 4.319.064 Bytes, Differenz 148.888 Bytes. Einzelmessung nach Warmup, keine harte Grenze oder Leak-Freiheitsgarantie. Native Daten-/Textbudgets sind Zeichen- und Strukturgrenzen, keine zugesagten Heap-Grenzen. Der JSON-Depth-Check verhindert, dass stark verschachtelte Ausgaben vor der Grenzprüfung als vollständiger Datenbaum angelegt werden.

Offen: allgemeiner Parameter-Deep-Merge, vorbereitete Compile-Handles, Iterationssyntax, konkrete Engine-Integration und C#/C++/PHP-Konformität. Siehe ROADMAP und spec/runtime-v3-draft.md. Referenzprojekte unverändert; kein Commit, Push oder Publish durch diesen Arbeitslauf.

## Originalvererbung

ComposeModels/ResolveModelGraph und ComposeModelSources mit inertem Acorn-Parser sind implementiert. Die 26 gemeinsamen Vererbungsvektoren decken Mehrfach-/Diamantvererbung, virtuelle Beiträge, Originalprioritäten, usings, Varianten und Fehler ab. Zusätzliche Tests prüfen Quellerhalt, Nichtausführung, Grenzen und das tatsächliche Verhalten der generierten Dispatch-Wrapper.

OXYD_ROOT setzen, dann node examples/inheritance/verify-originals.mjs: 76 echte Modelle mit vollständiger Abhängigkeitsmenge, davon 17 virtuelle. Reihenfolge sowie 236 Property-Deklarationen und 93 Konfigurationen stimmen mit den unveränderten Originalschleifen überein, jeweils für WJS/W2D und UCS/U3D. Alle übernommenen Methodenquellen bleiben bytegleich. 1.131 Methodeneinträge enthalten erzeugte Wrapper/Standards; 22 zusätzliche Property-Einträge sind Callback-Platzhalter. Kein Originalmodell und keine Spielmethode wird ausgeführt. Nur die Verwaltungslogik des vertrauenswürdigen Originals läuft im Vergleichsmodul.

## Allgemeine Klassenerzeugung

GenerateClass/GenerateClassSources erzeugen jetzt die ausführbare allgemeine JavaScript-Klasse einschließlich Konstruktor, Feldern, statischen/Prototypmethoden, typisierten Callback-Fallbacks, Modelltabellen, Konfiguration, Lifecycle und Dispatch. Zehn zusätzliche gemeinsame Vektoren und Ausführungstests prüfen diese Stufen. Die unveränderte Original-OnConfig-Methode wird in einer erzeugten Klasse mit einem ausdrücklich gekennzeichneten Engine-Testgerüst auf Masse, Reibung, Dämpfung und Ladung geprüft.

Der externe Referenzlauf erzeugt die vollständige Murmelfamilie samt zehn echten Bibliotheken und serverseitigen IDs: 77 Modelle inklusive originalem None, 1.342 Methoden. Der zusätzliche Vergleichsrunner führt den unveränderten Originalgenerator mit kleinen synthetischen Modellen aus und vergleicht das tatsächliche Verhalten von Konstruktor, Standardwerten, Callbacks, Konfiguration, Lifecycle, IDs und Dispatch. Keine vollständige Spielausführung und keine fertige C#-Übersetzung behauptet.
