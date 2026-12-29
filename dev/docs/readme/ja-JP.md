宣言的なバリアント管理、構造化データの変換、プラットフォームに依存しないコード生成のための汎用フレームワークです。

JavaScript ライブラリを実装済みです。名前付きモデル、メソッドを含む動的定義、Gulp アダプター、CLI、TypeScript 宣言を提供します。コアはエンジンに依存せずソースを生成します。C#・PHP・C++ 版と汎用的なパラメータの再帰マージは今後の課題です。

npm パッケージ名は `gulp-mu-vary`、CLI は `muvary` です。MIT ライセンスです。コアは Gulp や Node.js を使わずブラウザーで動作する予定です。

### 0.2.0 の新機能 構造化データ

入れ子のオブジェクト、配列、数値、真偽値、nullを扱えます。`<farben.familien.F1S/>`で自身のプロパティを参照し、`<value json/>`で文字列をエスケープして値全体をJSON化します。iftypeで型を判定できます。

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

既定はtextです。jsonはモデルごとのJSON文字列、dataはネイティブデータを返します。Renderはファイルやevalなしで単一コンテキストを処理します。厳密なJSONではメソッドや16進数リテラルを使えません。数値形式はdecimal、hex、HEX、bin、oct、fixed、scientificで、precision、width、prefixを指定できます。

[ 反復構文、汎用的なパラメータの再帰マージ、再利用可能なコンパイルは未実装です。Oxydモデルの継承は、以下の合成APIを明示的に呼び出して利用できます。


### 0.2.0のOxyd継承

ComposeModelsとResolveModelGraphは、多重継承と仮想基底モデルを実装しています。ComposeModelSourcesは、展開済みの完全なオリジナルソースをメモリ内で処理します。赤いビー玉はNGPlayerMarbleModelとOXPlayerColorRedControlModelを継承し、両方の経路がOXBaseModelにつながります。仮想モデルもプロパティ、リソース、メソッドを提供します。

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

元の順序は反復走査で求めます。プロパティは最後の宣言全体、設定は入力順で最初の宣言を採用します。メソッド名はモデル名で修飾され、基底メソッドの自動呼び出しは行いません。結果にはホスト用のテーブルとディスパッチソースが含まれます。リソース読み込み、具体的なエンジンサービス、i18x、microJS2XXLは別の段階です。

コアに実行時依存はありません。独立したモデルソースパーサーはAcornを使用します。 [完全なオリジナル例と比較](https://github.com/mamekudz/microVary/tree/main/examples/inheritance) · [API](https://github.com/mamekudz/microVary/blob/main/spec/inheritance-v1.md).

### メモリ内で直接マーブルを生成

元の8種類の定義をJavaScriptオブジェクトとして渡し、元のOnConfigメソッドを文字列として使います。これは明示された抜粋であり、完全なアクターモデルではありません。GenerateはGulpやファイルアクセスなしで8個のソース文字列を生成します。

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

Redでは`ngPlayerMarble<colorName/>Mass`がngPlayerMarbleRedMassになり、摩擦、衝突減衰、電荷の参照も置換されます。他の7色も同様です。メソッドは実行されず、関数オブジェクトにも変換されません。Expandもヘッダーとテンプレートを結合した文字列を直接処理できます。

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

#### build-filter と microJS2XXL の組み合わせ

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

バージョン2.0.8の remove モードは `/*#double*/` などの型注釈も除去します。microJS2XXL 用には型注釈を含む展開済みソースを別途保持してください。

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

#### 原典での実行

スクリプトは実際の Expand 関数で完全な17モデルを生成します。OXYD_ROOT はローカル原典を指し、通常のパッケージ利用に Oxyd や i18x は不要です。I18X_MODULE と JS2CS_MODULE は追加検証専用です。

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

### 開発

Node.js 22 以降をインストールし、リポジトリ内で実行します。

```sh
npm ci
npm run check
npm test
npm run build
npm run tasks
```

µGulp でプロジェクト情報とバージョン履歴を表示できます。NAS のプレビューとバックアップには保存先の明示的な設定が必要です。`docs/backup.md` を参照してください。準備段階のライブラリタスクは実装されるまで明示的にエラーとなります。

### ドキュメント

ドイツ語マニュアルの原本は `dev/docs/handbook/de-DE.src.docx`、README の原本は `dev/docs/readme/` にあります。`npm run docs` でリポジトリ用の八言語 README と npm 用の独英二言語 README を生成します。

[Package usage: English / Deutsch](https://github.com/mamekudz/microVary/blob/main/implementations/javascript/README.md) · [Template profile](https://github.com/mamekudz/microVary/blob/main/spec/template-v1.md)

### 汎用クラス生成

GenerateClassSourcesは完全なオリジナルソースから、コンストラクター、フィールド、メソッド、型付きコールバックのフォールバック、モデルテーブル、設定、ライフサイクル呼び出しを備えたJavaScriptクラスを生成します。ビー玉ファミリー全体と10個のオリジナルライブラリから、Noneを含む77モデル、1,342メソッドが生成されます。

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

artifact.sourceのデフォルトエクスポートCreateModelClass(environment)はコンストラクターを返し、newでインスタンスを作成します。artifact.requirementsはエンジンのシンボル、artifact.staticBindingsはenvironment.classStaticsに必要なクラスメンバーを示します。エンジンのフィールドとメソッドはengine.properties、engine.finalProperties、engine.methodsから指定します。ライブラリやバインディングが欠けるとエラーになります。生成時にモデルコードは実行しません。信頼できる生成コードだけを読み込んでください。型メタデータと元のソースはmicroJS2XXL用に保持しますが、C#変換の完成は主張しません。

[Original class example](https://github.com/mamekudz/microVary/blob/main/examples/inheritance/README.md) · [API](https://github.com/mamekudz/microVary/blob/main/spec/class-v1.md)
