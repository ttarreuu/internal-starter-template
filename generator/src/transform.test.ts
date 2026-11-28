import { describe, expect, it } from 'vitest';
import {
  composeClaudeMd,
  detectModules,
  projectPackageJson,
  projectPrettierignore,
  replaceDisplayName,
  resolveStarterId,
  rewriteDocPaths,
  toSlug,
  validateSlug,
  vendorModulesPackageJson,
} from './transform';

describe('names', () => {
  it('validates and creates slugs', () => {
    expect(validateSlug('kopi-nusantara')).toBeNull();
    expect(validateSlug('Kopi Nusantara')).not.toBeNull();
    expect(validateSlug('a--b')).not.toBeNull();
    expect(toSlug('  Kopi Nusantara & Café! ')).toBe('kopi-nusantara-cafe');
  });

  it('resolves starter aliases', () => {
    expect(resolveStarterId('webapp')).toBe('web-application');
    expect(resolveStarterId('Shop')).toBe('ecommerce');
    expect(resolveStarterId('marketing')).toBe('marketing-website');
    expect(resolveStarterId('blog')).toBeNull();
  });
});

describe('detectModules', () => {
  it('finds module names from import specifiers', () => {
    expect(
      detectModules([
        "import { x } from '@webscale/modules/auth/supabase';",
        "import { y } from '@webscale/modules/rbac'; import z from '@webscale/modules/auth';",
        "import { formatMoney } from '@webscale/core/utils';",
      ]),
    ).toEqual(['auth', 'rbac']);
  });
});

describe('package.json transforms', () => {
  const modulesPkg = {
    name: '@webscale/modules',
    exports: {
      './auth': './auth/index.ts',
      './auth/supabase': './auth/supabase.ts',
      './payment': './payment/index.ts',
    },
    dependencies: { '@webscale/core': 'workspace:*', zod: '^4' },
    peerDependencies: { '@supabase/ssr': '>=0.12' },
    devDependencies: { vitest: '^5' },
    scripts: { test: 'vitest run' },
  };

  it('vendors only selected module exports and links core through the project workspace', () => {
    const pkg = vendorModulesPackageJson(modulesPkg, ['auth']);
    expect(pkg.exports).toEqual({
      './auth': './auth/index.ts',
      './auth/supabase': './auth/supabase.ts',
    });
    expect(pkg.dependencies).toEqual({ '@webscale/core': 'workspace:*', zod: '^4' });
    expect(pkg.peerDependencies).toEqual({ '@supabase/ssr': '>=0.12' });
    expect(pkg).not.toHaveProperty('devDependencies');
    expect(pkg).not.toHaveProperty('scripts');
  });

  it('turns the project into a workspace over vendor/*', () => {
    const pkg = projectPackageJson(
      {
        name: '@webscale/starter-x',
        scripts: { lint: 'eslint .', test: 'vitest run' },
        dependencies: {
          '@webscale/core': 'workspace:*',
          '@webscale/modules': 'workspace:*',
          next: '16',
        },
        devDependencies: { typescript: '~6' },
      },
      { slug: 'acme', usesModules: true, packageManager: 'bun@1.4.5', prettierVersion: '^3.10.1' },
    );
    expect(pkg.name).toBe('acme');
    expect(pkg.workspaces).toEqual(['vendor/*']);
    expect(pkg.dependencies).toMatchObject({
      '@webscale/core': 'workspace:*',
      '@webscale/modules': 'workspace:*',
    });
    expect(pkg.devDependencies).toMatchObject({ prettier: '^3.10.1' });
    expect(pkg.prettier).toBe('@webscale/core/prettier');
    expect((pkg.scripts as Record<string, string>).check).toBe('bun run lint && bun run test');
  });

  it('drops the modules dependency when unused and refuses unknown workspace deps', () => {
    const base = { slug: 'a', usesModules: false, packageManager: 'bun@1', prettierVersion: '^3' };
    const pkg = projectPackageJson(
      { dependencies: { '@webscale/core': 'workspace:*', '@webscale/modules': 'workspace:*' } },
      base,
    );
    expect(pkg.dependencies).not.toHaveProperty('@webscale/modules');
    expect(() =>
      projectPackageJson({ dependencies: { '@webscale/other': 'workspace:*' } }, base),
    ).toThrow('Unresolved workspace dependency');
  });
});

describe('text transforms', () => {
  it('replaces the display name safely', () => {
    expect(replaceDisplayName("name: 'Toko Nusantara',", 'Toko Nusantara', "Toko Bu Sri's")).toBe(
      "name: 'Toko Bu Sri\\'s',",
    );
    expect(() => replaceDisplayName('x', 'Missing', 'y')).toThrow('not found');
  });

  it('rewrites monorepo paths for vendored docs', () => {
    const md =
      'See `core/configs/eslint.js`, `modules/payment/README.md`, `starters/ecommerce/src/lib/store.ts` and `starters/web-application/x.ts`.';
    expect(rewriteDocPaths(md, 'ecommerce')).toBe(
      'See `vendor/webscale-core/configs/eslint.js`, `vendor/webscale-modules/payment/README.md`, `src/lib/store.ts` and `starters/web-application/x.ts` in the Webscale starter repo.',
    );
    // Inside existing parentheses: no nesting.
    expect(rewriteDocPaths('(e.g. `starters/web-application/a.test.ts`)', 'ecommerce')).toBe(
      '(e.g. `starters/web-application/a.test.ts` in the Webscale starter repo)',
    );
    // Other-starter path that also exists here becomes local.
    expect(
      rewriteDocPaths('`starters/web-application/src/lib/auth.ts`', 'ecommerce', () => true),
    ).toBe('`src/lib/auth.ts`');
  });

  it('makes other-starter paths local when the file exists in the project', () => {
    const md =
      'Wiring: `starters/web-application/src/lib/supabase.ts`. Used by (`starters/ecommerce`).';
    expect(rewriteDocPaths(md, 'ecommerce', (p) => p === 'src/lib/supabase.ts')).toBe(
      'Wiring: `src/lib/supabase.ts`. Used by (this project).',
    );
  });

  it('keeps only this starter’s prettierignore lines', () => {
    const out = projectPrettierignore(
      'node_modules\nstarters/web-application/src/components/ui\nstarters/ecommerce/src/components/ui\n',
      'ecommerce',
    );
    expect(out).toBe('node_modules\nsrc/components/ui\nvendor\n');
  });

  it('composes CLAUDE.md with header, starter body and foundation', () => {
    const md = composeClaudeMd({
      displayName: 'Acme Store',
      manifest: {
        label: 'E-commerce',
        summary: '',
        displayName: { file: '', placeholder: '' },
        nextSteps: [],
      },
      starterClaudeMd: '# E-commerce Starter\n\nStarter intro.\n\n## Rules\n\n- one\n',
      modules: ['auth', 'payment'],
      meta: { starter: 'ecommerce', source: 'abc1234', generatedAt: '2026-11-28T00:00:00.000Z' },
    });
    expect(md.startsWith('# Acme Store\n')).toBe(true);
    expect(md).not.toContain('# E-commerce Starter');
    expect(md).toContain('abc1234, 2026-11-28');
    expect(md).toContain('## Rules');
    expect(md).toContain('auth, payment');
  });
});
