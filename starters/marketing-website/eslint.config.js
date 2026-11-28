import base from '@webscale/core/eslint';
import astro from 'eslint-plugin-astro';

export default [...base, ...astro.configs.recommended];
