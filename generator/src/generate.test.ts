/** Integration: generate every starter into a temp dir (no install) and check the result. */
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { assertOutsideRepo, findMonorepoLeaks, generate } from './generate';
import { STARTER_IDS } from './transform';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const base = mkdtempSync(join(process.env.WEBSCALE_TEST_TMP ?? tmpdir(), 'webscale-gen-'));
afterAll(() => rmSync(base, { recursive: true, force: true }));

const EXPECTED_MODULES = {
  'marketing-website': [],
  'web-application': ['audit-log', 'auth', 'notification', 'rbac'],
  ecommerce: ['audit-log', 'auth', 'inventory', 'payment', 'rbac'],
} as const;

describe.each(STARTER_IDS)('generate %s', (starterId) => {
  const target = join(base, starterId);
  const result = generate({
    repoRoot,
    targetDir: target,
    starterId,
    slug: 'acme-test',
    displayName: "Acme's Test",
    source: 'test123',
    now: new Date('2026-11-28T00:00:00Z'),
  });
  const pkg = JSON.parse(readFileSync(join(target, 'package.json'), 'utf8'));
  const read = (p: string) => readFileSync(join(target, p), 'utf8');

  it('vendors core and exactly the imported modules', () => {
    expect(result.modules).toEqual(EXPECTED_MODULES[starterId]);
    expect(existsSync(join(target, 'vendor/webscale-core/src/errors/index.ts'))).toBe(true);
    expect(existsSync(join(target, 'vendor/webscale-core/src/errors/errors.test.ts'))).toBe(false);
    expect(existsSync(join(target, 'vendor/webscale-modules'))).toBe(result.modules.length > 0);
  });

  it('is independent of the monorepo', () => {
    expect(pkg.name).toBe('acme-test');
    expect(pkg.dependencies['@webscale/core']).toBe('workspace:*');
    expect(pkg.workspaces).toEqual(['vendor/*']);
    // Every starter is Next.js; nothing from the old Astro marketing starter may come back.
    expect(pkg.dependencies.next).toBeDefined();
    expect(pkg.scripts.build).toContain('next build');
    expect(JSON.stringify(pkg)).not.toMatch(/astro/i);
    expect(findMonorepoLeaks(target)).toEqual([]);
    expect(existsSync(join(target, 'node_modules'))).toBe(false);
    expect(existsSync(join(target, 'webscale.starter.json'))).toBe(false);
  });

  it('sets up Claude Code instructions and docs', () => {
    expect(read('CLAUDE.md').startsWith("# Acme's Test\n")).toBe(true);
    for (const skill of ['review', 'run-tests', 'deploy-prep', 'new-page']) {
      expect(existsSync(join(target, '.claude/skills', skill, 'SKILL.md'))).toBe(true);
    }
    expect(existsSync(join(target, '.claude/skills/new-module'))).toBe(false); // repo-only
    expect(read('docs/coding-standards.md')).toContain('`vendor/webscale-core/configs/eslint.js`');
    expect(read('README.md')).toContain('Generated from the Webscale');
    for (const m of result.modules) {
      // Other-starter paths are either made local or explicitly labelled as starter-repo paths.
      const readme = read(`vendor/webscale-modules/${m}/README.md`);
      const lines = readme.split('\n').filter((line) => line.includes('`starters/'));
      for (const line of lines) expect(line).toContain('in the Webscale starter repo');
    }
    expect(JSON.parse(read('webscale.json'))).toMatchObject({
      starter: starterId,
      source: 'test123',
    });
  });

  it('applies the display name and ships env + ignore files', () => {
    expect(read(result.manifest.displayName.file)).toContain("'Acme\\'s Test'");
    for (const f of [
      '.env.example',
      '.gitignore',
      '.prettierignore',
      '.gitattributes',
      '.editorconfig',
    ]) {
      expect(existsSync(join(target, f))).toBe(true);
    }
    expect(read('.gitignore')).not.toContain('.tmp/');
  });
});

describe('safety', () => {
  it('refuses targets inside the starter repo', () => {
    expect(() => assertOutsideRepo(repoRoot, join(repoRoot, 'acme'))).toThrow(
      'inside the starter repo',
    );
    expect(() => assertOutsideRepo(repoRoot, repoRoot)).toThrow('inside the starter repo');
    expect(() => assertOutsideRepo(repoRoot, resolve(repoRoot, '..', 'acme'))).not.toThrow();
  });

  it('refuses a non-empty target directory', () => {
    const target = join(base, 'occupied');
    mkdirSync(target, { recursive: true });
    writeFileSync(join(target, 'keep.txt'), 'data');
    expect(() =>
      generate({
        repoRoot,
        targetDir: target,
        starterId: 'ecommerce',
        slug: 'x',
        displayName: 'X',
        source: 't',
      }),
    ).toThrow('not empty');
    expect(readFileSync(join(target, 'keep.txt'), 'utf8')).toBe('data');
  });
});
