# AGENTS.md

Repository guidance for AI coding agents working on the FiberArt documentation and product website.

## Stack & Commands

- **Framework**: Astro + Starlight (`astro.config.mjs`), KaTeX (`remark-math` + `rehype-katex`), client-side Mermaid (`src/scripts/mermaid-init.js`), and Pagefind search.
- **Node.js**: 22.23.4+ (`npm ci`).
- **Commands**:
  - `npm run dev` — start local dev server
  - `npm run check` — run `astro check` across `.astro` / `.ts` files
  - `npm run build` — bundle Mermaid (`build:mermaid`) and run `astro build` into `dist/`
  - `npm run preview` — preview the production build locally
- Always run `npm run check && npm run build` after modifying components, styles, config, or `.mdx` pages.

## Project Structure

- `src/content/docs/` — Chinese content (default `root` locale) and English content under `src/content/docs/en/`.
- `src/content.config.ts` — Starlight `docs` collection schema.
- `src/navigation.mjs` — Sidebar configuration for `用户手册` / `User Manual` and `进阶使用` / `Advanced Usage`.
- `src/components/FiberArtHeader.astro` — Top navigation bar (`产品概览`, `用户手册`, `软件下载`, `技术分享`, `联系我们`, `申请试用`), search, theme toggle, and language switcher.
- `src/components/FiberArtFooter.astro` — Default Starlight footer on doc pages; custom brand footer on `template: splash` pages. (GitHub/Giscus comments are intentionally removed.)
- `src/styles/custom.css` — Design system tokens (light/dark themes) and layout styles.
- `public/` — Static assets served at `/` (`assets/`, `user_guides/images/`, `latest_version.json`, `js/`).

## Conventions & Gotchas

1. **Keep `public/scripts/` for generated Mermaid bundles only**: `.gitignore` ignores `public/scripts/` because `npm run build:mermaid` writes there. Put any committed client-side JS in `public/js/` (e.g., `public/js/hero-tabs.js`, `public/js/media-playlist.js`).
2. **Prevent Starlight Markdown margin injection**: Custom splash layouts inside `.sl-markdown-content` (`.fa-home`, `.fa-page`) must carry Starlight's `not-content` class (`<div class="fa-home not-content">` / `<div class="fa-page not-content">`) so Starlight does not add `margin-top` to grid cards, buttons, or decorative dots.
3. **Markdown vs. MDX rules**:
   - In `.md` files with raw HTML blocks, do not leave blank lines inside HTML containers (CommonMark ends the HTML block at a blank line and turns 4-space indented tags into code blocks).
   - In `.mdx` files, use JSX comments (`{/* ... */}`) instead of `<!-- ... -->`, and place non-trivial scripts in `public/js/` instead of inline `<script>` blocks with `{}`.
4. **Bilingual parity**: Maintain matching Chinese (`src/content/docs/...`) and English (`src/content/docs/en/...`) pages, frontmatter, and navigation labels.
5. **Pagination & standalone pages**: Overview/changelog/index pages (`user_guides/index.md`, `user_guides/changelog.md`, `advanced/index.md`) disable `prev: false` / `next: false`. Blog posts under `blog/posts/` use `template: splash` so they do not render the user-manual sidebar.
6. **Homepage demo videos**: Encode screen recordings as muted VP9 WebM (`yuv420p`, `1280px` wide) under `public/assets/`. Multi-video cards use `[data-fa-playlist]` and `.is-active` opacity/visibility crossfade transitions—never `hidden` / `display: none`—to avoid frame flicker.
7. **Download page password check**: `download.md` and `en/download.md` fetch `/latest_version.json` and share the `weeklyPassword()` check with an accessible in-page modal (`#fa-pw-modal`); preserve this algorithm when editing download pages.
