import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import { ignores, rules } from '@webscale/core/eslint';

const config = [
  ignores,
  // shadcn/ui components are generated: update them with `bunx shadcn add`, don't lint-fix them.
  { ignores: ['src/components/ui/**', 'src/hooks/**'] },
  ...nextVitals,
  ...nextTs,
  rules,
];

export default config;
