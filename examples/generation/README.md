# Original Oxyd models with gulp-mu-vary

For direct in-memory use, see [in-memory.mjs](in-memory.mjs): the original eight marble parameter records and the unchanged original OnConfig excerpt are passed to Generate. Expand produces the same results from a combined header/template string. No file operations or external Oxyd source tree are needed for this example. With gulp-mu-vary installed, run `node examples/generation/in-memory.mjs`. It prints the count (8) and the red method source; it does not execute game methods.

The model header defines named parameter records. The shared dynamic definition follows //#TEMPLATE:. generate.mjs uses the implemented Expand API to process both complete original templates without executing model code. It writes eight marble and nine metal-plate sources, including methods, under build/examples/generation.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
node examples/generation/generate.mjs
```

The library itself has no dependency on this external source tree. Read [package usage](../../implementations/javascript/README.md) for standalone API, Gulp and CLI use.

For the additional legacy-i18x and unfinished microJS2XXL checks:

```powershell
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2XXL/src/index.mjs'
node examples/generation/verify-originals.mjs
```

See the [full tutorial](../../docs/tutorials/oxyd-originals.md) and [converter follow-up](../../docs/integrations/microjs2cs-follow-up.md). The .js.txt files are exact original excerpts with normalized indentation. Copyright ©1989–2022 Dongleware Verlags GmbH; author Meinolf Amekudzi according to the original models. Original rights remain unchanged. No game assets are bundled.
