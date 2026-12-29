用于声明式变体管理、结构化数据转换和跨平台代码生成的通用框架。

JavaScript 库已实现：具名模型头部、包含方法的动态定义、Gulp 适配器、CLI 和 TypeScript 声明。核心不依赖引擎，负责生成源码；C#、PHP、C++ 版本及通用参数递归合并仍待实现。

npm 包名为 `gulp-mu-vary`，命令行工具为 `muvary`。采用 MIT 许可证。核心计划支持在浏览器中运行，无需 Gulp 或 Node.js。

### 0.2.0 新增结构化数据

支持嵌套对象、数组、数值、布尔值和 null。`<farben.familien.F1S/>`读取自身数据字段；`<value json/>`序列化完整值并转义字符串。iftype 可判断类型。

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

默认模式仍是 text；json 返回每个模型的 JSON 文本，data 返回原生数据。Render 无需文件或 eval 即可处理单个上下文。严格 JSON 不允许方法或十六进制数值字面量。数值格式包括 decimal、hex、HEX、bin、oct、fixed、scientific，可指定 precision、width、prefix。

[ 迭代语法、通用参数递归合并和可复用编译仍待实现。Oxyd 模型继承现可通过下方组合 API 显式调用。


### 0.2.0 中的 Oxyd 继承

ComposeModels 和 ResolveModelGraph 已实现多重继承和虚基模型。ComposeModelSources 直接在内存中处理完整且已展开的原始源码。红色弹珠继承 NGPlayerMarbleModel 和 OXPlayerColorRedControlModel，两条路径都通向 OXBaseModel。虚模型仍贡献属性、资源和方法。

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

原始顺序通过重复扫描确定。属性采用最后一次完整声明；配置采用输入顺序中的首次声明。方法保留带模型前缀的名称，不会自动调用基类方法。结果包含供宿主使用的表和分派源码。资源加载、具体引擎服务、i18x 和 microJS2XXL 仍是独立阶段。

核心没有运行时依赖；独立的模型源码解析器使用 Acorn。 [完整原始示例和对比](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### 直接在内存中生成弹珠

将原始八个条目作为 JavaScript 对象传入，并将原始 OnConfig 方法作为字符串使用。这是明确标注的节选，不是完整的角色模型。Generate 在内存中生成八个源码字符串，无需 Gulp 或文件访问。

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

对于 Red，`ngPlayerMarble<colorName/>Mass` 变为 ngPlayerMarbleRedMass，摩擦、碰撞阻尼和电荷引用也随之替换。其余七种颜色分别生成对应变体。方法不会执行，也不会转换成函数对象。Expand 同样可以直接处理合并的头部和模板字符串，无需文件。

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

#### 结合 build-filter 与 microJS2XXL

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

2.0.8 的 remove 模式还会删除 `/*#double*/` 等类型注释，因此必须为 microJS2XXL 单独保留带注释的展开源码。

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

#### 运行原始示例

脚本现使用实际的 Expand 函数生成完整的17个模型。OXYD_ROOT 指向本地原始文件，常规包使用不依赖 Oxyd 或 i18x。I18X_MODULE 和 JS2CS_MODULE 仅用于附加验证。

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

### 开发

安装 Node.js 22 或更高版本。在仓库中运行：

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

µGulp 面板提供项目信息和版本历史。NAS 预览和备份需要明确配置目标路径，参见 `docs/backup.md`。预备的库任务在实现之前会明确报错。

### 文档

德文手册源文件位于 `dev/docs/handbook/de-DE.src.docx`。README 源文件位于 `dev/docs/readme/`。`npm run docs` 生成八种语言的仓库 README，以及德英双语的 npm README。

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### 通用类生成

GenerateClassSources 将完整原始源码生成为可导入的 JavaScript 类，包含构造函数、字段、方法、带类型的回调默认实现、模型表、配置及生命周期调用。完整弹珠系列和十个原始库生成包含 None 在内的 77 个模型及 1,342 个方法。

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

artifact.source 的默认导出 CreateModelClass(environment) 返回构造函数，使用 new 创建实例。artifact.requirements 列出引擎符号；artifact.staticBindings 列出应由 environment.classStatics 提供的类成员。引擎字段和方法通过 engine.properties、engine.finalProperties 和 engine.methods 提供。缺少库或绑定时会明确报错。生成阶段不会执行模型代码；只加载可信的生成代码。类型元数据和原始源码保留供 microJS2XXL 使用，但不宣称 C# 转换已完成。

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
