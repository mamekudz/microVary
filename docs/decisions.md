# Entscheidungen und offene Fragen

Verbindlich: unabhängiger Core, keine Node-/Dateisystemabhängigkeit im Core, zentrale sprachneutrale Vektoren, MIT, npm gulp-mu-vary, CLI muvary. Produktdokumentation wird auf Deutsch gepflegt, Repository-README in acht Sprachen und npm-README in Deutsch/Englisch. Referenzprojekte bleiben unverändert. Veröffentlichung benötigt ausdrückliche Freigabe.

0.2.0: additive strukturierte Pfade, explizite JSON-Interpolation, text/json/data-Ausgabe und begrenzte Zahlenformate. Keine automatische Quelltextausführung. JSON ist ein optionales Profil; Methoden und andere Quelltexte bleiben erste Anwendungsfälle. Siehe spec/template-v2.md und docs/architecture/data-runtime.md.

Vor 0.3 zu entscheiden: API für vorbereitete Vorlagen, opt-in Vererbungsmetadaten, Konflikt- und Diamantregeln für mehrere Basen, Ressourcengrenzen des Resolvers und Iterationssyntax. Oxyds bestehende Mehrfachvererbung, virtuelle Modelle, Dependency-Fehler und qualifizierte Methodenregistrierung sind nachgewiesen; ein allgemeiner Daten-Merge ersetzt diese Engine-Komposition nicht. Kein vorhandenes extends-/inherits-Parameterfeld wird stillschweigend umgedeutet.

Vor nativen Ports: .NET/Unity-Baseline, C++-Standard/Datenbibliothek, PHP-Version, plattformübergreifende Formatierungs- und Unicode-Vektoren sowie Packaging für NuGet/Composer/C++. Nur ausgeführte Adapter dürfen als konform gelten. Kanonische JSON-Bytes sind derzeit kein Versprechen; Objektwerte werden semantisch verglichen.

Separat: microJS2CS-Nacharbeiten, engineabhängige Ressourcen-/Methodenverknüpfung, Browser-Baseline über den konkret geprüften Chromium-Lauf hinaus und spätere Performanceziele. Grundlegende inkompatible Änderungen werden vor Umsetzung mit dem Nutzer abgestimmt.

## Original Oxyd inheritance in 0.2.0

Use the readable OxydLibs source as the authority. Stable repeated scans preserve catalogue precedence; properties use whole-entry last-wins, configurations input-order first-wins. Virtual bases contribute fully. Qualified methods and original dispatch wrappers remain inert source, with no super-call invention. Keep parsing source (Acorn adapter) separate from the dependency-free composition core. The generic parameter-merge draft is not this mechanism. This initial boundary was subsequently narrowed: general class and typed-fallback generation is now implemented below; concrete engine services and resource loading remain external. Shared vectors and a read-only 76-model original comparison establish the implemented boundary.

## General class generation completed

The earlier backend boundary was too broad. GenerateClass now owns constructor/prototype emission, typed fallbacks, delegate metadata, configuration lowering, model registries, lifecycle/dispatch assembly and library member import. Engine fields, real services, assets and server IDs are explicit host inputs. Generated ESM factories avoid evaluating model code during generation; lexical external references bind live to an explicit environment. Missing dependencies fail instead of silently supplying empty replacements. Original full-generator differential tests and full original source generation supplement the composition tests.
