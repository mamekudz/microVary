// Read-only original class generation. No models or libraries are copied into the package.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse} from 'acorn';
import {LoadOriginalModels} from './oxyd.mjs';
import {GenerateClassSources,ParseLibrarySource} from '../../implementations/javascript/src/class-generator.mjs';
export async function LoadOriginalClassInputs(_root) {
  const {models,sources}=await LoadOriginalModels(_root);
  const original=await readFile(join(_root,'libs/OxydLibs.js'),'utf8');
  const reset=parse(original,{ecmaVersion:2022}).body.find(node=>node.type==='FunctionDeclaration'&&node.id.name==='ResetOxydObject');
  const sentinel=reset.body.body.find(node=>node.type==='ExpressionStatement'&&node.expression.type==='AssignmentExpression'&&node.expression.left.name==='NONEMODEL').expression.right;
  const none=sentinel.properties.find(node=>node.key.name==='None').value;
  sources.None=original.slice(none.start,none.end);
  const names=[...new Set(Object.values(models).flatMap(model=>model.modelInfo.libs??[]))];
  const libraries=Object.fromEntries(names.map(name=>[name,ParseLibrarySource(original,name)]));
  // Original files receive their persistent IDs from the server registry.
  const registry=await readFile(join(_root,'export/db/dev/oxyd_models.sql'),'utf8');
  const modelIds={};for(const match of registry.matchAll(/\((\d+),\d+,\d+,'([^']+)'/g))if(Object.hasOwn(models,match[2]))modelIds[match[2]]=Number(match[1]);
  return {sources,options:{libraries,modelIds,variants:['WJS','W2D'],duplicateKeys:'last'}};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(!process.env.OXYD_ROOT)throw new Error('Set OXYD_ROOT to the trusted original source tree.');
  const {sources,options}=await LoadOriginalClassInputs(process.env.OXYD_ROOT);
  const artifact=GenerateClassSources(sources,options);
  const output=resolve(process.argv[2]??'.local/original-class.mjs');await mkdir(dirname(output),{recursive:true});await writeFile(output,artifact.source);
  await writeFile(output+'.metadata.json',JSON.stringify({requirements:artifact.requirements,staticBindings:artifact.staticBindings,...artifact.metadata},null,2));
  console.log(JSON.stringify({output,models:artifact.plan.order.length,methods:Object.keys(artifact.metadata.signatures).length,callbacks:Object.keys(artifact.metadata.callbacks).length,engineBindings:artifact.requirements,engineClassMembers:artifact.staticBindings},null,2));
}
