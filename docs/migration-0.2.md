# Migration von 0.1 zu 0.2

Bestehende gültige Textaufrufe und Oxyd-/Bolo-Quelltextvorlagen benötigen keine Änderung. Generate/Expand liefern standardmäßig weiterhin Modellnamen → Quelltext. source/esm bleiben in Gulp und CLI erhalten. Die Version wurde auf Nutzerwunsch auf 0.2.0 angehoben; dies ist keine Freigabe zur Veröffentlichung.

Für reine Daten:

1. JSON-Schlüssel in der dynamischen Definition doppelt zitieren.
2. Werte mit `<name json/>` ohne zusätzliche Anführungszeichen einsetzen. Objekte und Arrays sind zulässig; Strings werden sicher maskiert.
3. `format:'data'` für native Daten oder `format:'json'` für JSON-Text je Modell wählen. Render verarbeitet einen Kontext, Generate/Expand alle Modelle.
4. Alte Hex-Strings bei Bedarf in Zahlen umwandeln. `<color json/>` liefert eine JSON-Zahl; `<color format="hex" width="6" prefix="#" json/>` einen JSON-Farbstring. Ohne json eignet sich die Hexausgabe für Quelltext.
5. Methodenhaltige Vorlagen im Textmodus lassen. data konvertiert keine Funktionen und führt keinen Code aus.

Native Records sind in JavaScript Objekte ohne Prototyp. Verwende Object.keys/Object.hasOwn statt geerbter Objektmethoden. Ergebnisse und Parameter teilen keine veränderlichen Datenreferenzen. JSON-Objektreihenfolge ist keine sprachübergreifende Byte-Kanonisierung.

Neue Tagattribute: json, iftype, format, precision, width, prefix. Ungültiges format meldet jetzt INVALID_FORMAT statt UNSUPPORTED_ATTRIBUTE. json muss der letzte Parameter eines selbstschließenden Tags sein. Strukturierte Werte bleiben ohne json/iftype absichtlich Fehler. Verschachtelte Pfade dürfen nur eigene Datenfelder und numerische Array-Indizes lesen.

Gulp/CLI können mit json pro Modell eine .json-Datei erzeugen; data gehört nur zur Speicher-API. Wiederverwendbare Compile-Handles bleiben offen. Expand erzeugt modelInfo.inherits unverändert; die nachgeschaltete API ComposeModels löst die originale Oxyd-Modellkomposition jetzt explizit auf. ComposeModelSources aus /model-source verarbeitet dafür vollständige expandierte Quellen mit Methoden. Der separate Parser verwendet Acorn, der Core bleibt abhängigkeitsfrei. Generische Parameter werden nicht automatisch rekursiv zusammengeführt. Siehe spec/inheritance-v1.md und examples/inheritance.

Siehe [Bolo-Beispiel](../examples/bolo-cube/README.md) und [verbindliches Profil](../spec/template-v2.md). Kein Umbau der bestehenden Bolo-Integration wurde vorgenommen.

Die neue API GenerateClass/GenerateClassSources aus /class-generator übernimmt anschließend die allgemeine JavaScript-Klassenerzeugung. Bereits vorhandene Expand-/ComposeModels-Aufrufe bleiben unverändert. Klassenerzeugung benötigt persistente Modell-IDs und alle referenzierten Bibliotheken; engine/series und die ausgewiesenen Laufzeitbindungen stellen konkrete Engine-Dienste bereit. Ergebnis ist eine importierbare Factory, die den Konstruktor liefert. Siehe ../spec/class-v1.md.
