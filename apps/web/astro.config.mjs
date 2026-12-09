// @ts-check
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

const siteValue = process.env.CODELIBRARY_SITE_URL?.trim();
const site = siteValue ? new URL(siteValue) : undefined;
if (site && (!['http:', 'https:'].includes(site.protocol) || site.href !== `${site.origin}/`)) {
  throw new Error(
    'CODELIBRARY_SITE_URL must be an HTTP(S) origin. Set the repository path separately.',
  );
}

const base = process.env.CODELIBRARY_BASE_PATH?.trim() || '/';
const baseSegments = base.replace(/\/$/, '').split('/').slice(1);
if (
  !base.startsWith('/') ||
  baseSegments.some((segment) => !/^[\w.-]+$/.test(segment) || segment === '.' || segment === '..')
) {
  throw new Error('CODELIBRARY_BASE_PATH must be / or a path such as /repository/.');
}

// Astro runs Shiki before user rehype plugins. Keep its generated color styles only.
const shikiColors =
  /^(?:(?:color|background-color|--shiki-dark(?:-bg)?):#[\da-f]{3,8}(?:;|$))+(?: overflow-x: auto;)?$/i;
const markdownSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    pre: [['style', shikiColors]],
    span: [['style', shikiColors]],
  },
};

export default defineConfig({
  output: 'static',
  site: site?.origin,
  base,
  integrations: site ? [sitemap()] : [],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    processor: unified({
      remarkRehype: { allowDangerousHtml: false },
      rehypePlugins: [[rehypeSanitize, markdownSchema]],
    }),
    syntaxHighlight: 'shiki',
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
