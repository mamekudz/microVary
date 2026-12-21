Generate named model variants from a shared dynamic definition, including method bodies, configuration keys, identifiers and i18x-style conditions. Node.js 20+; MIT. No runtime dependencies.

### Install

```sh
npm install --save-dev gulp-mu-vary
```

[Source repository, complete original examples and development documentation](https://github.com/mamekudz/microVary).

### Gulp

```javascript
import gulp from 'gulp';
import Vary from 'gulp-mu-vary';

export function BuildModels() {
  return gulp.src('models/**/*.modeltemplate.json')
    .pipe(Vary())
    .pipe(gulp.dest('build/models'));
}
```

The header declares model names and parameter records. The shared definition follows `//#TEMPLATE:`. Each input produces one buffered Vinyl file per model, such as `NGPlayerMarbleRedActor.model.js.txt`. Methods and `/*#...*/` type annotations remain intact. The output is source text, not strict JSON. `Vary({format:'esm'})` emits `.mjs` files wrapping each definition with `export default (...)`. The generated code may reference the application's engine globals; µVary neither supplies them nor executes the methods. Streaming Vinyl contents are rejected.

### Core API

```javascript
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { Expand } from 'gulp-mu-vary/core';

const source = await readFile(
  'models/NGPlayerMarbleActors.ACT.modeltemplate.json', 'utf8'
);
const models = Expand(source);
await mkdir('build/models', {recursive:true});
for (const [idName, code] of Object.entries(models)) {
  await writeFile(`build/models/${idName}.model.js.txt`, code, 'utf8');
}
```

The original marble header defines eight named models with `no`, `colorName` and `dscpColorName`. The generator adds `idName` and `IDNAME`. For `NGPlayerMarbleRedActor`, `ngPlayerMarble<colorName/>Mass` becomes `ngPlayerMarbleRedMass`; `this.<idName/>_OnConfig` becomes `this.NGPlayerMarbleRedActor_OnConfig`; `<colorName ucase/>` becomes `RED`. The original method retains its calculation of configuration mass plus inventory mass. See the [complete original examples](https://github.com/mamekudz/microVary/blob/main/docs/tutorials/oxyd-originals.md).

| Export | Result |
| --- | --- |
| `Parse(source, options?)` | `{models, template}` from the original header/definition format |
| `Render(template, context?, options?)` | One expanded source string |
| `Generate(models, template, options?)` | Record mapping model names to complete source strings |
| `Expand(source, options?)` | Parse and generate in one call |
| `ToModule(source)` | ESM wrapper for a trusted generated object expression |
| `VaryError` | Error with stable `code`, and where applicable `modelId`, `parameter`, `offset` |

The `/core` module has no Node.js imports. All functions are synchronous and leave input data unchanged. TypeScript declarations are included; Gulp typings use `@types/node` in the consuming development project.

### Templates and i18x

Supported features: quoted/unquoted header keys, comments, trailing commas, primitive values, nested data, numeric arithmetic, decimal/hex/binary/octal literals and the original numeric `.frac(n)` helper. Dynamic definitions support scalar placeholders, `ucase`, `lcase`, nested `if`/`ifnot`/`ifin`/`ifnotin` blocks, alternatives separated by `|`, numeric comparison suffixes, whitespace blocks and bounded inline arithmetic or `replace(x, 'from', 'to')` expressions.

`<gt/>=` becomes `>=`, `<lt/>` becomes `<` and `<gt/><gt/>` becomes `>>`. Actual template tag delimiters remain markup. Inserted values are not interpreted recursively. UI text stays en-US with context tags; translation catalogs and language selection remain the responsibility of i18x. This template profile is not the complete i18x formatting/translation engine.

```javascript
import { Render } from 'gulp-mu-vary/core';
const phrase = Render(
  'NG <colorName/> Player Marble<lt/>context="Oxyd model display name"/<gt/>',
  {colorName:'Red'}
);
// NG Red Player Marble<context="Oxyd model display name"/>
// Pass this phrase to your i18x registration/extraction and translation stage.
```

### CLI

```sh
npx muvary models/NGPlayerMarbleActors.ACT.modeltemplate.json --out build/models
npx muvary models/NGMetalPlatesFloors.FLR.modeltemplate.json --out build/models --format esm
```

The CLI accepts UTF-8 and BOM-marked UTF-16LE source files. It generates files after successful expansion; it does not evaluate model code.

### Validation and limits

Missing parameters are errors by default; `missing:'empty'` (CLI: `--missing empty`) explicitly requests empty substitution. Duplicate header keys, reserved parameters, unsafe identifiers, mismatched tags, unsupported attributes, accessors and executable header expressions fail with `VaryError`. Header parsing does not use `eval` or `Function`. Model IDs must match `[A-Za-z_$][\w$]*`; `idName` and `IDNAME` are reserved.

Limits can be lowered through options: `maxInput` 8,000,000 characters, `maxOutput` 8,000,000 per model, `maxTotalOutput` 64,000,000, `maxModels` 10,000 and `maxDepth` 64. Limits count JavaScript UTF-16 code units. Generated code is an artifact: only load it when its templates and parameter sources are trusted. Expanding a model does not resolve its inheritance or validate its game-engine references.

### build-filter and microJS2CS

Keep the annotated expansion for microJS2CS. `gulp-mu-build-filter` can select target branches, but version 2.0.8 strips type annotations in `remove` mode and adds `####C####` for UCS code. Its output is not a direct replacement for annotated converter input. The unfinished microJS2CS 0.1.0 rejects the original `OnConfig` and `OnIntoLife` with `UNSUPPORTED_SHARED_BODY`; follow-up work is [tracked in the repository](https://github.com/mamekudz/microVary/blob/main/docs/integrations/microjs2cs-follow-up.md). This package generates method source; it does not claim C# compilation or provide the C#/PHP/C++ ports.
