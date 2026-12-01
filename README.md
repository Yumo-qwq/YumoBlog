# YumoBlog

基于 Hexo 8 的个人博客。需要 Node.js 20.19.0 或更高版本，以及 npm。

```sh
npm ci
npm run build
npm run server
```

生成文件位于 `public/`。发布使用 `npm run deploy`，目标仓库在 `_config.yml` 中配置，需要相应的 Git SSH 权限。

## 实际使用的主题和渲染器

- **Fluid**：使用本仓库跟踪的 `themes/fluid/`，版本标识为 1.9.8，包含 giscus、随机标语、图片优化等定制。不要额外安装 npm 版 `hexo-theme-fluid`；Hexo 会优先加载本地主题，npm 升级不会更新这份代码。
- **主题配置**：修改根目录 `_config.fluid.yml`；站点自定义样式位于 `source/css/custom.css`。
- **Markdown**：由 `scripts/markdown.js` 通过 Hexo 原生扩展接口注册唯一的渲染器，使用 Markdown-it 15。扩展插件和渲染选项集中在 `_config.yml`；`lib/markdown-compat.js` 保留原有标题锚点、代码高亮、裸链接和 `@[toc]` 行为。不要额外安装其他 Markdown 渲染器。
- **公式**：使用 `@traptitech/markdown-it-katex`，通过 `package.json` 的 `overrides` 固定已修复且兼容 Node.js 20 的 KaTeX 0.18.3，关闭 `trust` 并限制宏展开。`_config.fluid.yml` 的 `static_prefix.katex` 与引擎版本保持一致；升级时需一并验证样式、字体和文章输出。

Fluid 升级前应对比上游变更并保留本地定制，不能直接用上游目录覆盖。上游项目与许可见 [Fluid](https://github.com/fluid-dev/hexo-theme-fluid) 和 [主题许可证](themes/fluid/LICENSE)。giscus 的配置说明见 [docs/giscus.md](docs/giscus.md)。

## 文章更新时间

优先使用文章 front-matter 中显式设置的 `updated`，否则读取完整 Git 历史中的最后提交时间，并保证不早于发布日期。缺少 Git、没有 `.git`、使用浅克隆或文章尚未提交时，退回发布日期；构建过程不会自动联网拉取历史。

需要准确的 Git 更新时间时，CI checkout 应设置 `fetch-depth: 0`。

## 依赖安全维护

执行 `npm audit` 检查完整依赖树，再执行 `npm run build`，检查文章、公式、标题锚点和更新时间。提交 `package-lock.json`，其他环境使用 `npm ci` 安装相同版本。

升级 Markdown 或公式引擎后，先执行 `npm run clean`，再重新构建，避免复用 `db.json` 中的旧文章渲染缓存。`hexo generate --force` 只强制重写输出文件，不能替代清理缓存。

KaTeX 的版本覆盖用于更新数学插件声明范围之外的已修复引擎，并已进行兼容测试。更改覆盖版本时，应同步公式样式并重新验证文章输出；不使用 `npm audit fix --force` 自动替换渲染方案。
