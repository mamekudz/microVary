用于声明式变体管理、结构化数据转换和跨平台代码生成的通用框架。

目前仅完成项目基础：尚未实现库和变体解析器。JavaScript/TypeScript、C#、PHP 和 C++ 将共享规范和一致性测试。游戏是参考应用场景，核心不依赖任何游戏引擎。

npm 包名为 `gulp-mu-vary`，命令行工具为 `muvary`。采用 MIT 许可证。核心计划支持在浏览器中运行，无需 Gulp 或 Node.js。

### 原始示例：模型头部与动态定义

头部定义具名模型及其参数；`//#TEMPLATE:` 之后是共享动态定义。导入器为每个模型补充 idName 和 IDNAME，再由 i18x 展开，包括方法。以下明确为原文摘录；脚本处理完整原始文件。

#### 弹珠：八个模型

显示名称在定义中组合。头部保留 no、colorName 和 dscpColorName，不含 displayName。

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

这是完整原始 OnConfig 方法及 Red 的展开结果，保留了物品栏质量和尖刺的影响。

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

结果包含 ngPlayerMarbleRedMass（1000.0、double、gr）、NGPlayerMarbleRedActor_OnConfig、COLOR_RED、NG Red Player Marble 和 A red player marble.。

#### 金属地板

原始头部共有九个模型；这里确实包含 displayName。保留原始拼写 HalfHorizonal。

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

Random 生成 tiles_NGMetalPlatesFloors+this.RandomInt(0,7)，Quarter 生成 tiles_NGMetalPlatesFloors+1。随机选择发生于 OnIntoLife 执行时；材质、摩擦、配置和事件均保留。

#### i18x 与运算符

模板中的 `<gt/>=` 变成 >=，`<lt/>=` 变成 <=，`<gt/><gt/>` 变成 >>。真正的标签分隔符不变，目标平台条件代码注释块也遵循此规则。

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

原始英文名称没有上下文标签；Oxyd 还使用 i18n.GetText。按要求增加的 i18x 集成只给英文名称补充上下文，用字符标签保留到后续翻译阶段，不在变体中放语言映射。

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

#### 结合 build-filter 与 microJS2CS

保留 MoveRoll 的类型注释和原始 UCS 块。过滤器 2.0.8 在 WJS 下移除该块，在 UCS 下保留并添加 ####C#### 前缀；此输出尚不是可编译的 C#。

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

2.0.8 的 remove 模式还会删除 `/*#double*/` 等类型注释，因此必须为 microJS2CS 单独保留带注释的展开源码。

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0 目前对 OnConfig 和 OnIntoLife 返回 UNSUPPORTED_SHARED_BODY。转换器尚未完成；所需后续工作记录在 docs/integrations/microjs2cs-follow-up.md，不简化原始方法。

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

#### 运行原始示例

脚本读取外部本地原始文件，生成完整的17个模型而不执行游戏方法。verify-originals.mjs 检查名称、方法、转义、i18x、过滤器及转换结果。这不是已发布的 µVary API。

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

### 开发

安装 Node.js 22 或更高版本。在仓库中运行：

```sh
npm ci
npm run check
npm test
npm run tasks
```

µGulp 面板提供项目信息和版本历史。NAS 预览和备份需要明确配置目标路径，参见 `docs/backup.md`。预备的库任务在实现之前会明确报错。

### 文档

德文手册源文件位于 `dev/docs/handbook/de-DE.src.docx`。README 源文件位于 `dev/docs/readme/`。`npm run docs` 生成八种语言的仓库 README，以及德英双语的 npm README。
