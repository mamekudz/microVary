# Daten und Quelltext in µVary 0.2

## Befund und Entscheidung

Der bisherige Core akzeptiert bereits JSON-kompatible Parameterbäume im Modellkopf, kann aber nur Skalare einsetzen. Das Datenmodell muss daher nicht ersetzt werden. Die dynamische gemeinsame Definition bleibt zentral: Sie erzeugt wahlweise Methodenquelltext, Konfigurationen oder andere Texte. JSON ist ein ausdrückliches Ausgabeprofil, keine neue Pflicht für alle Vorlagen.

Die i18x-Konzeption verbindet gemeinsame Textvorlagen mit Kontextwerten, Bedingungen und Formatierung. µVary übernimmt dieses Prinzip ohne Übersetzungskataloge, globale Formatregistrierung oder ausführbaren Template-Code. Kontext-Tags bleiben der späteren i18x-Phase erhalten. Der neue format-Tagparameter verwendet eine begrenzte, sprachneutrale Menge von Zahlenformaten; er behauptet keine vollständige i18x-Formatkompatibilität.

## Referenzbefunde

Analysiert wurden Issue #223 und dessen Integrationsrückmeldung sowie PR #224 von goodgear25/stone-cube, Stand adf822a2ebe754362f84a245ad70427cd9e544ef. PR #224 war zum Prüfzeitpunkt offen, nicht gemergt. Die neun identischen Spielvergleiche sind ein Bericht des Referenzprojekts, keine von µVary selbst ausgeführte Spielprüfung.

Der Bolo-Build ruft Expand auf, schreibt eine JavaScript-Konstante und erhält die acht Modi. Die Familie Neu enthält 26 Familienfarben. Hexwerte sind bislang Strings, reine Daten werden als JavaScript-Objektsyntax erzeugt. Die freie OKLCH-Berechnung bleibt im Spiel. Das lokale Referenzcheckout enthält diese Integration noch nicht; untersucht wurde der feste PR-Commit. Das Referenzprojekt wurde nicht verändert.

Muster und Böden aus Issue #223 sind ein gleichrangiger Anwendungsfall: Material, Farbe, Reibung, Kachelgröße, Klang und Herkunft sind Parameterdaten. Das Admin-Menü ist ein Verbraucher der generierten Werte, nicht Bestandteil des Cores. Unity/Unreal benötigen weiterhin Ports und Engine-Adapter. Es wurden keine fiktiven Werte für die 15 Muster oder 10 physikalischen Böden als Originaldaten eingeführt.

## Pipeline und Status

1. Parse: sicherer Modellkopf → benannte Parameterbäume und Template-String; vorhanden.
2. Oxyd-Modellvererbung nach der Expansion explizit mit ComposeModels auflösen; siehe spec/inheritance-v1.md. Allgemeiner Parameter-Deep-Merge bleibt ein separater Entwurf.
3. Laufzeitparameter zusammenführen: 0.2 verwendet expliziten Kontext für Render; kein versteckter Merge. Ein zukünftiger generischer Parametermerge ist getrennt von der Originalkomposition zu spezifizieren.
4. Template parsen, Bedingungen auswerten, expandieren: gemeinsamer Core für Build und Runtime.
5. Ausgabe: text unverändert; json/data verlangen striktes JSON. Kein eval und kein Function.
6. Host: Gulp/CLI schreiben optional Dateien; Browser-/Node-Anwendungen können direkt Daten verwenden.

0.2 baut den Template-Baum pro Render-Aufruf und einmal pro Generate-Aufruf. Wiederverwendbare kompilierte Vorlagen sind noch keine öffentliche API. Eine spätere Compile-API darf dieselben Parser-/Renderer-Funktionen wiederverwenden, nicht eine zweite Engine einführen.

## Inkompatibilitäten vermeiden

Alle zuvor gültigen Textvorlagen und Standardaufrufe bleiben Text. Objekte werden nicht stillschweigend mit String(object) eingesetzt. json ist explizit und schützt Zeichenkettenwerte. extends und abstract sind in 0.2 normale Parameter; keine neuen reservierten Kopffelder. Die explizite Modellkomposition liest modelInfo.inherits; ein separater Parametermerge bleibt vorgeschlagen. Integer-Radixformate erhalten den Zahlenwert, nicht seine ursprüngliche Schreibweise; der Kopfparser bewahrt keine Literal-Tokens.

## Offene Fragen und Abnahme

- Iteration: untersucht, für 0.2 zurückgestellt. JSON-Einsetzung transportiert Arrays verlustfrei. Schleifensyntax, Alias-Sichtbarkeit, stabile Objektreihenfolge und Expansionsbudget brauchen eigene Vektoren; keine implizite String-Schleife.
- JSON-Schlüsselnamen mit Punkten: per json als komplettes Objekt ausgebbar; der erste Pfadzugriff unterstützt nur Identifiersegmente und Array-Indizes. Quoted-Key-Pfade bleiben späterer Zusatz.
- 0.3: opt-in Metadaten, abstrakte Basen, Konfliktregeln und Compile-Handle vor Implementierung abschließend prüfen. Keine alte Kopfbedeutung umdeuten.
- Native Ports: gemeinsame semantische Vektoren einschließlich IEEE-754 und Formatierung; keine sprachübergreifende Konformität ohne tatsächlich ausgeführten Port.
- Plattformen: Browsernachweis getrennt von Node-Tests. Performance-/Speichermessungen sind lokale Messungen ohne universelles Geschwindigkeitsversprechen.

Referenzen: https://github.com/goodgear25/stone-cube/issues/223 und https://github.com/goodgear25/stone-cube/pull/224. Öffentliche Beispiele verwenden ausgewählte Parameterwerte und eigenen Integrationscode, keine kopierten Spielmethoden oder Assets.

Oxyd-Vererbung ist bereits implementiert: mehrere Basen in modelInfo.inherits, mehrstufige Abhängigkeiten, virtuelle Modelle, fehlende-Basis-/Zyklusprüfung und geordnete Property-/Methodensammlung. ComposeModels übernimmt diese Regeln jetzt auch in µVary. Parametervererbung und engineabhängige Modellkomposition bleiben getrennte Stufen; Einzelheiten und Quellstellen stehen in spec/inheritance-v1.md.
