# Bolo Cube als Datenbeispiel

`node examples/bolo-cube/in-memory.mjs` erzeugt Klassisch, Neu, Individuell, Phosphor-Grün, Eisblau, Türkis, Bernstein und Magenta direkt als Daten. Keine Dateioperationen im Beispiel, keine dynamische Codeausführung. Mit installiertem Paket kann der Core-Import durch `gulp-mu-vary/core` ersetzt werden.

Die Werte stammen aus [PR #224](https://github.com/goodgear25/stone-cube/pull/224), festem Commit adf822a2ebe754362f84a245ad70427cd9e544ef. Der eigene Beispielcode bildet die Parameter in verschachtelten Daten ab: `farben.familien` enthält die 26 ursprünglichen Familienfarben als Zahlen. `expected.json` enthält die unabhängig aus der bisherigen Textausgabe eingelesenen Daten. Der Integrationstest vergleicht alle acht Ergebnisse damit. Keine Spielmethoden, Assets oder Farbtransformationen wurden übernommen. Die Bolo-Integration bleibt unverändert.

`Generate(...,{format:'data'})` gibt eine Modellzuordnung zurück. `LiveColor(250,0.8)` erzeugt einen einzelnen Datenwert aus der originalen Individuell-Basispalette und explizit übergebenen Laufzeitparametern. Die Grundfarben werden dabei nicht verändert; hue/strength sind Eingaben für die nachgelagerte OKLCH-Verarbeitung im Spiel. Das ist noch keine automatische Modellvererbung.

`stoneLiteral` ist `0xeae8e2`; im Datenmodell bleibt derselbe Steinfarbwert die Zahl 15395042. `format:'json'` liefert pro Modell gültigen JSON-Text. Die neue sichere Datenroute ist keine automatische Konvertierung des alten methodenfähigen JavaScript-Quelltexts.

`inheritance-draft.json` zeigt den nächsten Entwurf: fünf Voreinstellungen beziehen ihre Basis von Individuell. Diese Datei ist ausdrücklich noch nicht ausführbar. Vererbung und wiederverwendbare Compile-Handles folgen [dem 0.3-Entwurf](../../spec/runtime-v3-draft.md), der auch Oxyds Mehrfachvererbung berücksichtigt.

Die in [Issue #223](https://github.com/goodgear25/stone-cube/issues/223) beschriebenen 15 Muster und 10 Böden passen in dieselbe Datenroute. Physik-, Material-, Klang- und Herkunftsdaten bleiben unverändert in ihrer jeweiligen Familie; hier werden keine erfundenen Bodenwerte als Original ausgegeben. Ein Admin-Menü kann `Render` im Browser aufrufen und das Ergebnis direkt verwenden. Unity/Unreal-Anbindung und native Ports sind weiterhin geplante Arbeiten.
