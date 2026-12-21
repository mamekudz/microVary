// Reference reproduction, not the public µVary API. Original models stay external.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve, join } from 'node:path';

export function ExpandTemplate(_source, _translate) {
  const parts = _source.replace(/\r\n/g, '\n').split('//#TEMPLATE:');
  if (parts.length !== 2) throw new Error('Expected one //#TEMPLATE: separator.');
  // These two original headers contain only records of strings/numbers/booleans.
  // Reject other JavaScript through JSON.parse; never evaluate the header or model.
  const header = parts[0].replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g, '$1"$2":').replace(/,\s*([}\]])/g, '$1');
  const models = JSON.parse(header.trim());
  const template = parts[1].split('\n').filter(line => line.trim()).join('\n')
    .replace(/\t/g, '<tab/>').replace(/\n/g, '<newline/>');
  return Object.fromEntries(Object.entries(models).map(([idName, parameters]) => {
    if (!/^[A-Za-z_]\w*$/.test(idName)) throw new Error('Invalid model identifier.');
    const context = { ...parameters, idName, IDNAME: idName.toUpperCase() };
    return [idName, _translate(template, context)];
  }));
}

export async function GenerateExamples(_oxydRoot, _translate) {
  const files = [
    'NGPlayerMarbleActors/NGPlayerMarbleActors.ACT.modeltemplate.json',
    'NGMetalPlatesFloors/NGMetalPlatesFloors.FLR.modeltemplate.json'
  ];
  const output = new URL('../../build/examples/generation/', import.meta.url);
  await mkdir(output, { recursive: true });
  const models = {};
  for (const file of files) {
    const source = await readFile(join(_oxydRoot, 'dev/models/nextgeneration', file), 'utf8');
    Object.assign(models, ExpandTemplate(source, _translate));
  }
  for (const [name, source] of Object.entries(models)) {
    await writeFile(new URL(`${name}.model.js.txt`, output), source + '\n');
  }
  return models;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.OXYD_ROOT || !process.env.I18X_MODULE) {
    throw new Error('Set OXYD_ROOT and I18X_MODULE to the trusted local reference sources.');
  }
  await import(pathToFileURL(resolve(process.env.I18X_MODULE)).href);
  const translate = (text, context) => text.i18xTrans(context, 'en-US');
  if (translate('<colorName ucase/>', { colorName: 'Red' }) !== 'RED') {
    throw new Error('The selected i18x implementation does not support the original ucase syntax.');
  }
  const models = await GenerateExamples(process.env.OXYD_ROOT, translate);
  console.log(`Expanded ${Object.keys(models).length} original models, including all methods.`);
}
