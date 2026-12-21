import { Prepare } from './prepare.mjs';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
function Git(_args, _capture = false) {
  const result = spawnSync('git', _args, { cwd: ROOT, encoding: 'utf8', stdio: _capture ? 'pipe' : 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(_capture ? result.stderr : 'Git failed.');
  return result.stdout?.trim();
}
export function Status() { Git(['status', '--short', '--branch']); Git(['remote', '-v']); }
export function ReleaseMessage(_releases) {
  const release = _releases?.releases?.[0];
  if (!release || !['main', 'minor', 'revision'].every(key => Number.isInteger(release[key]) && release[key] >= 0) || !Array.isArray(release.info)) throw new Error('Invalid RELEASES.json entry.');
  const lines = release.info.map(text => String(text).replace(/<context=[^>]*\/>/g, '').trim()).filter(Boolean);
  if (!lines.length) throw new Error('RELEASES.json must contain release notes.');
  return `chore: µVary ${release.main}.${release.minor}.${release.revision}\n\n` + lines.map(line => '- ' + line).join('\n');
}
export async function CommitPrepared(_message, _prepare, _git) {
  if (typeof _message !== 'string' || !_message.trim()) throw new Error('Missing release message.');
  await _prepare();
  _git(['add', '--all', '--', '.']);
  if (!_git(['diff', '--cached', '--name-only'], true)) throw new Error('No changes to commit.');
  _git(['commit', '-m', _message]);
}
export async function Commit() {
  const message = ReleaseMessage(JSON.parse(readFileSync(new URL('../RELEASES.json', import.meta.url), 'utf8')));
  await CommitPrepared(message, Prepare, Git);
}
export async function Push() {
  const branch = Git(['symbolic-ref', '--short', 'HEAD'], true);
  Git(['rev-parse', '--verify', 'HEAD'], true);
  await Prepare();
  if (Git(['status', '--porcelain'], true)) throw new Error('Commit all intended preparation outputs before pushing.');
  Git(['push', '--set-upstream', 'origin', `HEAD:refs/heads/${branch}`]);
}
export function AssertPublishable(_manifest) {
  if (_manifest.private || !_manifest.license || _manifest.license === 'UNLICENSED' || !_manifest.exports) {
    throw new Error('Publishing is blocked: the library implementation and package release are still pending.<context="task error"/>'.i18xTrans());
  }
}
export async function Npm(_publish = false) {
  const cwd = fileURLToPath(new URL('../implementations/javascript/', import.meta.url));
  if (_publish) AssertPublishable(JSON.parse(readFileSync(new URL('../implementations/javascript/package.json', import.meta.url), 'utf8')));
  await Prepare();
  // Fixed command text only; no user input is interpolated into the shell.
  const command = _publish ? 'npm publish --access public' : 'npm pack --dry-run';
  const result = spawnSync(command, { cwd, shell: true, stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error('npm failed.');
}
