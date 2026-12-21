import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { InstallStringExtensions } from 'gulp-mu-gulp-api';
InstallStringExtensions();
export const µProjectTitle = 'µVary';
export const µGroups = { collapsed: 'all' };
export const µI18xContext = {
  project: 'µVary',
  get version() { const release = JSON.parse(readFileSync(new URL('./RELEASES.json', import.meta.url), 'utf8')).releases[0]; return `${release.main}.${release.minor}.${release.revision}`; },
  get packageName() { return JSON.parse(readFileSync(new URL('./implementations/javascript/package.json', import.meta.url), 'utf8')).name; },
  get branch() { return spawnSync('git', ['branch', '--show-current'], { cwd: new URL('.', import.meta.url), encoding: 'utf8', windowsHide: true }).stdout?.trim() || 'HEAD'; }
};
export async function Check() { await (await import('./scripts/check.mjs')).Check(); }
export async function UnitTests() {
  const { spawn } = await import('node:child_process');
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--test', 'tests/infrastructure.test.mjs', 'implementations/javascript/test/runtime.test.mjs', 'implementations/javascript/test/structured.test.mjs', 'implementations/javascript/test/inheritance.test.mjs implementations/javascript/test/class-generator.test.mjs'], { stdio: 'inherit', windowsHide: true });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error('Tests failed with exit code <code/>.<context="task error"/>'.i18xTrans({ code }))));
  });
}
async function _Pending(_area) { throw new Error('NOT_IMPLEMENTED: ' + 'This task is not implemented yet. See ROADMAP.md.<context="task error"/>'.i18xTrans()); }
export async function Build() { await BuildJavaScript(); }
export async function BuildJavaScript() { await (await import('./implementations/javascript/scripts/build.mjs')).Build(); }
export async function BuildCSharp() { await _Pending('C#'); }
export async function BuildPhp() { await _Pending('PHP'); }
export async function BuildCpp() { await _Pending('C++'); }
export async function Conformance() { await _Pending('real conformance adapters'); }
export async function Regression() { await UnitTests(); }
export async function CompareLanguages() { await _Pending('cross-language results'); }
export async function Lint() { await _Pending('reviewed lint configuration'); }
export async function Format() { await _Pending('reviewed formatter'); }
export async function ValidateSchemas() { await Check(); }
export async function Documentation() { await (await import('./scripts/docs.mjs')).BuildDocs(); }
export async function Package() { return (await import('./scripts/prepare.mjs')).Prepare(); }
export async function PrepareRelease() { return (await import('./scripts/prepare.mjs')).Prepare(); }
export async function Versions() { await Check(); }
export async function Clean() { await _Pending('generated output inventory; nothing is deleted'); }

const GROUP_0 = "Quality checks<context=\"µGroup\"/>".i18xRegister();
const GROUP_1 = "Tests<context=\"µGroup\"/>".i18xRegister();
const GROUP_2 = "Build<context=\"µGroup\"/>".i18xRegister();
const GROUP_3 = "Documentation<context=\"µGroup\"/>".i18xRegister();
const GROUP_4 = "Packages and releases<context=\"µGroup\"/>".i18xRegister();
const GROUP_5 = "Maintenance<context=\"µGroup\"/>".i18xRegister();

Check.µGroup = GROUP_0;
Check.µDisplayName = "Check project foundation<context=\"µDisplayName\"/>".i18xRegister();
Check.µDescription = "Validate JSON, test vectors, package versions and publication guards.<context=\"µDescription\"/>".i18xRegister();

ValidateSchemas.µGroup = GROUP_0;
ValidateSchemas.µDisplayName = "Validate schemas<context=\"µDisplayName\"/>".i18xRegister();
ValidateSchemas.µDescription = "Validate the conformance vector schema and foundation data.<context=\"µDescription\"/>".i18xRegister();

Lint.µGroup = GROUP_0;
Lint.µDisplayName = "Lint sources (planned)<context=\"µDisplayName\"/>".i18xRegister();
Lint.µDescription = "Lint configuration is pending.<context=\"µDescription\"/>".i18xRegister();

Format.µGroup = GROUP_0;
Format.µDisplayName = "Format sources (planned)<context=\"µDisplayName\"/>".i18xRegister();
Format.µDescription = "Formatter configuration is pending.<context=\"µDescription\"/>".i18xRegister();

UnitTests.µGroup = GROUP_1;
UnitTests.µDisplayName = "Run library and infrastructure tests<context=\"µDisplayName\"/>".i18xRegister();
UnitTests.µDescription = "Test template expansion, Gulp, CLI, package preparation and project checks.<context=\"µDescription\"/>".i18xRegister();

Conformance.µGroup = GROUP_1;
Conformance.µDisplayName = "Run conformance tests (planned)<context=\"µDisplayName\"/>".i18xRegister();
Conformance.µDescription = "Implementation adapters are pending; no language conformance is claimed.<context=\"µDescription\"/>".i18xRegister();

Regression.µGroup = GROUP_1;
Regression.µDisplayName = "Run regression tests<context=\"µDisplayName\"/>".i18xRegister();
Regression.µDescription = "Check original template excerpts and runtime error handling.<context=\"µDescription\"/>".i18xRegister();

CompareLanguages.µGroup = GROUP_1;
CompareLanguages.µDisplayName = "Compare language implementations (planned)<context=\"µDisplayName\"/>".i18xRegister();
CompareLanguages.µDescription = "Cross-language result comparison requires implemented adapters.<context=\"µDescription\"/>".i18xRegister();

Build.µGroup = GROUP_2;
Build.µDisplayName = "Build <packageName/> V<version/><context=\"µDisplayName\"/>".i18xRegister();
Build.µDescription = "Build the JavaScript library, Gulp adapter, CLI and TypeScript declarations.<context=\"µDescription\"/>".i18xRegister();

BuildJavaScript.µGroup = GROUP_2;
BuildJavaScript.µDisplayName = "Build JavaScript / TypeScript V<version/><context=\"µDisplayName\"/>".i18xRegister();
BuildJavaScript.µDescription = "Build the JavaScript package, declarations and CLI.<context=\"µDescription\"/>".i18xRegister();

BuildCSharp.µGroup = GROUP_2;
BuildCSharp.µDisplayName = "Build C# (planned)<context=\"µDisplayName\"/>".i18xRegister();
BuildCSharp.µDescription = "The .NET library and Unity compatibility review are pending.<context=\"µDescription\"/>".i18xRegister();

BuildPhp.µGroup = GROUP_2;
BuildPhp.µDisplayName = "Build PHP (planned)<context=\"µDisplayName\"/>".i18xRegister();
BuildPhp.µDescription = "The PHP library and Composer package are pending.<context=\"µDescription\"/>".i18xRegister();

BuildCpp.µGroup = GROUP_2;
BuildCpp.µDisplayName = "Build C++ (planned)<context=\"µDisplayName\"/>".i18xRegister();
BuildCpp.µDescription = "The native library and CMake build targets are pending.<context=\"µDescription\"/>".i18xRegister();

Documentation.µGroup = GROUP_3;
Documentation.µDisplayName = "Generate documentation (planned)<context=\"µDisplayName\"/>".i18xRegister();
Documentation.µDescription = "The generator is pending. Edit the Markdown sources directly.<context=\"µDescription\"/>".i18xRegister();

Package.µGroup = GROUP_4;
Package.µDisplayName = "Create packages (planned)<context=\"µDisplayName\"/>".i18xRegister();
Package.µDescription = "Build, test and create the npm package archive.<context=\"µDescription\"/>".i18xRegister();

PrepareRelease.µGroup = GROUP_4;
PrepareRelease.µDisplayName = "Prepare release V<version/><context=\"µDisplayName\"/>".i18xRegister();
PrepareRelease.µDescription = "Build, test and package the npm release without publishing.<context=\"µDescription\"/>".i18xRegister();

Versions.µGroup = GROUP_5;
Versions.µDisplayName = "Check versions<context=\"µDisplayName\"/>".i18xRegister();
Versions.µDescription = "Check package versions against RELEASES.json and validate foundation data.<context=\"µDescription\"/>".i18xRegister();

Clean.µGroup = GROUP_5;
Clean.µDisplayName = "Clean generated files (planned)<context=\"µDisplayName\"/>".i18xRegister();
Clean.µDescription = "No cleanup targets are approved yet; no files will be deleted.<context=\"µDescription\"/>".i18xRegister();


export async function Info() {
  console.log('µVary — Define once. Generate everywhere.');
  console.log('Foundation only; libraries are not implemented yet.<context="task log"/>'.i18xTrans());
}
export async function History() {
  const { readFile } = await import('node:fs/promises');
  const { LogAccordion } = await import('gulp-mu-gulp-api');
  const { releases } = JSON.parse(await readFile(new URL('./RELEASES.json', import.meta.url), 'utf8'));
  LogAccordion({ title: 'Release history<context="µDisplayName"/>'.i18xTrans(), items: releases.map((release, index) => ({
    summary: `${release.main}.${release.minor}.${release.revision} · ${release.date}`,
    open: index === 0, lines: release.info.map(text => text.i18xTrans())
  })) });
}
export async function BackupPreview() { (await import('./scripts/backup.mjs')).BackupNas(true); }
export async function BackupToNas() { (await import('./scripts/backup.mjs')).BackupNas(false); }
Info.µGroup = "Info<context=\"µGroup\"/>".i18xRegister();
Info.µDisplayName = "Project information<context=\"µDisplayName\"/>".i18xRegister();
Info.µDescription = "Show the project purpose and development status.<context=\"µDescription\"/>".i18xRegister();
History.µGroup = "Info<context=\"µGroup\"/>".i18xRegister();
History.µDisplayName = "Release history<context=\"µDisplayName\"/>".i18xRegister();
History.µDescription = "Show versioned release notes from RELEASES.json.<context=\"µDescription\"/>".i18xRegister();
BackupPreview.µGroup = GROUP_5;
BackupPreview.µDisplayName = "Preview NAS backup<context=\"µDisplayName\"/>".i18xRegister();
BackupPreview.µDescription = "Preview the copy to the configured NAS without writing files.<context=\"µDescription\"/>".i18xRegister();
BackupToNas.µGroup = GROUP_5;
BackupToNas.µDisplayName = "Back up to NAS<context=\"µDisplayName\"/>".i18xRegister();
BackupToNas.µDescription = "Copy project sources and private project memory to the configured NAS.<context=\"µDescription\"/>".i18xRegister();
Documentation.µGroup = "Documentation<context=\"µGroup\"/>".i18xRegister();
Documentation.µDisplayName = "Generate documentation<context=\"µDisplayName\"/>".i18xRegister();
Documentation.µDescription = "Generate the repository README in eight languages and the npm README in German and English.<context=\"µDescription\"/>".i18xRegister();

export async function GitStatus() { (await import('./scripts/git-release.mjs')).Status(); }
export async function GitCommit() { return (await import('./scripts/git-release.mjs')).Commit(); }
export async function GitPush() { return (await import('./scripts/git-release.mjs')).Push(); }
export async function GitCommitPush() { await GitCommit(); await GitPush(); }
export async function NpmPreview() { return (await import('./scripts/git-release.mjs')).Npm(false); }
export async function NpmPublish() { return (await import('./scripts/git-release.mjs')).Npm(true); }
GitStatus.µGroup = "Git<context=\"µGroup\"/>".i18xRegister();
GitStatus.µDisplayName = "Show Git status<context=\"µDisplayName\"/>".i18xRegister();
GitStatus.µDescription = "Show changed files and remotes.<context=\"µDescription\"/>".i18xRegister();
GitCommit.µGroup = "Git<context=\"µGroup\"/>".i18xRegister();
GitCommit.µDisplayName = "Commit staged changes<context=\"µDisplayName\"/>".i18xRegister();
GitCommit.µDescription = "Commit only staged files using the entered message.<context=\"µDescription\"/>".i18xRegister();
GitPush.µGroup = "Git<context=\"µGroup\"/>".i18xRegister();
GitPush.µDisplayName = "Push commits<context=\"µDisplayName\"/>".i18xRegister();
GitPush.µDescription = "Push the current branch to origin without force.<context=\"µDescription\"/>".i18xRegister();
GitCommitPush.µGroup = "Git<context=\"µGroup\"/>".i18xRegister();
GitCommitPush.µDisplayName = "Commit and push<context=\"µDisplayName\"/>".i18xRegister();
GitCommitPush.µDescription = "Commit staged files, then push after a successful commit.<context=\"µDescription\"/>".i18xRegister();
NpmPreview.µGroup = "Packages and releases<context=\"µGroup\"/>".i18xRegister();
NpmPreview.µDisplayName = "Preview npm package<context=\"µDisplayName\"/>".i18xRegister();
NpmPreview.µDescription = "Inspect the npm package contents without publishing.<context=\"µDescription\"/>".i18xRegister();
NpmPublish.µGroup = "Packages and releases<context=\"µGroup\"/>".i18xRegister();
NpmPublish.µDisplayName = "Publish npm package<context=\"µDisplayName\"/>".i18xRegister();
NpmPublish.µDescription = "Build, test and publish the verified gulp-mu-vary archive.<context=\"µDescription\"/>".i18xRegister();

Package.µDisplayName = "Build and verify <packageName/> V<version/><context=\"µDisplayName\"/>".i18xRegister();
GitCommit.µDisplayName = "Commit V<version/> on <branch/><context=\"µDisplayName\"/>".i18xRegister();
GitPush.µDisplayName = "Push V<version/> on <branch/><context=\"µDisplayName\"/>".i18xRegister();
GitCommitPush.µDisplayName = "Commit and push V<version/> on <branch/><context=\"µDisplayName\"/>".i18xRegister();
NpmPreview.µDisplayName = "Inspect <packageName/> V<version/><context=\"µDisplayName\"/>".i18xRegister();
NpmPublish.µDisplayName = "Publish <packageName/> V<version/><context=\"µDisplayName\"/>".i18xRegister();
Documentation.µDisplayName = "Generate documentation V<version/><context=\"µDisplayName\"/>".i18xRegister();
Info.µDisplayName = "<project/> V<version/><context=\"µDisplayName\"/>".i18xRegister();
History.µDisplayName = "Release history up to V<version/><context=\"µDisplayName\"/>".i18xRegister();

GitCommit.µDescription = "Prepare outputs, stage all non-ignored changes and commit using RELEASES.json.<context=\"µDescription\"/>".i18xRegister();

GitCommitPush.µDescription = "Prepare, stage and commit using RELEASES.json, then push on success.<context=\"µDescription\"/>".i18xRegister();
