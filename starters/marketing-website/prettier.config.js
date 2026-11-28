import base from '@webscale/core/prettier' with { type: 'json' };

export default {
  ...base,
  plugins: ['prettier-plugin-astro'],
  overrides: [{ files: '*.astro', options: { parser: 'astro' } }],
};
