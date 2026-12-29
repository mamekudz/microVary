# Original models with gulp-mu-build-filter

The model header supplies named parameter records. i18x expands the dynamic definition after //#TEMPLATE:, including methods. Only then does target filtering select the appropriate source blocks. See the [complete original examples](oxyd-originals.md).

Run the original generation workflow, then `node examples/build-filter/run.mjs WJS` and `node examples/build-filter/run.mjs UCS`. The original MoveRoll method contains an ONLY_ALL_OF:UCS block. WJS excludes its Roll call; UCS preserves it with ####C#### prefixes in gulp-mu-build-filter 2.0.8. The result remains intermediate source text. The filter also strips type metadata in remove mode. Preserve the unfiltered annotated expansion separately for conversion.

For the stream interface run `npx gulp --gulpfile examples/build-filter/gulpfile.mjs BuildWJS`. Returning the stream lets Gulp wait for output. Source files are not changed.

Version boundary: remove mode in 2.0.8 treats ONLY_ALL_OF as any-match for multiple selectors; the original demonstrated block has one selector, UCS. Do not generalize this result to multiple selectors. setupComments and remove mode have different behavior. The filter neither resolves model inheritance nor converts JavaScript to C#.

The current microJS2XXL adapter is incomplete for these original methods and for the ####C#### handoff. Track the work in [the integration backlog](../integrations/microjs2cs-follow-up.md). Do not alter the original methods to conceal the missing converter behavior.
