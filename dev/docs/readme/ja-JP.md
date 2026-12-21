宣言的なバリアント管理、構造化データの変換、プラットフォームに依存しないコード生成のための汎用フレームワークです。

現在はプロジェクトの基盤のみで、ライブラリとバリアント解決器は未実装です。JavaScript/TypeScript、C#、PHP、C++ で仕様と適合性テストを共有します。ゲームは参照用途であり、コアはエンジンに依存しません。

予定する npm パッケージ名は `gulp-mu-vary`、CLI は `muvary` です。未公開で、ライセンスも未決定です。コアは Gulp や Node.js を使わずブラウザーで動作する予定です。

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
