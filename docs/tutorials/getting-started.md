# Getting started with the foundation

Install Node.js 22+ and Git. From the repository run `npm ci`, `npm run check`, `npm test`, `npm run tasks`. Open gulpfile.mjs in a µGulp-enabled editor to discover tasks. No external-control grant is needed or configured. `npx gulp Check` validates the foundation.

Build/package/release and actual conformance tasks fail explicitly until their prerequisites are implemented. The successful infrastructure tests do not certify any library. No `npm install gulp-mu-vary` installation instruction is available yet.

Future independent builds: JavaScript package scripts; .NET project under implementations/csharp; Composer under implementations/php; CMake under implementations/cpp. Target runtime versions and Unity compatibility remain decisions. Read each implementation README before using its manifest.
