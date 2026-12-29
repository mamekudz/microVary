# Filter the generated original model

First run the [original generation workflow](../generation/README.md). Then run `node examples/build-filter/run.mjs WJS` or `node examples/build-filter/run.mjs UCS`. Output is filtered source text under build/examples/filter-WJS or filter-UCS; it is not an executable game or compiled C#.

Gulp stream: `npx gulp --gulpfile examples/build-filter/gulpfile.mjs BuildWJS`.

The UCS result contains ####C#### prefixes from gulp-mu-build-filter 2.0.8. The required converter handoff is tracked in [microJS2XXL follow-up](../../docs/integrations/microjs2cs-follow-up.md). No synthetic object JSON is generated.
