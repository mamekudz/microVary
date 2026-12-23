import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdirSync, existsSync, writeFileSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CheckArchive } from '../implementations/javascript/release-tools/check-package.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUTPUT = join(ROOT, 'build', 'packages');
function Run(_command, _options = {}) {
  const result = spawnSync(_command, { cwd: ROOT, shell: true, encoding: 'utf8', windowsHide: true, ..._options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'Preparation failed');
  return result.stdout;
}
export function Fingerprint(_root = ROOT) {
  const hash = createHash('sha256');
  function Walk(_path, _relative = '') {
    for (const entry of readdirSync(_path, { withFileTypes: true }).sort((a,b) => a.name < b.name ? -1 : 1)) {
      if (['.git','.local','.microgulp','node_modules','build','dist'].includes(entry.name)) continue;
      const relative = _relative + '/' + entry.name;
      if (entry.isSymbolicLink()) throw new Error('Unsupported source symlink: ' + relative);
      if (entry.isDirectory()) Walk(join(_path,entry.name),relative);
      else hash.update(relative).update('\0').update(readFileSync(join(_path,entry.name))).update('\0');
    }
  }
  Walk(_root); return hash.digest('hex');
}
export async function Prepare() {
  mkdirSync(OUTPUT, { recursive: true });
  const lock = join(OUTPUT, 'prepare.lock');
  writeFileSync(lock, '', { flag: 'wx' });
  try {
    const stamp = join(OUTPUT, 'verified.json');
    const source = Fingerprint();
    if (existsSync(stamp)) {
      const previous = JSON.parse(readFileSync(stamp, 'utf8'));
      if (previous.source === source && existsSync(join(OUTPUT, previous.file)) && createHash('sha256').update(readFileSync(join(OUTPUT, previous.file))).digest('hex') === previous.artifact) {
        CheckArchive(join(OUTPUT, previous.file), join(ROOT, 'implementations/javascript'));
        return previous;
      }
    }
    await (await import('./docs.mjs')).BuildDocs();
    await (await import('./check.mjs')).Check();
    const manifest = JSON.parse(readFileSync(join(ROOT, 'implementations/javascript/package.json'), 'utf8'));
    // Build the runtime before tests and the script-free JSON packaging step.
    if (manifest.exports) Run('npm run build', { cwd: join(ROOT, 'implementations/javascript'), stdio: 'inherit' });
    Run('npm test', { stdio: 'inherit' });
    const beforePack = Fingerprint();
    // Build was completed above. Suppress lifecycle scripts here so their log
    // output cannot corrupt npm's JSON report or rebuild after validation.
    const report = JSON.parse(Run('npm pack --ignore-scripts --json --pack-destination ../../build/packages', { cwd: join(ROOT, 'implementations/javascript') }))[0];
    CheckArchive(join(OUTPUT, report.filename), join(ROOT, 'implementations/javascript'));
    if (!report.files.some(file => file.path === 'README.md') || report.files.some(file => file.path.startsWith('.local/') || file.path === 'AGENTS.md')) throw new Error('Invalid package contents');
    if (manifest.exports && ['dist/core.mjs', 'dist/data.mjs', 'dist/structured.mjs', 'dist/inheritance.mjs', 'dist/class-generator.mjs', 'dist/class-source.mjs', 'dist/class-generator.d.mts', 'dist/inheritance.d.mts', 'dist/model-source.mjs', 'dist/model-source.d.mts', 'THIRD_PARTY_NOTICES.md', 'dist/index.mjs', 'dist/cli.mjs', 'dist/core.d.mts', 'dist/index.d.mts', 'LICENSE'].some(path => !report.files.some(file => file.path === path))) throw new Error('Runtime package is missing required files.');
    if (manifest.exports) await (await import('./verify-npm.mjs')).VerifyPackage(join(OUTPUT, report.filename));
    if (beforePack !== Fingerprint()) throw new Error('Sources changed during packaging; retry preparation.');
    const verified = { source: beforePack, file: report.filename, artifact: createHash('sha256').update(readFileSync(join(OUTPUT, report.filename))).digest('hex'), foundationOnly: !manifest.exports };
    writeFileSync(stamp, JSON.stringify(verified, null, 2));
    return verified;
  } finally { unlinkSync(lock); }
}
