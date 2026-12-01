# YumoBlog

基于 Hexo 8 构建的个人博客。

## 技术与特性

- **主题**：基于 [Fluid](https://github.com/fluid-dev/hexo-theme-fluid) (1.9.8) 进行本地定制，集成 giscus 评论、随机标语及图片优化。
- **Markdown 渲染**：使用 Markdown-it 15，支持标题锚点、代码高亮、裸链接识别与 `@[toc]` 目录生成。
- **数学公式**：集成 KaTeX (0.18.3) 进行公式渲染。
- **更新时间**：优先读取文章 front-matter 中的 `updated` 字段，未设置时自动依据 Git 提交历史生成。

## 相关说明

- 评论系统配置说明：[docs/giscus.md](docs/giscus.md)
- 主题许可证：[themes/fluid/LICENSE](themes/fluid/LICENSE)