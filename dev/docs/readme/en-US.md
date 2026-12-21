A universal framework for declarative variant management, structured data transformation and platform-independent code generation.

Foundation only: the libraries and variant resolver are not implemented yet. JavaScript/TypeScript, C#, PHP and C++ will share one specification and conformance suite. Games are a reference use case; the core remains engine-independent.

The planned npm package is `gulp-mu-vary`, and the CLI is `muvary`. Nothing is published; licensing is undecided. The core is intended to work in browsers without Gulp or Node.js.

### Development

Install Node.js 22 or later. Run in the repository:

```sh
npm ci
npm run check
npm test
npm run tasks
```

Project information and release history are available in the µGulp dashboard. NAS preview and backup require an explicitly configured target; see `docs/backup.md`. Prepared library tasks fail explicitly until implemented.

### Documentation

The German handbook source is `dev/docs/handbook/de-DE.src.docx`. README sources are in `dev/docs/readme/`. `npm run docs` generates the repository README in eight languages and the npm README in German and English.
