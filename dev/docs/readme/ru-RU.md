Универсальная платформа для декларативного управления вариантами, преобразования структурированных данных и платформонезависимой генерации кода.

Библиотека JavaScript реализована: именованные модели, динамические определения с методами, адаптер Gulp, CLI и декларации TypeScript. Независимое от движка ядро генерирует исходный код. Порты C#, PHP и C++ и общее рекурсивное слияние параметров пока не реализованы.

Пакет npm — `gulp-mu-vary`, CLI — `muvary`. Лицензия MIT. Ядро должно работать в браузере без Gulp и Node.js.

### Новое в 0.2.0: структурированные данные

Вложенные параметры сохраняют объекты, массивы, числа, логические значения и null. `<farben.familien.F1S/>` читает собственные поля; `<value json/>` сериализует значение с экранированием строк. iftype проверяет тип.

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

text остаётся режимом по умолчанию; json возвращает JSON для каждой модели, data — нативные данные. Render обрабатывает один контекст без файлов и eval. Строгий JSON исключает методы и шестнадцатеричные литералы. Форматы: decimal, hex, HEX, bin, oct, fixed, scientific; параметры precision, width, prefix.

[Пример Bolo](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube). Циклы, общее рекурсивное слияние параметров и повторно используемая компиляция пока не реализованы. Наследование моделей Oxyd доступно явно через API композиции ниже.


### Наследование Oxyd в 0.2.0

ComposeModels и ResolveModelGraph реализуют множественное наследование и виртуальные базовые модели. ComposeModelSources обрабатывает полные развёрнутые исходники оригинала прямо в памяти. Красный шар наследует NGPlayerMarbleModel и OXPlayerColorRedControlModel; обе ветви ведут к OXBaseModel. Виртуальные модели продолжают предоставлять свойства, ресурсы и методы.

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

Исходный порядок получается повторными проходами. Для свойств побеждает последнее полное объявление, для конфигураций — первое во входном порядке. Имена методов сохраняют префикс модели; методы баз не вызываются автоматически. Результат содержит таблицы и исходный код диспетчеризации для приложения. Загрузка ресурсов, конкретные службы движка, i18x и microJS2XXL остаются отдельными этапами.

Ядро не имеет зависимостей времени исполнения; отдельный парсер исходников моделей использует Acorn. [Полный оригинальный пример и сравнение](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### Шары непосредственно в памяти

Восемь исходных записей передаются как объект JavaScript, а исходный метод OnConfig — как строка. Это явно выделенный фрагмент, а не полная модель актора. Generate возвращает восемь строк исходного кода в памяти без Gulp и доступа к файлам.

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

Для Red имя `ngPlayerMarble<colorName/>Mass` становится ngPlayerMarbleRedMass; аналогично изменяются ссылки на трение, демпфирование и заряд. Остальные семь вариантов используют свои цвета. Методы не выполняются и не преобразуются в функции. Expand также принимает объединённую строку заголовка и шаблона без файлов.

### Оригинальные примеры: заголовок и динамическое определение

Заголовок задаёт именованные модели и параметры; после `//#TEMPLATE:` следует общее определение. i18x разворачивает его для каждой модели с idName и IDNAME, включая методы. Ниже приведены фрагменты оригиналов; скрипт обрабатывает полные исходные файлы.

#### Шары: восемь моделей

Имя составляется в определении. В заголовке остаются no, colorName и dscpColorName, без displayName.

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

Полный оригинальный метод OnConfig и результат для Red сохраняют массу инвентаря и влияние шипов.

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

Результат содержит ngPlayerMarbleRedMass (1000.0, double, gr), NGPlayerMarbleRedActor_OnConfig, COLOR_RED, «NG Red Player Marble» и «A red player marble.».

#### Металлические плиты

Девять оригинальных моделей; здесь displayName действительно находится в заголовке. Написание HalfHorizonal сохранено.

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

Random даёт tiles_NGMetalPlatesFloors+this.RandomInt(0,7), Quarter — tiles_NGMetalPlatesFloors+1. Случайный выбор выполняется при вызове OnIntoLife; трение, конфигурация и обработчики сохраняются.

#### i18x и операторы

В шаблоне `<gt/>=` превращается в >=, `<lt/>=` — в <=, `<gt/><gt/>` — в >>. Разделители настоящих тегов сохраняются, в том числе внутри условных блоков кода.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

Оригинал содержит английские тексты без контекста; Oxyd также использует i18n.GetText. Требуемая интеграция добавляет только контекст к английскому имени. Экранирование сохраняет его до последующего перевода i18x; словарей языков в вариантах нет.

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

#### Сочетание build-filter и microJS2XXL

MoveRoll сохраняет аннотации типов и исходный блок UCS. Фильтр 2.0.8 удаляет блок для WJS и сохраняет для UCS с префиксами ####C####; это ещё не компилируемый C#.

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

Режим remove версии 2.0.8 также удаляет аннотации вроде `/*#double*/`. Для microJS2XXL необходимо отдельно сохранить развёрнутый исходник с типами.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0 пока отклоняет OnConfig и OnIntoLife с UNSUPPORTED_SHARED_BODY. Конвертер не завершён; необходимые доработки записаны в docs/integrations/microjs2cs-follow-up.md. Оригинальные методы не упрощаются.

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

#### Проверка оригиналов

Скрипт использует настоящую функцию Expand и создаёт 17 полных моделей. OXYD_ROOT указывает на локальные оригиналы; пакет не зависит от Oxyd или i18x при работе. I18X_MODULE и JS2CS_MODULE нужны только для дополнительной проверки.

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

### Разработка

Установите Node.js версии 22 или выше. Выполните в репозитории:

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

Сведения о проекте и история версий доступны в µGulp. Предварительный просмотр и резервное копирование на NAS требуют явно заданного пути; см. `docs/backup.md`. Подготовленные задачи библиотек завершаются ошибкой до их реализации.

### Документация

Немецкий исходник руководства: `dev/docs/handbook/de-DE.src.docx`. Исходники README: `dev/docs/readme/`. `npm run docs` создаёт README репозитория на восьми языках и README npm на немецком и английском.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### Генерация классов

GenerateClassSources создаёт из полных оригинальных исходников импортируемый класс JavaScript: конструктор, поля, методы, типизированные резервные обработчики, таблицы моделей, конфигурацию и вызовы жизненного цикла. Полное семейство шаров с десятью оригинальными библиотеками даёт 77 моделей, включая None, и 1 342 метода.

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

Экспорт по умолчанию artifact.source — CreateModelClass(environment), возвращающий конструктор. new создаёт экземпляр. artifact.requirements перечисляет символы движка; artifact.staticBindings — члены класса для environment.classStatics. Поля и методы движка передаются через engine.properties, engine.finalProperties и engine.methods. Отсутствие библиотеки или привязки вызывает ошибку. Генератор не исполняет код моделей; загружайте только доверенный сгенерированный код. Метаданные типов и оригинальные исходники сохраняются для microJS2XXL; работоспособная конвертация в C# не заявляется.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
