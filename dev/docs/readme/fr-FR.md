Un framework universel pour la gestion déclarative de variantes, la transformation de données structurées et la génération de code indépendante de la plateforme.

Fondations uniquement : les bibliothèques et le résolveur de variantes ne sont pas encore implémentés. JavaScript/TypeScript, C#, PHP et C++ partageront une spécification et des tests de conformité. Les jeux servent de cas de référence ; le cœur reste indépendant du moteur.

Le paquet npm prévu est `gulp-mu-vary` et la CLI est `muvary`. Rien n’est publié ; la licence reste à décider. Le cœur doit fonctionner dans le navigateur sans Gulp ni Node.js.

### Développement

Installez Node.js 22 ou une version ultérieure. Dans le dépôt, exécutez :

```sh
npm ci
npm run check
npm test
npm run tasks
```

Les informations du projet et l’historique des versions sont accessibles dans µGulp. L’aperçu et la sauvegarde NAS nécessitent une destination explicitement configurée ; voir `docs/backup.md`. Les tâches de bibliothèque préparées échouent explicitement tant qu’elles ne sont pas implémentées.

### Documentation

La source allemande du manuel se trouve dans `dev/docs/handbook/de-DE.src.docx`. Les sources README sont dans `dev/docs/readme/`. `npm run docs` génère le README du dépôt en huit langues et celui du paquet npm en allemand et en anglais.
