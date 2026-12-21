# NAS backup

Set MU_NAS_BACKUP to a dedicated absolute destination, or create ignored .local/backup.json with {"target":"Z:/Projects/microVary"} after verifying your actual NAS mapping. No target is assumed or created during setup.

Run BackupPreview first, then BackupToNas. Windows Robocopy uses /E /XJ and bounded retries; it never uses /MIR or deletes destination-only files. The destination parent must exist, and overlapping source/destination paths are rejected after realpath resolution. Junctions are excluded. Git metadata, local AI rules/memory, DOCX sources and local configuration are included; node_modules, .microgulp, build, dist, temp and coverage are omitted. Treat the destination as private. This copy is not an immutable snapshot or a retention system; restore verification and scheduling remain separate tasks.
