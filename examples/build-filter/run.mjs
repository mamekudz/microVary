import Filter from 'gulp-mu-build-filter';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
const target = process.argv[2] || 'WJS';
if (!['WJS', 'UCS'].includes(target)) throw new Error('Choose WJS or UCS.');
const source = await readFile(new URL('../../build/examples/generation/NGPlayerMarbleRedActor.model.js.txt', import.meta.url), 'utf8');
const output = new URL(`../../build/examples/filter-${target}/`, import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(new URL('NGPlayerMarbleRedActor.filtered.txt', output), Filter({ text: source, mode: 'remove', unityvariants: [target] }));
console.log(`Filtered original model for ${target}; output is source text, not a compiled artifact.`);
