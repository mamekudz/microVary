Un framework universal para la gestión declarativa de variantes, la transformación de datos estructurados y la generación de código independiente de la plataforma.

Solo la base del proyecto: las bibliotecas y el resolvedor de variantes todavía no están implementados. JavaScript/TypeScript, C#, PHP y C++ compartirán una especificación y pruebas de conformidad. Los juegos son un caso de referencia; el núcleo es independiente del motor.

El paquete npm previsto es `gulp-mu-vary` y la CLI es `muvary`. No hay publicaciones; la licencia está pendiente. El núcleo deberá funcionar en navegadores sin Gulp ni Node.js.

### Desarrollo

Instala Node.js 22 o posterior. Ejecuta en el repositorio:

```sh
npm ci
npm run check
npm test
npm run tasks
```

La información y el historial de versiones están disponibles en µGulp. La vista previa y la copia NAS requieren un destino configurado explícitamente; consulta `docs/backup.md`. Las tareas preparadas fallan explícitamente hasta que se implementen.

### Documentación

La fuente alemana del manual está en `dev/docs/handbook/de-DE.src.docx`. Las fuentes README están en `dev/docs/readme/`. `npm run docs` genera el README del repositorio en ocho idiomas y el de npm en alemán e inglés.
