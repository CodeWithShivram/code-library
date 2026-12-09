// @ts-check
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { markdownConfig } from './src/lib/markdown-config.mjs';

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

export default defineConfig({
  output: 'static',
  site: site?.origin,
  base,
  integrations: site ? [sitemap()] : [],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: markdownConfig,
});
