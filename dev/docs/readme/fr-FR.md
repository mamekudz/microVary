Un framework universel pour la gestion déclarative de variantes, la transformation de données structurées et la génération de code indépendante de la plateforme.

La bibliothèque JavaScript est implémentée : modèles nommés, définitions dynamiques avec méthodes, adaptateur Gulp, CLI et déclarations TypeScript. Le cœur génère du code source sans dépendre d’un moteur. Les ports C#, PHP et C++ et une fusion récursive générale des paramètres restent à réaliser.

Le paquet npm est `gulp-mu-vary` et la CLI est `muvary`. Licence MIT. Le cœur doit fonctionner dans le navigateur sans Gulp ni Node.js.

### Nouveautés de 0.2.0 : données structurées

Les paramètres imbriqués acceptent objets, tableaux, nombres, booléens et null. `<farben.familien.F1S/>` accède aux données propres ; `<value json/>` sérialise une valeur avec échappement des chaînes. iftype permet les conditions de type.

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

text reste le mode par défaut ; json renvoie du JSON par modèle et data des données natives. Render traite un contexte à la fois, sans fichiers ni eval. Le JSON strict exclut méthodes et littéraux hexadécimaux. Formats numériques : decimal, hex, HEX, bin, oct, fixed, scientific ; options precision, width, prefix.

[Exemple Bolo](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube). Boucles, fusion récursive générale des paramètres et compilation réutilisable restent à réaliser. L’héritage de modèles Oxyd est disponible explicitement via l’API de composition ci-dessous.


### Héritage Oxyd dans 0.2.0

ComposeModels et ResolveModelGraph implémentent l’héritage multiple et les modèles de base virtuels. ComposeModelSources traite en mémoire les sources originales complètes, déjà développées. La bille rouge hérite de NGPlayerMarbleModel et OXPlayerColorRedControlModel ; les deux branches rejoignent OXBaseModel. Les modèles virtuels contribuent aux propriétés, ressources et méthodes.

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

L’ordre original résulte de parcours répétés. La dernière déclaration complète gagne pour les propriétés ; la première dans l’ordre d’entrée gagne pour les configurations. Les méthodes gardent leur nom qualifié par modèle, sans appel implicite des méthodes de base. Le résultat fournit des tables et le code de dispatch à l’hôte. Chargement des ressources, services concrets du moteur, i18x et microJS2XXL restent séparés.

Le cœur n’a pas de dépendances d’exécution ; le parseur séparé de sources de modèles utilise Acorn. [Exemple original complet et comparaison](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### Billes directement en mémoire

Le code transmet les huit entrées originales comme objet JavaScript et la méthode OnConfig originale comme chaîne. Cet extrait ne constitue pas un modèle d’acteur complet. Generate produit huit chaînes de code source en mémoire, sans Gulp ni accès aux fichiers.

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

Pour Red, `ngPlayerMarble<colorName/>Mass` devient ngPlayerMarbleRedMass ; les références de friction, d’amortissement et de charge suivent la même substitution. Les sept autres couleurs produisent leurs variantes. Les méthodes ne sont pas exécutées ni converties en fonctions. Expand accepte aussi le texte combinant en-tête et définition, entièrement en mémoire.

### Exemples originaux : en-tête et définition dynamique

L’en-tête déclare les modèles nommés et leurs paramètres ; après `//#TEMPLATE:` vient la définition commune. i18x la développe pour chaque modèle avec idName et IDNAME, méthodes comprises. Les extraits ci-dessous proviennent des originaux ; le script traite les fichiers complets.

#### Billes : huit modèles

Le nom est composé dans la définition, sans displayName dans l’en-tête. Les paramètres restent no, colorName et dscpColorName.

```javascript
{
	NGPlayerMarbleBlackActor:{no:0,colorName:"Black",dscpColorName:"black"},
	NGPlayerMarbleWhiteActor:{no:1,colorName:"White",dscpColorName:"white"},
	NGPlayerMarbleRedActor:{no:2,colorName:"Red",dscpColorName:"red"},
	NGPlayerMarbleGreenActor:{no:3,colorName:"Green",dscpColorName:"green"},
	NGPlayerMarbleBlueActor:{no:4,colorName:"Blue",dscpColorName:"blue"},
	NGPlayerMarbleYellowActor:{no:5,colorName:"Yellow",dscpColorName:"yellow"},
	NGPlayerMarbleMagentaActor:{no:6,colorName:"Magenta",dscpColorName:"magenta"},
	NGPlayerMarbleCyanActor:{no:7,colorName:"Cyan",dscpColorName:"cyan"}
}
//#TEMPLATE:
```

```text
// Separate original lines; not a standalone JavaScript object.
ngPlayerMarble<colorName/>Mass:{
this.SetLiveConfig(this.<idName/>_OnConfig);
displayName:"NG <colorName/> Player Marble",
shortDscr:'A <dscpColorName/> player marble.'
```

Méthode OnConfig originale complète, puis résultat pour Red : masse de l’inventaire et effet des pointes conservés.

```javascript
OnConfig:function(){
	this.mass=OxydObject.ngPlayerMarble<colorName/>Mass+this.GetTotalInventoryMass();
	//this.floorFriction=1.0-OxydObject.ngPlayerMarble<colorName/>Friction/100.0;
	this.floorFriction=1.0-(OxydObject.ngPlayerMarble<colorName/>Friction+this.NoOfInventoryItemsOfModelId(OxydObject.OXOBJID_NGSPIKETHING)*OxydObject.ngSpikeFrictionReduce)/100.0;
	this.collisionDamp=1.0-OxydObject.ngPlayerMarble<colorName/>CollisionDamp/100.0;;
	this.SetElectrostaticLoad(OxydObject.ngPlayerMarble<colorName/>ElectrostaticStartLoad/MOTIONFRAMERATE);
},
```

```javascript
OnConfig:function(){
	this.mass=OxydObject.ngPlayerMarbleRedMass+this.GetTotalInventoryMass();
	//this.floorFriction=1.0-OxydObject.ngPlayerMarbleRedFriction/100.0;
	this.floorFriction=1.0-(OxydObject.ngPlayerMarbleRedFriction+this.NoOfInventoryItemsOfModelId(OxydObject.OXOBJID_NGSPIKETHING)*OxydObject.ngSpikeFrictionReduce)/100.0;
	this.collisionDamp=1.0-OxydObject.ngPlayerMarbleRedCollisionDamp/100.0;;
	this.SetElectrostaticLoad(OxydObject.ngPlayerMarbleRedElectrostaticStartLoad/MOTIONFRAMERATE);
},
```

Le résultat utilise ngPlayerMarbleRedMass (1000.0, double, gr), NGPlayerMarbleRedActor_OnConfig, COLOR_RED, « NG Red Player Marble » et « A red player marble. ».

#### Dalles métalliques

Neuf modèles originaux ; ici displayName appartient bien à l’en-tête. L’orthographe HalfHorizonal est conservée.

```javascript
{
	NGMetalPlatesRandomFloor:{displayName:"NG Metal Plates Random Floor",random:true,tileSeries:"NGMetalPlatesFloors",tileOffset:0,editTileSeries:"NGMetalPlatesFloorVirtual",editTileOffset:1},
	NGMetalPlatesFullFloor:{displayName:"NG Metal Plates Full Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:0,editTileSeries:"NGMetalPlatesFloors",editTileOffset:0},
	NGMetalPlatesQuarterFloor:{displayName:"NG Metal Plates Quarter Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:1,editTileSeries:"NGMetalPlatesFloors",editTileOffset:1},
	NGMetalPlatesQuarterHalfEastFloor:{displayName:"NG Metal Plates Quarter Half East Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:2,editTileSeries:"NGMetalPlatesFloors",editTileOffset:2},
	NGMetalPlatesQuarterHalfNorthFloor:{displayName:"NG Metal Plates Quarter Half North Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:3,editTileSeries:"NGMetalPlatesFloors",editTileOffset:3},
	NGMetalPlatesQuarterHalfWestFloor:{displayName:"NG Metal Plates Quarter Half West Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:4,editTileSeries:"NGMetalPlatesFloors",editTileOffset:4},
	NGMetalPlatesQuarterHalfSouthFloor:{displayName:"NG Metal Plates Quarter Half South Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:5,editTileSeries:"NGMetalPlatesFloors",editTileOffset:5},
	NGMetalPlatesHalfVerticalFloor:{displayName:"NG Metal Plates Half Vertical Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:6,editTileSeries:"NGMetalPlatesFloors",editTileOffset:6},
	NGMetalPlatesHalfHorizonalFloor:{displayName:"NG Metal Plates Half Horizonal Floor",random:false,tileSeries:"NGMetalPlatesFloors",tileOffset:7,editTileSeries:"NGMetalPlatesFloors",editTileOffset:7},
}
//#TEMPLATE:
```

```javascript
OnIntoLife:function()/*#bool*/{
	this.ngMaterial=OxydObject.NG_MATERIAL_METAL;
	this.floorFriction=1.0-(OxydObject.ngMetalPlatesFriction/100.0);
	this.SetLiveConfig(this.NGMetalPlatesFloorModel_OnConfig,OxydObject.OXOBJID_NGMETALPLATESFLOORMODEL);
	this.OnIntoDeath=this.NGMetalPlatesFloorModel_OnIntoDeath;
	this.OnActorOver=this.NGBaseModel_NormalFloorActorOver;
	this.SetDisplayModel(OxydObject.tiles_<tileSeries/>+<random if="true">this.RandomInt(0,7)</random><random if="false"><tileOffset/></random>);
	return false;
},
```

Random produit tiles_NGMetalPlatesFloors+this.RandomInt(0,7), Quarter produit tiles_NGMetalPlatesFloors+1. Le tirage a lieu à l’exécution de OnIntoLife ; configuration, frottement et événements sont conservés.

#### i18x et opérateurs

Dans le texte du modèle, `<gt/>=` devient >=, `<lt/>=` devient <= et `<gt/><gt/>` devient >>. Les vrais délimiteurs des balises restent intacts, y compris dans les blocs conditionnels de code.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

L’original contient des textes anglais sans balise de contexte ; Oxyd utilise aussi i18n.GetText. L’intégration demandée ajoute uniquement le contexte au nom anglais. Les balises de caractères préservent ce contexte jusqu’à la traduction i18x suivante, sans dictionnaires de langues dans les variantes.

```javascript
// Integration addition: preserve context for a SECOND i18x pass.
// First pass: model parameters; en-US source is retained.
const source = 'NG <colorName/> Player Marble<lt/>context="Oxyd model display name"/<gt/>';
const phrase = source.i18xTrans({colorName:"Red"}, "en-US");
// NG Red Player Marble<context="Oxyd model display name"/>
const registered = phrase.i18xRegister();
const label = registered.i18xTrans({}, "en-US");
// NG Red Player Marble
// Feed generated phrases to the translation extraction/catalog workflow.
// A scanner of literal source strings alone cannot discover every generated phrase.
```

#### Combinaison avec build-filter et microJS2XXL

MoveRoll conserve ses annotations de types et son bloc UCS original. Le filtre 2.0.8 supprime ce bloc pour WJS et le conserve pour UCS avec des préfixes ####C#### : ce n’est pas encore du C# compilable.

```javascript
MoveRoll:function(){
	var /*#double*/f;
	//console.log("MoveRoll mass "+this.mass);
	this.force.AddMulV2D(this.controlForce,this.controlInfluence);
	this.force.DivScalar(this.mass);
	this.acceleration.AddVec(this.force);
	this.acceleration.AddVec(OxydObject.ngBaseGravity);
	this.velocity.AddVec(this.acceleration);
	f=Math.min(Math.max(this.friction*this.floorFriction,0.0),1.0);
	this.velocity.MulScalar(f);
	this.velocity.SetToLimit(this.speedLimit);
	this.oldPos.SetToVec(this.pos);
	this.pos.AddPosVec(this.velocity,OxydObject.LANDSCAPE);
	/*@ONLY_ALL_OF:UCS
		this.Roll(this.velocity,this.shape2D.halfSize,this.drawLayer2D<gt/>OxydActorLists.DRAWLAYER_ONFLOOR||(OxydObject.LANDSCAPE.floors[(int)this.pos.x|0,(int)this.pos.y|0].groupSet&OxydGroupSets.FLOOR_GROUP_SPACE)!=0);
	//@END*/
	this.acceleration.Reset();
	this.force.Reset();
},
```

Le mode remove de la version 2.0.8 supprime aussi les annotations comme `/*#double*/`. Conservez séparément la source développée avec ses types pour microJS2XXL.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0 refuse actuellement OnConfig et OnIntoLife avec UNSUPPORTED_SHARED_BODY. Le convertisseur est inachevé ; les extensions nécessaires sont consignées dans docs/integrations/microjs2cs-follow-up.md, sans simplifier les originaux.

```javascript
import { ConvertMethod } from 'gulp-mu-js2xxl';
import { OnConfig, OnIntoLife } from './build/examples/generation/original-methods.mjs';

// Methods are defined, not invoked. No game globals are evaluated here.
for (const [name, method] of Object.entries({OnConfig, OnIntoLife})) {
  try {
    console.log(ConvertMethod(name, method));
  } catch (error) {
    console.log(name, error.code);
  }
}
// microJS2CS 0.1.0:
// OnConfig UNSUPPORTED_SHARED_BODY
// OnIntoLife UNSUPPORTED_SHARED_BODY
```

#### Exécution de référence

Le script utilise désormais la vraie fonction Expand et produit 17 modèles complets. OXYD_ROOT indique les originaux locaux ; le paquet ne dépend ni d’Oxyd ni d’i18x à l’exécution. I18X_MODULE et JS2CS_MODULE servent seulement à la vérification complémentaire.

```javascript
import { Expand } from 'gulp-mu-vary/core';
import { readFile } from 'node:fs/promises';

const source = await readFile('models/NGPlayerMarbleActors.ACT.modeltemplate.json', 'utf8');
const models = Expand(source);
console.log(models.NGPlayerMarbleRedActor);
```

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2XXL/src/index.mjs'
node examples/generation/generate.mjs
node examples/generation/verify-originals.mjs
```

[Generator & original sources](https://github.com/mamekudz/microVary/tree/main/examples/generation) · [microJS2XXL follow-up](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md)

### Développement

Installez Node.js 22 ou une version ultérieure. Dans le dépôt, exécutez :

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

Les informations du projet et l’historique des versions sont accessibles dans µGulp. L’aperçu et la sauvegarde NAS nécessitent une destination explicitement configurée ; voir `docs/backup.md`. Les tâches de bibliothèque préparées échouent explicitement tant qu’elles ne sont pas implémentées.

### Documentation

La source allemande du manuel se trouve dans `dev/docs/handbook/de-DE.src.docx`. Les sources README sont dans `dev/docs/readme/`. `npm run docs` génère le README du dépôt en huit langues et celui du paquet npm en allemand et en anglais.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### Génération générale de classes

GenerateClassSources transforme les sources originales complètes en une classe JavaScript importable : constructeur, champs, méthodes, rappels de secours typés, tables des modèles, configuration et appels du cycle de vie. La famille complète des billes avec dix bibliothèques originales produit 77 modèles, None inclus, et 1 342 méthodes.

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

L’export par défaut de artifact.source est CreateModelClass(environment), qui renvoie le constructeur. new crée une instance. artifact.requirements indique les symboles du moteur ; artifact.staticBindings indique les membres fournis par environment.classStatics. Les champs et méthodes du moteur passent par engine.properties, engine.finalProperties et engine.methods. Une bibliothèque ou liaison manquante provoque une erreur. La génération n’exécute aucun code de modèle ; ne chargez que du code généré fiable. Les métadonnées de types et sources originales restent disponibles pour microJS2XXL ; la conversion C# n’est pas déclarée fonctionnelle.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
