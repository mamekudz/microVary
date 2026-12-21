Универсальная платформа для декларативного управления вариантами, преобразования структурированных данных и платформонезависимой генерации кода.

Создана только основа проекта: библиотеки и механизм разрешения вариантов ещё не реализованы. JavaScript/TypeScript, C#, PHP и C++ будут использовать общую спецификацию и тесты соответствия. Игры служат примером применения; ядро не зависит от движка.

Пакет npm — `gulp-mu-vary`, CLI — `muvary`. Лицензия MIT. Ядро должно работать в браузере без Gulp и Node.js.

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

#### Сочетание build-filter и microJS2CS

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

Режим remove версии 2.0.8 также удаляет аннотации вроде `/*#double*/`. Для microJS2CS необходимо отдельно сохранить развёрнутый исходник с типами.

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
import { ConvertMethod } from 'gulp-mu-js2cs';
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

Скрипт читает внешние локальные оригиналы и создаёт 17 полных моделей, не вызывая игровые методы. verify-originals.mjs проверяет имена, методы, экранирование, i18x, фильтр и результат конвертера. Это не публичный API µVary.

```javascript
export function ExpandTemplate(_source, _translate) {
  const parts = _source.replace(/\r\n/g, '\n').split('//#TEMPLATE:');
  if (parts.length !== 2) throw new Error('Expected one //#TEMPLATE: separator.');
  // These two original headers contain only records of strings/numbers/booleans.
  // Reject other JavaScript through JSON.parse; never evaluate the header or model.
  const header = parts[0].replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/,\s*([}\]])/g, '$1');
  const models = JSON.parse(header.trim());
  const template = parts[1].split('\n').filter(line => line.trim()).join('\n')
    .replace(/\t/g, '<tab/>').replace(/\n/g, '<newline/>');
  return Object.fromEntries(Object.entries(models).map(([idName, parameters]) => {
    if (!/^[A-Za-z_]\w*$/.test(idName)) throw new Error('Invalid model identifier.');
    const context = { ...parameters, idName, IDNAME: idName.toUpperCase() };
    return [idName, _translate(template, context)];
  }));
}
```

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2CS/src/index.mjs'
node examples/generation/generate.mjs
node examples/generation/verify-originals.mjs
```

[Generator & original sources](https://github.com/mamekudz/microVary/tree/main/examples/generation) · [microJS2CS follow-up](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md)

### Разработка

Установите Node.js версии 22 или выше. Выполните в репозитории:

```sh
npm ci
npm run check
npm test
npm run tasks
```

Сведения о проекте и история версий доступны в µGulp. Предварительный просмотр и резервное копирование на NAS требуют явно заданного пути; см. `docs/backup.md`. Подготовленные задачи библиотек завершаются ошибкой до их реализации.

### Документация

Немецкий исходник руководства: `dev/docs/handbook/de-DE.src.docx`. Исходники README: `dev/docs/readme/`. `npm run docs` создаёт README репозитория на восьми языках и README npm на немецком и английском.
