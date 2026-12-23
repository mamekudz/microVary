import { ValidateHistory } from '../release-tools/check-package.mjs';
import { mkdir, readdir, copyFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
export async function Build() {
  // The repository history is canonical; a standalone npm package uses its bundled copy.
  const history = new URL('../../../RELEASES.json', import.meta.url);
  const workspaceManifest = new URL('../../../package.json', import.meta.url);
  const inWorkspace = existsSync(workspaceManifest) && JSON.parse(await readFile(workspaceManifest, 'utf8')).name === 'microvary-workspace';
  if (inWorkspace) {
    const releases = JSON.parse(await readFile(history, 'utf8'));
    const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
    if (manifest.name !== 'gulp-mu-vary') throw new Error('Unexpected package.');
    ValidateHistory(manifest, releases);
    await copyFile(history, new URL('../RELEASES.json', import.meta.url));
  }
  const source = new URL('../src/', import.meta.url); const output = new URL('../dist/', import.meta.url);
  await mkdir(output, { recursive: true });
  for (const name of await readdir(source)) {
    if (!/\.(mjs|d\.mts)$/.test(name)) continue;
    if (name.endsWith('.mjs')) {
      const checked = spawnSync(process.execPath, ['--check', fileURLToPath(new URL(name, source))], { encoding: 'utf8', windowsHide: true });
      if (checked.status !== 0) throw new Error(checked.stderr || 'Source syntax check failed.');
    }
    await copyFile(new URL(name, source), new URL(name, output));
  }
  const { Expand } = await import('../dist/core.mjs');
  if (Expand('{ Probe:{value:1} }\n//#TEMPLATE:\n<value/>').Probe !== '1') throw new Error('Built module smoke test failed.');
  console.log('Built gulp-mu-vary core, Gulp adapter, CLI and TypeScript declarations.');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await Build();
