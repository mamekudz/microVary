# Original Oxyd models with gulp-mu-vary

The model header defines named parameter records. The shared dynamic definition follows //#TEMPLATE:. generate.mjs uses the implemented Expand API to process both complete original templates without executing model code. It writes eight marble and nine metal-plate sources, including methods, under build/examples/generation.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
node examples/generation/generate.mjs
```

The library itself has no dependency on this external source tree. Read [package usage](../../implementations/javascript/README.md) for standalone API, Gulp and CLI use.

For the additional legacy-i18x and unfinished microJS2CS checks:

```powershell
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2CS/src/index.mjs'
node examples/generation/verify-originals.mjs
```

See the [full tutorial](../../docs/tutorials/oxyd-originals.md) and [converter follow-up](../../docs/integrations/microjs2cs-follow-up.md). The .js.txt files are exact original excerpts with normalized indentation. Copyright ©1989–2022 Dongleware Verlags GmbH; author Meinolf Amekudzi according to the original models. Original rights remain unchanged. No game assets are bundled.
