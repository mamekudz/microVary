宣言的なバリアント管理、構造化データの変換、プラットフォームに依存しないコード生成のための汎用フレームワークです。

現在はプロジェクトの基盤のみで、ライブラリとバリアント解決器は未実装です。JavaScript/TypeScript、C#、PHP、C++ で仕様と適合性テストを共有します。ゲームは参照用途であり、コアはエンジンに依存しません。

npm パッケージ名は `gulp-mu-vary`、CLI は `muvary` です。MIT ライセンスです。コアは Gulp や Node.js を使わずブラウザーで動作する予定です。

### 原典の例：モデルのヘッダーと動的定義

ヘッダーで名前付きモデルとパラメーターを定義し、`//#TEMPLATE:` の後に共通の動的定義を置きます。i18x は各モデルに idName と IDNAME を加え、メソッドも含めて展開します。以下は原典の抜粋です。スクリプトは元ファイル全体を処理します。

#### ビー玉：8モデル

表示名は定義側で組み立てます。ヘッダーのフィールドは no、colorName、dscpColorName で、displayName はありません。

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

元の OnConfig メソッド全体と Red の展開結果です。所持品の質量やスパイクの効果も残しています。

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

結果は ngPlayerMarbleRedMass（1000.0、double、gr）、NGPlayerMarbleRedActor_OnConfig、COLOR_RED、NG Red Player Marble、A red player marble. となります。

#### 金属床板

元の9モデルです。この例では displayName がヘッダーに存在します。HalfHorizonal の元の綴りも保持します。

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

Random は tiles_NGMetalPlatesFloors+this.RandomInt(0,7)、Quarter は tiles_NGMetalPlatesFloors+1 になります。乱数を選ぶのは OnIntoLife 実行時です。摩擦、設定、イベントも保持します。

#### i18x と演算子

テンプレート内では `<gt/>=` が >=、`<lt/>=` が <=、`<gt/><gt/>` が >> になります。本物のタグの区切り文字は変更しません。条件付きコードブロック内にも適用されます。

```javascript
// Original template line:
if(_changeType<gt/>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
// After template expansion:
if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)this.SetEffect(OxydObject.NG_EFFECT_LAYDOWN);
```

元の英語ラベルにはコンテキストタグがなく、Oxyd は i18n.GetText も使用します。指定された統合例では英語名にコンテキストだけを追加し、文字タグで次の i18x 翻訳段階まで保持します。モデル別の言語マップは使いません。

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

#### build-filter と microJS2CS の組み合わせ

MoveRoll の型注釈と元の UCS ブロックを保持します。フィルター2.0.8は WJS ではブロックを除去し、UCS では ####C#### 接頭辞付きで残します。この出力はまだコンパイル可能な C# ではありません。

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

バージョン2.0.8の remove モードは `/*#double*/` などの型注釈も除去します。microJS2CS 用には型注釈を含む展開済みソースを別途保持してください。

```javascript
import Filter from 'gulp-mu-build-filter';
import { readFile } from 'node:fs/promises';

const source = await readFile('build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', 'utf8');
const wjs = Filter({text: source, mode: 'remove', unityvariants: ['WJS']});
const ucs = Filter({text: source, mode: 'remove', unityvariants: ['UCS']});
// WJS excludes the UCS-only Roll call.
// UCS includes it with ####C####; downstream adaptation is still required.
```

microJS2CS 0.1.0 は現時点で OnConfig と OnIntoLife を UNSUPPORTED_SHARED_BODY で拒否します。コンバーターは開発中です。必要な対応は docs/integrations/microjs2cs-follow-up.md に記録し、原典を簡略化しません。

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

#### 原典での実行

外部のローカル原典を読み、ゲームメソッドを実行せずに完全な17モデルを生成します。verify-originals.mjs で名前、メソッド、エスケープ、i18x、フィルター、変換結果を検証します。公開 µVary API ではありません。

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

### 開発

Node.js 22 以降をインストールし、リポジトリ内で実行します。

```sh
npm ci
npm run check
npm test
npm run tasks
```

µGulp でプロジェクト情報とバージョン履歴を表示できます。NAS のプレビューとバックアップには保存先の明示的な設定が必要です。`docs/backup.md` を参照してください。準備段階のライブラリタスクは実装されるまで明示的にエラーとなります。

### ドキュメント

ドイツ語マニュアルの原本は `dev/docs/handbook/de-DE.src.docx`、README の原本は `dev/docs/readme/` にあります。`npm run docs` でリポジトリ用の八言語 README と npm 用の独英二言語 README を生成します。
