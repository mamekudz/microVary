# Task localization

English is the source language. The en-US and de-DE catalogs in gulp/ cover all task groups, display names, descriptions and task error messages. Source phrases carry inline context tags and i18xRegister/i18xTrans markers. The project title is exported as µProjectTitle; the brand and English claim are not translated. No logo is configured yet.

When adding a task, update both catalogs. Run npm test to verify metadata coverage and actual German/English translation through the installed µGulp API. Product documentation uses German sources under dev/docs, eight reviewed README language files and a deterministic composer. No translation-server sync or credentials are configured.
