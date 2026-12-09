// @ts-check
import { unified } from '@astrojs/markdown-remark';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';

// Astro applies Shiki before user rehype plugins. Permit only its generated styles.
const shikiColors =
  /^(?:(?:color|background-color|--shiki-dark(?:-bg)?):#[\da-f]{3,8}(?:;|$))+(?: overflow-x: auto;)?$/i;

export const shikiThemes = /** @type {const} */ ({
  light: 'github-light',
  dark: 'github-dark',
});

export const markdownConfig = /** @type {const} */ ({
  processor: unified({
    remarkRehype: { allowDangerousHtml: false },
    rehypePlugins: [
      [
        rehypeSanitize,
        {
          ...defaultSchema,
          attributes: {
            ...defaultSchema.attributes,
            pre: [['style', shikiColors]],
            span: [['style', shikiColors]],
          },
        },
      ],
    ],
  }),
  syntaxHighlight: 'shiki',
  shikiConfig: { themes: shikiThemes },
});
