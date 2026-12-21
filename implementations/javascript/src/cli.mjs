#!/usr/bin/env node
import { readFile, mkdir, writeFile, lstat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { Expand, ToModule } from './core.mjs';
try {
  const args = process.argv.slice(2);
  if (args.includes('--help') || !args.length) {
    console.log('Usage: muvary <template-file> --out <directory> [--format source|text|esm|json] [--missing error|empty]');
  } else {
    const input = args.shift(); let out; const options = {}; let format = 'source';
    while (args.length) {
      const flag = args.shift(); const value = args.shift();
      if (!value) throw new Error(`Missing value for ${flag}.`);
      if (flag === '--out') out = value;
      else if (flag === '--format') format = value;
      else if (flag === '--missing') options.missing = value;
      else throw new Error(`Unknown option: ${flag}.`);
    }
    if (!out || !['source', 'text', 'esm', 'json'].includes(format)) throw new Error('Provide --out and a valid format.');
    const bytes = await readFile(resolve(input));
    if (bytes.length > 16_000_000) throw new Error('Input file is too large.');
    const encoding = bytes[0] === 255 && bytes[1] === 254 ? 'utf16le' : 'utf8';
    const models = Expand(bytes.toString(encoding), { ...options, format: format === 'json' ? 'json' : 'text' }); const directory = resolve(out);
    await mkdir(directory, { recursive: true });
    const outputs = [];
    for (const [name, source] of Object.entries(models)) {
      const path = join(directory, name + (format === 'esm' ? '.mjs' : format === 'json' ? '.json' : '.model.js.txt'));
      const stat = await lstat(path).catch(error => { if (error.code !== 'ENOENT') throw error; return null; });
      if (stat && (!stat.isFile() || stat.isSymbolicLink())) throw new Error(`Output must be a regular file: ${path}`);
      outputs.push([path, format === 'esm' ? ToModule(source) : source]);
    }
    for (const [path, source] of outputs) await writeFile(path, source, 'utf8');
    console.log(`Generated ${outputs.length} models in ${directory}.`);
  }
} catch (error) {
  console.error(`${error.code || 'MUVARY_ERROR'}: ${error.message}${error.modelId ? ` (${error.modelId})` : ''}`);
  process.exitCode = 1;
}
