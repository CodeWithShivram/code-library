import { markdownConfig } from './markdown-config.mjs';

const renderer = markdownConfig.processor.createRenderer(markdownConfig);

export async function renderMarkdown(markdown: string) {
  return (await (await renderer).render(markdown)).code;
}
