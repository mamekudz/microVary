import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';
import { Expand } from '../../implementations/javascript/src/core.mjs';

// Repository workflow using the real package core. Original game sources stay external.
export async function GenerateExamples(_oxydRoot) {
  const files = [
    'NGPlayerMarbleActors/NGPlayerMarbleActors.ACT.modeltemplate.json',
    'NGMetalPlatesFloors/NGMetalPlatesFloors.FLR.modeltemplate.json'
  ];
  const output = new URL('../../build/examples/generation/', import.meta.url);
  await mkdir(output, { recursive: true });
  const models = {};
  for (const file of files) {
    const source = await readFile(join(_oxydRoot, 'dev/models/nextgeneration', file), 'utf8');
    Object.assign(models, Expand(source));
  }
  for (const [name, source] of Object.entries(models)) {
    await writeFile(new URL(`${name}.model.js.txt`, output), source, 'utf8');
  }
  return models;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.OXYD_ROOT) throw new Error('Set OXYD_ROOT to the trusted original source tree.');
  const models = await GenerateExamples(process.env.OXYD_ROOT);
  console.log(`Generated ${Object.keys(models).length} original models with gulp-mu-vary.`);
}
