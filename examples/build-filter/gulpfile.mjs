import gulp from 'gulp';
import Filter from 'gulp-mu-build-filter';
import { fileURLToPath } from 'node:url';
export function BuildWJS() {
  return gulp.src(fileURLToPath(new URL('../../build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', import.meta.url)))
    .pipe(Filter({ mode: 'remove', unityvariants: ['WJS'] }))
    .pipe(gulp.dest(fileURLToPath(new URL('../../build/examples/gulp-WJS/', import.meta.url))));
}
