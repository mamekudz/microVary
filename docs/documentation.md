# Documentation workflow

Maintain dev/docs/handbook/de-DE.src.docx as the German handbook source and dev/docs/readme/de-DE.src.md as the German README source. Review each locale file after source changes: en-US, fr-FR, es-ES, ru-RU, ja-JP, ko-KR and zh-CN. Run npm run docs (µGulp Documentation) to compose the eight-language repository README and the German/English npm README. The npm README is built inside implementations/javascript, so npm pack includes the correct version.

The initial translations cover the foundation README, not all technical Markdown documents. Existing architecture/specification documents remain English. There is no automatic translation service or baseline acceptance. The DOCX source is editable; PDF export and translated handbooks are separate future tasks, not side effects of README composition.

The sources and generated README files are tracked. Local rendering previews stay in .local. Documentation checks cover language sections and reproducibility. Changes to the DOCX need visual rendering review before delivery.
