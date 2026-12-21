# Git and npm tasks

GitStatus displays changes and remotes. GitCommit and GitCommitPush prepare outputs, then run git add --all from the project root. This includes new, changed, deleted and generated files unless ignored. Commit messages use the newest RELEASES.json version and info entries with i18x context tags removed; no input field is needed. GitCommitPush stops if commit fails. GitPush sends the current branch to origin and establishes its upstream without force. Running these tasks explicitly performs the named operation.

NpmPreview runs npm pack --ignore-scripts --dry-run in implementations/javascript. NpmPublish prepares and publishes that public MIT package. The private workspace root is never the publication target. The package includes the implemented JavaScript core, Gulp adapter, CLI and TypeScript declarations. Publication uses the verified archive, rather than repacking the working directory. Running NpmPublish explicitly performs publication.

NAS tasks belong to Maintenance; there is no separate Backup group.

## Automatic preparation

Git commit/push and npm package inspection call the shared preparation pipeline. Publication first checks release eligibility, then prepares. Preparation composes documentation, validates foundation data, runs tests, verifies a fresh installation of the packed runtime and creates build/packages/*.tgz using --ignore-scripts after the explicit build, keeping lifecycle logs out of the JSON package report. With a runtime exports entry, the JavaScript build is required before packaging. The archive contains the JavaScript runtime. Other language packages remain unimplemented.

A source-content and artifact fingerprint in build/packages/verified.json avoids redundant work. Missing/changed artifacts or source files invalidate it. Concurrent preparation is rejected by a lock; a failed preparation cannot create a new success record. Commit stages the prepared working tree automatically. Push requires a clean working tree. Existing ignores still exclude private files, dependencies and build/package archives; generated READMEs are included.

Dashboard labels resolve version from RELEASES.json, package name from its manifest and branch from Git through µI18xContext getters.
