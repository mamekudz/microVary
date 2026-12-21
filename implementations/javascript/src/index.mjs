import { Transform } from 'node:stream';
import { dirname, join } from 'node:path';
import { Expand, ToModule, VaryError } from './core.mjs';
export * from './core.mjs';
export default function Vary(_options = {}) {
  const { format = 'source', ...options } = _options;
  if (!['source', 'esm'].includes(format)) throw new VaryError('INVALID_OPTION', 'format must be source or esm.');
  const paths = new Set();
  return new Transform({
    objectMode: true,
    transform(file, encoding, callback) {
      try {
        if (file.isNull()) { callback(null, file); return; }
        if (!file.isBuffer()) throw new VaryError('UNSUPPORTED_FILE', 'gulp-mu-vary requires buffered Vinyl files.');
        if (file.contents.length > 16_000_000) throw new VaryError('INPUT_LIMIT', 'Input file is too large.');
        const encoding = file.contents[0] === 255 && file.contents[1] === 254 ? 'utf16le' : 'utf8';
        const models = Expand(file.contents.toString(encoding), options);
        const files = Object.entries(models).map(([idName, source]) => {
          const output = file.clone({ contents: false });
          output.path = join(dirname(file.path), idName + (format === 'esm' ? '.mjs' : '.model.js.txt'));
          if (paths.has(output.path)) throw new VaryError('DUPLICATE_OUTPUT', 'Multiple templates produce the same output path.', { path: output.path });
          paths.add(output.path); output.contents = Buffer.from(format === 'esm' ? ToModule(source) : source, 'utf8');
          return output;
        });
        for (const output of files) this.push(output);
        callback();
      } catch (error) { error.fileName = file.path; callback(error); }
    }
  });
}
