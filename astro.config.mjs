// @ts-check
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import remarkHeadingId from 'remark-heading-id';
import rehypeKatex from 'rehype-katex';
import { sidebar } from './src/navigation.mjs';

export default defineConfig({
  site: 'https://fiberart.myshawn.com',
  vite: {
    server: {
      watch: {
        ignored: ['**/.venv/**', '**/dist/**', '**/public/scripts/**'],
      },
    },
  },
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, /** @type {any} */ (remarkHeadingId)],
      rehypePlugins: [rehypeKatex],
    }),
  },
  integrations: [
    sitemap(),
    starlight({
      title: {
        'zh-CN': 'FiberArt 自动铺丝软件',
        en: 'FiberArt AFP Software',
      },
      description:
        'FiberArt 是国产自主开发的自动铺丝（AFP）轨迹规划及仿真软件，可输出 G 代码等数控程序，适配多种设备。',
      defaultLocale: 'root',
      locales: {
        root: { label: '中文', lang: 'zh-CN' },
        en: { label: 'English', lang: 'en' },
      },
      logo: {
        src: './src/assets/logo.svg',
        alt: 'FiberArt',
      },
      favicon: '/favicon.png',
      social: [
        { icon: 'email', label: 'Email', href: 'mailto:fiberart@myshawn.com' },
        { icon: 'link', label: 'QQ 群', href: 'https://qm.qq.com/q/4qmMJzRYt2' },
      ],
      sidebar,
      head: [
        { tag: 'meta', attrs: { property: 'og:image', content: 'https://fiberart.myshawn.com/user_guides/images/fiberart_window.png' } },
        { tag: 'meta', attrs: { name: 'twitter:image', content: 'https://fiberart.myshawn.com/user_guides/images/fiberart_window.png' } },
        { tag: 'script', attrs: { type: 'module', src: '/scripts/mermaid-init.js' } },
      ],
      components: {
        Head: './src/components/FiberArtHead.astro',
        Header: './src/components/FiberArtHeader.astro',
        Footer: './src/components/FiberArtFooter.astro',
      },
      customCss: ['katex/dist/katex.min.css', './src/styles/custom.css'],
    }),
  ],
});
