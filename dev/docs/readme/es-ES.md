Un framework universal para la gestión declarativa de variantes, la transformación de datos estructurados y la generación de código independiente de la plataforma.

La biblioteca JavaScript está implementada: modelos con nombre, definiciones dinámicas con métodos, adaptador Gulp, CLI y declaraciones TypeScript. El núcleo genera código fuente sin depender del motor. Los puertos C#, PHP y C++ y una fusión recursiva general de parámetros quedan pendientes.

El paquete npm es `gulp-mu-vary` y la CLI es `muvary`. Licencia MIT. El núcleo deberá funcionar en navegadores sin Gulp ni Node.js.

### Novedades de 0.2.0: datos estructurados

Los parámetros anidados conservan objetos, arrays, números, booleanos y null. `<farben.familien.F1S/>` accede a propiedades propias; `<value json/>` serializa un valor y escapa las cadenas. iftype permite condiciones de tipo.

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

text sigue siendo el valor predeterminado; json devuelve JSON por modelo y data datos nativos. Render procesa un contexto sin archivos ni eval. JSON estricto no admite métodos ni literales hexadecimales. Formatos: decimal, hex, HEX, bin, oct, fixed, scientific; opciones precision, width, prefix.

[Ejemplo Bolo](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube). Los bucles, la fusión recursiva general de parámetros y la compilación reutilizable siguen pendientes. La herencia de modelos Oxyd está disponible explícitamente mediante la API de composición siguiente.


### Herencia Oxyd en 0.2.0

ComposeModels y ResolveModelGraph implementan herencia múltiple y modelos base virtuales. ComposeModelSources procesa en memoria fuentes originales completas ya expandidas. La canica roja hereda de NGPlayerMarbleModel y OXPlayerColorRedControlModel; ambas ramas llegan a OXBaseModel. Los modelos virtuales siguen aportando propiedades, recursos y métodos.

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

El orden original usa recorridos repetidos. En propiedades gana la última declaración completa; en configuraciones gana la primera según el orden de entrada. Los métodos conservan nombres cualificados por modelo, sin llamadas implícitas a métodos base. El resultado contiene tablas y código de despacho para el anfitrión. La carga de recursos, servicios concretos del motor, i18x y microJS2XXL siguen siendo etapas separadas.

El núcleo no tiene dependencias de ejecución; el analizador separado de fuentes de modelos utiliza Acorn. [Ejemplo original completo y comparación](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### Canicas directamente en memoria

Se pasan las ocho entradas originales como objeto JavaScript y el método OnConfig original como cadena. Es un fragmento identificado, no un modelo de actor completo. Generate devuelve ocho cadenas de código fuente en memoria, sin Gulp ni acceso a archivos.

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

Para Red, `ngPlayerMarble<colorName/>Mass` se convierte en ngPlayerMarbleRedMass; lo mismo ocurre con las referencias de fricción, amortiguación y carga. Las otras siete variantes usan sus respectivos colores. Los métodos no se ejecutan ni se convierten en funciones. Expand también acepta la cabecera y la definición combinadas en una cadena, sin archivos.

### Ejemplos originales: cabecera y definición dinámica

La cabecera declara los modelos y sus parámetros; tras `//#TEMPLATE:` aparece la definición común. i18x la expande para cada modelo con idName e IDNAME, incluidos sus métodos. Son extractos identificados; el script procesa los archivos originales completos.

#### Canicas: ocho modelos

El nombre se compone en la definición. La cabecera conserva no, colorName y dscpColorName, sin displayName.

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

Método OnConfig original completo y resultado para Red, conservando la masa del inventario y los efectos de las púas.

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

El resultado usa ngPlayerMarbleRedMass (1000.0, double, gr), NGPlayerMarbleRedActor_OnConfig, COLOR_RED, «NG Red Player Marble» y «A red player marble.».

#### Placas metálicas

Nueve modelos originales; aquí displayName sí está en la cabecera. Se conserva la grafía HalfHorizonal.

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

Random genera tiles_NGMetalPlatesFloors+this.RandomInt(0,7); Quarter genera tiles_NGMetalPlatesFloors+1. El azar se aplica al ejecutar OnIntoLife; se conservan fricción, configuración y eventos.

#### i18x y operadores

En la plantilla, `<gt/>=` produce >=, `<lt/>=` produce <= y `<gt/><gt/>` produce >>. Los delimitadores de etiquetas reales se mantienen, incluso dentro de bloques de código condicionales.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

El original contiene textos ingleses sin contexto; Oxyd también usa i18n.GetText. La integración solicitada añade únicamente el contexto al nombre inglés. Los escapes lo conservan para la posterior traducción i18x, sin mapas de idiomas por variante.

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

#### Combinación con build-filter y microJS2XXL

MoveRoll conserva sus tipos y el bloque UCS original. El filtro 2.0.8 elimina ese bloque para WJS y lo conserva para UCS con prefijos ####C####; todavía no es C# compilable.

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

El modo remove de la versión 2.0.8 también elimina anotaciones como `/*#double*/`. Conserve por separado la fuente expandida con sus tipos para microJS2XXL.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0 rechaza OnConfig y OnIntoLife con UNSUPPORTED_SHARED_BODY. El convertidor sigue en desarrollo; los cambios pendientes figuran en docs/integrations/microjs2cs-follow-up.md. No se simplifican los originales.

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

#### Ejecución de referencia

El script usa la función real Expand y produce 17 modelos completos. OXYD_ROOT indica los originales locales; el paquete no depende de Oxyd ni de i18x en ejecución. I18X_MODULE y JS2CS_MODULE solo se usan para la verificación adicional.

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

### Desarrollo

Instala Node.js 22 o posterior. Ejecuta en el repositorio:

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

La información y el historial de versiones están disponibles en µGulp. La vista previa y la copia NAS requieren un destino configurado explícitamente; consulta `docs/backup.md`. Las tareas preparadas fallan explícitamente hasta que se implementen.

### Documentación

La fuente alemana del manual está en `dev/docs/handbook/de-DE.src.docx`. Las fuentes README están en `dev/docs/readme/`. `npm run docs` genera el README del repositorio en ocho idiomas y el de npm en alemán e inglés.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### Generación general de clases

GenerateClassSources convierte las fuentes originales completas en una clase JavaScript importable: constructor, campos, métodos, callbacks de reserva tipados, tablas de modelos, configuración y llamadas del ciclo de vida. La familia completa de canicas con diez bibliotecas originales produce 77 modelos, incluido None, y 1.342 métodos.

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

La exportación predeterminada de artifact.source es CreateModelClass(environment), que devuelve el constructor. new crea una instancia. artifact.requirements enumera símbolos del motor; artifact.staticBindings enumera miembros proporcionados mediante environment.classStatics. Los campos y métodos del motor se aportan mediante engine.properties, engine.finalProperties y engine.methods. Las bibliotecas o enlaces ausentes generan errores. La generación no ejecuta código de modelos; cargue solo código generado de confianza. Los metadatos de tipos y fuentes originales siguen disponibles para microJS2XXL; no se afirma que la conversión C# esté terminada.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
