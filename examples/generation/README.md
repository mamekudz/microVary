# Original Oxyd model generation

The header declares named models and their parameters. The shared dynamic definition follows //#TEMPLATE:. The complete original marble and metal-plate templates are read from the external Oxyd source tree, including every method. No substitute physics, resource IDs, locale maps or Cartesian-product model are introduced.

The complete original files and original i18x implementation remain in the local reference projects. The script reads them and writes 17 complete model sources to build/examples/generation/*.model.js.txt without invoking game methods. It parses the simple headers of these two templates without eval; it is not a general µVary API. verify-originals.mjs additionally checks identifiers, methods, escapes, i18x, filtering and the current converter result.

```powershell
$env:OXYD_ROOT = 'C:/Projects/Oxyd'
$env:I18X_MODULE = 'C:/Projects/i18xe/dev_node_modules/i18xe-sync/lib/i18x.js'
$env:JS2CS_MODULE = 'C:/Projects/microJS2CS/src/index.mjs'
node examples/generation/generate.mjs
node examples/generation/verify-originals.mjs
```

See [the full tutorial](../../docs/tutorials/oxyd-originals.md), [the generator](generate.mjs) and [the verification script](verify-originals.mjs). The .js.txt excerpts are exact original excerpts with indentation normalized, not executable full models. Copyright ©1989–2022 Dongleware Verlags GmbH; author Meinolf Amekudzi as recorded by the original models. Original rights remain unchanged.

The earlier invented marbles.json/floors.json data studies are withdrawn. Generated model files contain JavaScript object source and methods, not strict JSON. Preserve method type annotations and target blocks. The converter follow-up is [tracked separately](../../docs/integrations/microjs2cs-follow-up.md).
