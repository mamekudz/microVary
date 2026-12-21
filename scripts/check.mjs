import { readFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv/dist/2020.js';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
async function Read(_path) { return JSON.parse(await readFile(resolve(root, _path), 'utf8')); }
export async function Check() {
  const schema = await Read('spec/schemas/vector.schema.json');
  const vectors = await Read('spec/conformance/vectors.json');
  const validate = new Ajv({ strict: true }).compile(schema);
  if (!validate(vectors)) throw new Error(JSON.stringify(validate.errors));
  if (new Set(vectors.vectors.map(v => v.id)).size !== vectors.vectors.length) throw new Error('Duplicate vector IDs');
  const release = (await Read('RELEASES.json')).releases[0];
  const version = `${release.main}.${release.minor}.${release.revision}`;
  for (const path of ['package.json', 'implementations/javascript/package.json']) {
    const pkg = await Read(path);
    if (pkg.version !== version) throw new Error(`Version mismatch: ${path}`);
    if (path === 'package.json' && pkg.private !== true) throw new Error('The workspace package must remain private.');
    if (path === 'implementations/javascript/package.json' && (pkg.name !== 'gulp-mu-vary' || pkg.private === true || pkg.license !== 'MIT')) throw new Error('Invalid npm package metadata.');
  }
  async function Walk(_directory) {
    for (const entry of await readdir(_directory, { withFileTypes: true })) {
      if (['.git', 'node_modules', '.microgulp'].includes(entry.name)) continue;
      const path = resolve(_directory, entry.name);
      if (entry.isDirectory()) await Walk(path);
      else if (entry.name.endsWith('.json')) JSON.parse(await readFile(path, 'utf8'));
    }
  }
  await Walk(root);
  console.log('Foundation JSON, vector schema, IDs and npm version/publication guards passed.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await Check();
