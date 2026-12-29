선언적 변형 관리, 구조화된 데이터 변환 및 플랫폼 독립적인 코드 생성을 위한 범용 프레임워크입니다.

JavaScript 라이브러리가 구현되었습니다. 이름 있는 모델, 메서드를 포함한 동적 정의, Gulp 어댑터, CLI 및 TypeScript 선언을 제공합니다. 엔진에 독립적인 코어가 소스를 생성합니다. C#·PHP·C++ 포트와 일반적인 매개변수 재귀 병합는 향후 작업입니다.

npm 패키지는 `gulp-mu-vary`, CLI는 `muvary`입니다. MIT 라이선스를 적용합니다. 코어는 Gulp나 Node.js 없이 브라우저에서 동작하도록 설계할 예정입니다.

### 0.2.0의 새로운 기능 구조화된 데이터

중첩 객체, 배열, 숫자, 불리언 및 null을 유지합니다. `<farben.familien.F1S/>`는 자체 데이터 필드를 읽고 `<value json/>`는 문자열을 이스케이프하여 전체 값을 직렬화합니다. iftype으로 타입을 검사합니다.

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

기본값은 text입니다. json은 모델별 JSON 문자열을, data는 네이티브 데이터를 반환합니다. Render는 파일이나 eval 없이 단일 컨텍스트를 처리합니다. 엄격한 JSON은 메서드와 16진수 리터럴을 허용하지 않습니다. 숫자 형식은 decimal, hex, HEX, bin, oct, fixed, scientific이며 precision, width, prefix를 지정할 수 있습니다.

[Bolo 예제](https://github.com/mamekudz/microVary/tree/main/examples/bolo-cube). 반복 구문, 일반적인 매개변수 재귀 병합 및 재사용 가능한 컴파일은 아직 미구현입니다. Oxyd 모델 상속은 아래의 조합 API를 명시적으로 호출하여 사용할 수 있습니다.


### 0.2.0의 Oxyd 상속

ComposeModels와 ResolveModelGraph는 다중 상속과 가상 기반 모델을 구현합니다. ComposeModelSources는 확장이 끝난 완전한 원본 소스를 메모리에서 처리합니다. 빨간 구슬은 NGPlayerMarbleModel과 OXPlayerColorRedControlModel을 상속하며 두 경로 모두 OXBaseModel로 이어집니다. 가상 모델도 속성, 리소스 및 메서드를 제공합니다.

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

원본 순서는 반복 탐색으로 결정됩니다. 속성은 마지막 선언 전체를, 설정은 입력 순서의 첫 선언을 사용합니다. 메서드는 모델 이름으로 한정되며 기반 메서드를 자동 호출하지 않습니다. 결과에는 호스트용 테이블과 디스패치 소스가 포함됩니다. 리소스 로딩, 구체적인 엔진 서비스, i18x 및 microJS2XXL는 별도 단계입니다.

코어에는 런타임 의존성이 없으며 별도 모델 소스 파서는 Acorn을 사용합니다. [완전한 원본 예제 및 비교](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### 메모리에서 직접 구슬 생성

원본의 여덟 항목을 JavaScript 객체로 전달하고 원본 OnConfig 메서드를 문자열로 사용합니다. 이것은 명시된 발췌이며 완전한 액터 모델이 아닙니다. Generate는 Gulp나 파일 접근 없이 메모리에 소스 문자열 여덟 개를 생성합니다.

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

Red에서는 `ngPlayerMarble<colorName/>Mass`가 ngPlayerMarbleRedMass로 바뀌며 마찰, 충돌 감쇠 및 전하 참조도 바뀝니다. 나머지 일곱 색도 각각 치환됩니다. 메서드를 실행하거나 함수 객체로 변환하지 않습니다. Expand도 헤더와 템플릿을 합친 문자열을 파일 없이 처리합니다.

### 원본 예제: 모델 헤더와 동적 정의

헤더에서 모델 이름과 매개변수를 정의하고 `//#TEMPLATE:` 뒤에 공통 동적 정의를 둡니다. i18x는 모델마다 idName과 IDNAME을 추가하여 메서드까지 확장합니다. 아래는 원본 발췌이며 스크립트는 원본 파일 전체를 처리합니다.

#### 구슬: 모델 8개

표시 이름은 정의에서 조합합니다. 헤더에는 no, colorName, dscpColorName만 있으며 displayName은 없습니다.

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

원본 OnConfig 전체와 Red의 결과입니다. 인벤토리 질량과 스파이크 효과를 유지합니다.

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

결과는 ngPlayerMarbleRedMass(1000.0, double, gr), NGPlayerMarbleRedActor_OnConfig, COLOR_RED, NG Red Player Marble, A red player marble.입니다.

#### 금속 바닥판

원본 모델은 9개입니다. 여기서는 displayName이 헤더에 있습니다. 원본 철자 HalfHorizonal도 유지합니다.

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

Random은 tiles_NGMetalPlatesFloors+this.RandomInt(0,7), Quarter는 tiles_NGMetalPlatesFloors+1을 생성합니다. 난수 선택은 OnIntoLife 실행 시 이루어지며 마찰, 설정, 이벤트도 유지합니다.

#### i18x와 연산자

템플릿에서 `<gt/>=`는 >=, `<lt/>=`는 <=, `<gt/><gt/>`는 >>가 됩니다. 실제 태그 구분자는 그대로 유지합니다. 대상별 코드 주석 블록에도 같은 규칙이 적용됩니다.

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

원본 영어 이름에는 컨텍스트 태그가 없으며 Oxyd는 i18n.GetText도 사용합니다. 요청된 통합은 영어 이름에 컨텍스트만 추가합니다. 문자 태그로 다음 i18x 번역 단계까지 보존하며 모델별 언어 맵은 만들지 않습니다.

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

#### build-filter와 microJS2XXL 조합

MoveRoll의 형식 주석과 원본 UCS 블록을 유지합니다. 필터 2.0.8은 WJS에서 블록을 제거하고 UCS에서는 ####C#### 접두사와 함께 남깁니다. 아직 컴파일 가능한 C#이 아닙니다.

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

2.0.8의 remove 모드는 `/*#double*/` 같은 형식 주석도 제거합니다. microJS2XXL용으로 형식 주석이 있는 확장 소스를 별도로 보존해야 합니다.

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0은 현재 OnConfig와 OnIntoLife를 UNSUPPORTED_SHARED_BODY로 거부합니다. 변환기는 개발 중이며 필요한 후속 작업은 docs/integrations/microjs2cs-follow-up.md에 기록합니다. 원본 메서드는 단순화하지 않습니다.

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

#### 원본 검증 실행

스크립트는 실제 Expand 함수로 완전한 모델 17개를 생성합니다. OXYD_ROOT는 로컬 원본을 가리키며 일반 패키지는 Oxyd나 i18x에 의존하지 않습니다. I18X_MODULE과 JS2CS_MODULE은 추가 검증용입니다.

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

### 개발

Node.js 22 이상을 설치하고 저장소에서 실행하세요.

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

µGulp에서 프로젝트 정보와 버전 기록을 확인할 수 있습니다. NAS 미리 보기와 백업에는 명시적인 대상 경로 설정이 필요합니다. `docs/backup.md`를 참조하세요. 준비 단계의 라이브러리 작업은 구현되기 전까지 명시적으로 실패합니다.

### 문서

독일어 설명서 원본은 `dev/docs/handbook/de-DE.src.docx`에, README 원본은 `dev/docs/readme/`에 있습니다. `npm run docs`는 저장소용 8개 언어 README와 npm용 독일어 및 영어 README를 생성합니다.

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### 일반 클래스 생성

GenerateClassSources는 완전한 원본 소스에서 생성자, 필드, 메서드, 형식이 지정된 콜백 기본 구현, 모델 테이블, 설정 및 생명주기 호출을 갖춘 JavaScript 클래스를 생성합니다. 전체 구슬 계열과 원본 라이브러리 10개로 None을 포함한 모델 77개와 메서드 1,342개가 생성됩니다.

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

artifact.source의 기본 내보내기인 CreateModelClass(environment)는 생성자를 반환하며 new로 인스턴스를 만듭니다. artifact.requirements는 엔진 심볼을, artifact.staticBindings는 environment.classStatics에 필요한 클래스 멤버를 나타냅니다. 엔진 필드와 메서드는 engine.properties, engine.finalProperties 및 engine.methods로 제공합니다. 라이브러리나 바인딩이 없으면 오류가 발생합니다. 생성 중에는 모델 코드를 실행하지 않으며 신뢰할 수 있는 생성 코드만 로드해야 합니다. 형식 메타데이터와 원본 소스는 microJS2XXL를 위해 유지하지만 C# 변환의 완성을 주장하지 않습니다.

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
