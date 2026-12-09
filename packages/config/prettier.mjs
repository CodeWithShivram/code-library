export default {
  plugins: ['prettier-plugin-astro'],
  singleQuote: true,
  printWidth: 100,
  trailingComma: 'all',
  embeddedLanguageFormatting: 'off',
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
};
