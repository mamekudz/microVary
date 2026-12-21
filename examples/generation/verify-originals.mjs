import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import Filter from 'gulp-mu-build-filter';
import { GenerateExamples } from './generate.mjs';

// Run only with trusted local original source trees. Never invoke game methods.
for (const name of ['OXYD_ROOT', 'I18X_MODULE', 'JS2CS_MODULE']) {
  if (!process.env[name]) throw new Error(`Set ${name} to the trusted reference source.`);
}
await import(pathToFileURL(resolve(process.env.I18X_MODULE)).href);
const { ConvertMethod } = await import(pathToFileURL(resolve(process.env.JS2CS_MODULE)).href);
const translate = (text, context) => text.i18xTrans(context, 'en-US');
assert.equal(translate('<colorName ucase/>', { colorName: 'Red' }), 'RED');
const models = await GenerateExamples(process.env.OXYD_ROOT, translate);
assert.equal(Object.keys(models).length, 17);
const red = models.NGPlayerMarbleRedActor;
assert.ok(red.includes('ngPlayerMarbleRedMass:{'));
assert.ok(red.includes('this.mass=OxydObject.ngPlayerMarbleRedMass+this.GetTotalInventoryMass();'));
assert.ok(red.includes('this.NGPlayerMarbleRedActor_OnConfig'));
assert.ok(red.includes('OxydColors.COLOR_RED'));
assert.ok(red.includes('if(_changeType>=OxydInventories.CHANGETYPE_REMOVE_AND_PLACE)'));
assert.ok(red.includes('>>OxydLights.LIGHTS_NORTH_SHIFT'));
assert.ok(red.includes('displayName:"NG Red Player Marble"'));
assert.ok(red.includes("shortDscr:'A red player marble.'"));
assert.ok(!red.includes('<colorName'));
assert.ok(models.NGMetalPlatesRandomFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+this.RandomInt(0,7)'));
assert.ok(models.NGMetalPlatesQuarterFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+1'));
assert.ok(models.NGMetalPlatesHalfHorizonalFloor.includes('OxydObject.tiles_NGMetalPlatesFloors+7'));
const phrase = translate('NG <colorName/> Player Marble<lt/>context="Oxyd model display name"/<gt/>', { colorName: 'Red' });
assert.equal(phrase, 'NG Red Player Marble<context="Oxyd model display name"/>');
assert.equal(phrase.i18xRegister().i18xTrans({}, 'en-US'), 'NG Red Player Marble');

function MethodSource(_model, _name) {
  const start = _model.indexOf(_name + ':function(');
  assert.notEqual(start, -1);
  const end = _model.indexOf('\n\t\t\t},', start);
  assert.notEqual(end, -1);
  return _model.slice(start + _name.length + 1, end + '\n\t\t\t}'.length);
}
const onConfig = MethodSource(red, 'OnConfig');
const onIntoLife = MethodSource(models.NGMetalPlatesRandomFloor, 'OnIntoLife');
const moveRoll = MethodSource(red, 'MoveRoll');
const jsFiltered = Filter({ text: moveRoll, mode: 'remove', unityvariants: ['WJS'] });
const csFiltered = Filter({ text: moveRoll, mode: 'remove', unityvariants: ['UCS'] });
assert.ok(moveRoll.includes('/*#double*/'));
assert.ok(!jsFiltered.includes('/*#double*/'));
assert.ok(!csFiltered.includes('/*#double*/'));
assert.ok(!jsFiltered.includes('this.Roll('));
assert.ok(csFiltered.includes('####C####'));
assert.ok(csFiltered.includes('this.Roll('));
const output = new URL('../../build/examples/generation/', import.meta.url);
await writeFile(new URL('MoveRoll.WJS.txt', output), jsFiltered);
await writeFile(new URL('MoveRoll.UCS.txt', output), csFiltered);
// These are function declarations from the explicitly selected trusted original.
// Importing defines them; their game bodies are never called.
const moduleUrl = new URL('original-methods.mjs', output);
await writeFile(moduleUrl, `export const OnConfig = ${onConfig};\nexport const OnIntoLife = ${onIntoLife};\n`);
const methods = await import(moduleUrl.href);
const conversions = {};
for (const name of ['OnConfig', 'OnIntoLife']) {
  try {
    const result = ConvertMethod(name, methods[name]);
    conversions[name] = { status: 'generated-uncompiled', output: result };
  } catch (error) {
    conversions[name] = { status: 'unsupported', code: error.code };
  }
}
const report = { expandedModels: 17, i18x: 'passed', operatorEscapes: 'passed', filter: 'passed', conversions };
await writeFile(new URL('verification.json', output), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
