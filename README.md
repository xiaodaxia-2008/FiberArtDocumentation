# FiberArt 文档站

FiberArt 文档站基于 Astro + Starlight，支持中文（默认）和英文页面。

## 本地开发

环境要求：Node.js 22.23.4 或更新版本。

```sh
npm ci
npm run dev
```

构建静态站点并本地预览：

```sh
npm run build
npm run preview
```

构建输出位于 `dist/`，由 GitHub Pages 工作流发布到 `gh-pages` 分支。

## 内容与资源

- 文档与产品页面：`src/content/docs/`，中文页面在根目录，英文页面在 `en/` 下。
- 静态图片、视频及下载资源：`public/`，按根路径原样提供。
- 导航、配置与样式：`astro.config.mjs`、`src/navigation.mjs`、`src/components/`、`src/styles/custom.css`。
