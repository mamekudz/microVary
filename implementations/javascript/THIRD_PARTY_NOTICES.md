# Acorn

The separate `gulp-mu-vary/model-source` and `gulp-mu-vary/class-generator` modules use Acorn 8.19.2 to parse JavaScript model source without evaluation. Acorn is maintained by its contributors and distributed under the MIT license. It is installed as a package dependency; its license is supplied in the acorn package.

Project: https://github.com/acornjs/acorn

The `gulp-mu-vary/core` module does not import Acorn, Node.js or Gulp. Source parsing is a separate adapter; model composition operates on portable data descriptors.
