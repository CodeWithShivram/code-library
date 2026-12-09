import { expect, it } from 'vitest';
import { renderMarkdown } from '../src/lib/markdown.server';

it('renders Markdown while discarding raw HTML and unsafe link protocols', async () => {
  const html = await renderMarkdown(
    'Use `value` and **compare**.\n\n<span>raw HTML</span>\n\n[unsafe](javascript:void(0))\n\n[safe](https://example.com)',
  );
  expect(html).toContain('<code>value</code>');
  expect(html).toContain('<strong>compare</strong>');
  expect(html).not.toContain('<span>');
  expect(html).not.toContain('javascript:');
  expect(html).toContain('href="https://example.com"');
});
