import { mkdtemp, copyFile, writeFile, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
export async function VerifyPackage(_archive) {
  const directory = await mkdtemp(join(tmpdir(), 'gulp-mu-vary-package-'));
  await copyFile(_archive, join(directory, 'package.tgz'));
  await writeFile(join(directory, 'package.json'), '{"name":"mu-vary-install-check","private":true,"type":"module"}\n');
  const install = spawnSync('npm install --ignore-scripts --no-audit --no-fund ./package.tgz', {cwd:directory,shell:true,encoding:'utf8',windowsHide:true});
  if (install.error) throw install.error;
  if (install.status !== 0) throw new Error(install.stderr || install.stdout);
  const header = await readFile(new URL('../examples/generation/marbles-header.js.txt', import.meta.url), 'utf8');
  const method = await readFile(new URL('../examples/generation/marble-OnConfig.js.txt', import.meta.url), 'utf8');
  await writeFile(join(directory, 'marbles.modeltemplate.json'), header+'\n//#TEMPLATE:\n'+method);
  await writeFile(join(directory, 'verify.mjs'), `
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import Vary, { Expand } from 'gulp-mu-vary';
import { Render } from 'gulp-mu-vary/core';
import { Readable } from 'node:stream';
import Vinyl from ${JSON.stringify(import.meta.resolve('vinyl'))};
const source = await readFile('marbles.modeltemplate.json','utf8');
const models = Expand(source);
assert.equal(Object.keys(models).length,8);
assert.ok(models.NGPlayerMarbleRedActor.includes('ngPlayerMarbleRedMass+this.GetTotalInventoryMass()'));
assert.equal(Render('<color ucase/>',{color:'Red'}),'RED');
assert.equal(typeof Vary,'function');
const files = [];
for await (const file of Readable.from([new Vinyl({cwd:process.cwd(),base:process.cwd(),path:process.cwd()+'/marbles.modeltemplate.json',contents:Buffer.from(source)})]).pipe(Vary())) files.push(file);
assert.equal(files.length,8);
assert.ok(files.some(file => file.basename==='NGPlayerMarbleRedActor.model.js.txt' && file.contents.toString()===models.NGPlayerMarbleRedActor));
console.log('Installed package imports and original expansion passed.');
`);
  const smoke = spawnSync(process.execPath,['verify.mjs'],{cwd:directory,encoding:'utf8',windowsHide:true});
  if(smoke.status!==0) throw new Error(smoke.stderr || smoke.stdout);
  const cli = spawnSync(process.execPath,['node_modules/gulp-mu-vary/dist/cli.mjs','marbles.modeltemplate.json','--out','generated'],{cwd:directory,encoding:'utf8',windowsHide:true});
  if(cli.status!==0) throw new Error(cli.stderr || cli.stdout);
  if((await readdir(join(directory,'generated'))).length!==8) throw new Error('Installed CLI output count mismatch.');
  console.log('Fresh npm installation, package exports and installed CLI passed.');
  return directory;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(!process.argv[2]) throw new Error('Provide the prepared archive path.');
  await VerifyPackage(resolve(process.argv[2]));
}
