# Initialization report — 2026-12-21

Created an independent foundation in C:/Projects/microVary. The local Git repository uses main and origin https://github.com/mamekudz/microVary.git. Read-only ls-remote returned no refs. No commit, push, registration or publication was performed.

See reference-analysis.md for actual reference directories, evidence and gaps. The framework remains host/engine independent. A monorepo holds four independent package skeletons, spec/semantics, vector schema and central conformance fixtures, examples, documentation, scripts and CI. README, ROADMAP, common development rules, CLAUDE/AGENTS entry points, CHANGELOG, RELEASES, CONTRIBUTING, SECURITY and license-decision placeholder were created. Local AI guidance/memory is excluded following microGulp's pattern; public development rules are tracked.

The npm name is gulp-mu-vary by explicit user correction; product and CLI remain µVary and muvary. Registry lookup returned E404, without any guarantee of eligibility. .NET, Composer and C++ manifests are provisional; no port or public API is implemented. Unsupported tasks fail explicitly instead of pretending to build. JSON Schema validates vector structure only.

Decisions and limitations are in decisions.md, licensing.md and spec/. Canonical number output, syntax, runtime baselines and full legacy merge/reference behavior remain unresolved. The next development step is a minimal, authorized Oxyd generation fixture traced through the actual resolver, followed by reviewed syntax/semantic vectors before the JavaScript resolver.

Validation results are recorded below after the local checks. CI is prepared, not remotely executed; no browser, .NET, PHP, C++ or game engine validation is claimed.

## Local validation

- `npm ci --ignore-scripts`: passed from lockfile; audit reported zero known vulnerabilities at this run (not a security guarantee).
- `npm test`: four infrastructure tests passed, zero skipped.
- `npm run check`: JSON syntax, vector schema, unique IDs, npm versions and private flags passed.
- `npm run tasks`: all 18 tasks discovered.
- `npx gulp Check UnitTests`: passed after clean dependency installation.
- JavaScript `npm pack --dry-run --json`: README and package.json only; no artifact/publication. This is a package-boundary check, not a usable-library check.
- `git check-ignore`: local agent guidance and memory excluded as intended. No files are staged or committed; `git diff --check` therefore has limited value for this initial untracked tree.

## File inventory

- `.editorconfig`
- `.gitattributes`
- `.github/workflows/ci.yml`
- `.gitignore`
- `AGENTS.md`
- `CHANGELOG.md`
- `CLAUDE.md`
- `CONTRIBUTING.md`
- `docs/ai/HANDOVER.md`
- `docs/ai/README.md`
- `docs/api/README.md`
- `docs/architecture/games.md`
- `docs/architecture/README.md`
- `docs/decisions.md`
- `docs/development.md`
- `docs/INITIALIZATION.md`
- `docs/licensing.md`
- `docs/migration/i18x.md`
- `docs/reference-analysis.md`
- `docs/specification/code-generation.md`
- `docs/specification/variants.md`
- `docs/tutorials/getting-started.md`
- `examples/basic/README.md`
- `examples/basic/resolved-data.json`
- `examples/code-generation/README.md`
- `examples/configuration/README.md`
- `examples/game-objects/README.md`
- `examples/README.md`
- `examples/unity/README.md`
- `examples/unreal/README.md`
- `gulpfile.mjs`
- `i18x/README.md`
- `implementations/cpp/CMakeLists.txt`
- `implementations/cpp/README.md`
- `implementations/csharp/MicroVary.csproj`
- `implementations/csharp/README.md`
- `implementations/javascript/package.json`
- `implementations/javascript/README.md`
- `implementations/php/composer.json`
- `implementations/php/README.md`
- `LICENSE`
- `microgulp.config.json`
- `package-lock.json`
- `package.json`
- `README.md`
- `RELEASES.json`
- `ROADMAP.md`
- `scripts/check.mjs`
- `SECURITY.md`
- `spec/conformance/README.md`
- `spec/conformance/vectors.json`
- `spec/README.md`
- `spec/schemas/vector.schema.json`
- `spec/semantics/README.md`
- `tests/conformance/compare.mjs`
- `tests/fixtures/README.md`
- `tests/infrastructure.test.mjs`
- `tests/integration/README.md`
- `tests/regression/README.md`

## Follow-up correction

Added Info/History and NAS preview/backup tasks (22 tasks, eight groups). Documentation now follows the requested German DOCX/Markdown source convention. Repository README has eight languages, npm README German/English; npm run docs composes both reproducibly. Seven tests passed. Handbook has two visually reviewed pages. NAS copy was not executed and requires local target configuration. Original initialization counts above are historical. See docs/documentation.md and docs/backup.md.
