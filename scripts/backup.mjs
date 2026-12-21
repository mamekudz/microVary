import { existsSync, realpathSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
function Contains(_parent, _child) {
  const relative = path.relative(_parent, _child);
  return !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith('..' + path.sep);
}
export function CreateBackupPlan(_source, _target, _preview = true) {
  if (!_target || !path.isAbsolute(_target) || path.resolve(_target) === path.parse(_target).root) throw new Error('BACKUP_TARGET: choose a dedicated absolute folder.');
  const source = realpathSync(_source);
  const destination = existsSync(_target) ? realpathSync(_target) : path.join(realpathSync(path.dirname(_target)), path.basename(_target));
  if (Contains(source, destination) || Contains(destination, source)) throw new Error('BACKUP_OVERLAP');
  const excluded = ['node_modules', '.microgulp', 'build', 'dist', 'temp', 'coverage'];
  return { destination, args: [source, destination, '/E', '/XJ', '/R:2', '/W:1', '/NP', '/XD', ...excluded.map(name => path.join(source, name)), ...(_preview ? ['/L'] : [])] };
}
export function BackupNas(_preview = false) {
  if (process.platform !== 'win32') throw new Error('NAS backup requires Windows Robocopy.<context="task error"/>'.i18xTrans());
  const configPath = path.join(ROOT, '.local', 'backup.json');
  const config = existsSync(configPath) ? JSON.parse(readFileSync(configPath, 'utf8')) : {};
  const target = process.env.MU_NAS_BACKUP || config.target;
  if (!target) throw new Error('Set MU_NAS_BACKUP or configure .local/backup.json with a dedicated target folder.<context="task error"/>'.i18xTrans());
  const plan = CreateBackupPlan(ROOT, target, _preview);
  console.log('NAS target: <target/><context="task log"/>'.i18xTrans({ target: plan.destination }));
  if (!_preview) mkdirSync(plan.destination, { recursive: true });
  const result = spawnSync('robocopy.exe', plan.args, { stdio: 'inherit', windowsHide: true });
  if (result.error) throw result.error;
  if (result.status === null || result.status >= 8) throw new Error('Robocopy failed with exit code <code/>.<context="task error"/>'.i18xTrans({ code: result.status }));
}
