Ein universelles Framework für deklarative Variantenverwaltung, strukturierte Datentransformation und plattformunabhängige Codegenerierung.

Projektgrundlage: Die Bibliotheken und der Variantenauflöser sind noch nicht implementiert. JavaScript/TypeScript, C#, PHP und C++ sollen dieselbe Spezifikation und gemeinsame Conformance-Tests verwenden. Spiele sind ein Referenzanwendungsfall; der Kern bleibt engineunabhängig.

Das geplante npm-Paket heißt `gulp-mu-vary`, die CLI `muvary`. Noch keine Veröffentlichung; die Lizenzentscheidung ist offen. Der Kern soll auch ohne Gulp und Node.js im Browser nutzbar sein.

### Entwicklung

Node.js ab Version 22 installieren. Im Repository ausführen:

```sh
npm ci
npm run check
npm test
npm run tasks
```

Info und Versionshistorie sind im µGulp-Dashboard verfügbar. Die NAS-Vorschau und Sicherung benötigen ein ausdrücklich konfiguriertes Ziel; siehe `docs/backup.md`. Vorbereitete Bibliotheks-Tasks schlagen bis zur Implementierung ausdrücklich fehl.

### Dokumentation

Die deutsche Handbuchquelle liegt unter `dev/docs/handbook/de-DE.src.docx`. README-Quellen liegen unter `dev/docs/readme/`. `npm run docs` erzeugt das Repository-README in acht Sprachen und das npm-README auf Deutsch und Englisch.
