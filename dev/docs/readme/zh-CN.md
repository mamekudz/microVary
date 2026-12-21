用于声明式变体管理、结构化数据转换和跨平台代码生成的通用框架。

目前仅完成项目基础：尚未实现库和变体解析器。JavaScript/TypeScript、C#、PHP 和 C++ 将共享规范和一致性测试。游戏是参考应用场景，核心不依赖任何游戏引擎。

计划中的 npm 包名为 `gulp-mu-vary`，命令行工具为 `muvary`。尚未发布，许可证待定。核心计划支持在浏览器中运行，无需 Gulp 或 Node.js。

### 开发

安装 Node.js 22 或更高版本。在仓库中运行：

```sh
npm ci
npm run check
npm test
npm run tasks
```

µGulp 面板提供项目信息和版本历史。NAS 预览和备份需要明确配置目标路径，参见 `docs/backup.md`。预备的库任务在实现之前会明确报错。

### 文档

德文手册源文件位于 `dev/docs/handbook/de-DE.src.docx`。README 源文件位于 `dev/docs/readme/`。`npm run docs` 生成八种语言的仓库 README，以及德英双语的 npm README。
