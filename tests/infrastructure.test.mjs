import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv/dist/2020.js';
import { readFile } from 'node:fs/promises';
import { Compare } from './conformance/compare.mjs';
import { Check } from '../scripts/check.mjs';
test('foundation checks', Check);
test('comparison ignores object order but rejects array order and missing/null mismatch', () => {
  Compare({ a: 1, b: 2 }, { b: 2, a: 1 });
  assert.throws(() => Compare([1, 2], [2, 1]), /CONFORMANCE_MISMATCH/);
  assert.throws(() => Compare({}, { a: null }), /CONFORMANCE_MISMATCH/);
});
test('vector schema rejects missing oracle and unsupported operation', async () => {
  const schema = JSON.parse(await readFile(new URL('../spec/schemas/vector.schema.json', import.meta.url)));
  const validate = new Ajv().compile(schema);
  assert.equal(validate({ specVersion: '0.1.0-draft.1', vectors: [{ id: 'bad', operation: 'execute', input: {} }] }), false);
});
test('unimplemented language ports cannot report success', async () => {
  const { BuildCSharp } = await import('../gulpfile.mjs');
  await assert.rejects(BuildCSharp(), /NOT_IMPLEMENTED/);
});

test('all dashboard tasks have grouped, translated metadata and a project title', async () => {
  const tasks = await import('../gulpfile.mjs');
  const { SetLid, Translate } = await import('gulp-mu-gulp-api');
  const german = JSON.parse(await readFile(new URL('../i18x/gulp/de-DE.json', import.meta.url)));
  const english = JSON.parse(await readFile(new URL('../i18x/gulp/en-US.json', import.meta.url)));
  assert.equal(tasks.µProjectTitle, 'µVary');
  const functions = Object.values(tasks).filter(value => typeof value === 'function');
  assert.equal(functions.length, 28);
  assert.equal(new Set(functions.map(task => task.µGroup)).size, 8);
  try {
    for (const task of functions) {
      for (const field of ['µGroup', 'µDisplayName', 'µDescription']) {
        const phrase = task[field];
        assert.ok(phrase, `${task.name}.${field}`);
        assert.ok(german[phrase], `Missing German translation: ${phrase}`);
        assert.ok(english[phrase], `Missing English translation: ${phrase}`);
        SetLid('de-DE');
        assert.equal(Translate(phrase, tasks.µI18xContext), Translate(german[phrase], tasks.µI18xContext));
        SetLid('en-US');
        assert.equal(Translate(phrase, tasks.µI18xContext), Translate(english[phrase], tasks.µI18xContext));
      }
    }
    SetLid('de-DE');
    await assert.rejects(tasks.BuildCSharp(), /Dieser Task ist noch nicht implementiert/);
  } finally { SetLid(null); }
});

test('NAS plans reject overlap and preview never deletes destination files', async () => {
  const { CreateBackupPlan } = await import('../scripts/backup.mjs');
  const { mkdtemp, mkdir } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const temp = await mkdtemp(join(tmpdir(), 'microvary-backup-test-'));
  const source = join(temp, 'source');
  await mkdir(source);
  assert.throws(() => CreateBackupPlan(source, source), /BACKUP_OVERLAP/);
  assert.throws(() => CreateBackupPlan(source, join(source, 'nested')), /BACKUP_OVERLAP/);
  assert.throws(() => CreateBackupPlan(source, 'relative'), /BACKUP_TARGET/);
  const plan = CreateBackupPlan(source, join(temp, 'backup'), true);
  assert.ok(plan.args.includes('/L'));
  assert.ok(plan.args.includes('/XJ'));
  assert.ok(!plan.args.includes('/MIR'));
  assert.ok(!plan.args.includes('/PURGE'));
});

test('documentation generation is reproducible and includes the required languages', async () => {
  const { BuildDocs } = await import('../scripts/docs.mjs');
  await BuildDocs();
  const readme = new URL('../README.md', import.meta.url);
  const npmReadme = new URL('../implementations/javascript/README.md', import.meta.url);
  const first = await readFile(readme, 'utf8');
  const npmFirst = await readFile(npmReadme, 'utf8');
  for (const locale of ['de-DE', 'en-US', 'fr-FR', 'es-ES', 'ru-RU', 'ja-JP', 'ko-KR', 'zh-CN']) assert.ok(first.includes(`id="${locale}"`));
  assert.ok(npmFirst.includes('## Deutsch') && npmFirst.includes('## English'));
  assert.ok(npmFirst.indexOf('## English') < npmFirst.indexOf('## Deutsch'));
  assert.ok(npmFirst.includes('[Deutsch](#deutsch)') && npmFirst.includes('[English](#english)'));
  await BuildDocs();
  assert.equal(await readFile(readme, 'utf8'), first);
  assert.equal(await readFile(npmReadme, 'utf8'), npmFirst);
});

test('NAS tasks belong to maintenance and npm package is publishable', async () => {
  const tasks = await import('../gulpfile.mjs');
  assert.equal(tasks.BackupPreview.µGroup, tasks.Versions.µGroup);
  assert.equal(tasks.BackupToNas.µGroup, tasks.Versions.µGroup);
  assert.equal(tasks.GitCommit.µParameters, undefined);
  const { AssertPublishable } = await import('../scripts/git-release.mjs');
  const manifest = JSON.parse(await readFile(new URL('../implementations/javascript/package.json', import.meta.url), 'utf8'));
  assert.doesNotThrow(() => AssertPublishable(manifest));
  assert.equal(manifest.scripts.prepublishOnly, 'npm run check:release');
  assert.throws(() => AssertPublishable({ ...manifest, private: true }));
  assert.throws(() => AssertPublishable({ ...manifest, license: 'UNLICENSED' }));
});

test('npm publication prepares first and never runs after failed checks', async () => {
  const { NpmPrepared } = await import('../scripts/git-release.mjs');
  const manifest = JSON.parse(await readFile(new URL('../implementations/javascript/package.json', import.meta.url), 'utf8'));
  const calls = [];
  await NpmPrepared(true, manifest, async () => { calls.push('prepare'); return {file:'gulp-mu-vary-0.1.0.tgz'}; }, command => calls.push(command));
  assert.deepEqual(calls, ['prepare', 'npm publish "../../build/packages/gulp-mu-vary-0.1.0.tgz" --access public']);
  const blocked = [];
  await assert.rejects(NpmPrepared(true, manifest, async () => { throw new Error('failed checks'); }, command => blocked.push(command)), /failed checks/);
  assert.deepEqual(blocked, []);
  await assert.rejects(NpmPrepared(true, manifest, async () => ({file:'../unsafe.tgz'}), command => blocked.push(command)), /Invalid prepared/);
  assert.deepEqual(blocked, []);
});

test('commit prepares before staging and uses release notes without context markup', async () => {
  const { CommitPrepared, ReleaseMessage } = await import('../scripts/git-release.mjs');
  const message = ReleaseMessage({ releases: [{ main: 1, minor: 2, revision: 3, info: ['New feature<context="release info"/>'] }] });
  assert.equal(message, 'chore: µVary 1.2.3\n\n- New feature');
  const calls = [];
  await CommitPrepared(message, async () => calls.push('prepare'), (args) => { calls.push(args); return 'README.md'; });
  assert.deepEqual(calls, ['prepare', ['add', '--all', '--', '.'], ['diff', '--cached', '--name-only'], ['commit', '-m', message]]);
  const blocked = [];
  await assert.rejects(CommitPrepared(message, async () => { throw new Error('failed checks'); }, args => blocked.push(args)), /failed checks/);
  assert.deepEqual(blocked, []);
  assert.throws(() => ReleaseMessage({ releases: [] }), /Invalid/);
});

test('original MoveRoll filtering exposes type loss and the UCS boundary', async () => {
  const { default: Filter } = await import('gulp-mu-build-filter');
  const source = await readFile(new URL('../examples/generation/marble-MoveRoll.js.txt', import.meta.url), 'utf8');
  const wjs = Filter({ text: source, mode: 'remove', unityvariants: ['WJS'] });
  const ucs = Filter({ text: source, mode: 'remove', unityvariants: ['UCS'] });
  assert.ok(source.includes('/*#double*/'));
  assert.ok(!wjs.includes('/*#double*/'));
  assert.ok(!ucs.includes('/*#double*/'));
  assert.ok(!wjs.includes('this.Roll('));
  assert.ok(ucs.includes('this.Roll('));
  assert.ok(ucs.includes('####C####'));
});
