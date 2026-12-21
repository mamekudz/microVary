선언적 변형 관리, 구조화된 데이터 변환 및 플랫폼 독립적인 코드 생성을 위한 범용 프레임워크입니다.

현재 프로젝트 기반만 준비되었으며 라이브러리와 변형 해석기는 아직 구현되지 않았습니다. JavaScript/TypeScript, C#, PHP, C++는 공통 명세와 적합성 테스트를 사용하게 됩니다. 게임은 참조 사례이며 코어는 엔진에 의존하지 않습니다.

npm 패키지는 `gulp-mu-vary`, CLI는 `muvary`입니다. MIT 라이선스를 적용합니다. 코어는 Gulp나 Node.js 없이 브라우저에서 동작하도록 설계할 예정입니다.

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

#### build-filter와 microJS2CS 조합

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

2.0.8의 remove 모드는 `/*#double*/` 같은 형식 주석도 제거합니다. microJS2CS용으로 형식 주석이 있는 확장 소스를 별도로 보존해야 합니다.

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

#### 원본 검증 실행

외부 로컬 원본을 읽어 게임 메서드를 실행하지 않고 완전한 모델 17개를 생성합니다. verify-originals.mjs는 이름, 메서드, 이스케이프, i18x, 필터와 변환 결과를 검증합니다. 공개 µVary API가 아닙니다.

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

### 개발

Node.js 22 이상을 설치하고 저장소에서 실행하세요.

```sh
npm ci
npm run check
npm test
npm run tasks
```

µGulp에서 프로젝트 정보와 버전 기록을 확인할 수 있습니다. NAS 미리 보기와 백업에는 명시적인 대상 경로 설정이 필요합니다. `docs/backup.md`를 참조하세요. 준비 단계의 라이브러리 작업은 구현되기 전까지 명시적으로 실패합니다.

### 문서

독일어 설명서 원본은 `dev/docs/handbook/de-DE.src.docx`에, README 원본은 `dev/docs/readme/`에 있습니다. `npm run docs`는 저장소용 8개 언어 README와 npm용 독일어 및 영어 README를 생성합니다.
